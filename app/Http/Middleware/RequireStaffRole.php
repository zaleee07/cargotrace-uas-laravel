<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireStaffRole
{
    public function handle(Request $request, Closure $next): Response
    {
        $profile = $request->attributes->get('firebase_profile', []);

        if (! in_array($profile['role'] ?? null, ['operator', 'admin'], true)) {
            return new JsonResponse(['message' => 'Only operators and admins can perform this action.'], 403);
        }

        return $next($request);
    }
}
