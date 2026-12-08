#!/bin/sh
set -eu

if [ -n "${FIREBASE_SERVICE_ACCOUNT_JSON_BASE64:-}" ]; then
    firebase_credentials_path=/tmp/firebase-service-account.json
    umask 077
    printf '%s' "$FIREBASE_SERVICE_ACCOUNT_JSON_BASE64" | base64 -d > "$firebase_credentials_path"
    export FIREBASE_CREDENTIALS="$firebase_credentials_path"
fi

php artisan config:cache
exec php artisan serve --host=0.0.0.0 --port="${PORT:-10000}"
