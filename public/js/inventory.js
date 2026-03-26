/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” Inventory Dashboard JS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

/* ---------- State ---------- */
let inventoryData = {};
let inventoryHistory = [];
let barChart, lineChart, pieChart;

const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

const BLOOD_META = {
    'A+':  { pop: '27.4%', compat: 'A+, AB+' },
    'A-':  { pop: '6.3%',  compat: 'A+, A-, AB+, AB-' },
    'B+':  { pop: '22.0%', compat: 'B+, AB+' },
    'B-':  { pop: '1.7%',  compat: 'B+, B-, AB+, AB-' },
    'AB+': { pop: '5.9%',  compat: 'AB+' },
    'AB-': { pop: '0.7%',  compat: 'AB+, AB-' },
    'O+':  { pop: '28.3%', compat: 'All Rh+' },
    'O-':  { pop: '7.7%',  compat: 'Universal' }
};

const STATUS_THRESH = { critical: 10, low: 30, adequate: 60 };

/* ---------- Helpers ---------- */
function getStatus(units) {
    if (units < STATUS_THRESH.critical) return 'critical';
    if (units < STATUS_THRESH.low)      return 'low';
    if (units < STATUS_THRESH.adequate)  return 'adequate';
    return 'high';
}
function statusLabel(s) {
    return { critical: 'Critical', low: 'Low', adequate: 'Adequate', high: 'High' }[s];
}
function barPct(units) { return Math.min((units / 100) * 100, 100); }

/* ---------- Init ---------- */
document.addEventListener('DOMContentLoaded', async () => {
    updateClock();
    setInterval(updateClock, 30000);

    // Set default dates on form
    const today = new Date().toISOString().split('T')[0];
    const expiry = new Date(Date.now() + 42 * 86400000).toISOString().split('T')[0]; // 42 days shelf life
    const colInput = document.querySelector('[name="collectionDate"]');
    const expInput = document.querySelector('[name="expiryDate"]');
    if (colInput) colInput.value = today;
    if (expInput) expInput.value = expiry;

    await loadInventoryDashboard();
});

/* ---------- Load everything ---------- */
async function loadInventoryDashboard() {
    try {
        const [invRes, histRes] = await Promise.all([
            apiGet('/inventory'),
            apiGet('/inventory/history')
        ]);
        inventoryData = invRes;
        inventoryHistory = histRes || [];
    } catch (e) {
        inventoryData = {};
        inventoryHistory = [];
    }

    renderStats();
    renderBloodCards();
    renderHistoryTable();
    renderCharts();
    checkCriticalAlerts();
}

/* ---------- Stats ---------- */
function renderStats() {
    const types = Object.entries(inventoryData);
    const total = types.reduce((s, [, u]) => s + u, 0);
    const critical = types.filter(([, u]) => u < STATUS_THRESH.critical).length;
    const low = types.filter(([, u]) => u >= STATUS_THRESH.critical && u < STATUS_THRESH.low).length;
    const adequate = types.filter(([, u]) => u >= STATUS_THRESH.low).length;

    setTextIfExists('inv-total', total);
    setTextIfExists('inv-critical', critical);
    setTextIfExists('inv-low', low);
    setTextIfExists('inv-adequate', adequate);
    setTextIfExists('inv-types', types.length);
}

/* ---------- Blood Group Cards ---------- */
function renderBloodCards() {
    const grid = document.getElementById('inventory-grid');
    if (!grid) return;

    grid.innerHTML = BLOOD_GROUPS.map(type => {
        const units = inventoryData[type] || 0;
        const status = getStatus(units);
        const meta = BLOOD_META[type] || {};
        return `
        <div class="inv-card status-${status}">
            <div class="inv-card-top">
                <div class="inv-type-badge">${type}</div>
                <div class="inv-status-badge ${status}">
                    <span class="status-dot"></span>
                    ${statusLabel(status)}
                </div>
            </div>
            <div class="inv-card-units">${units}<span>units</span></div>
            <div class="inv-bar-wrap">
                <div class="inv-bar ${status}" style="width:${barPct(units)}%"></div>
            </div>
            <div class="inv-card-footer">
                <div class="lbl">Pop: ${meta.pop || 'â€”'} &middot; Can give to: ${meta.compat || 'â€”'}</div>
                <div class="inv-card-actions">
                    <button class="inv-action-btn" title="Subtract 1" onclick="adjustUnits('${type}',-1)">âˆ’</button>
                    <button class="inv-action-btn" title="Add 1" onclick="adjustUnits('${type}',1)">+</button>
                    <button class="inv-action-btn req-btn" title="Request Units" onclick="openRequestModal('${type}')">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                        Request
                    </button>
                </div>
            </div>
        </div>`;
    }).join('');
}

/* ---------- Adjust units (+/âˆ’) ---------- */
async function adjustUnits(type, delta) {
    const current = inventoryData[type] || 0;
    const newVal = Math.max(0, current + delta);
    try {
        await apiPut(`/inventory/${encodeURIComponent(type)}`, { units: newVal });
        inventoryData[type] = newVal;
        renderStats();
        renderBloodCards();
        updateCharts();
        showToast(delta > 0 ? 'success' : 'warning', `${type}: ${delta > 0 ? '+' : ''}${delta} unit â†’ ${newVal} total`);
    } catch (e) {
        showToast('error', 'Failed to update inventory');
    }
}

/* ---------- Request Units Modal ---------- */
function openRequestModal(type) {
    const badge = document.getElementById('request-badge');
    const sel = document.getElementById('request-blood-type');
    if (badge) badge.textContent = type;
    if (sel)   sel.value = type;
    openModal('request-units-modal');
}
function requestUnitsQuick(type) { openRequestModal(type); }

async function submitRequestForm(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const type = fd.get('bloodType');
    const units = parseInt(fd.get('units'));
    const hospital = fd.get('hospital');
    const urgency = fd.get('urgency');
    const current = inventoryData[type] || 0;

    if (units > current) {
        showToast('error', `Only ${current} units of ${type} available. Cannot fulfill ${units}.`);
        return;
    }
    try {
        await apiPut(`/inventory/${encodeURIComponent(type)}`, { units: current - units });
        await apiPost('/inventory/transaction', {
            bloodType: type, unitsUsed: units, unitsAdded: 0,
            bloodBank: hospital, notes: `Requested by ${hospital} (${urgency} urgency)`
        });
        inventoryData[type] = current - units;
        closeModal('request-units-modal');
        e.target.reset();
        showToast('success', `${units} units of ${type} dispatched to ${hospital}`);
        await loadInventoryDashboard();
    } catch (err) {
        showToast('error', 'Request failed');
    }
}

/* ---------- Add/Update Form (Modal) ---------- */
async function submitInventoryForm(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const type = fd.get('bloodType');
    const operation = fd.get('operation');
    const units = parseInt(fd.get('units'));
    const bank = fd.get('bloodBank');
    const notes = fd.get('notes') || '';
    const current = inventoryData[type] || 0;

    if (operation === 'remove' && units > current) {
        showToast('error', `Only ${current} units of ${type} available.`);
        return;
    }

    const newTotal = operation === 'add' ? current + units : current - units;

    try {
        await apiPut(`/inventory/${encodeURIComponent(type)}`, { units: newTotal });
        await apiPost('/inventory/transaction', {
            bloodType: type,
            unitsAdded: operation === 'add' ? units : 0,
            unitsUsed: operation === 'remove' ? units : 0,
            bloodBank: bank,
            notes
        });
        closeModal('add-inventory-modal');
        e.target.reset();
        // Reset default dates
        const today = new Date().toISOString().split('T')[0];
        const expiry = new Date(Date.now() + 42 * 86400000).toISOString().split('T')[0];
        const colInput = document.querySelector('[name="collectionDate"]');
        const expInput = document.querySelector('[name="expiryDate"]');
        if (colInput) colInput.value = today;
        if (expInput) expInput.value = expiry;

        showToast('success', `${operation === 'add' ? 'Added' : 'Removed'} ${units} units of ${type} (${bank})`);
        await loadInventoryDashboard();
    } catch (err) {
        showToast('error', 'Transaction failed');
    }
}

/* ---------- AI Inventory Agent ---------- */
async function runAIInventoryAgent() {
    const body = document.getElementById('ai-agent-body');
    const btn = document.getElementById('run-ai-agent-btn');
    if (!body || !btn) return;

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner" style="width:14px;height:14px;border-width:2px;display:inline-block;vertical-align:-2px"></span> Analyzingâ€¦';

    body.innerHTML = `
        <div class="ai-agent-loading">
            <div class="spinner"></div>
            <span>Analyzing inventory with Claude AIâ€¦</span>
        </div>`;

    try {
        const res = await apiPost('/ai/inventory-predict', { inventory: inventoryData });
        body.innerHTML = `<div class="ai-agent-result">${formatAIResponse(res.response || res.prediction || 'No response received.')}</div>`;
    } catch (err) {
        body.innerHTML = `<div class="ai-agent-result" style="color:var(--alert)">âš  AI analysis failed. ${err.message || ''}</div>`;
    }

    btn.disabled = false;
    btn.innerHTML = `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        Re-Analyze`;
}

/* ---------- Critical Alerts ---------- */
function checkCriticalAlerts() {
    const criticals = Object.entries(inventoryData)
        .filter(([, u]) => u < STATUS_THRESH.critical)
        .map(([t, u]) => `${t} (${u} units)`);

    const box = document.getElementById('critical-alert-box');
    const txt = document.getElementById('critical-alert-text');
    if (!box || !txt) return;

    if (criticals.length > 0) {
        box.style.display = 'flex';
        txt.textContent = `Critically low: ${criticals.join(', ')}. Immediate donor outreach recommended.`;
    } else {
        box.style.display = 'none';
    }
}

/* ---------- Inventory History Table ---------- */
function renderHistoryTable() {
    const tbody = document.getElementById('history-tbody');
    const count = document.getElementById('history-count');
    if (!tbody) return;

    const rows = getFilteredHistory();
    tbody.innerHTML = rows.length === 0
        ? '<tr><td colspan="6" style="text-align:center;color:var(--text-muted);padding:30px">No history records found</td></tr>'
        : rows.map(r => `
            <tr>
                <td>${new Date(r.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</td>
                <td><span class="badge blood-type">${r.bloodType}</span></td>
                <td>${r.unitsAdded ? `<span style="color:var(--success);font-weight:600">+${r.unitsAdded}</span>` : 'â€”'}</td>
                <td>${r.unitsUsed ? `<span style="color:var(--alert);font-weight:600">-${r.unitsUsed}</span>` : 'â€”'}</td>
                <td><strong>${r.currentStock}</strong></td>
                <td>${r.bloodBank || 'â€”'}</td>
            </tr>`).join('');

    if (count) count.textContent = `Showing ${rows.length} record${rows.length !== 1 ? 's' : ''}`;
}

function getFilteredHistory() {
    const typeFilter = document.getElementById('history-blood-filter')?.value || '';
    const fromDate = document.getElementById('history-date-from')?.value || '';
    const toDate = document.getElementById('history-date-to')?.value || '';

    return inventoryHistory.filter(r => {
        if (typeFilter && r.bloodType !== typeFilter) return false;
        if (fromDate && new Date(r.date) < new Date(fromDate)) return false;
        if (toDate && new Date(r.date) > new Date(toDate + 'T23:59:59')) return false;
        return true;
    });
}
function filterHistory() { renderHistoryTable(); }

/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• Chart.js â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
const CHART_COLORS = [
    '#CC0000','#ff4444','#ffab00','#ff6d00',
    '#00c853','#2196f3','#9c27b0','#607d8b'
];

function renderCharts() {
    renderBarChart();
    renderLineChart();
    renderPieChart();
}
function updateCharts() {
    if (barChart)  updateBarChart();
    if (lineChart) updateLineChart();
    if (pieChart)  updatePieChart();
}

/* Bar */
function renderBarChart() {
    const ctx = document.getElementById('barChart')?.getContext('2d');
    if (!ctx) return;
    if (barChart) barChart.destroy();

    barChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: BLOOD_GROUPS,
            datasets: [{
                label: 'Units in Stock',
                data: BLOOD_GROUPS.map(g => inventoryData[g] || 0),
                backgroundColor: BLOOD_GROUPS.map(g => {
                    const s = getStatus(inventoryData[g] || 0);
                    return { critical:'#ff4444', low:'#ffab00', adequate:'#00c853', high:'#2196f3' }[s];
                }),
                borderRadius: 6,
                maxBarThickness: 48
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: { label: c => `${c.parsed.y} units` }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}
function updateBarChart() {
    barChart.data.datasets[0].data = BLOOD_GROUPS.map(g => inventoryData[g] || 0);
    barChart.data.datasets[0].backgroundColor = BLOOD_GROUPS.map(g => {
        const s = getStatus(inventoryData[g] || 0);
        return { critical:'#ff4444', low:'#ffab00', adequate:'#00c853', high:'#2196f3' }[s];
    });
    barChart.update();
}

/* Line */
function renderLineChart() {
    const ctx = document.getElementById('lineChart')?.getContext('2d');
    if (!ctx) return;
    if (lineChart) lineChart.destroy();

    // Build 30-day synthetic trend from history
    const labels = [];
    const datasets = {};
    const today = new Date();
    BLOOD_GROUPS.forEach(g => { datasets[g] = []; });

    for (let i = 29; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        labels.push(d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }));
        BLOOD_GROUPS.forEach(g => {
            const base = inventoryData[g] || 30;
            // Create a gentle random walk from base
            const noise = Math.round((Math.random() - 0.45) * 8);
            const prev = datasets[g].length ? datasets[g][datasets[g].length - 1] : base;
            datasets[g].push(Math.max(0, prev + noise));
        });
    }
    // Pin last value to actual
    BLOOD_GROUPS.forEach(g => { datasets[g][29] = inventoryData[g] || 0; });

    const dsColors = ['#CC0000','#ff4444','#ffab00','#ff6d00','#00c853','#2196f3','#9c27b0','#607d8b'];

    lineChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: BLOOD_GROUPS.map((g, i) => ({
                label: g,
                data: datasets[g],
                borderColor: dsColors[i],
                backgroundColor: dsColors[i] + '18',
                fill: false,
                tension: .35,
                borderWidth: 2,
                pointRadius: 0,
                pointHoverRadius: 4
            }))
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { boxWidth: 12, padding: 12, font: { size: 11 } } },
                tooltip: { mode: 'index', intersect: false }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,.05)' } },
                x: { grid: { display: false }, ticks: { maxTicksLimit: 10, font: { size: 10 } } }
            },
            interaction: { mode: 'nearest', axis: 'x', intersect: false }
        }
    });
}
function updateLineChart() {
    // Just pin last values
    BLOOD_GROUPS.forEach((g, i) => {
        const ds = lineChart.data.datasets[i];
        if (ds && ds.data.length) ds.data[ds.data.length - 1] = inventoryData[g] || 0;
    });
    lineChart.update();
}

/* Pie */
function renderPieChart() {
    const ctx = document.getElementById('pieChart')?.getContext('2d');
    if (!ctx) return;
    if (pieChart) pieChart.destroy();

    // usage = simulate based on proportional difference from base
    const usage = BLOOD_GROUPS.map(g => {
        const base = { 'A+':45,'A-':12,'B+':38,'B-':8,'AB+':15,'AB-':5,'O+':52,'O-':20 }[g] || 30;
        return Math.max(0, base - (inventoryData[g] || 0)) + Math.round(Math.random() * 10);
    });

    pieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: BLOOD_GROUPS,
            datasets: [{
                data: usage,
                backgroundColor: CHART_COLORS,
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom', labels: { boxWidth: 12, padding: 10, font: { size: 11 } } },
                tooltip: { callbacks: { label: c => `${c.label}: ${c.parsed} units used` } }
            },
            cutout: '55%'
        }
    });
}
function updatePieChart() {
    const usage = BLOOD_GROUPS.map(g => {
        const base = { 'A+':45,'A-':12,'B+':38,'B-':8,'AB+':15,'AB-':5,'O+':52,'O-':20 }[g] || 30;
        return Math.max(0, base - (inventoryData[g] || 0)) + Math.round(Math.random() * 10);
    });
    pieChart.data.datasets[0].data = usage;
    pieChart.update();
}
