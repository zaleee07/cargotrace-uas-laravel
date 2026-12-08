<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\ShipmentController;
use App\Http\Middleware\RequireStaffRole;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    DB::select('SELECT 1');

    return response()->json(['status' => 'ok', 'database' => 'connected']);
});

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:5,1');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/shipments', [ShipmentController::class, 'index']);
    Route::patch('/shipments/{id}/payment', [ShipmentController::class, 'updatePayment']);

    Route::middleware(RequireStaffRole::class)->group(function () {
        Route::post('/shipments', [ShipmentController::class, 'store']);
        Route::patch('/shipments/{id}', [ShipmentController::class, 'update']);
    });
});
