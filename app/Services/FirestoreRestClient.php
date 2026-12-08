<?php

namespace App\Services;

use DateTimeInterface;
use DateTimeImmutable;
use DateTimeZone;
use Google\Auth\Credentials\ServiceAccountCredentials;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use RuntimeException;

class FirestoreRestClient
{
    private const DATASTORE_SCOPE = 'https://www.googleapis.com/auth/datastore';

    public function getDocument(string $collection, string $id): ?array
    {
        $response = $this->request()->get($this->documentUrl($collection, $id));

        if ($response->status() === 404) {
            return null;
        }

        return $this->decodeDocument($response->throw()->json());
    }

    public function queryDocuments(string $collection, ?string $field = null, mixed $value = null): array
    {
        $structuredQuery = ['from' => [['collectionId' => $collection]]];

        if ($field !== null) {
            $structuredQuery['where'] = [
                'fieldFilter' => [
                    'field' => ['fieldPath' => $field],
                    'op' => 'EQUAL',
                    'value' => $this->encodeValue($value),
                ],
            ];
        }

        $rows = $this->request()
            ->post($this->documentsUrl().':runQuery', ['structuredQuery' => $structuredQuery])
            ->throw()
            ->json();

        return array_values(array_filter(array_map(
            fn (array $row) => isset($row['document']) ? $this->decodeDocument($row['document']) : null,
            $rows
        )));
    }

    public function findByField(string $collection, string $field, mixed $value): ?array
    {
        return $this->queryDocuments($collection, $field, $value)[0] ?? null;
    }

    public function createDocument(string $collection, array $fields): array
    {
        $document = $this->request()
            ->post($this->documentsUrl().'/'.$collection, ['fields' => $this->encodeFields($fields)])
            ->throw()
            ->json();

        return $this->decodeDocument($document);
    }

    public function patchDocument(string $collection, string $id, array $fields): array
    {
        $fieldMasks = implode('&', array_map(
            fn (string $field) => 'updateMask.fieldPaths='.rawurlencode($field),
            array_keys($fields)
        ));
        $url = $this->documentUrl($collection, $id).'?'.$fieldMasks;

        $document = $this->request()
            ->patch($url, ['fields' => $this->encodeFields($fields)])
            ->throw()
            ->json();

        return $this->decodeDocument($document);
    }

    private function request(): PendingRequest
    {
        return Http::acceptJson()
            ->withToken($this->accessToken())
            ->timeout(20);
    }

    private function accessToken(): string
    {
        $cachedToken = Cache::get('firestore.rest.access-token');

        if (is_string($cachedToken) && $cachedToken !== '') {
            return $cachedToken;
        }

        $credentials = config('firebase.projects.app.credentials');

        if (is_string($credentials) && ! Str::startsWith($credentials, ['/']) && ! preg_match('/^[A-Za-z]:[\\\\\/]/', $credentials)) {
            $credentials = base_path($credentials);
        }

        if (! is_array($credentials) && (! is_string($credentials) || ! is_file($credentials))) {
            throw new RuntimeException('Set FIREBASE_CREDENTIALS to a valid Firebase service-account JSON file.');
        }

        $token = (new ServiceAccountCredentials([self::DATASTORE_SCOPE], $credentials))->fetchAuthToken();
        $accessToken = $token['access_token'] ?? null;

        if (! is_string($accessToken) || $accessToken === '') {
            throw new RuntimeException('Google did not return a Firestore access token.');
        }

        Cache::put(
            'firestore.rest.access-token',
            $accessToken,
            max(60, (int) ($token['expires_in'] ?? 300) - 60)
        );

        return $accessToken;
    }

    private function documentsUrl(): string
    {
        $projectId = config('services.firebase.project_id');

        if (! is_string($projectId) || $projectId === '') {
            throw new RuntimeException('Set FIREBASE_PROJECT_ID in the Laravel environment.');
        }

        return 'https://firestore.googleapis.com/v1/projects/'.rawurlencode($projectId).'/databases/(default)/documents';
    }

    private function documentUrl(string $collection, string $id): string
    {
        return $this->documentsUrl().'/'.$collection.'/'.rawurlencode($id);
    }

    private function decodeDocument(array $document): array
    {
        $path = $document['name'] ?? '';
        $id = basename($path);
        $fields = [];

        foreach ($document['fields'] ?? [] as $field => $value) {
            $fields[$field] = $this->decodeValue($value);
        }

        return [...$fields, 'id' => $id];
    }

    private function decodeValue(array $value): mixed
    {
        if (array_key_exists('stringValue', $value)) {
            return $value['stringValue'];
        }

        if (array_key_exists('integerValue', $value)) {
            return (int) $value['integerValue'];
        }

        if (array_key_exists('doubleValue', $value)) {
            return (float) $value['doubleValue'];
        }

        if (array_key_exists('booleanValue', $value)) {
            return (bool) $value['booleanValue'];
        }

        if (array_key_exists('nullValue', $value)) {
            return null;
        }

        if (array_key_exists('timestampValue', $value)) {
            return $value['timestampValue'];
        }

        if (array_key_exists('referenceValue', $value)) {
            return $value['referenceValue'];
        }

        if (isset($value['mapValue']['fields'])) {
            return $this->decodeFields($value['mapValue']['fields']);
        }

        if (isset($value['arrayValue']['values'])) {
            return array_map(fn (array $item) => $this->decodeValue($item), $value['arrayValue']['values']);
        }

        if (isset($value['arrayValue'])) {
            return [];
        }

        throw new RuntimeException('Firestore returned an unsupported value type.');
    }

    private function decodeFields(array $fields): array
    {
        $decoded = [];

        foreach ($fields as $field => $value) {
            $decoded[$field] = $this->decodeValue($value);
        }

        return $decoded;
    }

    private function encodeFields(array $fields): array
    {
        $encoded = [];

        foreach ($fields as $field => $value) {
            $encoded[$field] = $this->encodeValue($value);
        }

        return $encoded;
    }

    private function encodeValue(mixed $value): array
    {
        if ($value === null) {
            return ['nullValue' => null];
        }

        if (is_bool($value)) {
            return ['booleanValue' => $value];
        }

        if (is_int($value)) {
            return ['integerValue' => (string) $value];
        }

        if (is_float($value)) {
            return ['doubleValue' => $value];
        }

        if (is_string($value)) {
            return ['stringValue' => $value];
        }

        if ($value instanceof DateTimeInterface) {
            return [
                'timestampValue' => DateTimeImmutable::createFromInterface($value)
                    ->setTimezone(new DateTimeZone('UTC'))
                    ->format('Y-m-d\TH:i:s.u\Z'),
            ];
        }

        if (is_array($value) && array_is_list($value)) {
            return ['arrayValue' => ['values' => array_map(fn ($item) => $this->encodeValue($item), $value)]];
        }

        if (is_array($value)) {
            return ['mapValue' => ['fields' => (object) $this->encodeFields($value)]];
        }

        throw new RuntimeException('Cannot encode this value for Firestore.');
    }
}
