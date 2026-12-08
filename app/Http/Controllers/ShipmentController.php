<?php

namespace App\Http\Controllers;

use App\Services\FirestoreRestClient;
use DateTimeImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShipmentController extends Controller
{
    public function index(Request $request, FirestoreRestClient $firestore): JsonResponse
    {
        $profile = $request->attributes->get('firebase_profile');
        $shipments = $profile['role'] === 'customer'
            ? $firestore->queryDocuments('shipments', 'customerUid', $request->attributes->get('firebase_uid'))
            : $firestore->queryDocuments('shipments');

        $shipments = array_map(fn (array $row) => $this->presentShipment($row), $shipments);
        usort($shipments, fn (array $left, array $right) => strcmp(
            (string) ($right['created_at'] ?? ''),
            (string) ($left['created_at'] ?? '')
        ));

        return response()->json(['shipments' => $shipments]);
    }

    public function store(Request $request, FirestoreRestClient $firestore): JsonResponse
    {
        $validated = $request->validate([
            'customer_email' => ['required', 'email', 'max:254'],
            'shipment_number' => ['required', 'string', 'max:120'],
            'status' => ['required', 'string', 'max:50'],
        ]);
        $customerEmail = mb_strtolower(trim($validated['customer_email']));
        $customer = $firestore->findByField('users', 'email', $customerEmail);

        if ($customer === null) {
            return response()->json(['message' => "Akun customer dengan email {$customerEmail} belum terdaftar."], 422);
        }

        if (($customer['role'] ?? null) !== 'customer') {
            return response()->json([
                'message' => "Akun {$customerEmail} bukan Customer. Gunakan email akun dengan peran Customer.",
            ], 422);
        }

        $shipment = $request->all();
        $shipment['customer_email'] = $customerEmail;
        $document = $firestore->createDocument('shipments', [
            'customerUid' => $customer['id'],
            'customerEmail' => $customerEmail,
            'shipmentNumber' => $validated['shipment_number'],
            'status' => $validated['status'],
            'createdAt' => new DateTimeImmutable(),
            'updatedAt' => new DateTimeImmutable(),
            'appData' => $shipment,
        ]);

        return response()->json(['shipment' => $this->presentShipment($document)], 201);
    }

    public function update(Request $request, string $id, FirestoreRestClient $firestore): JsonResponse
    {
        $validated = $request->validate(['shipment' => ['required', 'array']]);
        $existing = $firestore->getDocument('shipments', $id);

        if ($existing === null) {
            return response()->json(['message' => 'Shipment was not found.'], 404);
        }

        $shipment = $validated['shipment'];
        $firestore->patchDocument('shipments', $id, [
            'status' => $shipment['status'] ?? $existing['status'] ?? '',
            'estimatedArrival' => $shipment['estimated_arrival'] ?? null,
            'isDelayed' => (bool) ($shipment['is_delayed'] ?? false),
            'delayHours' => (int) ($shipment['delay_hours'] ?? 0),
            'delaySeverity' => $shipment['delay_severity'] ?? 'NONE',
            'appData' => $shipment,
            'updatedAt' => new DateTimeImmutable(),
        ]);

        return response()->json(['status' => 'ok']);
    }

    public function updatePayment(Request $request, string $id, FirestoreRestClient $firestore): JsonResponse
    {
        $validated = $request->validate([
            'financials.paymentStatus' => ['required', 'in:PAID'],
            'financials.paidAt' => ['nullable', 'date'],
            'financials.paymentMethod' => ['nullable', 'string', 'max:50'],
            'financials.invoiceNumber' => ['nullable', 'string', 'max:120'],
        ]);
        $existing = $firestore->getDocument('shipments', $id);

        if ($existing === null) {
            return response()->json(['message' => 'Shipment was not found.'], 404);
        }

        $profile = $request->attributes->get('firebase_profile', []);
        $role = $profile['role'] ?? null;

        if ($role === 'customer' && ($existing['customerUid'] ?? null) !== $request->attributes->get('firebase_uid')) {
            return response()->json(['message' => 'Customers can only settle their own shipments.'], 403);
        }

        $appData = $existing['appData'] ?? [];
        $appData['financials'] = array_merge(
            $appData['financials'] ?? [],
            array_filter($validated['financials'], fn ($value) => $value !== null)
        );
        $firestore->patchDocument('shipments', $id, [
            'appData' => $appData,
            'updatedAt' => new DateTimeImmutable(),
        ]);

        return response()->json(['status' => 'ok']);
    }

    private function presentShipment(array $row): array
    {
        return [
            ...($row['appData'] ?? []),
            'id' => $row['id'],
            'dbId' => $row['id'],
            'customer_id' => $row['customerUid'] ?? null,
            'shipment_number' => $row['shipmentNumber'] ?? $row['appData']['shipment_number'] ?? null,
            'status' => $row['status'] ?? $row['appData']['status'] ?? null,
        ];
    }
}
