// ─── State ───────────────────────────────────────────────────────────────────
const catalog = { styles: [], colors: [], sizes: [] };
let newOrderItems = [];        // [{title,styleCode,styleName,colorCode,colorName,sizeCode,sizeName,craftType,num,printUrl,mockupUrl,printCode,mockupCode}]
let activeOrderOid = null;

// ─── Utils ───────────────────────────────────────────────────────────────────
const el = id => document.getElementById(id);

async function api(method, path, body = null, isForm = false) {
  const opts = { method };
  if (isForm) {
    opts.body = body;
  } else {
    opts.headers = { 'Content-Type': 'application/json' };
    if (body) opts.body = JSON.stringify(body);
  }
  const res = await fetch(path, opts);
  const data = await res.json();
  return translateData(data);
}

function translateString(value) {
  if (typeof value !== 'string' || !/[\u4e00-\u9fff]/.test(value)) return value;
  let translated = value;
  for (const [key, replacement] of Object.entries(TRANSLATION_MAP)) {
    translated = translated.split(key).join(replacement);
  }
  return translated;
}

function translateData(value) {
  if (typeof value === 'string') return translateString(value);
  if (Array.isArray(value)) return value.map(translateData);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [key, item] of Object.entries(value)) {
      out[key] = translateData(item);
    }
    return out;
  }
  return value;
}

// translateTextNodes and autoTranslatePage are provided by translate.js

function toast(msg, type = 'success') {
  const colors = { success: 'bg-emerald-600 text-white', error: 'bg-red-600 text-white', info: 'bg-blue-600 text-white', warn: 'bg-amber-500 text-white' };
  const icons  = { success: '✓', error: '✕', info: 'ℹ', warn: '⚠' };
  const div = document.createElement('div');
  div.className = `toast ${colors[type] || colors.info} pointer-events-auto`;
  div.innerHTML = `<span class="font-bold">${icons[type]||'•'}</span><span>${msg}</span>`;
  el('toasts').appendChild(div);
  setTimeout(() => div.remove(), 3500);
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
}

function fmtDateTime(d) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-US', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
}

function genOrderId() {
  const now = new Date();
  return 'ORD-' + now.getFullYear().toString().slice(2)
    + String(now.getMonth()+1).padStart(2,'0')
    + String(now.getDate()).padStart(2,'0')
    + String(now.getHours()).padStart(2,'0')
    + String(now.getMinutes()).padStart(2,'0')
    + String(now.getSeconds()).padStart(2,'0');
}

function nowStr() {
  const n = new Date();
  return n.getFullYear()+'-'+String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0')
    +' '+String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')+':'+String(n.getSeconds()).padStart(2,'0');
}

// ─── Status ──────────────────────────────────────────────────────────────────
const STATUSES = {
  1:  { label: () => t('statuses.1'),    cls:'bg-slate-100 text-slate-600' },
  2:  { label: () => t('statuses.2'),   cls:'bg-amber-100 text-amber-700' },
  3:  { label: () => t('statuses.3'),       cls:'bg-red-100 text-red-700' },
  4:  { label: () => t('statuses.4'),  cls:'bg-violet-100 text-violet-700' },
  5:  { label: () => t('statuses.5'),  cls:'bg-blue-100 text-blue-700' },
  12: { label: () => t('statuses.12'),        cls:'bg-emerald-100 text-emerald-700' },
  13: { label: () => t('statuses.13'),         cls:'bg-slate-200 text-slate-500' },
  14: { label: () => t('statuses.14'),      cls:'bg-orange-100 text-orange-700'},
  15: { label: () => t('statuses.15'),       cls:'bg-slate-100 text-slate-500' },
};

const PAGE_META = {
  dashboard: { title: () => t('pages.dashboard.title'), sub: () => t('pages.dashboard.subtitle') },
  orders: { title: () => t('pages.orders.title'), sub: () => t('pages.orders.subtitle') },
  'new-order': { title: () => t('pages.newOrder.title'), sub: () => t('pages.newOrder.subtitle') },
  catalog: { title: () => t('pages.catalog.title'), sub: () => t('pages.catalog.subtitle') },
  settings: { title: () => t('pages.settings.title'), sub: () => t('pages.settings.subtitle') },
};

function badge(status) {
  const s = STATUSES[status] || { label: () => t('forms.unknown'), cls: 'bg-slate-100 text-slate-500' };
  return `<span class="badge ${s.cls}">${s.label()}</span>`;
}

function navigate(view) {
  // Hide current view
  document.querySelectorAll('.view.active').forEach(v => v.classList.remove('active'));
  
  // Show target view
  const next = el('view-' + view);
  if (!next) return;
  next.classList.add('active');
  
  // Update nav highlighting
  document.querySelectorAll('.nav-item').forEach(btn => btn.classList.remove('active'));
  const navBtn = document.querySelector(`.nav-item[data-view="${view}"]`);
  if (navBtn) navBtn.classList.add('active');
  
  // Update page meta
  const meta = PAGE_META[view];
  if (meta) {
    el('page-title').textContent = meta.title();
    const sub = el('page-sub');
    if (sub) sub.textContent = meta.sub?.() || '';
  }
  
  if (view === 'dashboard') loadDashboard();
  else if (view === 'orders') loadOrders();
  else if (view === 'new-order') initNewOrder();
  else if (view === 'catalog') loadCatalog();
  else if (view === 'settings') loadSettings();
  
  document.body.scrollTop = 0;
}

async function loadDashboard() {
  el('view-dashboard').innerHTML = `<div class="p-8 text-center text-slate-400 text-sm">${t('dashboard.loading')}</div>`;
  const [orders, stats] = await Promise.all([
    api('GET', '/api/orders?limit=8'),
    api('GET', '/api/stats'),
  ]);
  
  const counts = {
    total: stats.total || 0,
    pending: stats.pending || 0,
    review: stats.review || 0,
    production: stats.production || 0,
    shipped: stats.shipped || 0,
    attention: (stats.rejected || 0) + (stats.refunding || 0),
  };
  
  el('page-actions').innerHTML = `
    <button class="btn btn-secondary" onclick="navigate('orders')">${t('buttons.viewOrders')}</button>
    <button class="btn btn-primary" onclick="navigate('new-order')">${t('pages.newOrder.title')}</button>`;
  
  el('view-dashboard').innerHTML = `
    <div class="space-y-4">
      ${statCard(t('dashboard.totalOrders'), counts.total, '#3b82f6', '📊')}
      ${statCard(t('dashboard.pendingPush'), counts.pending, '#f59e0b', '⏳')}
      ${statCard(t('dashboard.underReview'), counts.review, '#a855f7', '👀')}
      ${statCard(t('dashboard.inProduction'), counts.production, '#8b5cf6', '🏭')}
      ${statCard(t('dashboard.shipped'), counts.shipped, '#10b981', '🚚')}
    </div>
    ${counts.attention > 0 ? `<div class="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-center gap-2"><span class="text-lg">⚠️</span><strong>${counts.attention} ${t('dashboard.ordersNeedAttention')}</strong></div>` : ''}
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <h3 class="font-semibold text-slate-900">${t('dashboard.recentOrders')}</h3>
        <button class="text-xs text-blue-600 hover:underline font-medium" onclick="navigate('orders')">${t('dashboard.viewAll')} →</button>
      </div>
      ${ordersTable(orders.slice(0, 8))}
    </div>`;
}

function statCard(label, value, color, icon) {
  return `<div class="stat-card flex items-center gap-4">
    <div class="w-11 h-11 rounded-xl flex items-center justify-center text-xl" style="background:${color}18">${icon}</div>
    <div><p class="text-2xl font-bold text-slate-900">${value}</p><p class="text-xs text-slate-500 font-medium mt-0.5">${label}</p></div>
  </div>`;
}

// ─── Orders ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
let ordersSearchTimer = null;

async function loadOrders(q = '', status = '') {
  el('page-actions').innerHTML = `
    <button class="btn btn-secondary" onclick="syncAll(this)"><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>${t('buttons.syncAll')}</button>
    <button class="btn btn-secondary" onclick="openImportModal()">⬇ ${t('buttons.importOrder')}</button>
    <button class="btn btn-primary" onclick="navigate('new-order')"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 5v14M5 12h14"/></svg>${t('pages.newOrder.title')}</button>`;

  el('view-orders').innerHTML = `
    <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
      <div class="p-4 border-b border-slate-100 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="relative flex-1 max-w-xs">
          <svg class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input id="orders-search" type="text" placeholder="${t('orders.searchPlaceholder')}" value="${q}"
            class="form-input pl-9 text-sm" oninput="debounceSearch(this.value)">
        </div>
        <div class="flex gap-1.5 flex-wrap">
          ${[['', t('orders.all')], ['2', t('orders.pending')], ['5', t('orders.production')], ['12', t('orders.shipped')], ['13', t('orders.closed')]].map(
            ([v, l]) => `<button onclick="filterOrders('${v}')" data-sf="${v}" class="tab-btn${status===v?' active':''}">${l}</button>`
          ).join('')}
        </div>
      </div>
      <div id="orders-body"><div class="p-8 text-center text-slate-400 text-sm">${t('dashboard.loading')}</div></div>
    </div>`;

  const orders = await api('GET', `/api/orders?q=${encodeURIComponent(q)}&status=${status}`);
  el('orders-body').innerHTML = ordersTable(orders, true);
}

function ordersTable(orders, full = false) {
  if (!orders.length) return `<div class="p-10 text-center text-slate-400 text-sm">${t('orders.noOrders')}</div>`;
  return `<div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead><tr class="border-b border-slate-100">
        <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">${t('orders.orderId')}</th>
        <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">${t('orders.customer')}</th>
        <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">${t('orders.location')}</th>
        <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">${t('orders.items')}</th>
        <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">${t('orders.status')}</th>
        <th class="px-5 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">${full ? t('orders.updated') : t('orders.created')}</th>
        <th class="px-5 py-3"></th>
      </tr></thead>
      <tbody>
        ${orders.map(o => `
          <tr class="table-row border-b border-slate-50" onclick="openPanel('${o.platform_oid}')">
            <td class="px-5 py-3.5 font-mono text-xs text-slate-600 font-medium">${o.platform_oid}</td>
            <td class="px-5 py-3.5 font-medium text-slate-800">${o.consignee_name || '—'}</td>
            <td class="px-5 py-3.5 text-slate-500">${[o.city, o.state].filter(Boolean).join(', ') || '—'}</td>
            <td class="px-5 py-3.5 text-slate-500">${o.goods_count || 0}</td>
            <td class="px-5 py-3.5">${badge(o.supplier_status)}</td>
            <td class="px-5 py-3.5 text-slate-400 text-xs">${fmtDateTime(full ? o.updated_at : o.created_at)}</td>
            <td class="px-5 py-3.5"><svg class="w-4 h-4 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg></td>
          </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

function debounceSearch(val) {
  clearTimeout(ordersSearchTimer);
  ordersSearchTimer = setTimeout(() => {
    const sf = document.querySelector('[data-sf].active');
    loadOrders(val, sf?.dataset.sf || '');
  }, 350);
}

function filterOrders(status) {
  document.querySelectorAll('[data-sf]').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-sf="${status}"]`).classList.add('active');
  const q = el('orders-search')?.value || '';
  loadOrders(q, status);
}

async function syncAll(btn) {
  btn.disabled = true;
  btn.innerHTML = `<svg class="spinner w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>${t('messages.syncing')}`;
  const res = await api('POST', '/api/orders/sync', {});
  btn.disabled = false;
  btn.innerHTML = `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>${t('buttons.syncAll')}`;
  let msg = `${t('messages.synced')} ${res.updated} ${t('messages.orders')}`;
  if (res.removed > 0) msg += ` · ${t('messages.removed')} ${res.removed} ${t('messages.localOnlyOrders')}`;
  toast(msg, res.removed > 0 ? 'warn' : 'success');
  loadOrders();
}

function openImportModal() {
  el('modal-box').innerHTML = `
    <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
      <h3 class="font-semibold text-slate-900">${t('modals.importOrder.title')}</h3>
      <button onclick="closeModal()" class="btn btn-ghost p-1.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </div>
    <div class="p-6 space-y-4">
      <p class="text-sm text-slate-500">${t('modals.importOrder.description')}</p>
      <div>
        <label class="form-label">${t('modals.importOrder.oidLabel')}</label>
        <input id="import-oid" class="form-input font-mono" placeholder="${t('modals.importOrder.placeholder')}" autofocus>
      </div>
      <div id="import-result" class="hidden rounded-xl p-3 text-sm"></div>
    </div>
    <div class="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
      <button onclick="closeModal()" class="btn btn-secondary">${t('buttons.cancel')}</button>
      <button onclick="submitImport()" id="import-btn" class="btn btn-primary">${t('buttons.import')}</button>
    </div>`;
  el('modal-wrap').classList.add('open');
  setTimeout(() => el('import-oid').focus(), 50);
}

async function submitImport() {
  const oid = el('import-oid').value.trim();
  if (!oid) { toast(t('validation.enterOrderId'), 'warn'); return; }
  const btn = el('import-btn');
  btn.disabled = true; btn.textContent = t('messages.importing');
  const res = await api('POST', '/api/orders/import', { platformOid: oid });
  btn.disabled = false; btn.textContent = t('buttons.import');
  const box = el('import-result');
  box.classList.remove('hidden');
  if (res.success) {
    box.className = 'rounded-xl p-3 text-sm bg-emerald-50 border border-emerald-200 text-emerald-700';
    box.textContent = `✓ ${t('messages.orderImported')} ${res.platform_oid}`;
    setTimeout(() => { closeModal(); loadOrders(); }, 1200);
  } else {
    box.className = 'rounded-xl p-3 text-sm bg-red-50 border border-red-200 text-red-700';
    box.textContent = `✕ ${res.message}`;
  }
}

// ─── Order Detail Panel ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
async function openPanel(oid) {
  activeOrderOid = oid;
  el('order-panel').innerHTML = `<div class="flex-1 flex items-center justify-center text-slate-400 text-sm">${t('dashboard.loading')}</div>`;
  el('order-panel').classList.add('open');
  el('panel-backdrop').classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  const order = await api('GET', `/api/orders/${oid}`);
  if (order.error) { toast(t('messages.couldNotLoadOrder'), 'error'); closePanel(); return; }

  let payload = {};
  try { payload = JSON.parse(order.order_payload || '{}'); } catch {}
  const goods = payload.goodsList || [];

  el('order-panel').innerHTML = `
    <!-- Panel Header -->
    <div class="flex items-start justify-between p-5 border-b border-slate-100 flex-shrink-0">
      <div>
        <p class="font-mono text-xs text-slate-400 mb-1">${t('orders.orderId')}</p>
        <h2 class="font-bold text-slate-900 text-base">${order.platform_oid}</h2>
        <div class="mt-2">${badge(order.supplier_status)}</div>
      </div>
      <button onclick="closePanel()" class="btn btn-ghost p-2 -mr-1">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>

    <!-- Panel Body -->
    <div class="flex-1 overflow-y-auto p-5 space-y-5">

      <!-- Customer -->
      <div class="bg-slate-50 rounded-xl p-4 space-y-1.5">
        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">${t('orders.recipient')}</p>
        <div class="flex items-center gap-2 text-sm"><span class="text-slate-400">👤</span><span class="font-medium">${order.consignee_name}</span></div>
        <div class="flex items-center gap-2 text-sm"><span class="text-slate-400">📞</span><span>${order.phone}</span></div>
        <div class="flex items-center gap-2 text-sm"><span class="text-slate-400">📍</span><span>${[order.address, order.city, order.state, order.post_code, order.country].filter(Boolean).join(', ')}</span></div>
        ${order.courier ? `<div class="flex items-center gap-2 text-sm"><span class="text-slate-400">🚚</span><span>${order.courier}</span></div>` : ''}
      </div>

      <!-- Items -->
      ${goods.length ? `
      <div>
        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">${t('orders.items')} (${goods.length})</p>
        <div class="space-y-3">
          ${goods.map((g,i) => `
            <div class="border border-slate-100 rounded-xl p-3 bg-white">
              <p class="font-medium text-sm text-slate-800 mb-1">${g.title || t('orders.item') +' '+(i+1)}</p>
              <div class="flex flex-wrap gap-1.5 text-xs">
                ${g.styleCode ? `<span class="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">${g.styleCode}</span>` : ''}
                ${g.colorCode ? `<span class="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">${g.colorName||g.colorCode}</span>` : ''}
                ${g.sizeCode  ? `<span class="bg-violet-50 text-violet-600 px-2 py-0.5 rounded-full">${g.sizeCode}</span>` : ''}
                <span class="bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full">${t('newOrder.qty')}: ${g.num||1}</span>
                <span class="bg-slate-50 text-slate-500 px-2 py-0.5 rounded-full">${g.craftType===2?t('newOrder.dtg'):t('newOrder.heatTransfer')}</span>
              </div>
              ${(g.imageList||[]).filter(im=>im.type===1).map(im=>`<img src="${im.imageUrl}" class="mt-2 h-20 rounded-lg object-cover border border-slate-100" onerror="this.style.display='none'" />`).join('')}
            </div>`).join('')}
        </div>
      </div>` : ''}

      <!-- Notes -->
      <div>
        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">${t('orders.notes')}</p>
        <textarea id="panel-notes" rows="3" class="form-input text-sm resize-none" placeholder="${t('orders.addNote')}">${order.notes||''}</textarea>
        <button onclick="saveNotes('${oid}')" class="btn btn-secondary mt-2 text-xs">${t('buttons.saveNotes')}</button>
      </div>

      <div id="panel-tracking" class="hidden">
        <p class="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">${t('orders.tracking')}</p>
        <div id="panel-tracking-content"></div>
      </div>
    </div>

    <!-- Panel Footer -->
    <div class="p-4 border-t border-slate-100 flex-shrink-0 space-y-2">
      <div class="flex gap-2">
        <button onclick="syncOne('${oid}')" class="btn btn-secondary flex-1 text-xs justify-center">
          <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M23 4v6h-6"/><path d="M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>${t('buttons.syncStatus')}
        </button>
        <button onclick="getTracking('${oid}')" class="btn btn-secondary flex-1 text-xs justify-center">
          📦 ${t('buttons.tracking')}
        </button>
      </div>
      <div class="flex gap-2">
        <button onclick="openUpdateModal(${JSON.stringify(order).replace(/"/g,'&quot;')})" class="btn btn-secondary flex-1 text-xs justify-center">
          ✏️ ${t('buttons.updateShipping')}
        </button>
        ${![13,15].includes(order.supplier_status) ? `
        <button onclick="confirmClose('${oid}')" class="btn btn-danger flex-1 text-xs justify-center">
          ✕ ${t('buttons.closeOrder')}
        </button>` : ''}
      </div>
    </div>`;
}

function closePanel() {
  el('order-panel').classList.remove('open');
  el('panel-backdrop').classList.add('hidden');
  document.body.style.overflow = '';
  activeOrderOid = null;
}

async function saveNotes(oid) {
  const notes = el('panel-notes').value;
  await api('PUT', `/api/orders/${oid}/notes`, { notes });
  toast(t('messages.notesSaved'));
}

async function syncOne(oid) {
  const res = await api('POST', '/api/orders/sync', { oids: [oid] });
  toast(t('messages.statusSynced'), 'success');
  openPanel(oid);
  if (document.querySelector('#view-orders.active')) loadOrders();
}

async function getTracking(oid) {
  const res = await api('GET', `/api/orders/${oid}/delivery`);
  const data = res.data?.[0];
  const box = el('panel-tracking');
  const content = el('panel-tracking-content');
  box.classList.remove('hidden');
  if (data?.trackingNumber) {
    content.innerHTML = `
      <div class="bg-slate-50 rounded-xl p-3 text-sm space-y-1.5">
        <div class="flex items-center gap-2"><span class="text-slate-400">📬</span><span class="font-medium">${data.trackingNumber}</span></div>
        ${data.shippingTime ? `<div class="flex items-center gap-2 text-xs text-slate-500"><span>🕐</span><span>${fmtDateTime(data.shippingTime)}</span></div>` : ''}
      </div>`;
  } else {
    content.innerHTML = `<p class="text-slate-500 text-xs">${t('orders.noTracking')}</p>`;
  }
}

async function confirmClose(oid) {
  if (!confirm(t('messages.confirmCloseOrder'))) return;
  const res = await api('POST', `/api/orders/${oid}/close`, {});
  if (res.success) {
    toast(t('messages.orderClosed'), 'success');
    closePanel();
    if (document.querySelector('#view-orders.active')) loadOrders();
  } else {
    toast(res.message || t('messages.error'), 'error');
  }
}

function openUpdateModal(order) {
  el('modal-box').innerHTML = `
    <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
      <h3 class="font-semibold text-slate-900">${t('modals.updateOrder.title')}</h3>
      <button onclick="closeModal()" class="btn btn-ghost p-1.5"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    </div>
    <div class="p-6 space-y-4">
      <div>
        <label class="form-label">${t('modals.updateOrder.courierLabel')}</label>
        <input id="update-courier" class="form-input" placeholder="${t('modals.updateOrder.courierPlaceholder')}" value="${order.courier||''}">
      </div>
      <div>
        <label class="form-label">${t('modals.updateOrder.trackingLabel')}</label>
        <input id="update-tracking" class="form-input" placeholder="${t('modals.updateOrder.trackingPlaceholder')}" value="${order.tracking_number||''}">
      </div>
    </div>
    <div class="px-6 py-4 border-t border-slate-100 flex justify-end gap-2">
      <button onclick="closeModal()" class="btn btn-secondary">${t('buttons.cancel')}</button>
      <button onclick="submitUpdate('${order.platform_oid}')" class="btn btn-primary">${t('buttons.update')}</button>
    </div>`;
  el('modal-wrap').classList.add('open');
}

function closeModal() { el('modal-wrap').classList.remove('open'); }

async function submitUpdate(oid) {
  const courier = el('update-courier').value;
  const tracking = el('update-tracking').value;
  const res = await api('PUT', `/api/orders/${oid}/shipping`, { courier, tracking_number: tracking });
  if (res.success) {
    toast(t('messages.orderUpdated'), 'success');
    closeModal();
    openPanel(oid);
  } else {
    toast(res.message || t('messages.error'), 'error');
  }
}

// ─── New Order ────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
async function initNewOrder() {
  el('page-actions').innerHTML = `
    <button class="btn btn-secondary" onclick="navigate('orders')">${t('buttons.back')}</button>
    <button class="btn btn-danger" onclick="newOrderItems=[]; renderItems(); el('new-order-form').reset();">${t('buttons.cancel')}</button>`;
  
  if (!catalog.styles.length) await loadCatalog();
  
  el('view-new-order').innerHTML = `
    <form id="new-order-form" class="max-w-2xl space-y-6" onsubmit="submitNewOrder(event)">
      <!-- Recipient Section -->
      <fieldset class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
        <h3 class="font-semibold text-slate-900">${t('newOrder.recipientDetails')}</h3>
        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="form-label">${t('newOrder.recipientName')}</label>
            <input id="recipient-name" class="form-input" placeholder="${t('newOrder.nameExample')}" required>
          </div>
          <div>
            <label class="form-label">${t('newOrder.phone')}</label>
            <input id="recipient-phone" class="form-input" placeholder="${t('newOrder.phoneExample')}" required>
          </div>
          <div class="col-span-2">
            <label class="form-label">${t('newOrder.address')}</label>
            <input id="recipient-address" class="form-input" placeholder="${t('newOrder.addressExample')}" required>
          </div>
          <div>
            <label class="form-label">${t('newOrder.city')}</label>
            <input id="recipient-city" class="form-input" placeholder="${t('newOrder.cityExample')}">
          </div>
          <div>
            <label class="form-label">${t('newOrder.state')}</label>
            <input id="recipient-state" class="form-input" placeholder="${t('newOrder.stateExample')}">
          </div>
        </div>
      </fieldset>

      <!-- Items Section -->
      <fieldset class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-slate-900">${t('newOrder.itemsSection')}</h3>
          <button type="button" class="btn btn-secondary text-xs" onclick="addOrderItem()">${t('buttons.addItem')}</button>
        </div>
        <div id="items-container"></div>
      </fieldset>

      <!-- Submit -->
      <div class="flex gap-2">
        <button type="button" class="btn btn-secondary flex-1" onclick="navigate('orders')">${t('buttons.cancel')}</button>
        <button type="submit" class="btn btn-primary flex-1">${t('buttons.createOrder')}</button>
      </div>
    </form>`;
  
  renderItems();
}

function onItemFieldChange(e) {
  const container = e.target.closest('[data-item]');
  const idx = parseInt(container.dataset.item);
  const item = newOrderItems[idx];
  
  if (e.target.name === 'title') item.title = e.target.value;
  else if (e.target.name === 'styleCode') {
    const s = catalog.styles.find(x => x.styleCode === e.target.value);
    item.styleCode = e.target.value;
    item.styleName = s?.styleName || '';
  }
  else if (e.target.name === 'colorCode') {
    const c = catalog.colors.find(x => x.colorCode === e.target.value);
    item.colorCode = e.target.value;
    item.colorName = c?.colorName || '';
  }
  else if (e.target.name === 'sizeCode') {
    const z = catalog.sizes.find(x => x.sizeCode === e.target.value);
    item.sizeCode = e.target.value;
    item.sizeName = z?.sizeName || '';
  }
  else if (e.target.name === 'num') item.num = parseInt(e.target.value) || 1;
  else if (e.target.name === 'craftType') item.craftType = parseInt(e.target.value);
}

function addOrderItem() {
  newOrderItems.push({ title: '', styleCode: '', styleName: '', colorCode: '', colorName: '', sizeCode: '', sizeName: '', craftType: 1, num: 1, printUrl: '', mockupUrl: '', printCode: '', mockupCode: '' });
  renderItems();
}

function removeOrderItem(idx) {
  newOrderItems.splice(idx, 1);
  renderItems();
}

function renderItems() {
  const container = el('items-container');
  if (!newOrderItems.length) {
    container.innerHTML = `<p class="text-sm text-slate-500">${t('newOrder.noItemsAdded')}</p>`;
    return;
  }
  container.innerHTML = newOrderItems.map((item, i) => renderItemCard(item, i)).join('');
}

function styleOptions(selected) {
  return `<option value="">${t('newOrder.selectStyle')}</option>` + catalog.styles.map(s => `<option value="${s.styleCode}" ${s.styleCode === selected ? 'selected' : ''}>${s.styleName} (${s.styleCode})</option>`).join('');
}

function colorOptions(selected) {
  return `<option value="">${t('newOrder.selectColor')}</option>` + catalog.colors.map(c => `<option value="${c.colorCode}" ${c.colorCode === selected ? 'selected' : ''}>${c.colorName}</option>`).join('');
}

function sizeOptions(selected) {
  return `<option value="">${t('newOrder.selectSize')}</option>` + catalog.sizes.map(z => `<option value="${z.sizeCode}" ${z.sizeCode === selected ? 'selected' : ''}>${z.sizeName}</option>`).join('');
}

function renderItemCard(item, i) {
  return `
    <div data-item="${i}" class="border border-slate-200 rounded-xl p-4 space-y-3 bg-slate-50">
      <div class="flex justify-between">
        <h4 class="font-medium text-slate-900">${t('newOrder.item')} ${i+1}</h4>
        <button type="button" class="text-xs text-red-600 hover:text-red-700" onclick="removeOrderItem(${i})">${t('buttons.remove')}</button>
      </div>
      
      <div>
        <label class="form-label">${t('newOrder.title')}</label>
        <input name="title" class="form-input" placeholder="${t('newOrder.titleExample')}" value="${item.title}" onchange="onItemFieldChange(event)" required>
      </div>

      <div class="grid grid-cols-2 gap-3">
        <div>
          <label class="form-label">${t('newOrder.style')}</label>
          <select name="styleCode" class="form-input" onchange="onItemFieldChange(event)" ${item.styleCode ? '' : 'required'}>${styleOptions(item.styleCode)}</select>
        </div>
        <div>
          <label class="form-label">${t('newOrder.color')}</label>
          <select name="colorCode" class="form-input" onchange="onItemFieldChange(event)" ${item.colorCode ? '' : 'required'}>${colorOptions(item.colorCode)}</select>
        </div>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div>
          <label class="form-label">${t('newOrder.size')}</label>
          <select name="sizeCode" class="form-input" onchange="onItemFieldChange(event)" ${item.sizeCode ? '' : 'required'}>${sizeOptions(item.sizeCode)}</select>
        </div>
        <div>
          <label class="form-label">${t('newOrder.qty')}</label>
          <input name="num" type="number" min="1" class="form-input" value="${item.num}" onchange="onItemFieldChange(event)">
        </div>
        <div>
          <label class="form-label">${t('newOrder.craftType')}</label>
          <select name="craftType" class="form-input" onchange="onItemFieldChange(event)">
            <option value="1" ${item.craftType === 1 ? 'selected' : ''}>${t('newOrder.heatTransfer')}</option>
            <option value="2" ${item.craftType === 2 ? 'selected' : ''}>${t('newOrder.dtg')}</option>
          </select>
        </div>
      </div>

      <div class="space-y-2">
        <label class="form-label">${t('newOrder.printDesign')}</label>
        <div class="border-2 border-dashed border-slate-300 rounded-lg p-4 text-center text-sm text-slate-500 cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition" ondragover="handleDragOver(event)" ondragleave="handleDragLeave(event)" ondrop="handleDrop(event, ${i}, 'print')">
          ${item.printUrl ? `<img src="${item.printUrl}" class="h-20 mx-auto rounded" />` : `${t('newOrder.dragDropOrClick')}`}
          <input id="file-print-${i}" type="file" class="hidden" onchange="handleFileSelect(event, ${i}, 'print')" accept="image/*" />
        </div>
        ${item.printUrl ? `<button type="button" class="text-xs text-red-600" onclick="clearImage(${i}, 'print')">${t('buttons.clearImage')}</button>` : ''}
      </div>
    </div>`;
}

function triggerUpload(idx, type) { el(`file-${type}-${idx}`).click(); }
function handleDragOver(e) { e.preventDefault(); e.currentTarget.classList.add('drag-over'); }
function handleDragLeave(e) { e.currentTarget.classList.remove('drag-over'); }
function handleDrop(e, idx, type) {
  e.preventDefault();
  e.currentTarget.classList.remove('drag-over');
  const file = e.dataTransfer.files[0];
  if (file) uploadImage(file, idx, type);
}
function handleFileSelect(e, idx, type) {
  const file = e.target.files[0];
  if (file) uploadImage(file, idx, type);
}

async function uploadImage(file, idx, type) {
  if (!file.type.startsWith('image/')) { toast(t('validation.imageRequired'), 'warn'); return; }
  const fd = new FormData();
  fd.append('file', file);
  const res = await api('POST', '/api/upload', fd, true);
  if (res.url) {
    newOrderItems[idx][type + 'Url'] = res.url;
    renderItems();
    toast(t('messages.itemSaved'));
  }
}

function clearImage(idx, type) {
  newOrderItems[idx][type + 'Url'] = '';
  renderItems();
}

async function submitNewOrder(e) {
  e.preventDefault();
  
  // Validate
  const errors = [];
  newOrderItems.forEach((item, i) => {
    if (!item.title) errors.push(`${t('newOrder.item')} ${i+1}: ${t('validation.titleRequired')}`);
    if (!item.styleCode) errors.push(`${t('newOrder.item')} ${i+1}: ${t('validation.selectStyle')}`);
    if (!item.colorCode) errors.push(`${t('newOrder.item')} ${i+1}: ${t('validation.selectColor')}`);
    if (!item.sizeCode) errors.push(`${t('newOrder.item')} ${i+1}: ${t('validation.selectSize')}`);
    if (!item.num || item.num < 1) errors.push(`${t('newOrder.item')} ${i+1}: ${t('validation.qtyMustBeGreater')}`);
  });
  
  if (errors.length) {
    toast(errors.join('; '), 'error');
    return;
  }

  const goodsList = newOrderItems.map((item, i) => ({
    title: item.title,
    styleCode: item.styleCode,
    styleName: item.styleName,
    colorCode: item.colorCode,
    colorName: item.colorName,
    sizeCode: item.sizeCode,
    sizeName: item.sizeName,
    craftType: item.craftType,
    num: item.num,
    printUrl: item.printUrl,
    printCode: '',
    mockupUrl: item.mockupUrl,
    mockupCode: '',
  }));

  const payload = {
    consignee_name: el('recipient-name').value,
    phone: el('recipient-phone').value,
    address: el('recipient-address').value,
    city: el('recipient-city').value,
    state: el('recipient-state').value,
    goodsList,
  };

  const res = await api('POST', '/api/orders', payload);
  if (res.platform_oid) {
    toast(t('messages.orderCreated'), 'success');
    newOrderItems = [];
    navigate('orders');
  } else {
    toast(res.message || t('messages.error'), 'error');
  }
}

// ─── Catalog ──────────────────────────────────────────────────────────────────
async function loadCatalog() {
  el('page-actions').innerHTML = '';
  el('view-catalog').innerHTML = `<div class="p-8 text-center text-slate-400 text-sm">${t('dashboard.loading')}</div>`;
  
  const data = await api('GET', '/api/catalog');
  catalog.styles = data.styles || [];
  catalog.colors = data.colors || [];
  catalog.sizes = data.sizes || [];

  const activeTab = new URLSearchParams(window.location.search).get('tab') || 'styles';
  el('view-catalog').innerHTML = `
    <div class="space-y-4">
      <div class="flex gap-2 border-b border-slate-200">
        <button class="catalog-tab px-4 py-2 border-b-2 border-transparent hover:border-slate-300 text-sm font-medium" data-tab="styles" onclick="showCatalogTab('styles')" ${activeTab==='styles'?'style="border-color:rgb(59,130,246)"':''}>${t('catalog.styles')}</button>
        <button class="catalog-tab px-4 py-2 border-b-2 border-transparent hover:border-slate-300 text-sm font-medium" data-tab="colors" onclick="showCatalogTab('colors')" ${activeTab==='colors'?'style="border-color:rgb(59,130,246)"':''}>${t('catalog.colors')}</button>
        <button class="catalog-tab px-4 py-2 border-b-2 border-transparent hover:border-slate-300 text-sm font-medium" data-tab="sizes" onclick="showCatalogTab('sizes')" ${activeTab==='sizes'?'style="border-color:rgb(59,130,246)"':''}>${t('catalog.sizes')}</button>
      </div>
      <div id="catalog-content"></div>
    </div>`;
  
  showCatalogTab(activeTab);
}

function showCatalogTab(tab) {
  const content = el('catalog-content');
  const data = tab === 'styles' ? catalog.styles : tab === 'colors' ? catalog.colors : catalog.sizes;
  
  if (!data.length) {
    content.innerHTML = `<p class="text-sm text-slate-500">${t('catalog.noCatalogItems')}</p>`;
    return;
  }

  const cols = tab === 'styles' ? ['styleName', 'styleCode'] : tab === 'colors' ? ['colorName', 'colorCode'] : ['sizeName', 'sizeCode'];
  const labels = tab === 'styles' ? [t('catalog.styleName'), t('catalog.styleCode')] : tab === 'colors' ? [t('catalog.colorName'), t('catalog.colorCode')] : [t('catalog.sizeName'), t('catalog.sizeCode')];
  
  content.innerHTML = `<div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead>
        <tr class="border-b border-slate-100">
          ${labels.map(l => `<th class="px-4 py-2 text-left text-xs font-semibold text-slate-500 uppercase">${l}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${data.map(item => `
          <tr class="border-b border-slate-50 hover:bg-slate-50">
            ${cols.map(col => `<td class="px-4 py-2 text-slate-600">${item[col]}</td>`).join('')}
          </tr>`).join('')}
      </tbody>
    </table>
  </div>`;
}

// ─── Settings ─────────────────────────────────────────────────────────────────
async function loadSettings() {
  el('page-actions').innerHTML = '';
  el('view-settings').innerHTML = `<div class="p-8 text-center text-slate-400 text-sm">${t('dashboard.loading')}</div>`;
  
  const settings = await api('GET', '/api/settings');
  
  el('view-settings').innerHTML = `
    <form class="max-w-2xl space-y-6" onsubmit="saveSettings(event)">
      <fieldset class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 space-y-4">
        <h3 class="font-semibold text-slate-900">${t('settings.supplierSettings')}</h3>
        
        <div>
          <label class="form-label">${t('settings.supplierName')}</label>
          <input id="supplier-name" class="form-input" placeholder="${t('settings.supplierNamePlaceholder')}" value="${settings.supplier_name || ''}">
        </div>
        
        <div>
          <label class="form-label">${t('settings.apiKey')}</label>
          <input id="api-key" class="form-input font-mono" placeholder="${t('settings.apiKeyPlaceholder')}" value="${settings.api_key || ''}">
        </div>
        
        <div>
          <label class="form-label">${t('settings.apiUrl')}</label>
          <input id="api-url" class="form-input" placeholder="${t('settings.apiUrlPlaceholder')}" value="${settings.api_url || ''}">
        </div>
        
        <button type="button" class="btn btn-secondary text-sm" onclick="testConnection()">${t('buttons.testConnection')}</button>
        <div id="connection-status" class="hidden text-sm p-3 rounded-lg"></div>
      </fieldset>

      <div class="flex gap-2">
        <button type="button" class="btn btn-secondary flex-1" onclick="navigate('dashboard')">${t('buttons.cancel')}</button>
        <button type="submit" class="btn btn-primary flex-1">${t('buttons.save')}</button>
      </div>
    </form>`;
}

async function saveSettings() {
  const res = await api('PUT', '/api/settings', {
    supplier_name: el('supplier-name').value,
    api_key: el('api-key').value,
    api_url: el('api-url').value,
  });
  if (res.success) {
    toast(t('messages.settingsSaved'), 'success');
  } else {
    toast(res.message || t('messages.error'), 'error');
  }
}

async function testConnection() {
  const statusEl = el('connection-status');
  statusEl.classList.remove('hidden');
  statusEl.className = 'text-sm p-3 rounded-lg bg-slate-100 text-slate-600';
  statusEl.textContent = t('messages.testing');
  
  const res = await api('POST', '/api/settings/test', {
    api_url: el('api-url').value,
    api_key: el('api-key').value,
  });
  
  if (res.success) {
    statusEl.className = 'text-sm p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700';
    statusEl.textContent = `✓ ${t('messages.connectionSuccessful')}`;
  } else {
    statusEl.className = 'text-sm p-3 rounded-lg bg-red-50 border border-red-200 text-red-700';
    statusEl.textContent = `✕ ${res.message || t('messages.connectionFailed')}`;
  }
}

function updateEnvBadge(env) {
  const badge = el('env-badge');
  if (badge) {
    badge.textContent = env;
    badge.className = env === 'prod' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700';
  }
}

// ─── Init ─────────────────────────────────────────────────────────────────────
window.addEventListener('load', () => {
  navigate('dashboard');
});
