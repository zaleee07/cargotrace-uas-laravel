<?php

use App\Http\Controllers\ShipmentController;
use App\Http\Middleware\FirebaseAuthenticate;
use App\Http\Middleware\RequireStaffRole;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));

Route::middleware(FirebaseAuthenticate::class)->group(function () {
    Route::get('/me', function (Request $request) {
        $profile = $request->attributes->get('firebase_profile', []);

        return response()->json([
            'profile' => [
                'uid' => $request->attributes->get('firebase_uid'),
                'name' => $profile['name'] ?? '',
                'email' => $profile['email'] ?? '',
                'companyName' => $profile['companyName'] ?? '',
                'role' => $profile['role'],
            ],
        ]);
    });

    Route::get('/shipments', [ShipmentController::class, 'index']);
    Route::patch('/shipments/{id}/payment', [ShipmentController::class, 'updatePayment']);

    Route::middleware(RequireStaffRole::class)->group(function () {
        Route::post('/shipments', [ShipmentController::class, 'store']);
        Route::patch('/shipments/{id}', [ShipmentController::class, 'update']);
    });
});
