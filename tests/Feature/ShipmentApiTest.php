<?php

namespace Tests\Feature;

use App\Services\FirebaseTokenVerifier;
use App\Services\FirestoreRestClient;
use Tests\TestCase;

class ShipmentApiTest extends TestCase
{
    public function test_shipments_require_a_firebase_token(): void
    {
        $this->getJson('/api/shipments')
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Firebase bearer token is required.');
    }

    public function test_customer_cannot_create_a_shipment(): void
    {
        $this->mock(FirebaseTokenVerifier::class, function ($mock) {
            $mock->shouldReceive('uidFromToken')->once()->with('valid-id-token')->andReturn('customer-uid');
        });
        $this->mock(FirestoreRestClient::class, function ($mock) {
            $mock->shouldReceive('getDocument')
                ->once()
                ->with('users', 'customer-uid')
                ->andReturn(['id' => 'customer-uid', 'role' => 'customer']);
        });

        $this->postJson('/api/shipments', [], ['Authorization' => 'Bearer valid-id-token'])
            ->assertForbidden();
    }

    public function test_customer_shipment_query_is_scoped_to_their_uid(): void
    {
        $this->mock(FirebaseTokenVerifier::class, function ($mock) {
            $mock->shouldReceive('uidFromToken')->once()->with('valid-id-token')->andReturn('customer-uid');
        });
        $this->mock(FirestoreRestClient::class, function ($mock) {
            $mock->shouldReceive('getDocument')
                ->once()
                ->with('users', 'customer-uid')
                ->andReturn(['id' => 'customer-uid', 'role' => 'customer']);
            $mock->shouldReceive('queryDocuments')
                ->once()
                ->with('shipments', 'customerUid', 'customer-uid')
                ->andReturn([]);
        });

        $this->getJson('/api/shipments', ['Authorization' => 'Bearer valid-id-token'])
            ->assertOk()
            ->assertJsonPath('shipments', []);
    }
}
