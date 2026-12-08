# CargoTrace Laravel API and demo UI

This repository contains the Laravel 12 backend and its bundled CargoTrace demo dashboard. The live API now uses Laravel accounts and a MySQL database. The separate React application published on GitHub Pages is not part of this repository and must be updated to use the Laravel API before it can use this authentication system.

## Database and authentication

- MySQL stores users, roles, shipments, and Sanctum personal access tokens.
- Users can self-register as customers. Public registration cannot assign operator or admin privileges.
- Promote trusted staff from the server with `php artisan users:set-role user@example.com operator` or `php artisan users:set-role user@example.com admin`.
- Bearer tokens expire after seven days by default (`SANCTUM_TOKEN_EXPIRATION=10080`) and are revoked by `POST /api/logout`.
- The shipment data payload is stored as JSON while customer ownership, shipment number, and status are indexed relational columns.
- This setup starts with an empty database. It does not import the previous Firestore data.

The bundled Laravel dashboard supports both live MySQL-backed accounts and a clearly labelled local demo. The GitHub Pages frontend remains unchanged and is not compatible with the new Laravel login until its source project is updated.

## Local development

1. Use PHP 8.2+ with `pdo_mysql` enabled and Composer.
2. Run `composer install` and copy `.env.example` to `.env`.
3. Configure MySQL connection values in `.env` (`DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD`). SQLite remains available for local experimentation.
4. Generate the application key with `php artisan key:generate`.
5. Create the empty MySQL database, then run `php artisan migrate`.
6. Start the server with `php artisan serve --host=127.0.0.1 --port=8000`.
7. Check `http://127.0.0.1:8000/api/health`; a healthy response includes `"database":"connected"`.

Tests use an isolated in-memory SQLite database:

```powershell
php artisan test
```

## Hosting

The Docker image installs the MySQL PDO driver. Choose a hosting provider that supports Docker/PHP 8.2+ and configure a reachable MySQL 8 database. Set these values in the provider's protected environment-variable settings, not in Git or chat:

- `APP_ENV=production`, `APP_DEBUG=false`, `APP_KEY` (generate with `php artisan key:generate --show`), and `APP_URL`.
- `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT=3306`, `DB_DATABASE`, `DB_USERNAME`, and `DB_PASSWORD`.
- `CORS_ALLOWED_ORIGINS` set to the exact browser frontend origin(s), comma-separated.
- `SANCTUM_TOKEN_EXPIRATION=10080` (optional; values are minutes).

The container entrypoint runs `php artisan migrate --force` before serving traffic, so configure all database variables before the first deployment. Configure the health check to `GET /api/health`. Do not rely on the container's local filesystem for persistent database storage. The included `render.yaml` expects an externally hosted MySQL instance and requires its `DB_*` values to be configured before startup.

No hosting provider or account is connected in this workspace, so deployment has not been performed.

## API

- `GET /api/health` — application and database readiness.
- `POST /api/register` — create a customer account (`name`, optional `company_name`, `email`, `password`, `password_confirmation`).
- `POST /api/login` — return a Sanctum bearer token.
- `POST /api/logout` — revoke the current token.
- `GET /api/me` — authenticated account and role.
- `GET /api/shipments` — authenticated; customers see only their own shipments.
- `POST /api/shipments` — operator/admin only; `customer_email` must belong to a registered customer.
- `PATCH /api/shipments/{id}` — operator/admin only.
- `PATCH /api/shipments/{id}/payment` — authenticated; customers may update only their own shipment. This records a simulated settlement status and does not process a payment.

Send the token as `Authorization: Bearer <token>`. Public registration always creates a customer; assign staff roles only through the server-side Artisan command.
