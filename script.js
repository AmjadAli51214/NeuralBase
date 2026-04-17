// ── State ──
let apiCalls = 1284930;
let tokens = 48200000;
let modelCount = 0;
let latency = 142;
let loads = [78, 54, 31, 5];
let reqs = [2400, 1800, 890, 12];

const STORAGE_KEY = 'neuralbase_models';

const defaultModels = [
  { name: 'GPT-Vision-4x', status: 'Active', statusClass: 'tag-active', load: 78, req: 2400 },
  { name: 'Claude-Nano', status: 'Active', statusClass: 'tag-active', load: 54, req: 1800 },
  { name: 'EmbedBase-v3', status: 'Beta', statusClass: 'tag-beta', load: 31, req: 890 },
  { name: 'AudioLM-2', status: 'Idle', statusClass: 'tag-idle', load: 5, req: 12 }
];

function loadModelsFromStorage() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultModels));
    return [...defaultModels];
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultModels));
      return [...defaultModels];
    }
    return parsed;
  } catch (_) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultModels));
    return [...defaultModels];
  }
}

function saveModelsToStorage(models) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(models));
}

function renderModelsTable() {
  const tbody = document.getElementById('models-tbody');
  if (!tbody) return;

  const models = loadModelsFromStorage();
  tbody.innerHTML = '';

  models.forEach((m, i) => {
    const safeLoad = Number.isFinite(m.load) ? m.load : 5;
    const safeReq = Number.isFinite(m.req) ? m.req : 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><div class="model-name">${m.name}</div></td>
      <td><span class="model-tag ${m.statusClass || 'tag-beta'}">${m.status || 'Beta'}</span></td>
      <td><div class="progress-bar"><div class="progress-fill" id="load-${i}" style="width:${safeLoad}%"></div></div></td>
      <td class="req-val" id="req-${i}">${formatNum(safeReq)}</td>
    `;
    tbody.appendChild(tr);
  });

  loads = models.map(m => (Number.isFinite(m.load) ? m.load : 5));
  reqs = models.map(m => (Number.isFinite(m.req) ? m.req : 0));
  modelCount = models.length;

  const modelsEl = document.getElementById('models-count');
  if (modelsEl) modelsEl.textContent = modelCount;
  const badge = document.getElementById('model-count-badge');
  if (badge) badge.textContent = modelCount;
  const label = document.getElementById('model-count-label');
  if (label) label.textContent = modelCount + ' total';
}

const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
let inference = [65, 78, 55, 90, 72, 45, 88];
let training   = [30, 25, 40, 20, 35, 55, 28];

// ── Clock ──
function updateTime() {
  const now = new Date();
  const timeEl = document.getElementById('time-display');
  const dateEl = document.getElementById('date-display');
  if (timeEl) timeEl.textContent = now.toLocaleTimeString('en-US', { hour12: false });
  if (dateEl) dateEl.textContent = now.toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}
updateTime();
setInterval(updateTime, 1000);

// ── Animated counter on load ──
function animateCount(el, target, suffix = '', duration = 1500) {
  if (!el) return;
  let start = 0;
  const step = target / (duration / 16);
  const timer = setInterval(() => {
    start = Math.min(start + step, target);
    el.textContent = formatNum(Math.floor(start)) + suffix;
    if (start >= target) clearInterval(timer);
  }, 16);
}

function formatNum(n) {
  if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
  if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
  return n.toString();
}

setTimeout(() => {
  animateCount(document.getElementById('api-calls'), apiCalls);
  animateCount(document.getElementById('tokens'), tokens);
  animateCount(document.getElementById('models-count'), modelCount);
  animateCount(document.getElementById('latency'), latency, 'ms');
}, 300);

// ── Bar chart ──
function buildBarChart() {
  const chart = document.getElementById('bar-chart');
  if (!chart) return;
  chart.innerHTML = '';

  days.forEach((day, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'bar-wrap';
    wrap.id = 'bar-wrap-' + i;

    const b1 = document.createElement('div');
    b1.className = 'bar ' + (i === 6 ? 'active-bar' : 'accent');
    b1.id = 'bar1-' + i;
    b1.style.height = '0px';

    const b2 = document.createElement('div');
    b2.className = 'bar accent2';
    b2.id = 'bar2-' + i;
    b2.style.height = '0px';

    const lbl = document.createElement('span');
    lbl.className = 'bar-label';
    lbl.textContent = day;

    wrap.appendChild(b1);
    wrap.appendChild(b2);
    wrap.appendChild(lbl);
    chart.appendChild(wrap);

    setTimeout(() => {
      b1.style.height = (inference[i] * 0.9) + 'px';
      b2.style.height = (training[i] * 0.7) + 'px';
    }, 400 + i * 60);
  });
}

buildBarChart();

function updateBarChart() {
  days.forEach((day, i) => {
    const delta1 = Math.floor(Math.random() * 14) - 7;
    const delta2 = Math.floor(Math.random() * 10) - 5;
    inference[i] = Math.max(20, Math.min(100, inference[i] + delta1));
    training[i]  = Math.max(10, Math.min(60,  training[i]  + delta2));

    const b1 = document.getElementById('bar1-' + i);
    const b2 = document.getElementById('bar2-' + i);
    if (b1) b1.style.height = (inference[i] * 0.9) + 'px';
    if (b2) b2.style.height = (training[i] * 0.7) + 'px';
  });

  // update badge
  const total = inference.reduce((a, b) => a + b, 0);
  const prev  = 560;
  const pct   = (((total - prev) / prev) * 100).toFixed(1);
  const badge = document.getElementById('volume-badge');
  if (badge) badge.textContent = (pct >= 0 ? '+' : '') + pct + '%';
}

// ── Live stat updates (scoreboard style) ──
function flashEl(el, dir) {
  if (!el) return;
  el.classList.remove('flash-up', 'flash-down');
  void el.offsetWidth;
  el.classList.add(dir === 'up' ? 'flash-up' : 'flash-down');
  setTimeout(() => el.classList.remove('flash-up', 'flash-down'), 600);
}

function updateStats() {
  // API calls
  const apiDelta = Math.floor(Math.random() * 3000) - 500;
  apiCalls = Math.max(0, apiCalls + apiDelta);
  const apiEl = document.getElementById('api-calls');
  if (apiEl) {
    apiEl.textContent = formatNum(apiCalls);
    flashEl(apiEl, apiDelta > 0 ? 'up' : 'down');
  }

  // Tokens
  const tokDelta = Math.floor(Math.random() * 50000) - 10000;
  tokens = Math.max(0, tokens + tokDelta);
  const tokEl = document.getElementById('tokens');
  if (tokEl) {
    tokEl.textContent = formatNum(tokens);
    flashEl(tokEl, tokDelta > 0 ? 'up' : 'down');
  }

  // Latency
  const latDelta = Math.floor(Math.random() * 20) - 10;
  latency = Math.max(80, Math.min(300, latency + latDelta));
  const latEl = document.getElementById('latency');
  if (latEl) {
    latEl.textContent = latency + 'ms';
    flashEl(latEl, latDelta < 0 ? 'up' : 'down');
  }
  const latChange = document.getElementById('latency-change');
  if (latChange) {
    latChange.textContent = latDelta < 0 ? `↓ ${Math.abs(latDelta)}ms improvement` : `↑ ${latDelta}ms increase`;
    latChange.className = 'stat-change ' + (latDelta < 0 ? 'up' : 'down');
  }

  // Model loads & req/s
  loads = loads.map((l, i) => {
    const newL = Math.max(1, Math.min(99, l + (Math.floor(Math.random() * 12) - 6)));
    const bar = document.getElementById('load-' + i);
    if (bar) bar.style.width = newL + '%';
    return newL;
  });

  reqs = reqs.map((r, i) => {
    if (i === loads.length - 1) return r; // keep the lowest-priority model relatively stable
    const newR = Math.max(10, r + Math.floor(Math.random() * 200) - 100);
    const el = document.getElementById('req-' + i);
    if (el) el.textContent = formatNum(newR);
    return newR;
  });

}

// ── Uptime donut fluctuation ──
function updateDonut() {
  const uptime = (93 + Math.random() * 2).toFixed(1);
  const el = document.getElementById('uptime-val');
  if (el) el.textContent = uptime + '%';
}

// ── Activity feed ──
const activityPool = [
  { dot: 'dot-green',  title: 'Model deployed successfully', desc: () => `${randomModel()} → prod-cluster-0${rand(1,3)}` },
  { dot: 'dot-blue',   title: 'API key rotated',             desc: () => `sk-prod-...${randHex(4)} by admin` },
  { dot: 'dot-amber',  title: 'Rate limit warning',          desc: () => `Endpoint /v1/${randomEndpoint()} — ${rand(75,95)}% capacity` },
  { dot: 'dot-purple', title: 'Fine-tune job completed',     desc: () => `${randomModel()}-ft-v${rand(1,5)} — ${rand(94,99)}.${rand(0,9)}% accuracy` },
  { dot: 'dot-red',    title: 'Node timeout — auto-recovered', desc: () => `${randomRegion()} worker restarted` },
  { dot: 'dot-blue',   title: 'New inference request spike',  desc: () => `${rand(500,2000)} req/s on /v1/completions` },
  { dot: 'dot-green',  title: 'Auto-scaling triggered',       desc: () => `+${rand(1,4)} workers added to cluster` },
  { dot: 'dot-amber',  title: 'Memory usage high',            desc: () => `${randomModel()} at ${rand(80,95)}% memory` },
];

const models    = ['GPT-Vision-4x','Claude-Nano','EmbedBase-v3','AudioLM-2','Llama-3-70B'];
const endpoints = ['chat','completions','embeddings','fine-tunes'];
const regions   = ['us-east-1','us-west-2','eu-central-1','ap-south-1'];

function randomModel()    { return models[Math.floor(Math.random() * models.length)]; }
function randomEndpoint() { return endpoints[Math.floor(Math.random() * endpoints.length)]; }
function randomRegion()   { return regions[Math.floor(Math.random() * regions.length)]; }
function rand(a, b)       { return Math.floor(Math.random() * (b - a + 1)) + a; }
function randHex(n)       { return Math.random().toString(16).slice(2, 2+n); }

let activitySeconds = 0;

function addActivity() {
  const list = document.getElementById('activity-list');
  if (!list) return;

  const item = activityPool[Math.floor(Math.random() * activityPool.length)];
  activitySeconds += rand(30, 120);

  const div = document.createElement('div');
  div.className = 'activity-item';
  div.innerHTML = `
    <div class="activity-dot-wrap"><div class="activity-dot ${item.dot}"></div></div>
    <div class="activity-content">
      <div class="activity-title">${item.title}</div>
      <div class="activity-desc">${item.desc()}</div>
    </div>
    <div class="activity-time">just now</div>
  `;

  list.insertBefore(div, list.firstChild);

  // keep max 6 items
  while (list.children.length > 6) list.removeChild(list.lastChild);

  // update old times
  const items = list.querySelectorAll('.activity-time');
  const labels = ['just now','1m ago','3m ago','8m ago','18m ago','35m ago'];
  items.forEach((el, i) => { el.textContent = labels[i] || '1h ago'; });
}

// ── Nav active state ──
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    const page = item.dataset.page;
    const title = document.getElementById('page-title');
    if (title) title.textContent = item.textContent.trim().replace(/\d+$/, '').trim();
    closeSidebar();
  });
});

// ── New Model button ──
document.getElementById('new-model-btn')?.addEventListener('click', () => {
  window.open('new-model.html', '_blank', 'noopener');
});

// ── Mobile sidebar ──
function openSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-overlay')?.classList.add('show');
}

function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-overlay')?.classList.remove('show');
}

document.getElementById('hamburger')?.addEventListener('click', openSidebar);
document.getElementById('sidebar-close')?.addEventListener('click', closeSidebar);
document.getElementById('sidebar-overlay')?.addEventListener('click', closeSidebar);

// ── Toast helper ──
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2800);
}

const createdName = sessionStorage.getItem('modelCreatedName');
if (createdName) {
  sessionStorage.removeItem('modelCreatedName');
  setTimeout(() => showToast(`✓ ${createdName} added successfully`), 500);
}

renderModelsTable();

// ── Intervals ──
setInterval(updateStats,    2000);
setInterval(updateBarChart, 4000);
setInterval(updateDonut,    3000);
setInterval(addActivity,    5000);
