<?php

namespace App\Services;

use Kreait\Firebase\Contract\Auth;

class FirebaseTokenVerifier
{
    public function __construct(private readonly Auth $auth)
    {
    }

    public function uidFromToken(string $idToken): string
    {
        $uid = $this->auth->verifyIdToken($idToken, true)->claims()->get('sub');

        if (! is_string($uid) || $uid === '') {
            throw new \UnexpectedValueException('Firebase ID token does not contain a user ID.');
        }

        return $uid;
    }
}
