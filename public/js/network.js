/* ═══════════════════════════════════════════════════════════════════
   Red Life Line — Network & AI Decision Engine
   Handles: Partner network, Demand forecasting, AI Decision Engine, Transfers
   ═══════════════════════════════════════════════════════════════════ */

let organizations = [];
let transfers = [];
let networkInventoryChart = null;
let forecastChart = null;
let decisionChart = null;

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
    loadNetworkDashboard();
});

async function loadNetworkDashboard() {
    try {
        const [orgsRes, transfersRes, networkInvRes] = await Promise.all([
            apiGet('/api/organizations'),
            apiGet('/api/transfers'),
            apiGet('/api/network/inventory')
        ]);

        organizations = orgsRes || [];
        transfers = transfersRes || [];

        // Stats
        document.getElementById('org-count').textContent = organizations.length;
        document.getElementById('network-units').textContent = (networkInvRes && networkInvRes.totalNetworkUnits) ? networkInvRes.totalNetworkUnits.toLocaleString() : '0';
        const activeTransfers = transfers.filter(t => t.status === 'pending' || t.status === 'in_transit').length;
        document.getElementById('transfer-count').textContent = activeTransfers;
        const avgResp = organizations.length > 0
            ? Math.round(organizations.reduce((s, o) => s + (o.avgResponseMin || 0), 0) / organizations.length)
            : 0;
        document.getElementById('avg-response').textContent = avgResp + ' min';

        renderOrgGrid(organizations);
        renderNetworkInventoryChart(networkInvRes);
        renderTransfersTable();
        populateTransferSelects();
    } catch (err) {
        console.error('Network load error:', err);
    }
}

// ═══════════════════════════════════════════════════════════════
// TAB SWITCHING
// ═══════════════════════════════════════════════════════════════

function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));
    document.querySelector(`[data-tab="${tabId}"]`).classList.add('active');
    document.getElementById(`tab-${tabId}`).classList.add('active');
}

// ═══════════════════════════════════════════════════════════════
// PARTNER ORGANIZATIONS
// ═══════════════════════════════════════════════════════════════

function renderOrgGrid(orgs) {
    const grid = document.getElementById('org-grid');
    if (!orgs || orgs.length === 0) {
        grid.innerHTML = '<p style="text-align:center;color:#8892b0;padding:40px;">No partner organizations found.</p>';
        return;
    }

    grid.innerHTML = orgs.map(org => {
        const totalStock = Object.values(org.inventory || {}).reduce((s, v) => s + v, 0);
        const typeLabels = { hospital: 'Hospital', blood_bank: 'Blood Bank', private_org: 'Private Org' };
        const tierIcons = { premium: '⭐', standard: '✦', basic: '•' };

        const invChips = Object.entries(org.inventory || {}).map(([bt, units]) => {
            const cls = units < 5 ? 'critical' : units < 15 ? 'low' : 'ok';
            return `<span class="inv-chip ${cls}">${bt}: ${units}</span>`;
        }).join('');

        return `
        <div class="org-card tier-${org.partnership}">
            <div class="org-card-header">
                <h4>${org.name}</h4>
                <span class="org-type-badge ${org.type}">${typeLabels[org.type] || org.type}</span>
            </div>
            <div class="org-meta">
                <span>📍 ${org.city}, ${org.state}</span>
                <span>📞 ${org.phone}</span>
                <span>🕐 ${org.operatingHours}</span>
            </div>
            <div class="org-stats">
                <div class="org-stat">
                    <div class="org-stat-value">${totalStock}</div>
                    <div class="org-stat-label">Total Units</div>
                </div>
                <div class="org-stat">
                    <div class="org-stat-value">${org.fulfillmentRate}%</div>
                    <div class="org-stat-label">Fulfillment</div>
                </div>
                <div class="org-stat">
                    <div class="org-stat-value">${org.avgResponseMin}m</div>
                    <div class="org-stat-label">Avg Response</div>
                </div>
            </div>
            <div class="org-inventory-mini">${invChips}</div>
            <span class="org-tier-badge ${org.partnership}">${tierIcons[org.partnership] || ''} ${org.partnership}</span>
        </div>`;
    }).join('');
}

function filterOrgs() {
    const typeFilter = document.getElementById('org-filter-type').value;
    const tierFilter = document.getElementById('org-filter-tier').value;
    let filtered = [...organizations];
    if (typeFilter !== 'all') filtered = filtered.filter(o => o.type === typeFilter);
    if (tierFilter !== 'all') filtered = filtered.filter(o => o.partnership === tierFilter);
    renderOrgGrid(filtered);
}

function renderNetworkInventoryChart(networkInv) {
    if (!networkInv || !networkInv.aggregated) return;
    const ctx = document.getElementById('networkInventoryChart');
    if (!ctx) return;

    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const totals = bloodTypes.map(bt => networkInv.aggregated[bt] ? networkInv.aggregated[bt].total : 0);

    if (networkInventoryChart) networkInventoryChart.destroy();
    networkInventoryChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: bloodTypes,
            datasets: [{
                label: 'Total Network Units',
                data: totals,
                backgroundColor: [
                    'rgba(204,0,0,0.7)', 'rgba(204,0,0,0.4)',
                    'rgba(100,255,218,0.7)', 'rgba(100,255,218,0.4)',
                    'rgba(255,215,0,0.7)', 'rgba(255,215,0,0.4)',
                    'rgba(77,166,255,0.7)', 'rgba(77,166,255,0.4)'
                ],
                borderRadius: 6,
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        afterBody: function(ctx) {
                            const bt = bloodTypes[ctx[0].dataIndex];
                            const byOrg = networkInv.aggregated[bt] ? networkInv.aggregated[bt].byOrg : [];
                            return byOrg.slice(0, 4).map(o => `  ${o.orgName}: ${o.units}`);
                        }
                    }
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8892b0' } },
                x: { grid: { display: false }, ticks: { color: '#8892b0', font: { weight: 'bold' } } }
            }
        }
    });
}

// ═══════════════════════════════════════════════════════════════
// DEMAND FORECAST
// ═══════════════════════════════════════════════════════════════

async function runForecast() {
    const bloodType = document.getElementById('forecast-blood-type').value;
    const forecastDays = parseInt(document.getElementById('forecast-days').value) || 7;

    // Show loading
    document.getElementById('forecast-thinking').style.display = 'flex';
    document.getElementById('forecast-ai-response').innerHTML = '<p class="placeholder-text">Analyzing patterns...</p>';

    try {
        const result = await apiPost('/api/demand-forecast', { bloodType: bloodType || undefined, forecastDays });

        if (!result || !result.forecasts) {
            document.getElementById('forecast-ai-response').innerHTML = '<p>Failed to generate forecast.</p>';
            return;
        }

        // Render risk cards
        renderRiskCards(result.forecasts);

        // Render forecast table
        renderForecastTable(result.forecasts);

        // Render forecast chart
        renderForecastChart(result.forecasts, forecastDays);

        // AI Analysis
        if (result.aiAnalysis) {
            document.getElementById('forecast-ai-response').innerHTML = formatAIResponse(result.aiAnalysis);
        }
    } catch (err) {
        console.error('Forecast error:', err);
        document.getElementById('forecast-ai-response').innerHTML = '<p>Error generating forecast. Please try again.</p>';
    } finally {
        document.getElementById('forecast-thinking').style.display = 'none';
    }
}

function renderRiskCards(forecasts) {
    const container = document.getElementById('risk-cards');
    container.innerHTML = forecasts.map(f => `
        <div class="risk-card risk-${f.riskLevel}">
            <div class="risk-type">${f.bloodType}</div>
            <div class="risk-days">${f.currentStock} units — ${f.daysUntilShortage} days to shortage</div>
            <span class="risk-level-tag">${f.riskLevel}</span>
        </div>
    `).join('');
}

function renderForecastTable(forecasts) {
    const tbody = document.getElementById('forecast-tbody');
    tbody.innerHTML = forecasts.map(f => {
        const riskColors = { critical: '#ff4444', high: '#ff8c00', moderate: '#ffd700', low: '#64ffda' };
        return `<tr>
            <td><strong>${f.bloodType}</strong></td>
            <td>${f.currentStock}</td>
            <td>${f.predictedDailyDemand}</td>
            <td style="color:${riskColors[f.riskLevel] || '#8892b0'};font-weight:700;">${f.daysUntilShortage}</td>
            <td>${f.recommendedRestock}</td>
            <td>${f.networkStock}</td>
            <td><span class="status-badge ${f.riskLevel === 'critical' ? 'rejected' : f.riskLevel === 'high' ? 'in_transit' : f.riskLevel === 'moderate' ? 'pending' : 'completed'}">${f.riskLevel}</span></td>
        </tr>`;
    }).join('');
}

function renderForecastChart(forecasts, days) {
    const ctx = document.getElementById('forecastChart');
    if (!ctx) return;
    if (forecastChart) forecastChart.destroy();

    // Use daily forecast from all blood types (aggregate) or single type
    const colors = ['#CC0000', '#ff6666', '#64ffda', '#4da6ff', '#ffd700', '#ff8c00', '#a855f7', '#ec4899'];

    const datasets = forecasts.map((f, i) => ({
        label: f.bloodType,
        data: f.dailyForecast.map(d => d.projectedStock),
        borderColor: colors[i % colors.length],
        backgroundColor: 'transparent',
        borderWidth: 2,
        tension: 0.3,
        pointRadius: 3,
        pointHoverRadius: 6
    }));

    const labels = forecasts[0] ? forecasts[0].dailyForecast.map(d => d.label) : [];

    forecastChart = new Chart(ctx, {
        type: 'line',
        data: { labels, datasets },
        options: {
            responsive: true,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { labels: { color: '#8892b0', font: { size: 11 } } },
                tooltip: {
                    callbacks: {
                        afterLabel: function(ctx) {
                            return ctx.raw <= 0 ? '⚠️ SHORTAGE!' : '';
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#8892b0' },
                    title: { display: true, text: 'Projected Units', color: '#8892b0' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#8892b0', maxRotation: 45 }
                }
            }
        }
    });
}

// ═══════════════════════════════════════════════════════════════
// AI DECISION ENGINE
// ═══════════════════════════════════════════════════════════════

async function runDecisionEngine(e) {
    e.preventDefault();

    const bloodType = document.getElementById('dec-blood-type').value;
    const units = document.getElementById('dec-units').value;
    const urgency = document.getElementById('dec-urgency').value;
    const patientCity = document.getElementById('dec-city').value;
    const hospitalName = document.getElementById('dec-hospital').value;
    const procedure = document.getElementById('dec-procedure').value;

    // Show loading, hide result
    document.getElementById('decision-result').style.display = 'none';
    document.getElementById('decision-loading').style.display = 'block';

    try {
        const result = await apiPost('/api/ai-decision', {
            bloodType, units, urgency, patientCity, hospitalName, procedure
        });

        if (!result || !result.decision) {
            showToast('Decision engine failed. Please try again.', 'error');
            document.getElementById('decision-loading').style.display = 'none';
            return;
        }

        // Render recommendation
        renderDecisionRecommendation(result);

        // Render ranked table
        renderDecisionTable(result.rankedSources || []);

        // Render score chart
        renderDecisionChart(result.rankedSources || []);

        // AI explanation
        if (result.aiDecision) {
            document.getElementById('decision-ai-response').innerHTML = formatAIResponse(result.aiDecision);
        }

        // Show result
        document.getElementById('decision-loading').style.display = 'none';
        document.getElementById('decision-result').style.display = 'block';
        document.getElementById('decision-result').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (err) {
        console.error('Decision engine error:', err);
        showToast('Error running decision engine.', 'error');
        document.getElementById('decision-loading').style.display = 'none';
    }
}

function renderDecisionRecommendation(result) {
    const rec = result.decision.recommended;
    const container = document.getElementById('decision-recommendation');
    const confidence = result.decision.confidence;

    let multiSourceHTML = '';
    if (result.multiSourcePlan) {
        multiSourceHTML = `
        <div class="multi-source-alert">
            <h4>⚠️ Multi-Source Strategy Required</h4>
            <p style="font-size:0.85rem;color:#8892b0;margin-bottom:10px;">No single org can fulfill the full request. Coordinated sourcing from ${result.multiSourcePlan.sources.length} organizations:</p>
            <ul class="multi-source-list">
                ${result.multiSourcePlan.sources.map(s => `<li><strong>${s.orgName}</strong> (${s.city}) — ${s.units} units, Score: ${s.score}</li>`).join('')}
            </ul>
            ${result.multiSourcePlan.shortfall > 0 ? `<p style="color:#ff4444;font-weight:700;margin-top:8px;">⚠️ Shortfall: ${result.multiSourcePlan.shortfall} units still needed</p>` : ''}
        </div>`;
    }

    container.innerHTML = `
        <span class="rec-badge ${confidence}">🎯 ${confidence.toUpperCase()} CONFIDENCE</span>
        <div class="rec-org-name">🏥 ${rec.orgName}</div>
        <p class="rec-reason">${result.decision.reason}</p>
        <div class="rec-metrics">
            <div class="rec-metric">
                <div class="rec-metric-value">${rec.score}/100</div>
                <div class="rec-metric-label">Match Score</div>
            </div>
            <div class="rec-metric">
                <div class="rec-metric-value">${rec.availableUnits}</div>
                <div class="rec-metric-label">Units Available</div>
            </div>
            <div class="rec-metric">
                <div class="rec-metric-value">${rec.avgResponseMin}m</div>
                <div class="rec-metric-label">Response Time</div>
            </div>
            <div class="rec-metric">
                <div class="rec-metric-value">${rec.fulfillmentRate}%</div>
                <div class="rec-metric-label">Fulfillment Rate</div>
            </div>
            <div class="rec-metric">
                <div class="rec-metric-value">${rec.distance || '—'} km</div>
                <div class="rec-metric-label">Distance</div>
            </div>
        </div>
        ${multiSourceHTML}
    `;
}

function renderDecisionTable(sources) {
    const tbody = document.getElementById('decision-tbody');
    const typeLabels = { hospital: 'Hospital', blood_bank: 'Blood Bank', private_org: 'Private Org' };

    tbody.innerHTML = sources.map((s, i) => {
        const scoreCls = s.score >= 75 ? 'high' : s.score >= 50 ? 'medium' : s.score >= 30 ? 'low' : 'critical';
        return `<tr>
            <td><strong>#${i + 1}</strong></td>
            <td>${s.orgName}</td>
            <td><span class="org-type-badge ${s.orgType}">${typeLabels[s.orgType] || s.orgType}</span></td>
            <td>${s.city}</td>
            <td>${s.availableUnits} ${s.canFulfill ? '✅' : '⚠️'}</td>
            <td>${s.avgResponseMin}m</td>
            <td>${s.fulfillmentRate}%</td>
            <td>
                <div class="score-bar">
                    <span>${s.score}</span>
                    <div class="score-bar-track">
                        <div class="score-bar-fill ${scoreCls}" style="width:${s.score}%"></div>
                    </div>
                </div>
            </td>
        </tr>`;
    }).join('');
}

function renderDecisionChart(sources) {
    const ctx = document.getElementById('decisionChart');
    if (!ctx) return;
    if (decisionChart) decisionChart.destroy();

    const top5 = sources.slice(0, 5);
    const labels = top5.map(s => s.orgName.length > 20 ? s.orgName.substring(0, 20) + '...' : s.orgName);

    decisionChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                { label: 'Stock', data: top5.map(s => s.breakdown.stockScore), backgroundColor: 'rgba(204,0,0,0.7)', borderRadius: 4 },
                { label: 'Fulfillment', data: top5.map(s => s.breakdown.fulfillmentScore), backgroundColor: 'rgba(100,255,218,0.7)', borderRadius: 4 },
                { label: 'Response', data: top5.map(s => s.breakdown.responseScore), backgroundColor: 'rgba(77,166,255,0.7)', borderRadius: 4 },
                { label: 'Proximity', data: top5.map(s => s.breakdown.proximityScore), backgroundColor: 'rgba(255,215,0,0.7)', borderRadius: 4 },
                { label: 'Partnership', data: top5.map(s => s.breakdown.partnershipScore), backgroundColor: 'rgba(168,85,247,0.7)', borderRadius: 4 },
                { label: 'Hours', data: top5.map(s => s.breakdown.hoursScore), backgroundColor: 'rgba(136,146,176,0.5)', borderRadius: 4 }
            ]
        },
        options: {
            responsive: true,
            indexAxis: 'y',
            plugins: {
                legend: { labels: { color: '#8892b0', font: { size: 11 } } }
            },
            scales: {
                x: {
                    stacked: true,
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#8892b0' },
                    title: { display: true, text: 'Score Points', color: '#8892b0' }
                },
                y: {
                    stacked: true,
                    grid: { display: false },
                    ticks: { color: '#8892b0', font: { size: 11 } }
                }
            }
        }
    });
}

// ═══════════════════════════════════════════════════════════════
// TRANSFERS
// ═══════════════════════════════════════════════════════════════

function renderTransfersTable() {
    const tbody = document.getElementById('transfers-tbody');
    if (!transfers || transfers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:#8892b0;padding:30px;">No transfers yet.</td></tr>';
        return;
    }

    tbody.innerHTML = transfers.map(t => `
        <tr>
            <td>#${t.id}</td>
            <td>${t.fromOrgName || 'Org #' + t.fromOrgId}</td>
            <td>${t.toOrgName || 'Org #' + t.toOrgId}</td>
            <td><strong>${t.bloodType}</strong></td>
            <td>${t.units}</td>
            <td><span class="urgency-badge ${t.urgency}">${t.urgency}</span></td>
            <td><span class="status-badge ${t.status}">${t.status.replace('_', ' ')}</span></td>
            <td>${new Date(t.requestedAt).toLocaleDateString()}</td>
            <td>
                ${t.status === 'pending' ? `<button class="btn btn-sm" onclick="updateTransferStatus(${t.id}, 'in_transit')">🚚 Ship</button>` : ''}
                ${t.status === 'in_transit' ? `<button class="btn btn-sm" onclick="updateTransferStatus(${t.id}, 'completed')">✅ Complete</button>` : ''}
            </td>
        </tr>
    `).join('');
}

function openTransferModal() {
    document.getElementById('transfer-modal').style.display = 'flex';
}

function closeTransferModal(e) {
    if (e && e.target !== e.currentTarget) return;
    document.getElementById('transfer-modal').style.display = 'none';
}

function populateTransferSelects() {
    const fromSel = document.getElementById('tf-from');
    const toSel = document.getElementById('tf-to');
    const opts = organizations.map(o => `<option value="${o.id}">${o.name} (${o.city})</option>`).join('');
    fromSel.innerHTML = '<option value="">Select Source</option>' + opts;
    toSel.innerHTML = '<option value="">Select Destination</option>' + opts;
}

async function submitTransfer(e) {
    e.preventDefault();
    const fromOrgId = document.getElementById('tf-from').value;
    const toOrgId = document.getElementById('tf-to').value;
    const bloodType = document.getElementById('tf-blood-type').value;
    const units = document.getElementById('tf-units').value;
    const urgency = document.getElementById('tf-urgency').value;
    const notes = document.getElementById('tf-notes').value;

    if (fromOrgId === toOrgId) {
        showToast('Source and destination cannot be the same.', 'error');
        return;
    }

    try {
        const result = await apiPost('/api/transfers', { fromOrgId, toOrgId, bloodType, units, urgency, notes });
        if (result && result.id) {
            showToast('Transfer request created successfully!', 'success');
            closeTransferModal();
            loadNetworkDashboard();
        }
    } catch (err) {
        showToast('Failed to create transfer.', 'error');
    }
}

async function updateTransferStatus(id, status) {
    try {
        await apiPut(`/api/transfers/${id}/status`, { status });
        showToast(`Transfer #${id} updated to ${status}`, 'success');
        loadNetworkDashboard();
    } catch (err) {
        showToast('Failed to update transfer.', 'error');
    }
}

// ═══════════════════════════════════════════════════════════════
// UTILITIES
// ═══════════════════════════════════════════════════════════════

function formatAIResponse(text) {
    if (!text) return '';
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>')
        .replace(/•/g, '&bull;')
        .replace(/---/g, '<hr style="border-color:rgba(255,255,255,0.08);margin:12px 0;">');
}

// apiPut helper (may not exist in main.js)
async function apiPut(url, data) {
    const res = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    return res.json();
}
