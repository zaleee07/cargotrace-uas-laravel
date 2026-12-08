<?php

use App\Http\Controllers\ShipmentController;
use App\Http\Middleware\FirebaseAuthenticate;
use App\Http\Middleware\RequireStaffRole;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok']));

Route::middleware(FirebaseAuthenticate::class)->group(function () {
    Route::get('/shipments', [ShipmentController::class, 'index']);

    Route::middleware(RequireStaffRole::class)->group(function () {
        Route::post('/shipments', [ShipmentController::class, 'store']);
        Route::patch('/shipments/{id}', [ShipmentController::class, 'update']);
        Route::patch('/shipments/{id}/payment', [ShipmentController::class, 'updatePayment']);
    });
});
