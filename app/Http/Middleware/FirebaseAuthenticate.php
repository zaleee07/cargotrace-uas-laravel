<?php

namespace App\Http\Middleware;

use App\Services\FirebaseTokenVerifier;
use App\Services\FirestoreRestClient;
use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Kreait\Firebase\Exception\Auth\FailedToVerifyToken;
use Kreait\Firebase\Exception\Auth\RevokedIdToken;
use Symfony\Component\HttpFoundation\Response;

class FirebaseAuthenticate
{
    public function handle(Request $request, Closure $next): Response
    {
        $idToken = $request->bearerToken();

        if (! $idToken) {
            return new JsonResponse(['message' => 'Firebase bearer token is required.'], 401);
        }

        try {
            $uid = app(FirebaseTokenVerifier::class)->uidFromToken($idToken);
        } catch (FailedToVerifyToken|RevokedIdToken) {
            return new JsonResponse(['message' => 'Firebase ID token is invalid or expired.'], 401);
        }

        $profile = app(FirestoreRestClient::class)->getDocument('users', $uid);

        if ($profile === null) {
            return new JsonResponse(['message' => 'CargoTrace user profile was not found.'], 403);
        }

        if (! in_array($profile['role'] ?? null, ['customer', 'operator', 'admin'], true)) {
            return new JsonResponse(['message' => 'CargoTrace user profile has an invalid role.'], 403);
        }

        $request->attributes->set('firebase_uid', $uid);
        $request->attributes->set('firebase_profile', $profile);

        return $next($request);
    }
}
