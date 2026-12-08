<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f5f7fa">
    <title>CargoTrace | Shipment Operations</title>
    <link rel="stylesheet" href="{{ asset('css/cargotrace-demo.css') }}">
</head>
<body>
    <div id="app" data-firebase-api-key="{{ config('services.firebase.web_api_key') }}"></div>
    <div class="api-indicator" id="api-indicator" data-state="checking" role="status" aria-live="polite">
        <span class="api-indicator-dot" aria-hidden="true"></span>
        <span id="api-indicator-label">Memeriksa API…</span>
    </div>
    <div class="toast-region" id="toast-region" aria-live="polite"></div>
    <script src="{{ asset('js/cargotrace-demo.js') }}" defer></script>
</body>
</html>
