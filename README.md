# CargoTrace Laravel Backend & Demo UI

This is a separate Laravel 12 backend with a role-based business-flow demo UI. It is not the React/Firebase frontend project.

## Separate hosting

- Frontend: `https://zaleee07.github.io/project-uas/` (existing GitHub Pages deployment; unchanged).
- Laravel demo UI and backend API: deployed from this repository on Railway at <https://cargotrace-uas-laravel-production.up.railway.app>.
- Database and identity: Firebase Authentication and Cloud Firestore remain in use.

## Laravel business-flow demo

The Railway root page provides a different presentation of the CargoTrace workflow with Customer, Logistics Operator, and Administrator workspaces. It demonstrates shipment lifecycle transitions, tracking events, exception handling, freight settlement, and an admin audit view.

The UI supports two clearly separated modes:

- **Live workspace:** sign in with a Firebase Email/Password account. Shipments load from Firestore through the authenticated Laravel API; staff can create shipments, update milestones, and manage exceptions. Customer accounts only see their own shipments.
- **Local demo:** choose a labelled demo role to use sample records saved in this browser's `localStorage`. Demo changes never reach Firestore.

The billing action records a simulated `PAID` status only; it does not process or transfer money. The server does not currently expose an audit feed, so the live workspace explicitly shows that limitation rather than presenting local actions as server audit history.

Railway builds the Docker image from `Dockerfile` on the `main` branch. Configure these service variables in Railway:

- `APP_KEY`: generate locally with `php artisan key:generate --show`, then add the value directly in Railway. Do not commit or share it.
- `FIREBASE_PROJECT_ID`: `cargotrace-684aa`.
- `FIREBASE_WEB_API_KEY`: Firebase project's public Web API key. It is used by the sign-in form and is not a service-account credential.
- `FIREBASE_SERVICE_ACCOUNT_JSON_BASE64`: base64-encoded Firebase service-account JSON. The container writes it to a private temporary file at startup and sets `FIREBASE_CREDENTIALS` to that file. Never put the JSON key in Git or Docker images.

Enable Email/Password in Firebase Authentication and create user profiles in the `users/{uid}` collection with a `customer`, `operator`, or `admin` role. New customer accounts can be registered through the existing CargoTrace portal linked from the sign-in page. Staff roles must only be granted by an administrator. Add all private credentials directly in Railway Variables; never send them in chat or commit them.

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
- `GET /api/me` (authenticated Firebase profile)
- `GET /api/shipments`
- `POST /api/shipments` (Operator/Admin)
- `PATCH /api/shipments/{id}` (Operator/Admin)
- `PATCH /api/shipments/{id}/payment` (authenticated; customers are restricted to their own shipments)

## Tests

```powershell
php artisan test
```
