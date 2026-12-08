# CargoTrace Laravel API

This is a separate Laravel 12 backend. It is not inside the React/Firebase project.

## Separate hosting

- Frontend: `https://zaleee07.github.io/project-uas/` (existing GitHub Pages deployment; unchanged).
- Backend API: deployed separately as a Render Web Service from this folder. Render will show the final service URL after deployment; the configured service name is `cargotrace-laravel-api`.
- Database and identity: Firebase Authentication and Cloud Firestore remain in use.

The Laravel folder is currently outside the existing GitHub repository. To deploy it, create a **new GitHub repository** for the contents of this folder, push the Laravel project there, then in Render choose **New → Blueprint** and connect that new repository. Render will read `render.yaml` and build the API with `Dockerfile`. This keeps Laravel deploys and code changes separate from the current GitHub Pages app.

On the Render service's **Environment → Secret Files**, upload the Firebase service-account JSON with the filename `firebase-service-account.json`. The Blueprint points Laravel to `/etc/secrets/firebase-service-account.json`. Never put the JSON key in Git or Docker images.

After deployment, verify `https://<your-render-service>.onrender.com/api/health`. The API has its own URL; the existing frontend continues to use Firebase directly until you intentionally configure and redeploy it to call this API.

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
