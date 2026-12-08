(function () {
    const STORAGE_KEY = 'cargotrace-laravel-demo-v1';
    const STATUSES = ['CREATED', 'BOOKED', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED'];
    const STATUS_LABELS = {
        CREATED: 'Created',
        BOOKED: 'Booked',
        PICKED_UP: 'Picked up',
        IN_TRANSIT: 'In transit',
        DELIVERED: 'Delivered',
    };
    const ROLES = {
        admin: { label: 'Administrator', name: 'Alex Morgan', initials: 'AM' },
        operator: { label: 'Logistics Operator', name: 'Rani Pratama', initials: 'RP' },
        customer: { label: 'Customer / Consignee', name: 'Nadia Putri', initials: 'NP' },
    };
    const NAVIGATION = [
        { id: 'overview', label: 'Overview', glyph: '▦', roles: ['admin', 'operator', 'customer'] },
        { id: 'shipments', label: 'Shipment directory', glyph: '▤', roles: ['admin', 'operator', 'customer'] },
        { id: 'tracking', label: 'Live tracking', glyph: '⌖', roles: ['admin', 'operator', 'customer'] },
        { id: 'exceptions', label: 'Exception center', glyph: '△', roles: ['admin', 'operator', 'customer'] },
        { id: 'billing', label: 'Billing & settlement', glyph: '＄', roles: ['admin', 'operator', 'customer'] },
        { id: 'audit', label: 'Audit trail', glyph: '≋', roles: ['admin'] },
    ];
    const SEED_STATE = {
        shipments: [
            {
                id: 'CT-2026-041',
                shipment_number: 'CT-2026-041',
                customer: 'PT Agromakmur Sentosa',
                customer_email: 'nadia@agromakmur.example',
                commodity: 'Arabica coffee beans',
                quantity: '18 pallets · 12,400 kg',
                origin: 'Surabaya, Indonesia',
                destination: 'Fremantle, Australia',
                carrier: 'Meridian Ocean Lines',
                vessel: 'MV Southern Cross',
                status: 'IN_TRANSIT',
                eta: '18 Dec 2026',
                delay_hours: 3,
                currency: 'AUD',
                amount: 4820,
                payment_status: 'UNPAID',
                events: [
                    { status: 'CREATED', location: 'Surabaya', description: 'Consignment created by logistics operator.', time: '10 Dec 2026 · 08:15' },
                    { status: 'BOOKED', location: 'Tanjung Perak Port', description: 'Vessel space confirmed; export documents received.', time: '11 Dec 2026 · 14:30' },
                    { status: 'PICKED_UP', location: 'Tanjung Perak Port', description: 'Cargo gate-in complete and loaded for departure.', time: '12 Dec 2026 · 06:45' },
                    { status: 'IN_TRANSIT', location: 'Indian Ocean', description: 'Vessel departed for Fremantle. Position updated.', time: '13 Dec 2026 · 10:20' },
                ],
                exceptions: [
                    { id: 'EX-041', type: 'DOCUMENTATION_ISSUE', description: 'Fumigation certificate is awaiting final review.', severity: 'MEDIUM', status: 'OPEN', created: '13 Dec 2026 · 11:10' },
                ],
            },
            {
                id: 'CT-2026-038',
                shipment_number: 'CT-2026-038',
                customer: 'PT Agromakmur Sentosa',
                customer_email: 'nadia@agromakmur.example',
                commodity: 'Cocoa powder',
                quantity: '10 pallets · 7,800 kg',
                origin: 'Tanjung Priok, Indonesia',
                destination: 'Melbourne, Australia',
                carrier: 'HarborLink Shipping',
                vessel: 'MV Coral Bay',
                status: 'BOOKED',
                eta: '24 Dec 2026',
                delay_hours: 0,
                currency: 'AUD',
                amount: 3650,
                payment_status: 'PAID',
                events: [
                    { status: 'CREATED', location: 'Jakarta', description: 'Consignment created and assigned to customer.', time: '09 Dec 2026 · 09:00' },
                    { status: 'BOOKED', location: 'Tanjung Priok Port', description: 'Booking confirmed for the next sailing.', time: '10 Dec 2026 · 15:40' },
                ],
                exceptions: [],
            },
            {
                id: 'CT-2026-027',
                shipment_number: 'CT-2026-027',
                customer: 'Borneo Timber Exports',
                customer_email: 'ops@borneotimber.example',
                commodity: 'Certified timber panels',
                quantity: '2 containers · 21,000 kg',
                origin: 'Singapore',
                destination: 'Swanson Dock, Australia',
                carrier: 'Meridian Ocean Lines',
                vessel: 'MV Ocean Pioneer',
                status: 'DELIVERED',
                eta: '12 Dec 2026',
                delay_hours: 0,
                currency: 'AUD',
                amount: 7290,
                payment_status: 'PAID',
                events: [
                    { status: 'CREATED', location: 'Singapore', description: 'Export order received.', time: '02 Dec 2026 · 08:00' },
                    { status: 'BOOKED', location: 'Port of Singapore', description: 'Booking confirmed.', time: '03 Dec 2026 · 12:00' },
                    { status: 'PICKED_UP', location: 'Port of Singapore', description: 'Container loaded aboard MV Ocean Pioneer.', time: '04 Dec 2026 · 09:20' },
                    { status: 'IN_TRANSIT', location: 'Bass Strait', description: 'Vessel entered Australian waters.', time: '10 Dec 2026 · 18:25' },
                    { status: 'DELIVERED', location: 'Swanson Dock', description: 'Cargo released to consignee.', time: '12 Dec 2026 · 11:35' },
                ],
                exceptions: [
                    { id: 'EX-027', type: 'WEATHER_DELAY', description: 'Sailing slowed due to rough sea conditions; resolved at arrival.', severity: 'LOW', status: 'RESOLVED', created: '10 Dec 2026 · 18:30' },
                ],
            },
            {
                id: 'CT-2026-044',
                shipment_number: 'CT-2026-044',
                customer: 'Southern Harvest Foods',
                customer_email: 'logistics@southernharvest.example',
                commodity: 'Coconut sugar',
                quantity: '14 pallets · 9,200 kg',
                origin: 'Benoa, Indonesia',
                destination: 'Fremantle, Australia',
                carrier: 'Pacific Gate Cargo',
                vessel: 'MV Island Trader',
                status: 'PICKED_UP',
                eta: '27 Dec 2026',
                delay_hours: 0,
                currency: 'AUD',
                amount: 4180,
                payment_status: 'UNPAID',
                events: [
                    { status: 'CREATED', location: 'Benoa', description: 'Consignment created by the operator.', time: '11 Dec 2026 · 07:25' },
                    { status: 'BOOKED', location: 'Benoa Port', description: 'Vessel booking and customs slot confirmed.', time: '12 Dec 2026 · 16:00' },
                    { status: 'PICKED_UP', location: 'Benoa Port', description: 'Cargo accepted at terminal.', time: '13 Dec 2026 · 09:15' },
                ],
                exceptions: [],
            },
        ],
        audit: [
            { action: 'Shipment status updated', target: 'CT-2026-041', actor: 'Rani Pratama', time: '13 Dec 2026 · 10:20' },
            { action: 'Exception reported', target: 'EX-041', actor: 'Rani Pratama', time: '13 Dec 2026 · 11:10' },
            { action: 'Freight payment received', target: 'CT-2026-038', actor: 'Nadia Putri', time: '11 Dec 2026 · 08:45' },
        ],
    };

    const app = document.getElementById('app');
    let activeRole = null;
    let activeUser = null;
    let dataMode = 'demo';
    let apiToken = null;
    let registrationMode = false;
    let activeView = 'overview';
    let selectedShipmentId = 'CT-2026-041';
    let searchQuery = '';
    let statusFilter = 'ALL';
    let modal = null;
    let drawerOpen = false;
    let toastTimer = null;
    let state = loadState();

    function cloneSeed() {
        return JSON.parse(JSON.stringify(SEED_STATE));
    }

    function loadState() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (!stored) return cloneSeed();
            const parsed = JSON.parse(stored);
            if (!parsed || !Array.isArray(parsed.shipments) || !Array.isArray(parsed.audit)) return cloneSeed();
            return parsed;
        } catch (error) {
            console.error('Unable to load CargoTrace demo state.', error);
            return cloneSeed();
        }
    }

    function persistState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
            return true;
        } catch (error) {
            console.error('Unable to save CargoTrace demo state.', error);
            showToast('Browser storage is unavailable. This change may not remain after reloading.', true);
            return false;
        }
    }

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
        })[character]);
    }

    function routeName(value) {
        if (typeof value === 'string') return value;
        if (value && typeof value === 'object') {
            return [value.name || value.portName || value.port || value.code, value.city, value.country]
                .filter(Boolean)
                .join(', ');
        }
        return '';
    }

    function dateLabel(value) {
        if (!value) return 'Pending';
        const parsed = new Date(String(value).replace(' ', 'T'));
        if (Number.isNaN(parsed.getTime())) return String(value);
        return parsed.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    function normalizeShipment(record) {
        const financials = record.financials || {};
        const events = Array.isArray(record.tracking_events)
            ? record.tracking_events
            : Array.isArray(record.trackingEvents)
                ? record.trackingEvents
                : Array.isArray(record.events)
                    ? record.events
                    : [];
        const exceptions = Array.isArray(record.exceptions) ? record.exceptions : [];
        const weight = record.weight_kg ? `${Number(record.weight_kg).toLocaleString('id-ID')} kg` : '';
        const volume = record.volume_cbm ? `${Number(record.volume_cbm).toLocaleString('id-ID')} m³` : '';

        return {
            ...record,
            id: record.id || record.dbId || record.shipment_number,
            dbId: record.dbId || record.id,
            shipment_number: record.shipment_number || record.shipmentNumber || record.id,
            customer: record.customer_name || record.customer || record.customer_email || 'Customer',
            customer_email: record.customer_email || record.customerEmail || '',
            commodity: record.cargo_type || record.commodity || 'General cargo',
            quantity: record.quantity || [weight, volume].filter(Boolean).join(' · ') || 'Quantity pending',
            origin: routeName(record.origin) || record.origin_name || record.origin_port || 'Origin pending',
            destination: routeName(record.destination) || record.destination_name || record.destination_port || 'Destination pending',
            carrier: record.carrier_name || record.carrier || 'Carrier pending',
            status: record.status || 'CREATED',
            eta: dateLabel(record.estimated_arrival || record.estimatedArrival || record.eta || record.expected_arrival),
            delay_hours: Number(record.delay_hours ?? record.delayHours ?? 0),
            is_delayed: Boolean(record.is_delayed || record.isDelayed),
            currency: financials.currency || record.currency || 'USD',
            amount: Number(financials.totalUsd ?? record.amount ?? 0),
            payment_status: financials.paymentStatus === 'PAID' || record.payment_status === 'PAID' ? 'PAID' : 'UNPAID',
            events: events.map((event) => ({
                ...event,
                status: event.status || 'CREATED',
                location: routeName(event.location) || 'Location unavailable',
                description: event.description || event.desc || event.comment || '',
                time: event.time || event.timestamp || event.created_at || 'Time unavailable',
            })),
            exceptions: exceptions.map((exception) => ({
                ...exception,
                id: exception.id || `EX-${String(Date.now()).slice(-5)}`,
                type: exception.type || 'OPERATIONAL_ISSUE',
                severity: exception.severity || 'MEDIUM',
                status: exception.status || 'OPEN',
                description: exception.description || exception.desc || '',
                created: exception.created || exception.detected_at || exception.created_at || 'Time unavailable',
            })),
        };
    }

    async function apiRequest(path, options = {}) {
        const headers = { Accept: 'application/json' };
        if (apiToken) headers.Authorization = `Bearer ${apiToken}`;
        if (options.body) headers['Content-Type'] = 'application/json';
        const response = await fetch(path, { ...options, headers: { ...headers, ...(options.headers || {}) } });
        let payload;
        try {
            payload = await response.json();
        } catch (error) {
            throw new Error(`The API returned an unreadable response (HTTP ${response.status}).`);
        }
        if (!response.ok) throw new Error(payload.message || `The API request failed (HTTP ${response.status}).`);
        return payload;
    }

    async function loadLiveShipments() {
        const result = await apiRequest('/api/shipments');
        if (!Array.isArray(result.shipments)) throw new Error('The API response did not contain a shipment list.');
        state.shipments = result.shipments.map(normalizeShipment);
        state.audit = [];
    }

    async function saveLiveShipment(shipment) {
        const id = shipment.dbId || shipment.id;
        const payload = {
            ...shipment,
            tracking_events: shipment.events,
            exceptions: shipment.exceptions,
            estimated_arrival: shipment.estimated_arrival || shipment.eta,
            is_delayed: Boolean(shipment.is_delayed || shipment.delay_hours > 0),
        };
        await apiRequest(`/api/shipments/${encodeURIComponent(id)}`, {
            method: 'PATCH',
            body: JSON.stringify({ shipment: payload }),
        });
    }

    async function startLaravelSession(endpoint, credentials) {
        const result = await apiRequest(endpoint, {
            method: 'POST',
            body: JSON.stringify(credentials),
        });
        const profile = result.user;
        if (!profile || !ROLES[profile.role]) {
            throw new Error('Akun belum memiliki role CargoTrace yang valid. Hubungi administrator.');
        }

        apiToken = result.token;
        activeRole = profile.role;
        activeUser = {
            name: profile.name || profile.email,
            email: profile.email,
            initials: (profile.name || profile.email || 'CT').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase(),
        };
        dataMode = 'live';
        try {
            await loadLiveShipments();
        } catch (error) {
            try {
                await apiRequest('/api/logout', { method: 'POST' });
            } catch (revokeError) {
                console.error('Unable to revoke a token after loading the account failed.', revokeError);
            }
            apiToken = null;
            throw error;
        }
        selectedShipmentId = visibleShipments()[0]?.id || '';
        activeView = 'overview';
        render();
    }

    async function signInToLaravel(email, password) {
        await startLaravelSession('/api/login', { email, password });
    }

    async function registerWithLaravel(credentials) {
        await startLaravelSession('/api/register', credentials);
    }

    function visibleShipments() {
        if (dataMode === 'demo' && activeRole === 'customer') {
            return state.shipments.filter((shipment) => shipment.customer_email === 'nadia@agromakmur.example');
        }
        return state.shipments;
    }

    function currentShipment() {
        const shipments = visibleShipments();
        return shipments.find((shipment) => shipment.id === selectedShipmentId) || shipments[0] || null;
    }

    function statusBadge(status) {
        const tone = status === 'DELIVERED' || status === 'PAID' || status === 'RESOLVED'
            ? 'good'
            : status === 'IN_TRANSIT' || status === 'INVESTIGATING'
                ? 'blue'
                : status === 'OPEN' || status === 'UNPAID'
                    ? 'warn'
                    : '';
        return `<span class="badge ${tone}">${escapeHtml(STATUS_LABELS[status] || status.replaceAll('_', ' '))}</span>`;
    }

    function pageHeader(eyebrow, title, description, actions = '') {
        return `
            <header class="page-heading">
                <div>
                    <div class="page-eyebrow">${escapeHtml(eyebrow)}</div>
                    <h1>${escapeHtml(title)}</h1>
                    <p>${escapeHtml(description)}</p>
                </div>
                <div class="heading-actions">${actions}</div>
            </header>`;
    }

    function demoBanner() {
        return dataMode === 'live'
            ? '<div class="demo-banner"><strong>Live MySQL data.</strong> Shipment reads and updates are handled by the authenticated Laravel API.</div>'
            : '<div class="demo-banner"><strong>Interactive demo mode.</strong> Sample shipments and actions are stored only in this browser; no real cargo or payment is changed.</div>';
    }

    function roleSelectPage() {
        const authForm = registrationMode
            ? `
                <form class="live-login-form" data-form="laravel-register">
                    <label class="form-label">Name<input class="text-field" name="name" autocomplete="name" required maxlength="255"></label>
                    <label class="form-label">Company (optional)<input class="text-field" name="company_name" autocomplete="organization" maxlength="255"></label>
                    <label class="form-label">Email<input class="text-field" name="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@company.com"></label>
                    <label class="form-label">Password<input class="text-field" name="password" type="password" autocomplete="new-password" minlength="8" required></label>
                    <label class="form-label">Confirm password<input class="text-field" name="password_confirmation" type="password" autocomplete="new-password" minlength="8" required></label>
                    <button class="button primary live-login-button" type="submit">Create customer account</button>
                    <button class="register-link" type="button" data-action="toggle-auth-mode">Already registered? Sign in</button>
                </form>`
            : `
                <form class="live-login-form" data-form="laravel-login">
                    <label class="form-label">Email<input class="text-field" name="email" type="email" autocomplete="username" required placeholder="you@company.com"></label>
                    <label class="form-label">Password<input class="text-field" name="password" type="password" autocomplete="current-password" required></label>
                    <button class="button primary live-login-button" type="submit">Sign in to live workspace</button>
                    <button class="register-link" type="button" data-action="toggle-auth-mode">New customer? Create an account</button>
                </form>`;

        return `
            <main class="login-page">
                <section class="login-story">
                    <a class="login-brand brand-lockup" href="/" aria-label="CargoTrace home">
                        <span class="brand-symbol">C</span>
                        <span><strong>CargoTrace</strong><small>Maritime operations</small></span>
                    </a>
                    <div>
                        <div class="login-kicker">Southeast Asia → Australia trade lane</div>
                        <h1>Every shipment.<br><span>One clear journey.</span></h1>
                        <p class="login-copy">A role-based operations workspace for shipment visibility, exception handling, freight settlement, and delivery tracking.</p>
                    </div>
                    <div class="login-footnote">Laravel business-flow prototype · Local demo data</div>
                </section>
                <section class="login-panel">
                    <div class="login-content">
                        <div class="login-label">CargoTrace workspace</div>
                        <h2>Sign in to operations</h2>
                        <p>Sign in or create a customer account for live MySQL records, or open a clearly labelled local demo.</p>
                        ${authForm}
                        <div class="login-divider"><span>or explore the demo</span></div>
                        <div class="role-options">
                            <button class="role-option" type="button" data-action="choose-role" data-role="customer">
                                <span class="role-icon">C</span>
                                <span><strong>Demo · Customer / Consignee</strong><small>Track sample cargo, review ETA, and simulate freight payment.</small></span>
                                <span class="role-arrow" aria-hidden="true">›</span>
                            </button>
                            <button class="role-option" type="button" data-action="choose-role" data-role="operator">
                                <span class="role-icon">O</span>
                                <span><strong>Demo · Logistics Operator</strong><small>Create sample consignments, progress status, and manage exceptions.</small></span>
                                <span class="role-arrow" aria-hidden="true">›</span>
                            </button>
                            <button class="role-option" type="button" data-action="choose-role" data-role="admin">
                                <span class="role-icon">A</span>
                                <span><strong>Demo · Administrator</strong><small>Review the sample directory, metrics, and audit trail.</small></span>
                                <span class="role-arrow" aria-hidden="true">›</span>
                            </button>
                        </div>
                        <div class="demo-disclaimer"><strong>Demo only:</strong> choosing a demo role does not sign in to Laravel. Sample data is saved locally in this browser.</div>
                    </div>
                </section>
            </main>`;
    }

    function appShell(content) {
        const role = {
            ...ROLES[activeRole],
            name: activeUser?.name || ROLES[activeRole].name,
            initials: activeUser?.initials || ROLES[activeRole].initials,
        };
        const nav = NAVIGATION.filter((item) => item.roles.includes(activeRole)).map((item) => `
            <button class="nav-item" type="button" data-action="navigate" data-view="${item.id}" aria-current="${activeView === item.id ? 'page' : 'false'}">
                <span class="nav-glyph" aria-hidden="true">${item.glyph}</span>${item.label}
            </button>`).join('');

        return `
            <div class="app-layout">
                <aside class="sidebar ${drawerOpen ? 'open' : ''}" id="sidebar">
                    <a class="brand-lockup" href="/" aria-label="CargoTrace home">
                        <span class="brand-symbol">C</span>
                        <span><strong>CargoTrace</strong><small>Operations workspace</small></span>
                    </a>
                    <div class="workspace-label">Business workflow</div>
                    <nav class="nav-list" aria-label="Main navigation">${nav}</nav>
                    <div class="sidebar-spacer"></div>
                    <div class="demo-state"><strong>${dataMode === 'live' ? 'MySQL connected' : 'Interactive demo'}</strong>${dataMode === 'live' ? 'Live records are scoped to your Laravel account.' : 'Example data is stored in this browser only.'}</div>
                    ${dataMode === 'demo' ? '<button class="sidebar-action" type="button" data-action="reset-demo">↻ Reset demo data</button>' : ''}
                    <button class="sidebar-action" style="margin-top:7px" type="button" data-action="logout">${dataMode === 'live' ? '⇥ Sign out' : '⇥ Switch demo role'}</button>
                </aside>
                <div class="main-column">
                    <header class="topbar">
                        <div class="brand-lockup">
                            <button class="button mobile-menu" type="button" data-action="toggle-drawer" aria-label="Open navigation">☰</button>
                            <div class="crumb"><strong>CargoTrace</strong> &nbsp;/&nbsp; ${escapeHtml(NAVIGATION.find((item) => item.id === activeView)?.label || 'Workspace')}</div>
                        </div>
                        <div class="topbar-actions">
                            <span class="role-chip">${escapeHtml(role.label)}</span>
                            <span class="avatar" aria-label="${escapeHtml(role.name)}">${escapeHtml(role.initials)}</span>
                        </div>
                    </header>
                    <main class="page-content">${demoBanner()}${content}</main>
                </div>
            </div>`;
    }

    function kpi(label, value, note, glyph) {
        return `<div class="metric-card"><div class="metric-top"><span>${escapeHtml(label)}</span><span class="metric-badge">${glyph}</span></div><div class="metric-value">${escapeHtml(value)}</div><div class="metric-foot">${escapeHtml(note)}</div></div>`;
    }

    function shipmentTable(shipments, limit) {
        const rows = (limit ? shipments.slice(0, limit) : shipments).map((shipment) => `
            <tr>
                <td><button class="shipment-link" type="button" data-action="open-tracking" data-id="${escapeHtml(shipment.id)}">${escapeHtml(shipment.shipment_number)}</button><small>${escapeHtml(shipment.customer)}</small></td>
                <td><strong>${escapeHtml(shipment.origin)}</strong><small>to ${escapeHtml(shipment.destination)}</small></td>
                <td>${escapeHtml(shipment.commodity)}</td>
                <td>${statusBadge(shipment.status)}</td>
                <td>${escapeHtml(shipment.eta)}</td>
            </tr>`).join('');
        if (!rows) return '<div class="empty-state"><strong>No shipments found</strong>Try changing the search or status filter.</div>';
        return `<div class="table-wrap"><table><thead><tr><th>Consignment</th><th>Route</th><th>Commodity</th><th>Status</th><th>ETA</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }

    function activityPanel() {
        const records = state.audit.slice(0, 5);
        const content = records.map((entry) => `
            <div class="activity-item"><span class="activity-dot">•</span><div class="activity-copy"><strong>${escapeHtml(entry.action)}</strong> · ${escapeHtml(entry.target)}<small>${escapeHtml(entry.actor)} · ${escapeHtml(entry.time)}</small></div></div>`).join('');
        const note = dataMode === 'live' ? 'The API does not expose a server audit feed yet.' : 'Latest actions in this demo workspace';
        return `<section class="panel"><div class="panel-head"><div><h2>Recent activity</h2><p>${note}</p></div></div><div class="panel-body activity-list">${content || '<div class="empty-state">No recent activity.</div>'}</div></section>`;
    }

    function overviewPage() {
        const shipments = visibleShipments();
        const inTransit = shipments.filter((item) => item.status === 'IN_TRANSIT').length;
        const exceptions = shipments.reduce((count, item) => count + item.exceptions.filter((exception) => exception.status !== 'RESOLVED').length, 0);
        const unpaid = shipments.filter((item) => item.payment_status !== 'PAID').length;
        const actions = (activeRole === 'admin' || activeRole === 'operator')
            ? '<button class="button primary" type="button" data-action="new-shipment">＋ New consignment</button>'
            : '';
        const recent = shipmentTable(shipments, 4);
        const exceptionNote = exceptions ? `${exceptions} need attention` : 'No open exceptions';

        return `
            ${pageHeader('Operations overview', activeRole === 'customer' ? 'Your cargo at a glance' : 'Good day, operations team', 'Monitor shipment progress, upcoming arrivals, exceptions, and freight settlement from one workspace.', actions)}
            <section class="metric-grid">
                ${kpi('Visible consignments', shipments.length, activeRole === 'customer' ? 'Assigned to your company' : 'Across the trade lane', '↗')}
                ${kpi('Currently in transit', inTransit, 'Vessels on active routes', '⌖')}
                ${kpi('Open exceptions', exceptions, exceptionNote, '△')}
                ${kpi('Pending settlement', unpaid, 'Invoices awaiting payment', '＄')}
            </section>
            <div class="content-grid">
                <section class="panel"><div class="panel-head"><div><h2>Recent consignments</h2><p>Shipment lifecycle from booking through delivery</p></div><button class="button small" type="button" data-action="navigate" data-view="shipments">View directory</button></div>${recent}</section>
                ${activityPanel()}
            </div>`;
    }

    function shipmentsPage() {
        const query = searchQuery.trim().toLowerCase();
        const shipments = visibleShipments().filter((shipment) => {
            const matchesQuery = !query || [shipment.shipment_number, shipment.customer, shipment.commodity, shipment.origin, shipment.destination].join(' ').toLowerCase().includes(query);
            const matchesStatus = statusFilter === 'ALL' || shipment.status === statusFilter;
            return matchesQuery && matchesStatus;
        });
        const actions = (activeRole === 'admin' || activeRole === 'operator')
            ? '<button class="button primary" type="button" data-action="new-shipment">＋ New consignment</button>'
            : '';
        return `
            ${pageHeader('Consignment management', 'Shipment directory', 'Search cargo records and review the current lifecycle status for each consignment.', actions)}
            <section class="panel">
                <form class="toolbar" data-form="filters">
                    <input class="field" name="query" type="search" value="${escapeHtml(searchQuery)}" placeholder="Search reference, customer, or cargo" aria-label="Search shipments">
                    <select class="select-field" name="status" aria-label="Filter by status">
                        <option value="ALL" ${statusFilter === 'ALL' ? 'selected' : ''}>All statuses</option>
                        ${STATUSES.map((status) => `<option value="${status}" ${statusFilter === status ? 'selected' : ''}>${STATUS_LABELS[status]}</option>`).join('')}
                    </select>
                    <button class="button" type="submit">Apply filters</button>
                </form>
                ${shipmentTable(shipments)}
            </section>`;
    }

    function progressSteps(status) {
        const currentIndex = STATUSES.indexOf(status);
        return `<div class="progress-track">${STATUSES.map((step, index) => `<div class="progress-step ${index <= currentIndex ? 'done' : ''}">${STATUS_LABELS[step]}</div>`).join('')}</div>`;
    }

    function trackingPage() {
        const shipments = visibleShipments();
        if (!shipments.length) return `${pageHeader('Visibility', 'Live tracking', 'Monitor milestones and arrival estimates for your consignments.')}${emptyPanel('No shipments assigned', 'Shipment records assigned to this customer will appear here.')}`;
        const shipment = currentShipment();
        const choices = shipments.map((item) => `<button class="tracking-choice" type="button" data-action="select-shipment" data-id="${escapeHtml(item.id)}" aria-pressed="${item.id === shipment.id}"><strong>${escapeHtml(item.shipment_number)}</strong><small>${escapeHtml(item.origin)} → ${escapeHtml(item.destination)}</small><small>${escapeHtml(STATUS_LABELS[item.status])} · ETA ${escapeHtml(item.eta)}</small></button>`).join('');
        const timeline = shipment.events.slice().reverse().map((event) => `<div class="timeline-item"><span class="timeline-rail"></span><div class="timeline-copy"><strong>${escapeHtml(STATUS_LABELS[event.status] || event.status)} · ${escapeHtml(event.location)}</strong><p>${escapeHtml(event.description)}</p><small>${escapeHtml(event.time)}</small></div></div>`).join('');
        const advance = (activeRole === 'admin' || activeRole === 'operator') && shipment.status !== 'DELIVERED'
            ? `<button class="button primary" type="button" data-action="advance-status" data-id="${escapeHtml(shipment.id)}">Advance to ${escapeHtml(STATUS_LABELS[STATUSES[STATUSES.indexOf(shipment.status) + 1]])}</button>`
            : '';
        const delay = shipment.delay_hours > 0 ? `<span class="badge warn">${shipment.delay_hours}h delay · ${shipment.delay_hours > 24 ? 'HIGH' : shipment.delay_hours > 6 ? 'MEDIUM' : 'LOW'}</span>` : '<span class="badge good">On schedule</span>';

        return `
            ${pageHeader('Visibility & milestones', 'Live tracking', 'Follow the shipment lifecycle, route, latest checkpoint, and estimated arrival.', advance)}
            <div class="tracking-layout">
                <section class="panel"><div class="panel-head"><div><h2>Your consignments</h2><p>Select a shipment to review its journey</p></div></div><div class="tracking-list">${choices}</div></section>
                <section class="panel">
                    <div class="panel-head"><div><h2>${escapeHtml(shipment.shipment_number)}</h2><p>${escapeHtml(shipment.commodity)} · ${escapeHtml(shipment.quantity)}</p></div>${statusBadge(shipment.status)}</div>
                    <div class="panel-body">
                        <div class="route-strip">
                            <div class="route-port"><strong>${escapeHtml(shipment.origin.split(',')[0])}</strong><small>ORIGIN · ${escapeHtml(shipment.carrier)}</small></div>
                            <div class="route-line" aria-hidden="true"></div>
                            <div class="route-port" style="text-align:right"><strong>${escapeHtml(shipment.destination.split(',')[0])}</strong><small>DESTINATION · ETA ${escapeHtml(shipment.eta)}</small></div>
                        </div>
                        ${progressSteps(shipment.status)}
                        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0 2px"><strong style="font-size:10px">Estimated arrival</strong>${delay}</div>
                        <div class="timeline">${timeline}</div>
                    </div>
                </section>
            </div>`;
    }

    function emptyPanel(title, description) {
        return `<section class="panel"><div class="empty-state"><strong>${escapeHtml(title)}</strong>${escapeHtml(description)}</div></section>`;
    }

    function exceptionsPage() {
        const exceptions = visibleShipments().flatMap((shipment) => shipment.exceptions.map((exception) => ({ ...exception, shipment_number: shipment.shipment_number })));
        const actions = activeRole === 'admin' || activeRole === 'operator'
            ? '<button class="button primary" type="button" data-action="new-exception">＋ Log exception</button>'
            : '';
        if (!exceptions.length) return `${pageHeader('Operational support', 'Exception center', 'Review disruptions and move each case through investigation to resolution.', actions)}${emptyPanel('No exceptions recorded', 'New operational exceptions will appear here.')}`;
        const cards = exceptions.map((exception) => {
            const nextStatus = exception.status === 'OPEN' ? 'INVESTIGATING' : exception.status === 'INVESTIGATING' ? 'RESOLVED' : null;
            const updateButton = nextStatus && (activeRole === 'admin' || activeRole === 'operator')
                ? `<button class="button small" type="button" data-action="advance-exception" data-id="${escapeHtml(exception.id)}">Mark ${escapeHtml(nextStatus.toLowerCase())}</button>`
                : '';
            return `<article class="exception-card"><div><h3>${escapeHtml(exception.type.replaceAll('_', ' '))} · ${escapeHtml(exception.shipment_number)}</h3><p>${escapeHtml(exception.description)}</p><div class="exception-meta">${statusBadge(exception.status)}<span class="badge ${exception.severity === 'HIGH' ? 'bad' : 'warn'}">${escapeHtml(exception.severity)} severity</span><span class="badge">${escapeHtml(exception.created)}</span></div></div><div class="exception-actions">${updateButton}</div></article>`;
        }).join('');
        return `${pageHeader('Operational support', 'Exception center', 'Review disruptions and move each case through investigation to resolution.', actions)}<section class="panel"><div class="panel-head"><div><h2>Case queue</h2><p>Workflow: Open → Investigating → Resolved</p></div><span class="badge warn">${exceptions.filter((item) => item.status !== 'RESOLVED').length} active</span></div><div class="exception-grid">${cards}</div></section>`;
    }

    function billingPage() {
        const shipments = visibleShipments();
        const content = shipments.map((shipment) => {
            const canPay = activeRole === 'customer' && shipment.payment_status !== 'PAID';
            const action = canPay
                ? `<button class="button primary small" type="button" data-action="pay" data-id="${escapeHtml(shipment.id)}">Simulate payment</button>`
                : '';
            return `<article class="invoice-card"><div><strong>Freight settlement · ${escapeHtml(shipment.shipment_number)}</strong><small>${escapeHtml(shipment.customer)} · ${escapeHtml(shipment.currency)} · ${escapeHtml(shipment.payment_status === 'PAID' ? 'Paid' : 'Awaiting payment')}</small></div><div class="invoice-action"><div class="invoice-amount">${escapeHtml(shipment.currency)} ${Number(shipment.amount).toLocaleString('en-AU')}</div>${action || statusBadge(shipment.payment_status)}</div></article>`;
        }).join('');
        return `${pageHeader('Freight settlement', 'Billing & payments', 'Review freight invoices and simulate settlement for customer-owned consignments.')}<section class="panel"><div class="panel-head"><div><h2>Invoice register</h2><p>Settlement status is a simulation; no real payment is processed</p></div></div>${content || '<div class="empty-state">No invoices to show.</div>'}</section>`;
    }

    function auditPage() {
        if (dataMode === 'live') {
            return `${pageHeader('Governance', 'Audit trail', 'Server-side audit history is not available in the current API.')}${emptyPanel('Audit feed not connected', 'This page does not show browser-only actions as if they were server audit records.')}`;
        }
        const rows = state.audit.map((entry) => `<tr><td><strong>${escapeHtml(entry.action)}</strong></td><td>${escapeHtml(entry.target)}</td><td>${escapeHtml(entry.actor)}</td><td>${escapeHtml(entry.time)}</td></tr>`).join('');
        return `${pageHeader('Governance', 'Audit trail', 'Review key actions recorded during this local demo session.')}<section class="panel"><div class="table-wrap"><table><thead><tr><th>Action</th><th>Entity</th><th>Actor</th><th>Time</th></tr></thead><tbody>${rows || '<tr><td colspan="4">No audit records.</td></tr>'}</tbody></table></div></section>`;
    }

    function renderModal() {
        if (!modal) return '';
        if (modal === 'shipment') {
            return `
                <div class="modal-backdrop" data-action="close-modal">
                    <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                        <header class="modal-head"><div><h2 id="modal-title">Create new consignment</h2><p>${dataMode === 'live' ? 'Save a shipment to MySQL. It starts at CREATED.' : 'Add a shipment to the local demo directory. It starts at CREATED.'}</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Close">×</button></header>
                        <form class="modal-form" data-form="shipment">
                            <div class="form-grid">
                                <label class="form-label wide">Customer name<input class="text-field" name="customer" required maxlength="100" placeholder="Company name"></label>
                                <label class="form-label wide">Customer email<input class="text-field" name="customer_email" type="email" required maxlength="150" placeholder="contact@company.example"></label>
                                <label class="form-label wide">Commodity<input class="text-field" name="commodity" required maxlength="100" placeholder="Cargo description"></label>
                                <label class="form-label">Origin<input class="text-field" name="origin" required maxlength="100" placeholder="Surabaya, Indonesia"></label>
                                <label class="form-label">Destination<input class="text-field" name="destination" required maxlength="100" placeholder="Fremantle, Australia"></label>
                                <label class="form-label">ETA<input class="text-field" name="eta" required maxlength="40" placeholder="24 Dec 2026"></label>
                                <label class="form-label">Freight amount (${dataMode === 'live' ? 'USD' : 'AUD'})<input class="text-field" name="amount" type="number" min="1" step="1" required value="2500"></label>
                            </div>
                            <div class="modal-actions"><button class="button" type="button" data-action="close-modal">Cancel</button><button class="button primary" type="submit">Create consignment</button></div>
                        </form>
                    </section>
                </div>`;
        }

        const choices = visibleShipments().map((shipment) => `<option value="${escapeHtml(shipment.id)}">${escapeHtml(shipment.shipment_number)} · ${escapeHtml(shipment.customer)}</option>`).join('');
        return `
            <div class="modal-backdrop" data-action="close-modal">
                <section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
                    <header class="modal-head"><div><h2 id="modal-title">Log an operational exception</h2><p>Create a case for a shipment disruption or documentation issue.</p></div><button class="modal-close" type="button" data-action="close-modal" aria-label="Close">×</button></header>
                    <form class="modal-form" data-form="exception">
                        <label class="form-label">Shipment<select class="text-field" name="shipment_id" required>${choices}</select></label>
                        <label class="form-label">Exception type<select class="text-field" name="type"><option>DOCUMENTATION_ISSUE</option><option>WEATHER_DELAY</option><option>CUSTOMS_HOLD</option><option>PORT_CONGESTION</option><option>DAMAGED</option><option>MISROUTED</option></select></label>
                        <label class="form-label">Description<textarea class="text-field" name="description" rows="3" maxlength="300" required placeholder="Describe the issue and next action"></textarea></label>
                        <div class="modal-actions"><button class="button" type="button" data-action="close-modal">Cancel</button><button class="button primary" type="submit">Create case</button></div>
                    </form>
                </section>
            </div>`;
    }

    function render() {
        if (!activeRole) {
            app.innerHTML = roleSelectPage();
            return;
        }

        if (activeRole === 'customer' && !visibleShipments().some((shipment) => shipment.id === selectedShipmentId)) {
            selectedShipmentId = visibleShipments()[0]?.id || '';
        }

        const pages = {
            overview: overviewPage,
            shipments: shipmentsPage,
            tracking: trackingPage,
            exceptions: exceptionsPage,
            billing: billingPage,
            audit: auditPage,
        };
        if (activeRole !== 'admin' && activeView === 'audit') activeView = 'overview';
        const page = pages[activeView] || overviewPage;
        app.innerHTML = appShell(page()) + renderModal();
    }

    function showToast(message, isError) {
        const region = document.getElementById('toast-region');
        if (!region) return;
        region.innerHTML = `<div class="toast ${isError ? 'error' : ''}">${escapeHtml(message)}</div>`;
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => { region.innerHTML = ''; }, 3600);
    }

    function addAudit(action, target) {
        if (dataMode === 'live') return;
        const actor = ROLES[activeRole]?.name || 'Demo user';
        state.audit.unshift({
            action,
            target,
            actor,
            time: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
        });
    }

    function nextStatus(shipment) {
        const index = STATUSES.indexOf(shipment.status);
        if (index < 0 || index >= STATUSES.length - 1) return null;
        return STATUSES[index + 1];
    }

    async function updateStatus(shipment) {
        const next = nextStatus(shipment);
        if (!next) return;
        const previous = JSON.parse(JSON.stringify(shipment));
        shipment.status = next;
        shipment.events.push({
            status: next,
            location: next === 'DELIVERED' ? shipment.destination : next === 'IN_TRANSIT' ? 'Indian Ocean' : shipment.origin,
            description: `Shipment milestone advanced to ${STATUS_LABELS[next]} by ${ROLES[activeRole].label}.`,
            time: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
        });
        if (dataMode === 'live') {
            try {
                await saveLiveShipment(shipment);
            } catch (error) {
                Object.assign(shipment, previous);
                console.error('Unable to update live shipment status.', error);
                showToast(error.message, true);
                render();
                return;
            }
        }
        addAudit('Shipment status updated', shipment.shipment_number);
        if (dataMode === 'demo') persistState();
        showToast(`${shipment.shipment_number} advanced to ${STATUS_LABELS[next]}.`);
        render();
    }

    function resetDemo() {
        if (!window.confirm('Reset all local demo data to its original sample state?')) return;
        if (dataMode !== 'demo') return;
        state = cloneSeed();
        activeRole = null;
        activeView = 'overview';
        selectedShipmentId = 'CT-2026-041';
        persistState();
        render();
    }

    app.addEventListener('click', async (event) => {
        const button = event.target.closest('[data-action]');
        if (!button) return;
        const action = button.dataset.action;

        if (action === 'close-modal' && event.target !== button && !button.classList.contains('modal-close')) return;
        if (action === 'choose-role') {
            dataMode = 'demo';
            activeUser = null;
            apiToken = null;
            activeRole = button.dataset.role;
            activeView = 'overview';
            render();
            return;
        }
        if (action === 'toggle-auth-mode') {
            registrationMode = !registrationMode;
            render();
            return;
        }
        if (action === 'navigate') {
            activeView = button.dataset.view;
            drawerOpen = false;
            render();
            return;
        }
        if (action === 'logout') {
            if (dataMode === 'live' && apiToken) {
                try {
                    await apiRequest('/api/logout', { method: 'POST' });
                } catch (error) {
                    console.error('Unable to revoke the Laravel access token.', error);
                    showToast('Signed out locally, but the server could not revoke the token.', true);
                }
            }
            apiToken = null;
            activeUser = null;
            activeRole = null;
            dataMode = 'demo';
            state = loadState();
            modal = null;
            render();
            return;
        }
        if (action === 'reset-demo') return resetDemo();
        if (action === 'toggle-drawer') {
            drawerOpen = !drawerOpen;
            document.getElementById('sidebar')?.classList.toggle('open', drawerOpen);
            return;
        }
        if (action === 'new-shipment') {
            modal = 'shipment';
            render();
            return;
        }
        if (action === 'new-exception') {
            if (!visibleShipments().length) return showToast('Create a shipment before logging an exception.', true);
            modal = 'exception';
            render();
            return;
        }
        if (action === 'close-modal') {
            modal = null;
            render();
            return;
        }
        if (action === 'open-tracking' || action === 'select-shipment') {
            selectedShipmentId = button.dataset.id;
            activeView = 'tracking';
            render();
            return;
        }
        if (action === 'advance-status') {
            const shipment = state.shipments.find((item) => item.id === button.dataset.id);
            if (shipment && (activeRole === 'admin' || activeRole === 'operator')) await updateStatus(shipment);
            return;
        }
        if (action === 'advance-exception') {
            const shipment = state.shipments.find((item) => item.exceptions.some((exception) => exception.id === button.dataset.id));
            const exception = shipment?.exceptions.find((item) => item.id === button.dataset.id);
            if (!exception || !['admin', 'operator'].includes(activeRole)) return;
            const previousStatus = exception.status;
            exception.status = exception.status === 'OPEN' ? 'INVESTIGATING' : 'RESOLVED';
            if (dataMode === 'live') {
                try {
                    await saveLiveShipment(shipment);
                } catch (error) {
                    exception.status = previousStatus;
                    console.error('Unable to update live shipment exception.', error);
                    showToast(error.message, true);
                    render();
                    return;
                }
            }
            addAudit(`Exception marked ${exception.status.toLowerCase()}`, exception.id);
            if (dataMode === 'demo') persistState();
            showToast(`${exception.id} marked ${exception.status.toLowerCase()}.`);
            render();
            return;
        }
        if (action === 'pay') {
            const shipment = visibleShipments().find((item) => item.id === button.dataset.id);
            if (!shipment || activeRole !== 'customer') return;
            if (!window.confirm(`Mark ${shipment.shipment_number} as paid (${shipment.currency} ${Number(shipment.amount).toLocaleString('en-AU')})? This records a settlement status only; no payment is processed.`)) return;
            const previousStatus = shipment.payment_status;
            shipment.payment_status = 'PAID';
            if (dataMode === 'live') {
                try {
                    await apiRequest(`/api/shipments/${encodeURIComponent(shipment.dbId || shipment.id)}/payment`, {
                        method: 'PATCH',
                        body: JSON.stringify({
                            financials: {
                                paymentStatus: 'PAID',
                                paidAt: new Date().toISOString(),
                                paymentMethod: 'SIMULATED',
                            },
                        }),
                    });
                } catch (error) {
                    shipment.payment_status = previousStatus;
                    console.error('Unable to update live payment status.', error);
                    showToast(error.message, true);
                    render();
                    return;
                }
            } else {
                persistState();
            }
            addAudit('Freight payment simulated', shipment.shipment_number);
            showToast(dataMode === 'live' ? 'Settlement status updated in MySQL. No money was charged.' : 'Demo payment recorded. No real money was charged.');
            render();
        }
    });

    app.addEventListener('submit', async (event) => {
        const form = event.target.closest('form[data-form]');
        if (!form) return;
        event.preventDefault();
        const formData = new FormData(form);

        if (form.dataset.form === 'laravel-login' || form.dataset.form === 'laravel-register') {
            const submitButton = form.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            try {
                const email = String(formData.get('email') || '').trim();
                const password = String(formData.get('password') || '');
                if (form.dataset.form === 'laravel-register') {
                    await registerWithLaravel({
                        name: String(formData.get('name') || '').trim(),
                        company_name: String(formData.get('company_name') || '').trim(),
                        email,
                        password,
                        password_confirmation: String(formData.get('password_confirmation') || ''),
                    });
                } else {
                    await signInToLaravel(email, password);
                }
            } catch (error) {
                apiToken = null;
                activeUser = null;
                activeRole = null;
                dataMode = 'demo';
                console.error('Laravel sign-in failed.', error);
                showToast(error.message, true);
                render();
            } finally {
                if (submitButton.isConnected) submitButton.disabled = false;
            }
            return;
        }

        if (form.dataset.form === 'filters') {
            searchQuery = String(formData.get('query') || '');
            statusFilter = String(formData.get('status') || 'ALL');
            render();
            return;
        }

        if (form.dataset.form === 'shipment') {
            if (!['admin', 'operator'].includes(activeRole)) return showToast('Only operator and administrator accounts can create shipments.', true);
            const customer = String(formData.get('customer') || '').trim();
            const customerEmail = String(formData.get('customer_email') || '').trim().toLowerCase();
            const commodity = String(formData.get('commodity') || '').trim();
            const origin = String(formData.get('origin') || '').trim();
            const destination = String(formData.get('destination') || '').trim();
            const eta = String(formData.get('eta') || '').trim();
            const amount = Number(formData.get('amount'));
            if (!customer || !customerEmail || !commodity || !origin || !destination || !eta || !Number.isFinite(amount) || amount <= 0) {
                return showToast('Complete all shipment fields with a valid amount.', true);
            }
            const id = dataMode === 'live'
                ? `CT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`
                : `CT-2026-${String(45 + state.shipments.length).padStart(3, '0')}`;
            const shipment = {
                id,
                shipment_number: id,
                customer,
                customer_email: customerEmail,
                commodity,
                quantity: 'New consignment · quantity pending',
                origin,
                destination,
                carrier: 'Carrier assignment pending',
                vessel: 'Vessel assignment pending',
                status: 'CREATED',
                eta,
                delay_hours: 0,
                currency: 'AUD',
                amount,
                payment_status: 'UNPAID',
                events: [{ status: 'CREATED', location: origin, description: 'Consignment created in the local demo workspace.', time: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) }],
                exceptions: [],
            };
            if (dataMode === 'live') {
                try {
                    const created = await apiRequest('/api/shipments', {
                        method: 'POST',
                        body: JSON.stringify({
                            customer_email: customerEmail,
                            shipment_number: id,
                            status: 'CREATED',
                            customer_name: customer,
                            cargo_type: commodity,
                            origin,
                            destination,
                            estimated_arrival: eta,
                            financials: { currency: 'USD', totalUsd: amount, paymentStatus: 'UNPAID' },
                            tracking_events: shipment.events,
                            exceptions: [],
                        }),
                    });
                    Object.assign(shipment, normalizeShipment(created.shipment));
                } catch (error) {
                    console.error('Unable to create live shipment.', error);
                    showToast(error.message, true);
                    return;
                }
            }
            state.shipments.unshift(shipment);
            selectedShipmentId = shipment.id;
            addAudit('Shipment created', id);
            modal = null;
            activeView = 'shipments';
            if (dataMode === 'demo') persistState();
            showToast(dataMode === 'live' ? `${shipment.shipment_number} saved to MySQL.` : `${id} created in the local demo.`);
            render();
            return;
        }

        if (form.dataset.form === 'exception') {
            const shipment = state.shipments.find((item) => item.id === formData.get('shipment_id'));
            const description = String(formData.get('description') || '').trim();
            if (!shipment || !description) return showToast('Select a shipment and enter an exception description.', true);
            const exception = {
                id: `EX-${String(Date.now()).slice(-5)}`,
                type: String(formData.get('type') || 'DOCUMENTATION_ISSUE'),
                description,
                severity: 'MEDIUM',
                status: 'OPEN',
                created: new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }),
            };
            shipment.exceptions.unshift(exception);
            if (dataMode === 'live') {
                try {
                    await saveLiveShipment(shipment);
                } catch (error) {
                    shipment.exceptions.shift();
                    console.error('Unable to create live shipment exception.', error);
                    showToast(error.message, true);
                    return;
                }
            }
            addAudit('Exception reported', exception.id);
            modal = null;
            activeView = 'exceptions';
            if (dataMode === 'demo') persistState();
            showToast(`${exception.id} added to the exception center.`);
            render();
        }
    });

    async function checkApi() {
        const indicator = document.getElementById('api-indicator');
        const label = document.getElementById('api-indicator-label');
        try {
            const response = await fetch('/api/health', { headers: { Accept: 'application/json' }, cache: 'no-store' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const result = await response.json();
            if (result.status !== 'ok') throw new Error('Unexpected health response');
            indicator.dataset.state = 'online';
            label.textContent = 'Laravel API online';
        } catch (error) {
            console.error('CargoTrace API health check failed.', error);
            indicator.dataset.state = 'offline';
            label.textContent = 'Laravel API unavailable';
        }
    }

    render();
    checkApi();
})();
