<?php

use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Support\Facades\Route;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\View\Middleware\ShareErrorsFromSession;

Route::get('/', function () {
    return response()->json([
        'status' => 'ok',
        'health' => '/api/health',
    ]);
})->withoutMiddleware([
    AddQueuedCookiesToResponse::class,
    EncryptCookies::class,
    ShareErrorsFromSession::class,
    StartSession::class,
    ValidateCsrfToken::class,
]);
