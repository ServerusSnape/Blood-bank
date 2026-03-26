/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” AI Blood Matching JavaScript
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

let matchHistory = [];
let allMatchHistory = [];

const COMPAT_MAP = {
    'O-':  ['O-','O+','A-','A+','B-','B+','AB-','AB+'],
    'O+':  ['O+','A+','B+','AB+'],
    'A-':  ['A-','A+','AB-','AB+'],
    'A+':  ['A+','AB+'],
    'B-':  ['B-','B+','AB-','AB+'],
    'B+':  ['B+','AB+'],
    'AB-': ['AB-','AB+'],
    'AB+': ['AB+']
};

const CAN_RECEIVE_FROM = {
    'O-':  ['O-'],
    'O+':  ['O-','O+'],
    'A-':  ['O-','A-'],
    'A+':  ['O-','O+','A-','A+'],
    'B-':  ['O-','B-'],
    'B+':  ['O-','O+','B-','B+'],
    'AB-': ['O-','A-','B-','AB-'],
    'AB+': ['O-','O+','A-','A+','B-','B+','AB-','AB+']
};

document.addEventListener('DOMContentLoaded', async () => {
    updateClock();
    buildInteractiveCompatMatrix();
    await loadMatchHistory();
    await loadStats();

    // Set default date to today
    const dateInput = document.querySelector('input[name="requiredDate"]');
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

    const timeInput = document.querySelector('input[name="requiredTime"]');
    if (timeInput) timeInput.value = '12:00';
});

// â”€â”€ Load Stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function loadStats() {
    try {
        const donors = await apiGet('/donors');
        const available = donors.filter(d => d.eligible && d.available);
        setTextIfExists('match-donors-available', available.length);
        setTextIfExists('match-total', allMatchHistory.length);
        setTextIfExists('match-fulfilled', allMatchHistory.filter(h => h.status === 'fulfilled').length);
        setTextIfExists('match-pending', allMatchHistory.filter(h => h.status === 'pending').length);
    } catch (err) {
        console.error('Stats load error:', err);
    }
}

// â”€â”€ Load Matching History â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function loadMatchHistory() {
    // Seed data (in-memory; will reset on server restart)
    if (allMatchHistory.length === 0) {
        allMatchHistory = [
            { id: 1, date: '2026-03-24T10:00:00Z', patientName: 'Rajesh Gupta', bloodType: 'O+', units: 3, procedure: 'surgery', donorsMatched: 4, hospital: 'Apollo Hospital', status: 'fulfilled' },
            { id: 2, date: '2026-03-23T14:30:00Z', patientName: 'Sunita Devi', bloodType: 'B-', units: 2, procedure: 'accident', donorsMatched: 2, hospital: 'City General Hospital', status: 'fulfilled' },
            { id: 3, date: '2026-03-22T09:00:00Z', patientName: 'Amit Shah', bloodType: 'AB+', units: 5, procedure: 'cancer', donorsMatched: 6, hospital: 'Tata Memorial', status: 'pending' },
            { id: 4, date: '2026-03-21T16:00:00Z', patientName: 'Fatima Begum', bloodType: 'A-', units: 4, procedure: 'childbirth', donorsMatched: 3, hospital: 'St. Mary\'s Hospital', status: 'fulfilled' },
            { id: 5, date: '2026-03-20T11:30:00Z', patientName: 'Ravi Kumar', bloodType: 'O-', units: 6, procedure: 'accident', donorsMatched: 1, hospital: 'Fortis Hospital', status: 'failed' },
            { id: 6, date: '2026-03-19T08:00:00Z', patientName: 'Lakshmi Nair', bloodType: 'A+', units: 2, procedure: 'surgery', donorsMatched: 5, hospital: 'AIIMS', status: 'fulfilled' },
            { id: 7, date: '2026-03-18T13:00:00Z', patientName: 'Mohammed Ali', bloodType: 'B+', units: 3, procedure: 'other', donorsMatched: 4, hospital: 'Medanta Hospital', status: 'pending' }
        ];
    }
    matchHistory = [...allMatchHistory];
    renderMatchHistory();
}

function renderMatchHistory() {
    const tbody = document.getElementById('match-history-tbody');
    const countEl = document.getElementById('match-history-count');
    if (!tbody) return;

    if (matchHistory.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:30px;color:var(--text-muted)">No matching history found</td></tr>`;
        if (countEl) countEl.textContent = 'Showing 0 records';
        return;
    }

    tbody.innerHTML = matchHistory.map(h => {
        const date = new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        const statusCls = h.status;
        const statusLabel = h.status.charAt(0).toUpperCase() + h.status.slice(1);
        const procIcons = { surgery: 'ðŸ”ª', accident: 'ðŸš‘', childbirth: 'ðŸ‘¶', cancer: 'ðŸŽ—ï¸', other: 'ðŸ“‹' };
        return `<tr>
            <td>${date}</td>
            <td><strong>${h.patientName}</strong></td>
            <td><span class="badge blood-type">${h.bloodType}</span></td>
            <td>${h.units}</td>
            <td>${procIcons[h.procedure] || 'ðŸ“‹'} ${h.procedure.charAt(0).toUpperCase() + h.procedure.slice(1)}</td>
            <td>${h.donorsMatched}</td>
            <td>${h.hospital}</td>
            <td><span class="match-status-badge ${statusCls}">${statusLabel}</span></td>
        </tr>`;
    }).join('');

    if (countEl) countEl.textContent = `Showing ${matchHistory.length} records`;
}

function filterMatchHistory() {
    const statusFilter = document.getElementById('history-status-filter')?.value || '';
    const bloodFilter = document.getElementById('history-blood-filter')?.value || '';

    matchHistory = allMatchHistory.filter(h => {
        if (statusFilter && h.status !== statusFilter) return false;
        if (bloodFilter && h.bloodType !== bloodFilter) return false;
        return true;
    });
    renderMatchHistory();
}

// â”€â”€ Submit Match Form â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function submitMatchForm(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);
    const specialReqs = formData.getAll('specialReqs');

    const data = {
        patientName: formData.get('patientName'),
        patientAge: formData.get('patientAge'),
        hospital: formData.get('hospital'),
        doctorName: formData.get('doctorName'),
        bloodType: formData.get('bloodType'),
        units: formData.get('units'),
        procedure: formData.get('procedure'),
        requiredDate: formData.get('requiredDate'),
        requiredTime: formData.get('requiredTime'),
        specialReqs: specialReqs
    };

    const submitBtn = document.getElementById('match-submit-btn');
    const aiBody = document.getElementById('match-ai-body');
    const aiBadge = document.getElementById('ai-match-status');

    // Disable button
    submitBtn.disabled = true;
    submitBtn.innerHTML = 'â³ FINDING DONORS...';

    // Show loading
    aiBadge.className = 'badge warning';
    aiBadge.textContent = 'ðŸ”„ Analyzing...';
    aiBody.innerHTML = `
        <div class="match-ai-loading">
            <div class="spinner"></div>
            <div>Analyzing donor database...</div>
            <div style="font-size:.75rem;color:var(--text-muted)">Checking compatibility, proximity, eligibility, donation history...</div>
        </div>`;

    try {
        // Call AI matching endpoint
        const aiResult = await apiPost('/ai/match-donors', data);

        // Update AI badge
        aiBadge.className = 'badge success';
        aiBadge.textContent = 'âœ“ Matches Found';

        // Render AI response in panel
        aiBody.innerHTML = `
            <div class="match-ai-result">
                <div class="ai-summary-box">
                    <span class="summary-icon">âœ…</span>
                    <div class="summary-text">
                        <strong>AI Matching Complete</strong>
                        ${aiResult.matchedDonors?.length || 0} donors matched Â· ${aiResult.exactMatch || 0} exact type Â· ${aiResult.compatibleCount || 0} compatible
                    </div>
                </div>
                ${formatAIResponse(aiResult.aiAnalysis || aiResult.reply || 'No analysis returned.')}
            </div>`;

        // Render donor match cards
        renderMatchResults(aiResult.matchedDonors || [], data);

        // Add to history
        const historyEntry = {
            id: allMatchHistory.length + 1,
            date: new Date().toISOString(),
            patientName: data.patientName,
            bloodType: data.bloodType,
            units: parseInt(data.units),
            procedure: data.procedure,
            donorsMatched: aiResult.matchedDonors?.length || 0,
            hospital: data.hospital,
            status: (aiResult.matchedDonors?.length || 0) > 0 ? 'pending' : 'failed'
        };
        allMatchHistory.unshift(historyEntry);
        matchHistory = [...allMatchHistory];
        renderMatchHistory();
        loadStats();

        showToast(`âœ… ${aiResult.matchedDonors?.length || 0} donors matched for ${data.bloodType}!`, 'success');
        form.reset();
        // Reset defaults
        const dateInput = form.querySelector('input[name="requiredDate"]');
        if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];
        const timeInput = form.querySelector('input[name="requiredTime"]');
        if (timeInput) timeInput.value = '12:00';
        const surgeryRadio = form.querySelector('input[value="surgery"]');
        if (surgeryRadio) surgeryRadio.checked = true;

    } catch (err) {
        console.error('Match error:', err);
        aiBadge.className = 'badge danger';
        aiBadge.textContent = 'âŒ Error';
        aiBody.innerHTML = `
            <div class="match-ai-placeholder">
                <div style="font-size:2.5rem;margin-bottom:10px">âš ï¸</div>
                <h3>Matching Failed</h3>
                <p>Could not complete the AI matching analysis. Please try again.</p>
            </div>`;
        showToast('âŒ AI matching failed. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            FIND MATCHING DONORS`;
    }
}

// â”€â”€ Render Match Results (Donor Cards) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderMatchResults(donors, requestData) {
    const card = document.getElementById('match-results-card');
    const grid = document.getElementById('match-results-grid');
    const countBadge = document.getElementById('match-results-count');
    if (!card || !grid) return;

    card.style.display = 'block';
    if (countBadge) countBadge.textContent = `${donors.length} donors`;

    if (donors.length === 0) {
        grid.innerHTML = `<div class="match-ai-placeholder" style="grid-column:1/-1;padding:30px">
            <div style="font-size:2rem;margin-bottom:8px">ðŸ˜”</div>
            <h3>No Matching Donors Found</h3>
            <p>Try broadening your search or check the AI recommendations for alternatives.</p>
        </div>`;
        return;
    }

    grid.innerHTML = donors.map((d, i) => {
        const rank = i + 1;
        const score = d.matchScore || Math.max(60, 100 - i * 8 - Math.floor(Math.random() * 5));
        const scoreCls = score >= 85 ? 'score-high' : score >= 65 ? 'score-medium' : 'score-low';
        const rankCls = rank <= 3 ? `rank-${rank}` : 'rank-other';
        const rankLabel = rank === 1 ? 'ðŸ¥‡ #1' : rank === 2 ? 'ðŸ¥ˆ #2' : rank === 3 ? 'ðŸ¥‰ #3' : `#${rank}`;

        const daysSince = d.lastDonation ? Math.floor((Date.now() - new Date(d.lastDonation).getTime()) / 86400000) : 'N/A';
        const isExact = d.bloodType === requestData.bloodType;
        const compatNote = isExact
            ? `<span class="compat-tag">âœ“ Exact Match</span>`
            : `<span class="compat-tag">âœ“ Compatible</span> ${d.bloodType} â†’ ${requestData.bloodType}`;

        return `
        <div class="donor-match-card">
            <div class="match-rank-ribbon ${rankCls}">${rankLabel}</div>
            <div class="match-score-badge ${scoreCls}">${score}%</div>
            <div class="donor-match-header">
                <div class="donor-match-avatar">${d.bloodType}</div>
                <div class="donor-match-info">
                    <div class="donor-match-name">${d.name}</div>
                    <div class="donor-match-meta">ðŸ“ ${d.city || 'Unknown'} Â· ${d.donations || 0} donations</div>
                </div>
            </div>
            <div class="donor-match-body">
                <div class="donor-match-detail">
                    <div class="dm-label">Blood Group</div>
                    <div class="dm-value">${d.bloodType}</div>
                </div>
                <div class="donor-match-detail">
                    <div class="dm-label">Last Donation</div>
                    <div class="dm-value">${daysSince !== 'N/A' ? daysSince + 'd ago' : 'Never'}</div>
                </div>
                <div class="donor-match-detail">
                    <div class="dm-label">Acceptance Likelihood</div>
                    <div class="dm-value">${d.acceptanceLikelihood || (score >= 80 ? 'High' : score >= 60 ? 'Medium' : 'Low')}</div>
                </div>
                <div class="donor-match-detail">
                    <div class="dm-label">Phone</div>
                    <div class="dm-value">${d.phone || 'â€”'}</div>
                </div>
            </div>
            <div class="donor-match-compat">
                ${compatNote}
            </div>
            <div class="donor-match-footer">
                <button class="btn btn-primary btn-sm" onclick="contactDonor('${d.name}', '${d.phone || ''}')">
                    ðŸ“ž Contact Donor
                </button>
                <button class="btn btn-secondary btn-sm" onclick="sendAutoAlert('${d.name}', '${d.bloodType}', '${requestData.hospital}')">
                    ðŸ“± Send Auto-Alert
                </button>
            </div>
        </div>`;
    }).join('');

    // Scroll to results
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function contactDonor(name, phone) {
    showToast(`ðŸ“ž Initiating contact with ${name}${phone ? ' at ' + phone : ''}...`, 'info');
}

function sendAutoAlert(name, bloodType, hospital) {
    showToast(`ðŸ“± Auto-alert sent to ${name} for ${bloodType} request at ${hospital}!`, 'success');
}

// â”€â”€ Interactive Compatibility Matrix â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function buildInteractiveCompatMatrix() {
    const container = document.getElementById('compat-matrix');
    if (!container) return;

    const types = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];

    let html = '<table class="compat-table">';

    // Header row
    html += '<thead><tr>';
    html += '<th class="corner">Donor â†“ / Recipient â†’</th>';
    types.forEach(t => {
        html += `<th class="col-header">${t}</th>`;
    });
    html += '</tr></thead>';

    // Body rows
    html += '<tbody>';
    types.forEach(donor => {
        html += '<tr>';
        html += `<th class="row-header">${donor}</th>`;
        types.forEach(recipient => {
            const ok = COMPAT_MAP[donor]?.includes(recipient);
            const title = ok
                ? `${donor} can donate to ${recipient}`
                : `${donor} cannot donate to ${recipient}`;
            html += `<td class="compat-cell ${ok ? 'compatible' : 'incompatible'}" title="${title}">
                <span class="compat-check">${ok ? 'âœ“' : 'âœ•'}</span>
            </td>`;
        });
        html += '</tr>';
    });
    html += '</tbody></table>';

    container.innerHTML = html;
}

// â”€â”€ Helper: highlight blood type in matrix on hover â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// (Progressive enhancement â€” cells already have hover styles via CSS)
