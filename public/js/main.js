/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” Main JavaScript
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

const API = '';

// â”€â”€ Enhanced Toast Notifications â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        container.setAttribute('role', 'status');
        container.setAttribute('aria-live', 'polite');
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', 'alert');
    const icons = { success: 'âœ“', error: 'âœ•', info: 'â„¹', warning: 'âš ' };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || 'â„¹'}</span> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(120%)';
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// â”€â”€ Mobile Sidebar Toggle â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.classList.toggle('open');
}

// Close sidebar on outside click (mobile)
document.addEventListener('click', (e) => {
    const sidebar = document.querySelector('.sidebar');
    const toggle = document.querySelector('.mobile-toggle');
    if (sidebar && sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) && !toggle?.contains(e.target)) {
        sidebar.classList.remove('open');
    }
});

// â”€â”€ Update Clock â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function updateClock() {
    const el = document.getElementById('live-clock');
    if (el) {
        const now = new Date();
        el.textContent = now.toLocaleString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    }
}
setInterval(updateClock, 30000);

// â”€â”€ Fetch Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function apiGet(path) {
    const res = await fetch(`${API}/api${path}`);
    return res.json();
}

async function apiPost(path, data) {
    const res = await fetch(`${API}/api${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function apiPut(path, data) {
    const res = await fetch(`${API}/api${path}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}

async function apiDelete(path) {
    const res = await fetch(`${API}/api${path}`, { method: 'DELETE' });
    return res.json();
}

// â”€â”€ Markdown-like Formatting â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function formatAIResponse(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/^â€¢ /gm, '<span style="color:var(--primary)">â—</span> ')
        .replace(/^(\d+)\. /gm, '<span style="color:var(--primary);font-weight:700">$1.</span> ')
        .replace(/âš ï¸/g, '<span style="color:var(--warning)">âš ï¸</span>')
        .replace(/\n/g, '<br>');
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PAGE: Dashboard (index.html)
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadDashboard() {
    try {
        const [inventory, donors, emergencies, appointments] = await Promise.all([
            apiGet('/inventory'),
            apiGet('/donors'),
            apiGet('/emergencies'),
            apiGet('/appointments')
        ]);

        // Stat values
        const totalUnits = Object.values(inventory).reduce((s, v) => s + v.units, 0);
        const activeDonors = donors.filter(d => d.eligible).length;
        const activeEmergencies = emergencies.filter(e => e.status === 'active').length;
        const pendingAppts = appointments.filter(a => a.status === 'pending').length;

        setTextIfExists('stat-total-units', totalUnits);
        setTextIfExists('stat-active-donors', activeDonors);
        setTextIfExists('stat-emergencies', activeEmergencies);
        setTextIfExists('stat-appointments', pendingAppts);

        // Mini inventory bars
        const miniInv = document.getElementById('mini-inventory');
        if (miniInv) {
            miniInv.innerHTML = Object.entries(inventory).map(([type, data]) => {
                const pct = Math.min((data.units / 60) * 100, 100);
                const cls = data.units < 10 ? 'critical' : data.units < 20 ? 'low' : data.units < 40 ? 'normal' : 'high';
                return `<div class="chart-bar-row">
                    <span class="chart-bar-label">${type}</span>
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill ${cls === 'critical' ? 'red' : cls === 'low' ? 'orange' : cls === 'normal' ? 'green' : 'blue'}" style="width:${pct}%">${data.units}</div>
                    </div>
                </div>`;
            }).join('');
        }

        // Recent emergencies
        const emergList = document.getElementById('recent-emergencies');
        if (emergList) {
            const active = emergencies.filter(e => e.status === 'active');
            if (active.length === 0) {
                emergList.innerHTML = '<div class="empty-state"><div class="icon">âœ“</div><h3>No Active Emergencies</h3><p>All requests have been resolved</p></div>';
            } else {
                emergList.innerHTML = active.map(e => `
                    <div class="emergency-card ${e.urgency}">
                        <div class="emergency-header">
                            <span class="badge blood-type">${e.bloodType}</span>
                            <span class="badge ${e.urgency === 'critical' ? 'danger' : 'warning'}">${e.urgency.toUpperCase()}</span>
                        </div>
                        <div class="emergency-details">
                            <div class="emergency-detail"><div class="label">Hospital</div><div class="value">${e.hospital}</div></div>
                            <div class="emergency-detail"><div class="label">Units</div><div class="value">${e.units}</div></div>
                            <div class="emergency-detail"><div class="label">Patient</div><div class="value">${e.patient}</div></div>
                        </div>
                    </div>`).join('');
            }
        }
    } catch (err) {
        console.error('Dashboard load error:', err);
    }
}

function setTextIfExists(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PAGE: Donors
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadDonors() {
    try {
        const donors = await apiGet('/donors');
        const tbody = document.getElementById('donors-tbody');
        if (!tbody) return;
        tbody.innerHTML = donors.map(d => `
            <tr>
                <td><strong>${d.name}</strong></td>
                <td><span class="badge blood-type">${d.bloodType}</span></td>
                <td>${d.age}</td>
                <td>${d.phone}</td>
                <td>${d.email}</td>
                <td>${d.lastDonation || 'Never'}</td>
                <td>${d.donations}</td>
                <td><span class="badge ${d.eligible ? 'success' : 'danger'}">${d.eligible ? 'Eligible' : 'Not Eligible'}</span></td>
                <td>
                    <button class="btn btn-danger btn-sm" onclick="deleteDonor(${d.id})">âœ•</button>
                </td>
            </tr>`).join('');

        setTextIfExists('donor-count', donors.length);
        setTextIfExists('eligible-count', donors.filter(d => d.eligible).length);
    } catch (err) {
        console.error('Load donors error:', err);
    }
}

async function addDonor(event) {
    event.preventDefault();
    const form = event.target;
    const data = {
        name: form.name.value,
        bloodType: form.bloodType.value,
        age: form.age.value,
        phone: form.phone.value,
        email: form.email.value
    };
    try {
        await apiPost('/donors', data);
        form.reset();
        closeModal('donor-modal');
        showToast('Donor registered successfully!', 'success');
        loadDonors();
    } catch (err) {
        showToast('Failed to register donor', 'error');
    }
}

async function deleteDonor(id) {
    if (!confirm('Remove this donor?')) return;
    try {
        await apiDelete(`/donors/${id}`);
        showToast('Donor removed', 'info');
        loadDonors();
    } catch (err) {
        showToast('Failed to remove donor', 'error');
    }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PAGE: Inventory
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadInventory() {
    try {
        const inventory = await apiGet('/inventory');
        const grid = document.getElementById('inventory-grid');
        if (!grid) return;

        grid.innerHTML = Object.entries(inventory).map(([type, data]) => {
            const pct = Math.min((data.units / 60) * 100, 100);
            const cls = data.units < 10 ? 'critical' : data.units < 20 ? 'low' : data.units < 40 ? 'normal' : 'high';
            const statusText = data.units < 10 ? 'âš  Critical' : data.units < 20 ? 'âš¡ Low' : data.units < 40 ? 'âœ“ Normal' : 'â˜… Well Stocked';
            return `
            <div class="blood-type-card">
                <div class="blood-type-header">
                    <span class="blood-type-label">${type}</span>
                    <span class="blood-type-units">${data.units} <small style="font-size:0.7rem;color:var(--text-muted)">units</small></span>
                </div>
                <div class="blood-progress">
                    <div class="blood-progress-bar ${cls}" style="width:${pct}%"></div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between">
                    <span class="blood-type-status">${statusText}</span>
                    <div style="display:flex;gap:4px">
                        <button class="btn btn-sm btn-secondary" onclick="updateUnits('${type}', ${data.units - 1})">âˆ’</button>
                        <button class="btn btn-sm btn-primary" onclick="updateUnits('${type}', ${data.units + 1})">+</button>
                    </div>
                </div>
            </div>`;
        }).join('');

        const totalUnits = Object.values(inventory).reduce((s, v) => s + v.units, 0);
        const criticalCount = Object.values(inventory).filter(v => v.units < 10).length;
        setTextIfExists('inv-total', totalUnits);
        setTextIfExists('inv-critical', criticalCount);
        setTextIfExists('inv-types', Object.keys(inventory).length);
    } catch (err) {
        console.error('Load inventory error:', err);
    }
}

async function updateUnits(type, units) {
    if (units < 0) units = 0;
    try {
        await apiPut(`/inventory/${encodeURIComponent(type)}`, { units });
        loadInventory();
    } catch (err) {
        showToast('Update failed', 'error');
    }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PAGE: Emergency
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadEmergencies() {
    try {
        const emergencies = await apiGet('/emergencies');
        const list = document.getElementById('emergency-list');
        if (!list) return;

        if (emergencies.length === 0) {
            list.innerHTML = '<div class="empty-state"><div class="icon">ðŸ©¸</div><h3>No Emergency Requests</h3><p>All calm, no pending requests.</p></div>';
            return;
        }

        list.innerHTML = emergencies.map(e => `
            <div class="emergency-card ${e.urgency}">
                <div class="emergency-header">
                    <div style="display:flex;align-items:center;gap:10px">
                        <span class="badge blood-type">${e.bloodType}</span>
                        <strong>${e.hospital}</strong>
                    </div>
                    <div style="display:flex;align-items:center;gap:8px">
                        <span class="badge ${e.urgency === 'critical' ? 'danger' : e.urgency === 'high' ? 'warning' : 'info'}">${e.urgency.toUpperCase()}</span>
                        <span class="badge ${e.status === 'active' ? 'danger' : 'success'}">${e.status}</span>
                    </div>
                </div>
                <div class="emergency-details">
                    <div class="emergency-detail"><div class="label">Units Needed</div><div class="value">${e.units}</div></div>
                    <div class="emergency-detail"><div class="label">Patient</div><div class="value">${e.patient}</div></div>
                    <div class="emergency-detail"><div class="label">Time</div><div class="value">${new Date(e.createdAt).toLocaleTimeString()}</div></div>
                </div>
                ${e.status === 'active' ? `<div style="margin-top:12px;text-align:right"><button class="btn btn-success btn-sm" onclick="resolveEmergency(${e.id})">âœ“ Mark Resolved</button></div>` : ''}
            </div>`).join('');

        setTextIfExists('emerg-active', emergencies.filter(e => e.status === 'active').length);
        setTextIfExists('emerg-resolved', emergencies.filter(e => e.status === 'resolved').length);
    } catch (err) {
        console.error('Load emergencies error:', err);
    }
}

async function createEmergency(event) {
    event.preventDefault();
    const form = event.target;
    const data = {
        bloodType: form.bloodType.value,
        units: form.units.value,
        hospital: form.hospital.value,
        urgency: form.urgency.value,
        patient: form.patient.value
    };
    try {
        await apiPost('/emergencies', data);
        form.reset();
        closeModal('emergency-modal');
        showToast('Emergency request created!', 'error');
        loadEmergencies();
    } catch (err) {
        showToast('Failed to create request', 'error');
    }
}

async function resolveEmergency(id) {
    try {
        await apiPut(`/emergencies/${id}/resolve`);
        showToast('Emergency resolved', 'success');
        loadEmergencies();
    } catch (err) {
        showToast('Failed to resolve', 'error');
    }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PAGE: AI Matching
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function runAIMatch(event) {
    event.preventDefault();
    const form = event.target;
    const resultDiv = document.getElementById('match-result');
    resultDiv.innerHTML = '<div class="loading-text"><span class="spinner"></span> AI is analyzing compatibility and finding best matches...</div>';

    try {
        const data = {
            bloodType: form.bloodType.value,
            units: form.units.value,
            urgency: form.urgency.value
        };
        const res = await apiPost('/ai/match', data);
        resultDiv.innerHTML = `<div class="ai-message bot"><div class="avatar">ðŸ¤–</div><div class="bubble">${formatAIResponse(res.reply)}</div></div>`;
    } catch (err) {
        resultDiv.innerHTML = '<div class="ai-message bot"><div class="avatar">ðŸ¤–</div><div class="bubble">Sorry, I encountered an error. Please try again.</div></div>';
    }
}

// Build compatibility matrix
function buildCompatibilityMatrix() {
    const container = document.getElementById('compat-matrix');
    if (!container) return;

    const types = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
    const canDonateTo = {
        'O-': ['O-','O+','A-','A+','B-','B+','AB-','AB+'],
        'O+': ['O+','A+','B+','AB+'],
        'A-': ['A-','A+','AB-','AB+'],
        'A+': ['A+','AB+'],
        'B-': ['B-','B+','AB-','AB+'],
        'B+': ['B+','AB+'],
        'AB-': ['AB-','AB+'],
        'AB+': ['AB+']
    };

    let html = '<div class="compatibility-matrix">';
    html += '<div class="matrix-cell header"></div>';
    types.forEach(t => { html += `<div class="matrix-cell header">${t}</div>`; });

    types.forEach(donor => {
        html += `<div class="matrix-cell header">${donor}</div>`;
        types.forEach(recipient => {
            const ok = canDonateTo[donor].includes(recipient);
            html += `<div class="matrix-cell ${ok ? 'compatible' : 'incompatible'}">${ok ? 'âœ“' : 'â€”'}</div>`;
        });
    });
    html += '</div>';
    container.innerHTML = html;
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PAGE: Analytics
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadAnalytics() {
    try {
        const [inventory, donors] = await Promise.all([
            apiGet('/inventory'),
            apiGet('/donors')
        ]);

        // Inventory chart
        const chartEl = document.getElementById('analytics-chart');
        if (chartEl) {
            chartEl.innerHTML = Object.entries(inventory).map(([type, data]) => {
                const pct = Math.min((data.units / 60) * 100, 100);
                const cls = data.units < 10 ? 'red' : data.units < 20 ? 'orange' : data.units < 40 ? 'green' : 'blue';
                return `<div class="chart-bar-row">
                    <span class="chart-bar-label">${type}</span>
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill ${cls}" style="width:${pct}%">${data.units}</div>
                    </div>
                </div>`;
            }).join('');
        }

        // Donor blood type distribution
        const distEl = document.getElementById('donor-distribution');
        if (distEl) {
            const dist = {};
            donors.forEach(d => { dist[d.bloodType] = (dist[d.bloodType] || 0) + 1; });
            distEl.innerHTML = Object.entries(dist).map(([type, count]) => {
                const pct = (count / donors.length) * 100;
                return `<div class="chart-bar-row">
                    <span class="chart-bar-label">${type}</span>
                    <div class="chart-bar-track">
                        <div class="chart-bar-fill red" style="width:${pct}%">${count}</div>
                    </div>
                </div>`;
            }).join('');
        }

        // Stats
        const totalUnits = Object.values(inventory).reduce((s, v) => s + v.units, 0);
        const avgUnits = Math.round(totalUnits / Object.keys(inventory).length);
        setTextIfExists('analytics-total', totalUnits);
        setTextIfExists('analytics-avg', avgUnits);
        setTextIfExists('analytics-donors', donors.length);
        setTextIfExists('analytics-eligible', donors.filter(d => d.eligible).length);
    } catch (err) {
        console.error('Analytics load error:', err);
    }
}

async function getAIAnalytics() {
    const resultDiv = document.getElementById('ai-analytics-result');
    resultDiv.innerHTML = '<div class="loading-text"><span class="spinner"></span> AI is analyzing blood bank data and generating insights...</div>';
    try {
        const res = await apiPost('/ai/analytics', {});
        resultDiv.innerHTML = `<div class="ai-message bot"><div class="avatar">ðŸ¤–</div><div class="bubble">${formatAIResponse(res.reply)}</div></div>`;
    } catch (err) {
        resultDiv.innerHTML = '<div class="ai-message bot"><div class="avatar">ðŸ¤–</div><div class="bubble">Sorry, analytics generation failed. Please try again.</div></div>';
    }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// PAGE: Appointments
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function loadAppointments() {
    try {
        const appointments = await apiGet('/appointments');
        const list = document.getElementById('appointments-list');
        if (!list) return;

        if (appointments.length === 0) {
            list.innerHTML = '<div class="empty-state"><div class="icon">ðŸ“…</div><h3>No Appointments</h3><p>Schedule a new appointment to get started.</p></div>';
            return;
        }

        list.innerHTML = appointments.map(a => {
            const d = new Date(a.date + 'T00:00:00');
            const day = d.getDate();
            const month = d.toLocaleString('en', { month: 'short' });
            return `
            <div class="appointment-card">
                <div class="appointment-info">
                    <div class="appointment-date">
                        <div class="day">${day}</div>
                        <div class="month">${month}</div>
                    </div>
                    <div class="appointment-details">
                        <h4>${a.donorName}</h4>
                        <p>ðŸ• ${a.time} &nbsp;|&nbsp; ðŸ¥ ${a.center}</p>
                    </div>
                </div>
                <div class="appointment-actions">
                    <span class="badge ${a.status === 'confirmed' ? 'success' : a.status === 'pending' ? 'warning' : 'neutral'}">${a.status}</span>
                    ${a.status === 'pending' ? `<button class="btn btn-success btn-sm" onclick="confirmAppointment(${a.id})">Confirm</button>` : ''}
                    <button class="btn btn-danger btn-sm" onclick="cancelAppointment(${a.id})">âœ•</button>
                </div>
            </div>`;
        }).join('');

        setTextIfExists('appt-total', appointments.length);
        setTextIfExists('appt-confirmed', appointments.filter(a => a.status === 'confirmed').length);
        setTextIfExists('appt-pending', appointments.filter(a => a.status === 'pending').length);
    } catch (err) {
        console.error('Load appointments error:', err);
    }
}

async function createAppointment(event) {
    event.preventDefault();
    const form = event.target;
    const data = {
        donorName: form.donorName.value,
        date: form.date.value,
        time: form.time.value,
        center: form.center.value
    };
    try {
        await apiPost('/appointments', data);
        form.reset();
        closeModal('appointment-modal');
        showToast('Appointment scheduled!', 'success');
        loadAppointments();
    } catch (err) {
        showToast('Failed to schedule', 'error');
    }
}

async function confirmAppointment(id) {
    try {
        await apiPut(`/appointments/${id}/confirm`);
        showToast('Appointment confirmed', 'success');
        loadAppointments();
    } catch (err) {
        showToast('Failed to confirm', 'error');
    }
}

async function cancelAppointment(id) {
    if (!confirm('Cancel this appointment?')) return;
    try {
        await apiDelete(`/appointments/${id}`);
        showToast('Appointment cancelled', 'info');
        loadAppointments();
    } catch (err) {
        showToast('Failed to cancel', 'error');
    }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// AI Chat (Global)
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
async function sendAIMessage() {
    const input = document.getElementById('ai-input');
    const messages = document.getElementById('ai-messages');
    if (!input || !messages) return;

    const text = input.value.trim();
    if (!text) return;

    // Add user message
    messages.innerHTML += `<div class="ai-message user"><div class="avatar">ðŸ‘¤</div><div class="bubble">${text}</div></div>`;
    input.value = '';
    messages.scrollTop = messages.scrollHeight;

    // Show loading
    const loadingId = 'loading-' + Date.now();
    messages.innerHTML += `<div id="${loadingId}" class="loading-text"><span class="spinner"></span> Thinking...</div>`;
    messages.scrollTop = messages.scrollHeight;

    try {
        const res = await apiPost('/ai/chat', { message: text });
        document.getElementById(loadingId)?.remove();
        messages.innerHTML += `<div class="ai-message bot"><div class="avatar">ðŸ¤–</div><div class="bubble">${formatAIResponse(res.reply)}</div></div>`;
    } catch (err) {
        document.getElementById(loadingId)?.remove();
        messages.innerHTML += `<div class="ai-message bot"><div class="avatar">ðŸ¤–</div><div class="bubble">Sorry, something went wrong. Please try again.</div></div>`;
    }
    messages.scrollTop = messages.scrollHeight;
}

function handleAIChatKey(event) {
    if (event.key === 'Enter') sendAIMessage();
}

// â”€â”€ Modal Helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.add('active');
        // Trap focus inside modal
        const focusable = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusable.length) focusable[0].focus();
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.remove('active');
}

// Escape key closes modals
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(m => m.classList.remove('active'));
    }
});

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// POLISH â€” Page Loader
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function injectPageLoader() {
    if (document.querySelector('.page-loader')) return;
    const loader = document.createElement('div');
    loader.className = 'page-loader';
    loader.id = 'page-loader';
    loader.innerHTML = `
        <div class="blood-drop-spinner">
            <svg viewBox="0 0 50 66" xmlns="http://www.w3.org/2000/svg">
                <path d="M25 0C25 0 0 32 0 45C0 56.6 11.2 66 25 66C38.8 66 50 56.6 50 45C50 32 25 0 25 0Z" fill="#CC0000"/>
                <ellipse cx="18" cy="42" rx="6" ry="8" fill="rgba(255,255,255,.18)" transform="rotate(-15 18 42)"/>
            </svg>
        </div>
        <span class="loader-text">Red Life Line</span>`;
    document.body.prepend(loader);
}

function hidePageLoader() {
    const loader = document.getElementById('page-loader');
    if (loader) {
        loader.classList.add('hidden');
        setTimeout(() => loader.remove(), 600);
    }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// POLISH â€” SOS Floating Action Button
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function injectSOSButton() {
    // Don't add on landing page or emergency page (already has SOS form)
    const path = window.location.pathname;
    if (path === '/' || path.includes('index.html') || path.includes('emergency')) return;
    if (document.querySelector('.sos-fab')) return;

    const btn = document.createElement('a');
    btn.className = 'sos-fab';
    btn.href = '/emergency.html';
    btn.textContent = 'SOS';
    btn.title = 'Emergency Blood Request';
    btn.setAttribute('aria-label', 'Emergency SOS - Blood Request');
    document.body.appendChild(btn);
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// POLISH â€” AI Typing Animation Helper
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function showTypingIndicator(container) {
    const id = 'typing-' + Date.now();
    const el = document.createElement('div');
    el.id = id;
    el.className = 'ai-message bot';
    el.innerHTML = `<div class="avatar">ðŸ¤–</div><div class="bubble"><div class="ai-typing"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div></div>`;
    container.appendChild(el);
    container.scrollTop = container.scrollHeight;
    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}

// Typewriter effect for AI responses
function typewriterEffect(element, html, speed = 8) {
    return new Promise(resolve => {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = html;
        const text = tempDiv.textContent;
        let i = 0;
        element.innerHTML = '';
        const timer = setInterval(() => {
            if (i < text.length) {
                element.textContent += text[i];
                i++;
            } else {
                clearInterval(timer);
                element.innerHTML = html; // Set full HTML at end
                resolve();
            }
        }, speed);
    });
}

// â”€â”€ Init on DOM Ready â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
document.addEventListener('DOMContentLoaded', () => {
    // Page loader
    const path = window.location.pathname;
    const isLanding = path === '/' || path.endsWith('index.html') || path === '';
    if (!isLanding) {
        injectPageLoader();
        // Hide after content loads (or max 1.5s)
        window.addEventListener('load', () => setTimeout(hidePageLoader, 400));
        setTimeout(hidePageLoader, 1500);
    }

    updateClock();

    // SOS floating button
    injectSOSButton();

    // Detect page and load data
    if (path === '/' || path.includes('index')) loadDashboard();
    // donor page is handled by donor.js
    // inventory page is handled by inventory.js
    // emergency page is handled by emergency.js
    // matching page is handled by matching.js
    // appointment page is handled by appointment.js
    // analytics page is handled by analytics.js
});
