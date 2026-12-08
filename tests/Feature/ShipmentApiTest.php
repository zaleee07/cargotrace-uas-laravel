<?php

namespace Tests\Feature;

use App\Models\Shipment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Tests\TestCase;

class ShipmentApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_creates_a_customer_and_issues_a_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Demo Customer',
            'company_name' => 'Cargo Co.',
            'email' => 'CUSTOMER@example.com',
            'password' => 'password-123',
            'password_confirmation' => 'password-123',
            'role' => 'admin',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.email', 'customer@example.com')
            ->assertJsonPath('user.company_name', 'Cargo Co.')
            ->assertJsonPath('user.role', 'customer')
            ->assertJsonStructure(['token']);

        $this->assertDatabaseHas('users', [
            'email' => 'customer@example.com',
            'role' => 'customer',
        ]);
        $storedPassword = User::where('email', 'customer@example.com')->value('password');
        $this->assertNotSame('password-123', $storedPassword);
        $this->assertTrue(Hash::check('password-123', $storedPassword));
    }

    public function test_login_returns_a_token_and_token_can_access_profile(): void
    {
        $user = User::create([
            'name' => 'Demo Customer',
            'email' => 'customer@example.com',
            'password' => 'password-123',
            'role' => 'customer',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'CUSTOMER@example.com',
            'password' => 'password-123',
        ])->assertOk()->assertJsonPath('user.role', 'customer');

        $this->getJson('/api/me', [
            'Authorization' => 'Bearer '.$response->json('token'),
        ])->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonPath('user.email', 'customer@example.com');
    }

    public function test_invalid_login_is_rejected_without_disclosing_account_state(): void
    {
        $this->postJson('/api/login', [
            'email' => 'missing@example.com',
            'password' => 'incorrect',
        ])->assertUnauthorized()
            ->assertJsonPath('message', 'Email atau password tidak sesuai.');
    }

    public function test_protected_shipment_routes_require_a_token(): void
    {
        $this->getJson('/api/shipments')->assertUnauthorized();
    }

    public function test_customers_cannot_create_shipments(): void
    {
        $customer = $this->createUser('customer');

        $this->postJson('/api/shipments', [], $this->authHeaders($customer))
            ->assertForbidden();
    }

    public function test_staff_role_can_only_be_assigned_from_the_server_command(): void
    {
        $customer = $this->createUser('customer');

        $this->artisan('users:set-role', [
            'email' => $customer->email,
            'role' => 'operator',
        ])->assertExitCode(0);

        $this->assertDatabaseHas('users', [
            'id' => $customer->id,
            'role' => 'operator',
        ]);
    }

    public function test_customer_shipment_query_is_scoped_to_their_account(): void
    {
        $customer = $this->createUser('customer');
        $otherCustomer = $this->createUser('customer', 'other@example.com');
        $ownShipment = $this->createShipment($customer);
        $this->createShipment($otherCustomer, 'CT-OTHER');

        $this->getJson('/api/shipments', $this->authHeaders($customer))
            ->assertOk()
            ->assertJsonCount(1, 'shipments')
            ->assertJsonPath('shipments.0.id', $ownShipment->id);
    }

    public function test_operator_can_create_a_shipment_for_a_registered_customer(): void
    {
        $operator = $this->createUser('operator');
        $customer = $this->createUser('customer');

        $this->postJson('/api/shipments', [
            'customer_email' => $customer->email,
            'shipment_number' => 'CT-NEW-001',
            'status' => 'CREATED',
            'cargo_type' => 'Coffee',
        ], $this->authHeaders($operator))
            ->assertCreated()
            ->assertJsonPath('shipment.shipment_number', 'CT-NEW-001')
            ->assertJsonPath('shipment.customer_email', $customer->email)
            ->assertJsonPath('shipment.cargo_type', 'Coffee');

        $this->assertDatabaseHas('shipments', [
            'customer_id' => $customer->id,
            'shipment_number' => 'CT-NEW-001',
            'status' => 'CREATED',
        ]);
    }

    public function test_customer_can_mark_only_their_own_shipment_as_paid(): void
    {
        $customer = $this->createUser('customer');
        $shipment = $this->createShipment($customer);

        $this->patchJson('/api/shipments/'.$shipment->id.'/payment', [
            'financials' => [
                'paymentStatus' => 'PAID',
                'paidAt' => '2026-12-08T12:00:00Z',
                'paymentMethod' => 'SIMULATED',
            ],
        ], $this->authHeaders($customer))
            ->assertOk()
            ->assertJsonPath('status', 'ok');

        $this->assertDatabaseHas('shipments', [
            'id' => $shipment->id,
            'data->financials->paymentStatus' => 'PAID',
        ]);
    }

    public function test_customer_cannot_pay_another_customers_shipment(): void
    {
        $customer = $this->createUser('customer');
        $otherCustomer = $this->createUser('customer', 'other@example.com');
        $shipment = $this->createShipment($otherCustomer);

        $this->patchJson('/api/shipments/'.$shipment->id.'/payment', [
            'financials' => ['paymentStatus' => 'PAID'],
        ], $this->authHeaders($customer))
            ->assertForbidden()
            ->assertJsonPath('message', 'Customers can only settle their own shipments.');

        $this->assertDatabaseHas('shipments', [
            'id' => $shipment->id,
            'data->financials->paymentStatus' => 'UNPAID',
        ]);
    }

    public function test_logout_revokes_the_current_token(): void
    {
        $user = $this->createUser('customer');
        $headers = $this->authHeaders($user);

        $this->postJson('/api/logout', [], $headers)->assertOk();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/me', $headers)->assertUnauthorized();
    }

    public function test_health_endpoint_confirms_database_connectivity(): void
    {
        $this->getJson('/api/health')
            ->assertOk()
            ->assertJsonPath('status', 'ok')
            ->assertJsonPath('database', 'connected');
    }

    private function createUser(string $role, ?string $email = null): User
    {
        static $sequence = 0;
        $sequence++;
        $email ??= Str::lower($role).$sequence.'@example.com';

        return User::create([
            'name' => ucfirst($role).' '.(string) $sequence,
            'email' => $email,
            'password' => 'password-123',
            'role' => $role,
        ]);
    }

    private function createShipment(User $customer, string $number = 'CT-TEST-001'): Shipment
    {
        return Shipment::create([
            'customer_id' => $customer->id,
            'shipment_number' => $number,
            'status' => 'CREATED',
            'data' => [
                'customer_email' => $customer->email,
                'financials' => ['paymentStatus' => 'UNPAID'],
            ],
        ]);
    }

    private function authHeaders(User $user): array
    {
        return ['Authorization' => 'Bearer '.$user->createToken('test')->plainTextToken];
    }
}
