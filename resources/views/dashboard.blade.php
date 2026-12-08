<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0b1220">
    <title>CargoTrace | Laravel Console</title>
    <style>
        :root {
            color-scheme: dark;
            font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            background: #0b1220;
            color: #e5edf8;
            font-synthesis: none;
            text-rendering: optimizeLegibility;
        }

        * { box-sizing: border-box; }

        body {
            margin: 0;
            min-width: 320px;
            min-height: 100vh;
            background:
                radial-gradient(ellipse at 82% 0%, rgba(14, 165, 233, .12), transparent 34rem),
                #0b1220;
        }

        a { color: inherit; }

        .shell { max-width: 1120px; margin: 0 auto; padding: 28px 24px 56px; }

        .topbar, .brand, .live, .section-heading, .endpoint, .endpoint-meta, .footer {
            display: flex;
            align-items: center;
        }

        .topbar { justify-content: space-between; gap: 20px; }
        .brand { gap: 12px; text-decoration: none; }

        .brand-mark {
            display: grid;
            width: 42px;
            height: 42px;
            place-items: center;
            border: 1px solid rgba(56, 189, 248, .35);
            border-radius: 13px;
            background: rgba(14, 165, 233, .12);
            color: #7dd3fc;
            font-size: 19px;
            font-weight: 800;
        }

        .brand-name { font-size: 16px; font-weight: 750; letter-spacing: .02em; }
        .brand-subtitle { margin-top: 3px; color: #8493a8; font-size: 11px; letter-spacing: .12em; text-transform: uppercase; }

        .live {
            gap: 9px;
            padding: 9px 13px;
            border: 1px solid #25334a;
            border-radius: 999px;
            background: rgba(15, 23, 42, .75);
            color: #a9bad0;
            font-size: 12px;
        }

        .live-dot { width: 8px; height: 8px; border-radius: 50%; background: #64748b; }
        .live[data-state="online"] .live-dot { background: #34d399; box-shadow: 0 0 12px rgba(52, 211, 153, .7); }
        .live[data-state="offline"] .live-dot { background: #fb7185; }

        .hero { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 48px; align-items: center; padding: 76px 0 58px; }
        .eyebrow { color: #38bdf8; font-size: 12px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
        h1 { max-width: 670px; margin: 16px 0; font-size: clamp(38px, 6vw, 64px); line-height: 1.04; letter-spacing: -.055em; }
        h1 span { color: #7dd3fc; }
        .intro { max-width: 600px; margin: 0; color: #9aabc1; font-size: 16px; line-height: 1.75; }

        .health-card {
            padding: 23px;
            border: 1px solid #25354c;
            border-radius: 20px;
            background: linear-gradient(145deg, rgba(20, 34, 54, .96), rgba(13, 23, 39, .96));
            box-shadow: 0 22px 70px rgba(0, 0, 0, .2);
        }

        .card-label { color: #91a4bc; font-size: 12px; font-weight: 650; letter-spacing: .1em; text-transform: uppercase; }
        .health-value { margin: 18px 0 6px; font-size: 26px; font-weight: 750; }
        .health-detail { min-height: 40px; margin: 0; color: #91a4bc; font-size: 13px; line-height: 1.55; }

        .check-button {
            width: 100%;
            margin-top: 20px;
            padding: 11px 14px;
            border: 1px solid #1689b6;
            border-radius: 10px;
            background: #0c6386;
            color: white;
            font: inherit;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
        }

        .check-button:hover { background: #08749e; }
        .check-button:disabled { cursor: wait; opacity: .7; }

        .section-heading { justify-content: space-between; gap: 16px; margin: 0 0 17px; }
        h2 { margin: 0; font-size: 20px; letter-spacing: -.02em; }
        .section-note { color: #8092aa; font-size: 12px; }

        .endpoint-list { overflow: hidden; border: 1px solid #223149; border-radius: 16px; background: rgba(15, 24, 40, .78); }
        .endpoint { justify-content: space-between; gap: 20px; padding: 18px 20px; border-bottom: 1px solid #223149; }
        .endpoint:last-child { border-bottom: 0; }
        .endpoint-info { min-width: 0; }
        .endpoint-title { font-size: 14px; font-weight: 700; }
        .endpoint-description { margin-top: 5px; color: #899bb1; font-size: 12px; line-height: 1.5; }
        .endpoint-meta { flex: 0 0 auto; gap: 10px; }
        code { color: #c4d2e3; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }

        .method {
            min-width: 54px;
            padding: 5px 7px;
            border-radius: 6px;
            background: rgba(52, 211, 153, .1);
            color: #6ee7b7;
            text-align: center;
            font-size: 10px;
            font-weight: 800;
            letter-spacing: .06em;
        }

        .method.post, .method.patch { background: rgba(251, 191, 36, .1); color: #fcd34d; }

        .notice {
            display: flex;
            gap: 12px;
            margin-top: 20px;
            padding: 16px 18px;
            border: 1px solid rgba(245, 158, 11, .23);
            border-radius: 12px;
            background: rgba(245, 158, 11, .06);
            color: #d7c59f;
            font-size: 12px;
            line-height: 1.65;
        }

        .notice strong { color: #f4d28b; }
        .footer { justify-content: space-between; gap: 16px; margin-top: 36px; color: #718198; font-size: 11px; }
        .footer a { color: #8da3bc; text-decoration: none; }
        .footer a:hover { color: #7dd3fc; }

        @media (max-width: 760px) {
            .shell { padding: 20px 16px 40px; }
            .hero { grid-template-columns: 1fr; gap: 28px; padding: 58px 0 42px; }
            .health-card { max-width: none; }
        }

        @media (max-width: 520px) {
            .topbar { align-items: flex-start; }
            .live { padding: 8px 10px; font-size: 11px; }
            .endpoint { align-items: flex-start; flex-direction: column; gap: 10px; padding: 16px; }
            .section-heading { align-items: flex-start; flex-direction: column; gap: 7px; }
            .footer { align-items: flex-start; flex-direction: column; }
        }
    </style>
</head>
<body>
    <main class="shell">
        <header class="topbar">
            <a class="brand" href="/" aria-label="CargoTrace home">
                <span class="brand-mark" aria-hidden="true">C</span>
                <span>
                    <span class="brand-name">CargoTrace</span>
                    <span class="brand-subtitle" style="display:block">Laravel API Console</span>
                </span>
            </a>
            <div class="live" id="connection-badge" data-state="checking" role="status" aria-live="polite">
                <span class="live-dot" aria-hidden="true"></span>
                <span id="connection-label">Checking API</span>
            </div>
        </header>

        <section class="hero" aria-labelledby="page-title">
            <div>
                <div class="eyebrow">Shipment visibility · Backend console</div>
                <h1 id="page-title">Your cargo,<br><span>in clear view.</span></h1>
                <p class="intro">
                    CargoTrace Laravel API is running independently from the existing frontend.
                    Use this console to verify the service and see which shipment endpoints are available.
                </p>
            </div>

            <section class="health-card" aria-labelledby="health-heading">
                <div class="card-label" id="health-heading">API Connection</div>
                <div class="health-value" id="health-value">Checking…</div>
                <p class="health-detail" id="health-detail">Contacting the public health endpoint.</p>
                <button class="check-button" id="check-button" type="button">Check connection</button>
            </section>
        </section>

        <section aria-labelledby="endpoints-heading">
            <div class="section-heading">
                <h2 id="endpoints-heading">Available API routes</h2>
                <span class="section-note">Protected routes require a Firebase bearer token.</span>
            </div>

            <div class="endpoint-list">
                <div class="endpoint">
                    <div class="endpoint-info">
                        <div class="endpoint-title">Service health</div>
                        <div class="endpoint-description">Public check that the Laravel service is responding.</div>
                    </div>
                    <div class="endpoint-meta"><span class="method">GET</span><code>/api/health</code></div>
                </div>
                <div class="endpoint">
                    <div class="endpoint-info">
                        <div class="endpoint-title">List shipments</div>
                        <div class="endpoint-description">Returns shipment records for an authenticated Firebase user.</div>
                    </div>
                    <div class="endpoint-meta"><span class="method">GET</span><code>/api/shipments</code></div>
                </div>
                <div class="endpoint">
                    <div class="endpoint-info">
                        <div class="endpoint-title">Create or update shipments</div>
                        <div class="endpoint-description">Write operations are limited to users with an operator or admin role.</div>
                    </div>
                    <div class="endpoint-meta"><span class="method post">POST / PATCH</span><code>/api/shipments</code></div>
                </div>
            </div>

            <aside class="notice">
                <span aria-hidden="true">!</span>
                <span><strong>Authentication required.</strong> Shipment data is not shown on this public console. Sign-in and Firebase credentials must be configured before authenticated shipment operations can work.</span>
            </aside>
        </section>

        <footer class="footer">
            <span>CargoTrace · Laravel service</span>
            <a href="/api/health">Open health endpoint</a>
        </footer>
    </main>

    <script>
        const badge = document.getElementById('connection-badge');
        const label = document.getElementById('connection-label');
        const value = document.getElementById('health-value');
        const detail = document.getElementById('health-detail');
        const button = document.getElementById('check-button');

        async function checkConnection() {
            badge.dataset.state = 'checking';
            label.textContent = 'Checking API';
            value.textContent = 'Checking…';
            detail.textContent = 'Contacting the public health endpoint.';
            button.disabled = true;

            try {
                const response = await fetch('/api/health', {
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                });

                if (!response.ok) {
                    throw new Error(`Health endpoint returned HTTP ${response.status}.`);
                }

                const health = await response.json();

                if (health.status !== 'ok') {
                    throw new Error('Health endpoint returned an unexpected response.');
                }

                badge.dataset.state = 'online';
                label.textContent = 'Service online';
                value.textContent = 'Connected';
                detail.textContent = 'The Laravel API is responding normally.';
            } catch (error) {
                badge.dataset.state = 'offline';
                label.textContent = 'Service unavailable';
                value.textContent = 'Connection failed';
                detail.textContent = error instanceof Error ? error.message : 'Could not verify the API connection.';
            } finally {
                button.disabled = false;
            }
        }

        button.addEventListener('click', checkConnection);
        checkConnection();
    </script>
</body>
</html>
