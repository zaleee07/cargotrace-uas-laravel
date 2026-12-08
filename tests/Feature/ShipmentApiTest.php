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

    public function test_authenticated_user_profile_is_returned(): void
    {
        $this->mock(FirebaseTokenVerifier::class, function ($mock) {
            $mock->shouldReceive('uidFromToken')->once()->with('valid-id-token')->andReturn('customer-uid');
        });
        $this->mock(FirestoreRestClient::class, function ($mock) {
            $mock->shouldReceive('getDocument')
                ->once()
                ->with('users', 'customer-uid')
                ->andReturn([
                    'id' => 'customer-uid',
                    'name' => 'Demo Customer',
                    'email' => 'demo@example.com',
                    'role' => 'customer',
                ]);
        });

        $this->getJson('/api/me', ['Authorization' => 'Bearer valid-id-token'])
            ->assertOk()
            ->assertJsonPath('profile.uid', 'customer-uid')
            ->assertJsonPath('profile.name', 'Demo Customer')
            ->assertJsonPath('profile.role', 'customer');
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

    public function test_customer_can_mark_their_own_shipment_as_paid(): void
    {
        $this->mock(FirebaseTokenVerifier::class, function ($mock) {
            $mock->shouldReceive('uidFromToken')->once()->with('valid-id-token')->andReturn('customer-uid');
        });
        $this->mock(FirestoreRestClient::class, function ($mock) {
            $mock->shouldReceive('getDocument')
                ->once()
                ->with('users', 'customer-uid')
                ->andReturn(['id' => 'customer-uid', 'role' => 'customer']);
            $mock->shouldReceive('getDocument')
                ->once()
                ->with('shipments', 'shipment-1')
                ->andReturn([
                    'id' => 'shipment-1',
                    'customerUid' => 'customer-uid',
                    'appData' => ['financials' => ['totalUsd' => 100]],
                ]);
            $mock->shouldReceive('patchDocument')
                ->once()
                ->withArgs(function (string $collection, string $id, array $fields) {
                    return $collection === 'shipments'
                        && $id === 'shipment-1'
                        && $fields['appData']['financials']['paymentStatus'] === 'PAID'
                        && $fields['appData']['financials']['totalUsd'] === 100;
                })
                ->andReturn([]);
        });

        $this->patchJson('/api/shipments/shipment-1/payment', [
            'financials' => [
                'paymentStatus' => 'PAID',
                'paidAt' => '2026-12-08T12:00:00Z',
                'paymentMethod' => 'SIMULATED',
            ],
        ], ['Authorization' => 'Bearer valid-id-token'])
            ->assertOk()
            ->assertJsonPath('status', 'ok');
    }

    public function test_customer_cannot_pay_another_customers_shipment(): void
    {
        $this->mock(FirebaseTokenVerifier::class, function ($mock) {
            $mock->shouldReceive('uidFromToken')->once()->with('valid-id-token')->andReturn('customer-uid');
        });
        $this->mock(FirestoreRestClient::class, function ($mock) {
            $mock->shouldReceive('getDocument')
                ->once()
                ->with('users', 'customer-uid')
                ->andReturn(['id' => 'customer-uid', 'role' => 'customer']);
            $mock->shouldReceive('getDocument')
                ->once()
                ->with('shipments', 'shipment-1')
                ->andReturn([
                    'id' => 'shipment-1',
                    'customerUid' => 'another-customer-uid',
                    'appData' => [],
                ]);
            $mock->shouldNotReceive('patchDocument');
        });

        $this->patchJson('/api/shipments/shipment-1/payment', [
            'financials' => ['paymentStatus' => 'PAID'],
        ], ['Authorization' => 'Bearer valid-id-token'])
            ->assertForbidden()
            ->assertJsonPath('message', 'Customers can only settle their own shipments.');
    }
}
