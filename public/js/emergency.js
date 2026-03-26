/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” Emergency SOS JavaScript
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

let emergencies = [];
let trackerInterval = null;

document.addEventListener('DOMContentLoaded', async () => {
    updateClock();
    await loadEmergencies();
});

// â”€â”€ Load & Render â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function loadEmergencies() {
    try {
        emergencies = await apiGet('/emergencies');
        renderStats();
        renderTrackerCards();
    } catch (err) {
        console.error('Failed to load emergencies:', err);
    }
}

function renderStats() {
    const active = emergencies.filter(e => e.status !== 'fulfilled');
    const searching = emergencies.filter(e => e.status === 'searching');
    const fulfilled = emergencies.filter(e => e.status === 'fulfilled');
    const totalContacted = emergencies.reduce((sum, e) => sum + (e.donorsContacted || 0), 0);

    setTextIfExists('sos-active', active.length);
    setTextIfExists('sos-searching', searching.length);
    setTextIfExists('sos-fulfilled', fulfilled.length);
    setTextIfExists('sos-donors-contacted', totalContacted);
}

// â”€â”€ Tracker Cards â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderTrackerCards() {
    const grid = document.getElementById('sos-tracker-grid');
    if (!grid) return;

    // Sort: active first (critical > high > medium), then fulfilled last
    const urgencyOrder = { critical: 0, high: 1, medium: 2 };
    const statusOrder = { searching: 0, donor_found: 1, fulfilled: 2 };
    const sorted = [...emergencies].sort((a, b) => {
        const sA = statusOrder[a.status] ?? 3;
        const sB = statusOrder[b.status] ?? 3;
        if (sA !== sB) return sA - sB;
        return (urgencyOrder[a.urgency] ?? 3) - (urgencyOrder[b.urgency] ?? 3);
    });

    if (sorted.length === 0) {
        grid.innerHTML = `<div class="sos-ai-placeholder" style="grid-column:1/-1;padding:40px">
            <div style="font-size:2.5rem;margin-bottom:10px">ðŸŸ¢</div>
            <h3>No Active Emergencies</h3>
            <p>All clear â€” submit a new emergency request using the form above if needed.</p>
        </div>`;
        return;
    }

    grid.innerHTML = sorted.map(e => {
        const elapsed = getElapsed(e.createdAt);
        const urgencyClass = e.status === 'fulfilled' ? 'urgency-fulfilled' : `urgency-${e.urgency}`;
        const statusLabel = {
            searching: 'Searching', donor_found: 'Donor Found', fulfilled: 'Fulfilled'
        }[e.status] || e.status;

        return `
        <div class="sos-tracker-card ${urgencyClass}">
            <div class="tracker-header">
                <div class="tracker-header-left">
                    <div class="tracker-blood-badge">${e.bloodType}</div>
                    <div>
                        <div class="tracker-patient">${e.patientName || e.patient || 'Unknown'}</div>
                        <div class="tracker-hospital">ðŸ¥ ${e.hospital}</div>
                    </div>
                </div>
                <span class="sos-status-badge ${e.status}">
                    <span class="s-dot"></span> ${statusLabel}
                </span>
            </div>
            <div class="tracker-body">
                <div class="tracker-detail">
                    <div class="td-label">Units Needed</div>
                    <div class="td-value">${e.units}</div>
                </div>
                <div class="tracker-detail">
                    <div class="td-label">Urgency</div>
                    <div class="td-value">${(e.urgency || 'critical').toUpperCase()}</div>
                </div>
                <div class="tracker-detail">
                    <div class="td-label">Donors Contacted</div>
                    <div class="td-value">${e.donorsContacted || 0}</div>
                </div>
                <div class="tracker-detail">
                    <div class="td-label">Donors Responded</div>
                    <div class="td-value">${e.donorsResponded || 0}</div>
                </div>
                <div class="tracker-detail">
                    <div class="td-label">City</div>
                    <div class="td-value">${e.city || 'â€”'}</div>
                </div>
                <div class="tracker-detail">
                    <div class="td-label">Contact</div>
                    <div class="td-value">${e.contactName || 'â€”'}</div>
                </div>
            </div>
            <div class="tracker-footer">
                <div class="tracker-elapsed">â± ${elapsed}</div>
                <div class="tracker-actions">
                    ${e.status !== 'fulfilled' ? `<button class="btn btn-sm success" onclick="resolveEmergency(${e.id})">âœ“ Mark Fulfilled</button>` : `<span class="badge success">Completed</span>`}
                </div>
            </div>
        </div>`;
    }).join('');
}

function getElapsed(createdAt) {
    if (!createdAt) return 'N/A';
    const diff = Date.now() - new Date(createdAt).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ${mins % 60}m ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ${hrs % 24}h ago`;
}

// â”€â”€ Submit Emergency Form â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function submitEmergencyForm(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);
    const data = {
        patientName: formData.get('patientName'),
        hospital: formData.get('hospital'),
        bloodType: formData.get('bloodType'),
        units: formData.get('units'),
        contactName: formData.get('contactName'),
        contactPhone: formData.get('contactPhone'),
        city: formData.get('city'),
        address: formData.get('address'),
        urgency: formData.get('urgency')
    };

    const submitBtn = document.getElementById('sos-submit-btn');
    const aiBody = document.getElementById('sos-ai-body');
    const aiBadge = document.getElementById('ai-status-badge');

    // Disable button
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'â³ SUBMITTING SOS REQUEST...';

    // Show loading in AI panel
    aiBadge.className = 'badge warning';
    aiBadge.textContent = 'ðŸ”„ Processing...';
    aiBody.innerHTML = `
        <div class="sos-ai-loading">
            <div class="spinner"></div>
            <div>Analyzing emergency request...</div>
            <div style="font-size:.75rem;color:var(--text-muted)">Searching donors, checking inventory, generating response plan...</div>
        </div>`;

    try {
        // 1) Create the emergency record
        const emergency = await apiPost('/emergencies', data);
        showToast('ðŸš¨ Emergency SOS submitted!', 'warning');

        // 2) Call AI Emergency SOS
        const aiResult = await apiPost('/ai/emergency-sos', data);

        // 3) Render AI response
        aiBadge.className = 'badge success';
        aiBadge.textContent = 'âœ“ Response Ready';
        aiBody.innerHTML = `
            <div class="sos-ai-result">
                <div style="display:flex;align-items:center;gap:8px;margin-bottom:14px;padding:10px 14px;background:rgba(0,200,83,.08);border-radius:10px;border-left:3px solid var(--success)">
                    <span style="font-size:1.2rem">âœ…</span>
                    <div>
                        <strong>AI Emergency Response Generated</strong><br>
                        <span style="font-size:.78rem;color:var(--text-muted)">${aiResult.exactMatchDonors || 0} exact donors Â· ${aiResult.totalCompatibleDonors || 0} compatible Â· ${aiResult.inventoryAvailable || 0} units in stock</span>
                    </div>
                </div>
                ${formatAIResponse(aiResult.response)}
            </div>`;

        // 4) Show alerts panel
        renderAlerts(data, aiResult);

        // 5) Show map placeholder
        renderMapPlaceholder(data, aiResult);

        // 6) Reload tracker & stats
        await loadEmergencies();

        // 7) Start donor contact simulation
        simulateDonorProgress(emergency.id, aiResult.totalCompatibleDonors || 3);

        showToast('âœ… AI Emergency Response ready â€” scroll down for details', 'success');
        form.reset();
        // Re-check the default 'critical' radio
        const criticalRadio = form.querySelector('input[value="critical"]');
        if (criticalRadio) criticalRadio.checked = true;

    } catch (err) {
        console.error('Emergency SOS error:', err);
        aiBadge.className = 'badge danger';
        aiBadge.textContent = 'âŒ Error';
        aiBody.innerHTML = `
            <div class="sos-ai-placeholder">
                <div style="font-size:2.5rem;margin-bottom:10px">âš ï¸</div>
                <h3>AI Response Failed</h3>
                <p>Could not generate an AI emergency response. The emergency has been recorded. Please try again or contact support.</p>
            </div>`;
        showToast('âŒ AI Emergency response failed, but emergency was recorded.', 'danger');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            SUBMIT EMERGENCY REQUEST`;
    }
}

// â”€â”€ Alerts Panel â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderAlerts(formData, aiResult) {
    const card = document.getElementById('sos-alerts-card');
    const body = document.getElementById('sos-alerts-body');
    if (!card || !body) return;

    card.style.display = 'block';

    const alerts = [];

    // Donor alerts
    if (aiResult.exactMatchDonors > 0) {
        alerts.push({ emoji: 'ðŸ©¸', text: `<strong>${aiResult.exactMatchDonors} exact ${formData.bloodType} donors</strong> identified in the system.`, cls: 'alert-success' });
    } else {
        alerts.push({ emoji: 'âš ï¸', text: `<strong>No exact ${formData.bloodType} donors</strong> currently available. Checking compatible types...`, cls: 'alert-warning' });
    }

    if (aiResult.totalCompatibleDonors > 0) {
        alerts.push({ emoji: 'ðŸ‘¥', text: `<strong>${aiResult.totalCompatibleDonors} compatible donors</strong> found and being contacted.`, cls: 'alert-info' });
    }

    // Inventory alert
    if (aiResult.inventoryAvailable >= formData.units) {
        alerts.push({ emoji: 'âœ…', text: `Inventory has <strong>${aiResult.inventoryAvailable} units of ${formData.bloodType}</strong> â€” sufficient for this request.`, cls: 'alert-success' });
    } else if (aiResult.inventoryAvailable > 0) {
        alerts.push({ emoji: 'âš ï¸', text: `Only <strong>${aiResult.inventoryAvailable} units of ${formData.bloodType}</strong> available (${formData.units} needed). Cross-matching alternatives...`, cls: 'alert-warning' });
    } else {
        alerts.push({ emoji: 'ðŸ”´', text: `<strong>No ${formData.bloodType} in stock.</strong> AI is identifying alternative compatible blood sources.`, cls: '' });
    }

    // Compatible stock
    if (aiResult.compatibleStock) {
        const stockParts = Object.entries(aiResult.compatibleStock)
            .filter(([t, u]) => u > 0 && t !== formData.bloodType)
            .map(([t, u]) => `${t}: ${u}u`);
        if (stockParts.length > 0) {
            alerts.push({ emoji: 'ðŸ”„', text: `Compatible blood available: <strong>${stockParts.join(', ')}</strong>`, cls: 'alert-info' });
        }
    }

    // Urgency alert
    const urgencyMessages = {
        critical: 'ðŸš¨ <strong>CRITICAL URGENCY</strong> â€” All nearby donors and blood banks have been alerted immediately.',
        high: 'â° <strong>HIGH URGENCY</strong> â€” Priority donor notifications sent.',
        medium: 'ðŸ“‹ <strong>MEDIUM URGENCY</strong> â€” Donor outreach initiated.'
    };
    alerts.push({ emoji: '', text: urgencyMessages[formData.urgency] || urgencyMessages.critical, cls: 'alert-warning' });

    // Hospital alert
    alerts.push({ emoji: 'ðŸ¥', text: `Emergency registered at <strong>${formData.hospital}</strong>, ${formData.city}. Contact: ${formData.contactName} (${formData.contactPhone})`, cls: 'alert-info' });

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    body.innerHTML = alerts.map(a => `
        <div class="sos-alert-item ${a.cls}">
            ${a.emoji ? `<span class="alert-emoji">${a.emoji}</span>` : ''}
            <div>
                <div class="alert-text">${a.text}</div>
                <div class="alert-time">${now}</div>
            </div>
        </div>
    `).join('');

    // Scroll to alerts
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// â”€â”€ Map Placeholder â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderMapPlaceholder(formData, aiResult) {
    const card = document.getElementById('sos-map-card');
    const container = document.getElementById('sos-map-container');
    if (!card || !container) return;

    card.style.display = 'block';

    // Build pins
    const pins = [];

    // Hospital pin (center)
    pins.push({
        type: 'hospital',
        label: formData.hospital,
        icon: 'ðŸ¥',
        top: 45, left: 48,
        dist: ''
    });

    // Matching donor pins (spread around hospital)
    const donorList = aiResult.matchingDonors || [];
    const donorPositions = [
        { top: 20, left: 25 }, { top: 22, left: 70 },
        { top: 60, left: 18 }, { top: 65, left: 75 },
        { top: 35, left: 82 }, { top: 75, left: 45 }
    ];
    donorList.slice(0, 6).forEach((d, i) => {
        const pos = donorPositions[i] || { top: 30 + Math.random() * 40, left: 15 + Math.random() * 70 };
        const dist = (1.5 + Math.random() * 8).toFixed(1);
        pins.push({
            type: 'donor',
            label: `${d.name} [${d.bloodType}]`,
            icon: 'ðŸ‘¤',
            top: pos.top,
            left: pos.left,
            dist: `~${dist} km`
        });
    });

    // Blood bank pin
    pins.push({
        type: 'bank',
        label: `${formData.city} Blood Bank`,
        icon: 'ðŸ¦',
        top: 30, left: 55,
        dist: '~2.3 km'
    });

    container.innerHTML = `
        <div class="sos-map-grid"></div>
        <div class="sos-map-road h"></div>
        <div class="sos-map-road v"></div>
        <div class="sos-map-road h2"></div>
        <div class="sos-map-road h3"></div>
        <div class="sos-map-road v2"></div>
        <div class="sos-map-road v3"></div>
        ${pins.map((p, i) => `
            <div class="sos-map-pin ${p.type}" style="top:${p.top}%;left:${p.left}%;animation-delay:${i * 0.15}s">
                <div class="pin-icon"><span>${p.icon}</span></div>
                <div class="pin-label">${p.label}</div>
                ${p.dist ? `<div class="pin-dist">${p.dist}</div>` : ''}
            </div>
        `).join('')}
        <div class="sos-map-legend">
            <div class="sos-map-legend-item"><div class="sos-map-legend-dot" style="background:var(--primary)"></div> Hospital</div>
            <div class="sos-map-legend-item"><div class="sos-map-legend-dot" style="background:var(--success)"></div> Donors</div>
            <div class="sos-map-legend-item"><div class="sos-map-legend-dot" style="background:#2196f3"></div> Blood Bank</div>
        </div>
    `;
}

// â”€â”€ Resolve Emergency â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function resolveEmergency(id) {
    if (!confirm('Mark this emergency as fulfilled?')) return;
    try {
        await apiPut(`/emergencies/${id}/resolve`);
        showToast('âœ… Emergency marked as fulfilled', 'success');
        await loadEmergencies();
    } catch (err) {
        console.error('Resolve error:', err);
        showToast('âŒ Failed to resolve emergency', 'danger');
    }
}

// â”€â”€ Donor Contact Simulation â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function simulateDonorProgress(emergencyId, totalDonors) {
    // Clear any existing interval
    if (trackerInterval) clearInterval(trackerInterval);

    let contacted = 0;
    let responded = 0;
    const maxContacted = Math.min(totalDonors, 8);
    const alertsBody = document.getElementById('sos-alerts-body');

    trackerInterval = setInterval(async () => {
        contacted++;
        if (contacted > maxContacted) {
            clearInterval(trackerInterval);
            trackerInterval = null;
            return;
        }

        // Randomly have some donors respond
        if (contacted > 1 && Math.random() > 0.4) {
            responded++;
        }

        try {
            await apiPut(`/emergencies/${emergencyId}/status`, {
                donorsContacted: contacted,
                donorsResponded: responded,
                status: responded > 0 ? 'donor_found' : 'searching'
            });
            await loadEmergencies();

            // Add a live alert
            if (alertsBody) {
                const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const alertDiv = document.createElement('div');
                if (responded > 0 && contacted === responded + 1) {
                    alertDiv.className = 'sos-alert-item alert-success';
                    alertDiv.innerHTML = `
                        <span class="alert-emoji">âœ…</span>
                        <div>
                            <div class="alert-text"><strong>Donor responded!</strong> ${responded} donor(s) confirmed availability.</div>
                            <div class="alert-time">${now}</div>
                        </div>`;
                } else {
                    alertDiv.className = 'sos-alert-item alert-info';
                    alertDiv.innerHTML = `
                        <span class="alert-emoji">ðŸ“±</span>
                        <div>
                            <div class="alert-text">SOS notification sent to donor <strong>#${contacted}</strong>. Total contacted: ${contacted}/${maxContacted}</div>
                            <div class="alert-time">${now}</div>
                        </div>`;
                }
                alertsBody.insertBefore(alertDiv, alertsBody.firstChild);
            }
        } catch (err) {
            console.error('Simulation update error:', err);
        }
    }, 3000); // Every 3 seconds
}
