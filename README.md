# CargoTrace Laravel Backend & Demo UI

This is a separate Laravel 12 backend with a role-based business-flow demo UI. It is not the React/Firebase frontend project.

## Separate hosting

- Frontend: `https://zaleee07.github.io/project-uas/` (existing GitHub Pages deployment; unchanged).
- Laravel demo UI and backend API: deployed from this repository on Railway at <https://cargotrace-uas-laravel-production.up.railway.app>.
- Database and identity: Firebase Authentication and Cloud Firestore remain in use.

## Laravel business-flow demo

The Railway root page provides a different presentation of the CargoTrace workflow with Customer, Logistics Operator, and Administrator workspaces. It demonstrates shipment lifecycle transitions, tracking events, exception handling, freight settlement, and an admin audit view.

This UI currently runs in clearly labelled local demo mode. Sample records and demo actions are saved in the current browser's `localStorage`; they are not sent to Firestore, do not process real payments, and do not authenticate a real Firebase user. The Laravel API health check is live, while authenticated shipment API routes remain separate and require Firebase credentials and a bearer token.

Railway builds the Docker image from `Dockerfile` on the `main` branch. Configure these service variables in Railway:

- `APP_KEY`: generate locally with `php artisan key:generate --show`, then add the value directly in Railway. Do not commit or share it.
- `FIREBASE_PROJECT_ID`: `cargotrace-684aa`.
- `FIREBASE_SERVICE_ACCOUNT_JSON_BASE64`: base64-encoded Firebase service-account JSON. The container writes it to a private temporary file at startup and sets `FIREBASE_CREDENTIALS` to that file. Never put the JSON key in Git or Docker images.

In PowerShell, encode the local service-account file with:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("storage\app\firebase-service-account.json"))
```

Copy the result directly into the Railway variable; do not paste it into chat or commit it. The API health endpoint is <https://cargotrace-uas-laravel-production.up.railway.app/api/health>. The existing frontend continues to use Firebase directly until you intentionally configure and redeploy it to call this API.

## Run locally

1. Use PHP 8.2+ and Composer. Enable PHP's `sodium` extension in `php.ini`.
2. From this folder, run `composer install`.
3. Configure the local Firebase service-account path in `.env` and save the private JSON file under `storage/app/`.
4. Start Laravel with `php artisan serve --host=127.0.0.1 --port=8000`.
5. Check <http://127.0.0.1:8000/api/health>.

## API routes

- `GET /api/health`
- `GET /api/shipments`
- `POST /api/shipments` (Operator/Admin)
- `PATCH /api/shipments/{id}` (Operator/Admin)
- `PATCH /api/shipments/{id}/payment` (Operator/Admin)

## Tests

```powershell
php artisan test
```
