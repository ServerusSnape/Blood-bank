/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” Analytics Dashboard JS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

let dashboardData = null;
let lastReportContent = '';
let lastReportType = '';

// Chart color palette
const COLORS = {
    red:       '#CC0000',
    redLight:  'rgba(204,0,0,.15)',
    blue:      '#2196F3',
    blueLight: 'rgba(33,150,243,.15)',
    green:     '#00c853',
    greenLight:'rgba(0,200,83,.15)',
    orange:    '#FF9800',
    orangeLight:'rgba(255,152,0,.15)',
    purple:    '#9C27B0',
    purpleLight:'rgba(156,39,176,.15)',
    pink:      '#E91E63',
    pinkLight: 'rgba(233,30,99,.15)',
    teal:      '#009688',
    tealLight: 'rgba(0,150,136,.15)',
    amber:     '#FFC107',
    amberLight:'rgba(255,193,7,.15)'
};
const CHART_COLORS = [COLORS.red, COLORS.blue, COLORS.green, COLORS.orange, COLORS.purple, COLORS.pink, COLORS.teal, COLORS.amber];
const CHART_BG     = [COLORS.redLight, COLORS.blueLight, COLORS.greenLight, COLORS.orangeLight, COLORS.purpleLight, COLORS.pinkLight, COLORS.tealLight, COLORS.amberLight];

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Init
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
document.addEventListener('DOMContentLoaded', () => {
    startClock();
    loadDashboardData();
});

function startClock() {
    const el = document.getElementById('live-clock');
    if (!el) return;
    const tick = () => {
        const now = new Date();
        el.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) +
            ' â€¢ ' + now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };
    tick();
    setInterval(tick, 30000);
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Load Dashboard Data
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function loadDashboardData() {
    try {
        const data = await apiGet('/analytics/dashboard');
        dashboardData = data;
        renderMetrics(data.metrics);
        renderCharts(data);
        renderLeaderboard(data.leaderboard);
    } catch (err) {
        console.error('Failed to load analytics data:', err);
    }
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Render Key Metrics
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderMetrics(m) {
    animateNumber('an-total-donors', m.totalDonors);
    animateNumber('an-donations-month', m.donationsThisMonth);
    animateNumber('an-emergency-fulfilled', m.fulfilledEmergencies);
    animateNumber('an-avg-response', m.avgResponseMinutes);
    animateNumber('an-lives-saved', m.livesSaved);
    // Most needed is text, not a number
    const mnEl = document.getElementById('an-most-needed');
    if (mnEl) {
        mnEl.innerHTML = `${m.mostNeeded} <span style="font-size:.65rem;color:var(--text-muted);font-weight:400">(${m.mostNeededUnits}u)</span>`;
    }
}

function animateNumber(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    const duration = 700;
    const start = parseInt(el.textContent) || 0;
    const startTime = performance.now();
    const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.round(start + (target - start) * eased);
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Render All Charts
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderCharts(data) {
    renderLineChart(data.monthlyTrends);
    renderBarChart(data.inventory, data.donorBloodDist);
    renderPieChart(data.ageGroups);
    renderDoughnutChart(data.emergencyFulfillment);
    renderAreaChart(data.inventoryTimeline);
    renderCityBarChart(data.topCities);
}

// Chart defaults
Chart.defaults.font.family = "'Inter', 'Segoe UI', system-ui, sans-serif";
Chart.defaults.font.size = 12;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.padding = 16;

// 1. Line Chart â€” Donation Trends
function renderLineChart(trends) {
    const ctx = document.getElementById('lineChart');
    if (!ctx) return;
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: trends.labels,
            datasets: [{
                label: 'Donations',
                data: trends.data,
                borderColor: COLORS.red,
                backgroundColor: 'rgba(204,0,0,.08)',
                fill: true,
                tension: .4,
                pointRadius: 5,
                pointBackgroundColor: COLORS.red,
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointHoverRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: {
                    backgroundColor: 'rgba(26,26,46,.92)',
                    titleFont: { weight: '700' },
                    padding: 12,
                    cornerRadius: 8
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// 2. Bar Chart â€” Donations by Blood Group
function renderBarChart(inventory) {
    const ctx = document.getElementById('barChart');
    if (!ctx) return;
    const types = Object.keys(inventory);
    const units = types.map(t => inventory[t].units);
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: types,
            datasets: [{
                label: 'Units in Stock',
                data: units,
                backgroundColor: CHART_COLORS,
                borderColor: CHART_COLORS,
                borderWidth: 1,
                borderRadius: 8,
                barPercentage: .65
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(26,26,46,.92)',
                    padding: 12, cornerRadius: 8
                }
            },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

// 3. Pie Chart â€” Age Distribution
function renderPieChart(ageGroups) {
    const ctx = document.getElementById('pieChart');
    if (!ctx) return;
    new Chart(ctx, {
        type: 'pie',
        data: {
            labels: Object.keys(ageGroups),
            datasets: [{
                data: Object.values(ageGroups),
                backgroundColor: [COLORS.blue, COLORS.red, COLORS.green, COLORS.orange, COLORS.purple],
                borderColor: '#fff',
                borderWidth: 3,
                hoverOffset: 12
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right', labels: { padding: 14 } },
                tooltip: {
                    backgroundColor: 'rgba(26,26,46,.92)',
                    padding: 12, cornerRadius: 8,
                    callbacks: {
                        label: (ctx) => {
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = total > 0 ? ((ctx.raw / total) * 100).toFixed(1) : 0;
                            return ` ${ctx.label}: ${ctx.raw} donors (${pct}%)`;
                        }
                    }
                }
            }
        }
    });
}

// 4. Doughnut Chart â€” Emergency Fulfillment
function renderDoughnutChart(emer) {
    const ctx = document.getElementById('doughnutChart');
    if (!ctx) return;
    const unfulfilled = Math.max(0, emer.total - emer.fulfilled - emer.inProgress);
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Fulfilled', 'In Progress', 'Unfulfilled'],
            datasets: [{
                data: [emer.fulfilled, emer.inProgress, unfulfilled],
                backgroundColor: [COLORS.green, COLORS.orange, COLORS.red],
                borderColor: '#fff',
                borderWidth: 3,
                hoverOffset: 12
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '55%',
            plugins: {
                legend: { position: 'right', labels: { padding: 14 } },
                tooltip: {
                    backgroundColor: 'rgba(26,26,46,.92)',
                    padding: 12, cornerRadius: 8
                }
            }
        }
    });
}

// 5. Area Chart â€” Inventory Over Time
function renderAreaChart(timeline) {
    const ctx = document.getElementById('areaChart');
    if (!ctx) return;
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: timeline.map(t => t.label),
            datasets: [{
                label: 'Total Inventory Units',
                data: timeline.map(t => t.units),
                borderColor: COLORS.purple,
                backgroundColor: COLORS.purpleLight,
                fill: true,
                tension: .35,
                pointRadius: 0,
                pointHoverRadius: 6,
                pointHoverBackgroundColor: COLORS.purple,
                borderWidth: 2.5
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: {
                    backgroundColor: 'rgba(26,26,46,.92)',
                    padding: 12, cornerRadius: 8,
                    mode: 'index', intersect: false
                }
            },
            scales: {
                y: { beginAtZero: false, grid: { color: 'rgba(0,0,0,.05)' } },
                x: {
                    grid: { display: false },
                    ticks: { maxTicksLimit: 10 }
                }
            },
            interaction: { mode: 'index', intersect: false }
        }
    });
}

// 6. Horizontal Bar Chart â€” Top Cities
function renderCityBarChart(cities) {
    const ctx = document.getElementById('cityBarChart');
    if (!ctx) return;
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: cities.map(c => c.city),
            datasets: [{
                label: 'Total Donations',
                data: cities.map(c => c.donations),
                backgroundColor: [COLORS.red, COLORS.blue, COLORS.green, COLORS.orange, COLORS.purple],
                borderColor: [COLORS.red, COLORS.blue, COLORS.green, COLORS.orange, COLORS.purple],
                borderWidth: 1,
                borderRadius: 8,
                barPercentage: .6
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: 'rgba(26,26,46,.92)',
                    padding: 12, cornerRadius: 8
                }
            },
            scales: {
                x: { beginAtZero: true, grid: { color: 'rgba(0,0,0,.05)' } },
                y: { grid: { display: false } }
            }
        }
    });
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Donor Leaderboard
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderLeaderboard(leaderboard) {
    const tbody = document.getElementById('leaderboard-tbody');
    if (!tbody || !leaderboard) return;

    tbody.innerHTML = leaderboard.map(d => {
        const rankCls = d.rank === 1 ? 'gold' : d.rank === 2 ? 'silver' : d.rank === 3 ? 'bronze' : 'other';
        const trophies = { 1: 'ðŸ¥‡', 2: 'ðŸ¥ˆ', 3: 'ðŸ¥‰' };
        const trophy = trophies[d.rank] || '';
        const badgeIcons = { Platinum: 'ðŸ’Ž', Gold: 'ðŸ†', Silver: 'ðŸ¥ˆ', Bronze: 'ðŸ¥‰' };

        return `<tr>
            <td><div class="lb-rank ${rankCls}">${trophy || d.rank}</div></td>
            <td>
                <div class="lb-donor">
                    <div class="lb-avatar">${d.bloodType}</div>
                    <div class="lb-name">${d.name}</div>
                </div>
            </td>
            <td><span class="badge info">${d.bloodType}</span></td>
            <td>${d.city}</td>
            <td><span class="lb-donations">${d.donations}</span></td>
            <td><span class="lb-badge ${d.badge}">${badgeIcons[d.badge] || ''} ${d.badge}</span></td>
        </tr>`;
    }).join('');
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   AI Analytics Agent
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function runAIAnalyticsAgent() {
    const body = document.getElementById('an-ai-body');
    const btn = document.getElementById('run-ai-btn');
    const sections = document.getElementById('an-insight-sections');

    btn.disabled = true;
    btn.innerHTML = '<div class="ai-spinner" style="width:16px;height:16px;border-width:2px"></div> Analyzing...';
    body.innerHTML = `
        <div class="an-ai-loading">
            <div class="spinner-wrap"><div class="ai-spinner"></div><span style="font-weight:700">AI Analyzing All Data</span></div>
            <p style="color:var(--text-muted);font-size:.82rem">Crunching numbers, finding patterns, and generating insights...</p>
        </div>`;

    try {
        const res = await apiPost('/ai/analytics', {});

        if (res.parsed) {
            // Structured response â€” render insight cards
            renderInsightCards(res.parsed);
            body.innerHTML = `
                <div style="text-align:center;padding:30px 20px;color:var(--success)">
                    <div style="font-size:2.5rem;margin-bottom:8px">âœ…</div>
                    <h3 style="margin-bottom:4px;color:var(--text-primary)">Analysis Complete</h3>
                    <p style="font-size:.82rem;color:var(--text-muted)">AI has generated ${countInsights(res.parsed)} insights across 4 categories. See below.</p>
                </div>`;
        } else {
            // Raw text response â€” display as formatted text
            body.innerHTML = `
                <div style="padding:20px;font-size:.88rem;line-height:1.7">
                    ${formatMarkdown(res.reply || 'No insights generated.')}
                </div>`;
            sections.style.display = 'none';
        }
    } catch (err) {
        body.innerHTML = `
            <div style="text-align:center;padding:40px 20px;color:var(--alert)">
                <div style="font-size:2rem;margin-bottom:8px">âš ï¸</div>
                <h3>Analysis Failed</h3>
                <p style="font-size:.82rem">Could not reach the AI service. Please try again.</p>
            </div>`;
    }

    btn.disabled = false;
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg> Generate Insights`;
}

function countInsights(parsed) {
    let c = 0;
    ['insights', 'predictions', 'recommendations', 'trends'].forEach(k => {
        if (parsed[k]) c += parsed[k].length;
    });
    return c;
}

function renderInsightCards(parsed) {
    const sections = document.getElementById('an-insight-sections');
    sections.style.display = '';

    const categories = [
        { key: 'insights', containerId: 'insights-cards' },
        { key: 'predictions', containerId: 'predictions-cards' },
        { key: 'recommendations', containerId: 'recommendations-cards' },
        { key: 'trends', containerId: 'trends-cards' }
    ];

    categories.forEach(({ key, containerId }) => {
        const container = document.getElementById(containerId);
        const items = parsed[key] || [];
        if (!container) return;

        if (items.length === 0) {
            container.innerHTML = '<p style="color:var(--text-muted);font-size:.82rem;padding:10px">No data available.</p>';
            return;
        }

        container.innerHTML = items.map((item, i) => `
            <div class="an-insight-card" style="animation-delay:${i * 0.1}s">
                <div class="an-ic-icon">${item.icon || 'ðŸ“Š'}</div>
                <div class="an-ic-body">
                    <div class="an-ic-title">${escapeHtml(item.title)}</div>
                    <div class="an-ic-message">${escapeHtml(item.message)}</div>
                </div>
            </div>
        `).join('');
    });
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   AI Report Generation
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function generateReport(reportType) {
    const card = document.getElementById(`report-${reportType}`);
    const display = document.getElementById('report-display');
    const content = document.getElementById('report-content');
    const title = document.getElementById('report-display-title');
    const btn = card.querySelector('.report-gen-btn');

    const titles = {
        monthly: 'ðŸ“‹ Monthly Donation Report',
        inventory: 'ðŸ©¸ Inventory Status Report',
        emergency: 'ðŸš¨ Emergency Response Report',
        donor: 'ðŸ‘¥ Donor Activity Report'
    };

    // Disable card
    card.classList.add('generating');
    btn.innerHTML = '<div class="ai-spinner" style="width:14px;height:14px;border-width:2px"></div> Generating...';

    // Show display with loading
    display.style.display = '';
    title.textContent = titles[reportType] || 'ðŸ“„ Generated Report';
    content.innerHTML = `
        <div style="text-align:center;padding:50px 20px">
            <div class="spinner-wrap" style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:10px">
                <div class="ai-spinner"></div>
                <span style="font-weight:700">AI is generating your report...</span>
            </div>
            <p style="color:var(--text-muted);font-size:.82rem">This may take a few seconds as Claude analyzes the data.</p>
        </div>`;

    // Scroll to display
    display.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
        const res = await apiPost('/ai/generate-report', { reportType });
        const reportHtml = formatMarkdown(res.report || 'No report generated.');
        const timestamp = new Date(res.generatedAt).toLocaleString('en-US', {
            weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });

        content.innerHTML = `
            ${reportHtml}
            <div class="report-timestamp">
                Generated by Claude AI on ${timestamp}
            </div>`;

        lastReportContent = res.report || '';
        lastReportType = reportType;
    } catch (err) {
        content.innerHTML = `
            <div style="text-align:center;padding:40px;color:var(--alert)">
                <div style="font-size:2rem;margin-bottom:8px">âš ï¸</div>
                <h3>Report Generation Failed</h3>
                <p style="font-size:.82rem">Could not reach the AI service. Please try again.</p>
            </div>`;
    }

    card.classList.remove('generating');
    btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polygon points="5 3 19 12 5 21 5 3"/></svg> Generate with AI`;
}

function downloadReport() {
    if (!lastReportContent) {
        showToast('No report to download', 'warning');
        return;
    }
    const titles = {
        monthly: 'Monthly_Donation_Report',
        inventory: 'Inventory_Status_Report',
        emergency: 'Emergency_Response_Report',
        donor: 'Donor_Activity_Report'
    };
    const filename = `${titles[lastReportType] || 'Report'}_${new Date().toISOString().split('T')[0]}.md`;
    const blob = new Blob([lastReportContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Report downloaded!', 'success');
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   AI Chat
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function handleAIChatKey(e) {
    if (e.key === 'Enter') sendAIMessage();
}

async function sendAIMessage() {
    const input = document.getElementById('ai-input');
    const messages = document.getElementById('ai-messages');
    const text = input.value.trim();
    if (!text) return;

    messages.innerHTML += `<div class="ai-message user"><div class="avatar">ðŸ‘¤</div><div class="bubble">${escapeHtml(text)}</div></div>`;
    input.value = '';
    messages.scrollTop = messages.scrollHeight;

    const thinkId = 'think-' + Date.now();
    messages.innerHTML += `<div class="ai-message bot" id="${thinkId}"><div class="avatar">ðŸ¤–</div><div class="bubble"><em>Thinking...</em></div></div>`;
    messages.scrollTop = messages.scrollHeight;

    try {
        const res = await apiPost('/ai/chat', {
            message: `[Red Life Line Analytics AI] The user is on the Analytics & Insights page. They can see charts, leaderboard, and reports. Answer their data analytics question: ${text}`
        });
        const reply = res.reply || res.response || 'I couldn\'t generate a response.';
        document.getElementById(thinkId).querySelector('.bubble').innerHTML = formatMarkdown(reply);
    } catch {
        document.getElementById(thinkId).querySelector('.bubble').innerHTML = '<em>Sorry, I could not reach the AI service.</em>';
    }
    messages.scrollTop = messages.scrollHeight;
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Utility Functions
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}

function formatMarkdown(text) {
    return text
        .replace(/^### (.+)$/gm, '<h3>$1</h3>')
        .replace(/^## (.+)$/gm, '<h2>$1</h2>')
        .replace(/^# (.+)$/gm, '<h1>$1</h1>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/^[-â€¢]\s*(.+)$/gm, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        .replace(/^---$/gm, '<hr>')
        .replace(/`(.+?)`/g, '<code>$1</code>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        .replace(/^/, '<p>')
        .replace(/$/, '</p>');
}

function showToast(msg, type = 'info') {
    if (window.showToast && window.showToast !== showToast) {
        window.showToast(msg, type);
        return;
    }
    const toast = document.createElement('div');
    toast.style.cssText = `position:fixed;top:20px;right:20px;z-index:99999;padding:14px 24px;border-radius:12px;font-weight:600;font-size:.88rem;color:#fff;animation:fadeSlideDown .35s ease;`;
    const colors = { success: '#00c853', error: '#ff4444', warning: '#ffab00', info: '#2196F3' };
    toast.style.background = colors[type] || colors.info;
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 400); }, 3500);
}
