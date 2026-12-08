<?php

namespace App\Http\Controllers;

use App\Models\Shipment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShipmentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Shipment::with('customer:id,name,email')->latest();
        if ($request->user()->role === 'customer') {
            $query->where('customer_id', $request->user()->id);
        }

        return response()->json([
            'shipments' => $query->get()->map(fn (Shipment $shipment) => $this->presentShipment($shipment)),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_email' => ['required', 'email', 'max:254'],
            'shipment_number' => ['required', 'string', 'max:120'],
            'status' => ['required', 'string', 'max:50'],
        ]);
        $customerEmail = mb_strtolower(trim($validated['customer_email']));
        $customer = User::where('email', $customerEmail)->where('role', 'customer')->first();

        if ($customer === null) {
            return response()->json(['message' => "Akun customer dengan email {$customerEmail} belum terdaftar."], 422);
        }

        $data = $request->all();
        $data['customer_email'] = $customerEmail;
        $shipment = Shipment::create([
            'customer_id' => $customer->id,
            'shipment_number' => $validated['shipment_number'],
            'status' => $validated['status'],
            'data' => $data,
        ]);

        return response()->json(['shipment' => $this->presentShipment($shipment->load('customer:id,name,email'))], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate(['shipment' => ['required', 'array']]);
        $shipment = Shipment::find($id);

        if ($shipment === null) {
            return response()->json(['message' => 'Shipment was not found.'], 404);
        }

        $data = array_replace($shipment->data ?? [], $validated['shipment']);
        $shipment->update([
            'status' => $data['status'] ?? $shipment->status,
            'data' => $data,
        ]);

        return response()->json(['status' => 'ok']);
    }

    public function updatePayment(Request $request, string $id): JsonResponse
    {
        $validated = $request->validate([
            'financials.paymentStatus' => ['required', 'in:PAID'],
            'financials.paidAt' => ['nullable', 'date'],
            'financials.paymentMethod' => ['nullable', 'string', 'max:50'],
            'financials.invoiceNumber' => ['nullable', 'string', 'max:120'],
        ]);
        $shipment = Shipment::find($id);

        if ($shipment === null) {
            return response()->json(['message' => 'Shipment was not found.'], 404);
        }

        if ($request->user()->role === 'customer' && $shipment->customer_id !== $request->user()->id) {
            return response()->json(['message' => 'Customers can only settle their own shipments.'], 403);
        }

        $data = $shipment->data ?? [];
        $data['financials'] = array_merge(
            $data['financials'] ?? [],
            array_filter($validated['financials'], fn ($value) => $value !== null)
        );
        $shipment->update(['data' => $data]);

        return response()->json(['status' => 'ok']);
    }

    private function presentShipment(Shipment $shipment): array
    {
        return [
            ...($shipment->data ?? []),
            'id' => $shipment->id,
            'dbId' => $shipment->id,
            'customer_id' => $shipment->customer_id,
            'customer_email' => $shipment->customer?->email,
            'shipment_number' => $shipment->shipment_number,
            'status' => $shipment->status,
        ];
    }
}
