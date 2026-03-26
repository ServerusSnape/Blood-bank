/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” Appointment Scheduling JS
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

let allAppointments = [];
let allDonors = [];
let calendarDate = new Date();

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Init
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
document.addEventListener('DOMContentLoaded', () => {
    setMinDate();
    loadDonors();
    loadAppointments();
    startClock();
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

function setMinDate() {
    const dateInput = document.getElementById('appt-date');
    const rescheduleDate = document.getElementById('reschedule-date');
    const today = new Date().toISOString().split('T')[0];
    if (dateInput) dateInput.min = today;
    if (rescheduleDate) rescheduleDate.min = today;
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Load Donors â†’ populate dropdown
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function loadDonors() {
    try {
        const res = await apiGet('/donors');
        allDonors = res || [];
        const select = document.getElementById('donor-select');
        allDonors.forEach(d => {
            const opt = document.createElement('option');
            opt.value = d.id;
            opt.textContent = `${d.name} â€” ${d.bloodType}`;
            opt.dataset.bloodType = d.bloodType;
            opt.dataset.name = d.name;
            opt.dataset.lastDonation = d.lastDonation || '';
            opt.dataset.eligible = d.eligible ? 'true' : 'false';
            select.appendChild(opt);
        });
    } catch (e) {
        console.error('Failed to load donors:', e);
    }
}

function onDonorSelect() {
    const select = document.getElementById('donor-select');
    const profile = document.getElementById('donor-profile-mini');
    const opt = select.options[select.selectedIndex];
    if (!opt || !opt.value) {
        profile.style.display = 'none';
        return;
    }
    profile.style.display = 'flex';
    document.getElementById('dpm-avatar').textContent = opt.dataset.bloodType || '?';
    document.getElementById('dpm-name').textContent = opt.dataset.name;
    const lastDon = opt.dataset.lastDonation ? new Date(opt.dataset.lastDonation).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'No record';
    document.getElementById('dpm-meta').textContent = `${opt.dataset.bloodType} â€¢ Last donation: ${lastDon}`;

    const eligEl = document.getElementById('dpm-eligibility');
    if (opt.dataset.eligible === 'true') {
        eligEl.textContent = 'ELIGIBLE';
        eligEl.className = 'dpm-eligibility eligible';
    } else {
        eligEl.textContent = 'CHECK';
        eligEl.className = 'dpm-eligibility not-eligible';
    }
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Load Appointments
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function loadAppointments() {
    try {
        const res = await apiGet('/appointments');
        allAppointments = res || [];
        renderStats();
        renderCalendar();
        filterAppointments();
    } catch (e) {
        console.error('Failed to load appointments:', e);
    }
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Render Stats
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderStats() {
    const total = allAppointments.length;
    const confirmed = allAppointments.filter(a => a.status === 'confirmed').length;
    const pending = allAppointments.filter(a => a.status === 'pending').length;
    const completed = allAppointments.filter(a => a.status === 'completed').length;
    animateNumber('appt-total', total);
    animateNumber('appt-confirmed', confirmed);
    animateNumber('appt-pending', pending);
    animateNumber('appt-completed', completed);
}

function animateNumber(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    const duration = 600;
    const start = parseInt(el.textContent) || 0;
    const startTime = performance.now();
    const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        el.textContent = Math.round(start + (target - start) * progress);
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Submit Appointment Form
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function submitAppointmentForm(e) {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById('appt-submit-btn');
    const aiBody = document.getElementById('appt-ai-body');
    const aiBadge = document.getElementById('ai-appt-status');

    const select = document.getElementById('donor-select');
    const opt = select.options[select.selectedIndex];
    const donorName = opt ? opt.dataset.name : '';
    const donorId = select.value;
    const date = form.date.value;
    const time = form.elements['time'].value;
    const center = form.center.value;
    const donationType = form.elements['donationType'].value;
    const notes = form.notes.value;

    if (!donorId || !date || !time || !center || !donationType) {
        showToast('Please fill all required fields', 'warning');
        return;
    }

    // Disable form
    btn.disabled = true;
    btn.innerHTML = '<div class="ai-spinner" style="width:20px;height:20px;border-width:2px"></div> SCHEDULING...';

    // Show AI loading
    aiBadge.textContent = 'Analyzing...';
    aiBadge.className = 'badge warning';
    aiBody.innerHTML = `
        <div class="appt-ai-loading">
            <div class="spinner-wrap"><div class="ai-spinner"></div><span style="font-weight:700">AI Agent Working</span></div>
            <p style="color:var(--text-muted);font-size:.82rem">Checking donor eligibility, finding best slots, and preparing instructions...</p>
        </div>`;

    try {
        // 1. Create the appointment
        const apptPayload = { donorName, donorId: parseInt(donorId), date, time, center, donationType, notes };
        await apiPost('/appointments', apptPayload);

        // 2. Call AI Appointment Agent
        const aiResult = await apiPost('/ai/appointment-agent', apptPayload);

        // 3. Render AI response
        renderAIResult(aiResult, donationType);

        // 4. Render checklist & post-care
        renderChecklist(donationType);
        renderPostCare(donationType, aiResult);

        // 5. Reload appointments
        await loadAppointments();

        // 6. Reset form
        form.reset();
        document.getElementById('donor-profile-mini').style.display = 'none';
        showToast('Appointment scheduled successfully!', 'success');

    } catch (err) {
        console.error(err);
        aiBody.innerHTML = `
            <div class="ai-result-section" style="border-color:var(--alert)">
                <h4>âš ï¸ Error</h4>
                <p>${err.message || 'Failed to schedule appointment. Please try again.'}</p>
            </div>`;
        aiBadge.textContent = 'Error';
        aiBadge.className = 'badge danger';
        showToast('Failed to schedule appointment', 'error');
    }

    btn.disabled = false;
    btn.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> SCHEDULE APPOINTMENT`;
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Render AI Result
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderAIResult(result, donationType) {
    const aiBody = document.getElementById('appt-ai-body');
    const aiBadge = document.getElementById('ai-appt-status');

    aiBadge.textContent = 'Analysis Complete';
    aiBadge.className = 'badge success';

    let html = '';

    // Eligibility banner
    if (result.eligibilityNote) {
        const isEligible = result.eligibilityNote.toLowerCase().includes('eligible') &&
            !result.eligibilityNote.toLowerCase().includes('not eligible');
        const cls = isEligible ? 'eligible' : (result.daysSinceLastDonation !== undefined ? 'not-eligible' : 'unknown');
        const icon = isEligible ? 'âœ…' : 'âš ï¸';
        html += `<div class="ai-eligibility-banner ${cls}">${icon} ${result.eligibilityNote}</div>`;
    }

    // Days / next date info
    if (result.daysSinceLastDonation !== undefined) {
        html += `<div class="ai-result-section">
            <h4>ðŸ“Š Donation History</h4>
            <p><strong>Days since last donation:</strong> ${result.daysSinceLastDonation}<br>
            ${result.nextEligibleDate ? `<strong>Next eligible date:</strong> ${new Date(result.nextEligibleDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}` : ''}</p>
            ${result.sameDayCount > 0 ? `<p style="color:var(--warning)">âš ï¸ ${result.sameDayCount} appointment(s) already exist on the same day.</p>` : ''}
        </div>`;
    }

    // AI analysis text
    if (result.aiResponse) {
        const sections = result.aiResponse.split('\n\n').filter(Boolean);
        sections.forEach(section => {
            const lines = section.split('\n').filter(Boolean);
            if (lines.length > 0) {
                const firstLine = lines[0].replace(/^#+\s*/, '').replace(/^\*\*(.+)\*\*$/, '$1');
                if (lines.length === 1) {
                    html += `<div class="ai-result-section"><p>${formatAIText(firstLine)}</p></div>`;
                } else {
                    html += `<div class="ai-result-section"><h4>${formatAIText(firstLine)}</h4>`;
                    html += lines.slice(1).map(l => `<p>${formatAIText(l)}</p>`).join('');
                    html += `</div>`;
                }
            }
        });
    }

    aiBody.innerHTML = html || '<div class="ai-result-section"><p>Appointment scheduled successfully.</p></div>';
}

function formatAIText(text) {
    return text
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/^[-â€¢]\s*/, 'â€¢ ');
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Pre-Donation Checklist
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderChecklist(donationType) {
    const card = document.getElementById('checklist-card');
    const body = document.getElementById('checklist-body');
    const badge = document.getElementById('checklist-type-badge');
    card.style.display = '';

    const typeLabels = { whole_blood: 'Whole Blood', platelets: 'Platelets', plasma: 'Plasma' };
    badge.textContent = typeLabels[donationType] || donationType;

    const checklists = {
        whole_blood: [
            'ðŸ’§ Drink at least 16 oz of water before donation',
            'ðŸŽ Eat a healthy meal within 3 hours of donating',
            'ðŸ˜´ Get a good night\'s sleep (7-8 hours)',
            'ðŸš« Avoid fatty foods and alcohol 24 hours prior',
            'ðŸ’Š Bring list of current medications',
            'ðŸªª Bring valid photo ID',
            'ðŸ‘• Wear shirt with sleeves that roll up easily',
            'ðŸ©¸ Know your blood type (if possible)',
            'ðŸ¥ Have breakfast / snack â€” don\'t come empty stomach',
            'ðŸ“‹ Review health history questionnaire'
        ],
        platelets: [
            'ðŸ’§ Hydrate well â€” drink extra water 24 hours before',
            'ðŸš« Do NOT take aspirin or ibuprofen 48 hours prior',
            'ðŸŽ Eat a calcium-rich meal before donation',
            'ðŸ˜´ Get at least 8 hours of sleep',
            'ðŸš« Avoid fatty and fried foods the day before',
            'ðŸ’Š Inform staff of all medications',
            'ðŸªª Bring valid photo ID',
            'ðŸ“± Bring entertainment â€” procedure takes ~90 min',
            'ðŸ‘• Wear comfortable, warm clothing',
            'ðŸ¥ Eat a substantial meal â€” not just snacks'
        ],
        plasma: [
            'ðŸ’§ Drink plenty of fluids 24 hours before',
            'ðŸ— Eat a protein-rich meal before donation',
            'ðŸš« Avoid caffeine 2 hours before',
            'ðŸ˜´ Get adequate rest the night before',
            'ðŸš« Avoid alcohol 24 hours before',
            'ðŸ’Š Bring medication list',
            'ðŸªª Bring valid photo ID',
            'ðŸŒ Eat potassium-rich foods (bananas, potatoes)',
            'ðŸ‘• Wear comfortable clothing',
            'ðŸ“‹ Complete health screening form honestly'
        ]
    };

    const items = checklists[donationType] || checklists.whole_blood;
    body.innerHTML = items.map((item, i) => `
        <div class="checklist-item" onclick="toggleChecklistItem(this)" data-idx="${i}">
            <div class="checklist-checkbox"></div>
            <div class="checklist-text">${item}</div>
        </div>
    `).join('');
}

function toggleChecklistItem(el) {
    el.classList.toggle('checked');
    const cb = el.querySelector('.checklist-checkbox');
    cb.textContent = el.classList.contains('checked') ? 'âœ“' : '';
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Post-Donation Care
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderPostCare(donationType, aiResult) {
    const card = document.getElementById('postcare-card');
    const body = document.getElementById('postcare-body');
    card.style.display = '';

    const postCare = {
        whole_blood: [
            { icon: 'ðŸ’§', title: 'Hydrate', text: 'Drink extra fluids for the next 48 hours. Aim for 8-10 glasses of water daily.' },
            { icon: 'ðŸŽ', title: 'Nutrition', text: 'Eat iron-rich foods: spinach, red meat, beans, fortified cereals.' },
            { icon: 'ðŸš«', title: 'Avoid Strain', text: 'No heavy lifting or strenuous exercise for at least 24 hours.' },
            { icon: 'ðŸ©¹', title: 'Bandage Care', text: 'Keep bandage on for 4-5 hours. If bruising occurs, apply cold packs.' },
            { icon: 'ðŸ˜´', title: 'Rest', text: 'Take it easy for the rest of the day. Get extra sleep tonight.' },
            { icon: 'ðŸš—', title: 'Post-Donation', text: 'Wait at least 15 minutes after donating before driving.' }
        ],
        platelets: [
            { icon: 'ðŸ’§', title: 'Hydrate Well', text: 'Drink plenty of fluids â€” especially water and juice for 24 hours.' },
            { icon: 'ðŸŒ', title: 'Calcium & Potassium', text: 'Eat calcium and potassium-rich foods to replenish levels.' },
            { icon: 'ðŸ’Š', title: 'Medications', text: 'You can resume aspirin/ibuprofen 48 hours after donation.' },
            { icon: 'ðŸ©¹', title: 'Arm Care', text: 'Both arms may have puncture sites. Keep bandages on 4+ hours.' },
            { icon: 'ðŸ˜´', title: 'Rest', text: 'Take it easy â€” you may feel more tired than usual.' },
            { icon: 'ðŸ“…', title: 'Next Donation', text: 'You can donate platelets again after 7 days (up to 24x/year).' }
        ],
        plasma: [
            { icon: 'ðŸ’§', title: 'Rehydrate', text: 'Drink at least 4 extra glasses of water today.' },
            { icon: 'ðŸ—', title: 'Protein', text: 'Eat high-protein meals to help replace plasma proteins.' },
            { icon: 'ðŸš«', title: 'No Alcohol', text: 'Avoid alcohol for at least 24 hours after donation.' },
            { icon: 'ðŸ©¹', title: 'Bandage', text: 'Keep bandage on for at least 4 hours. Watch for unusual swelling.' },
            { icon: 'ðŸ˜´', title: 'Rest Well', text: 'Get plenty of rest and avoid strenuous activity for 24 hours.' },
            { icon: 'ðŸ“…', title: 'Next Donation', text: 'You can donate plasma again after 28 days.' }
        ]
    };

    const items = postCare[donationType] || postCare.whole_blood;

    // Next eligible date calculation
    const gapDays = { whole_blood: 90, platelets: 7, plasma: 28 };
    const gap = gapDays[donationType] || 90;
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + gap);
    const nextDateStr = nextDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    const nextEligible = aiResult?.nextEligibleDate
        ? new Date(aiResult.nextEligibleDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
        : nextDateStr;

    body.innerHTML = `
        <div class="postcare-grid">
            ${items.map(item => `
                <div class="postcare-item">
                    <div class="pc-icon">${item.icon}</div>
                    <div class="pc-text"><strong>${item.title}</strong>${item.text}</div>
                </div>
            `).join('')}
        </div>
        <div class="next-donation-banner">
            <div class="nd-icon">ðŸ“…</div>
            <div>
                <div>Next Eligible Donation: <strong>${nextEligible}</strong></div>
                <div class="nd-detail">Based on ${gap}-day gap for ${donationType.replace('_', ' ')} donation</div>
            </div>
        </div>
    `;
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Calendar Rendering
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function renderCalendar() {
    const cal = document.getElementById('appt-calendar');
    const label = document.getElementById('calendar-month-label');
    if (!cal) return;

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    label.textContent = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrev = new Date(year, month, 0).getDate();
    const today = new Date();

    let html = '';
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    dayNames.forEach(d => { html += `<div class="cal-header">${d}</div>`; });

    // Previous month filler
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrev - i;
        html += `<div class="cal-day other-month"><div class="cal-day-num">${day}</div></div>`;
    }

    // Current month
    for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
        const dayAppts = allAppointments.filter(a => a.date === dateStr);

        html += `<div class="cal-day ${isToday ? 'today' : ''}">
            <div class="cal-day-num">${d}</div>
            ${dayAppts.slice(0, 3).map(a => `<div class="cal-event ${a.status}" title="${a.donorName} â€” ${a.time}">${a.time} ${a.donorName ? a.donorName.split(' ')[0] : ''}</div>`).join('')}
            ${dayAppts.length > 3 ? `<div style="font-size:.55rem;color:var(--text-muted);text-align:center">+${dayAppts.length - 3} more</div>` : ''}
        </div>`;
    }

    // Next month filler
    const totalCells = firstDay + daysInMonth;
    const remaining = (7 - (totalCells % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
        html += `<div class="cal-day other-month"><div class="cal-day-num">${d}</div></div>`;
    }

    cal.innerHTML = html;
}

function changeMonth(delta) {
    calendarDate.setMonth(calendarDate.getMonth() + delta);
    renderCalendar();
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Appointment Cards
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function filterAppointments() {
    const filter = document.getElementById('appt-status-filter').value;
    let list = [...allAppointments];
    if (filter) list = list.filter(a => a.status === filter);

    // Sort: pending first, then confirmed, then by date
    const order = { pending: 0, confirmed: 1, completed: 2, cancelled: 3 };
    list.sort((a, b) => {
        const oa = order[a.status] ?? 9;
        const ob = order[b.status] ?? 9;
        if (oa !== ob) return oa - ob;
        return new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time);
    });

    renderAppointmentCards(list);
}

function renderAppointmentCards(list) {
    const grid = document.getElementById('appt-cards-grid');
    if (!list.length) {
        grid.innerHTML = `<div class="appt-empty"><div class="ae-icon">ðŸ“…</div><h3>No appointments found</h3><p>Schedule a donation to see appointments here.</p></div>`;
        return;
    }

    grid.innerHTML = list.map(a => {
        const statusLabels = { confirmed: 'âœ“ Confirmed', pending: 'â³ Pending', completed: 'âœ… Completed', cancelled: 'âœ• Cancelled' };
        const donTypes = { whole_blood: 'ðŸ©¸ Whole Blood', platelets: 'ðŸ”¬ Platelets', plasma: 'ðŸ’› Plasma' };
        const dateObj = new Date(a.date + 'T' + a.time);
        const dateStr = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
        const timeStr = dateObj.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

        let actions = '';
        if (a.status === 'pending') {
            actions = `
                <button class="btn btn-success" onclick="confirmAppointment(${a.id})">âœ“ Confirm</button>
                <button class="btn btn-warning" onclick="openReschedule(${a.id})">ðŸ“… Reschedule</button>
                <button class="btn btn-danger" onclick="cancelAppointment(${a.id})">âœ• Cancel</button>`;
        } else if (a.status === 'confirmed') {
            actions = `
                <button class="btn btn-primary" onclick="completeAppointment(${a.id})">âœ… Complete</button>
                <button class="btn btn-warning" onclick="openReschedule(${a.id})">ðŸ“… Reschedule</button>
                <button class="btn btn-danger" onclick="cancelAppointment(${a.id})">âœ• Cancel</button>`;
        }

        return `
        <div class="appt-card">
            <div class="appt-card-stripe ${a.status}"></div>
            <div class="appt-card-body">
                <div class="appt-card-top">
                    <div>
                        <div class="appt-card-donor">${a.donorName || 'Unknown'}</div>
                        <div class="appt-card-id">ID: APT-${String(a.id).padStart(4, '0')}</div>
                    </div>
                    <div class="appt-card-status ${a.status}">${statusLabels[a.status] || a.status}</div>
                </div>
                <div class="appt-card-details">
                    <div class="appt-card-detail"><span class="acd-icon">ðŸ“…</span> ${dateStr}</div>
                    <div class="appt-card-detail"><span class="acd-icon">â°</span> ${timeStr}</div>
                    <div class="appt-card-detail"><span class="acd-icon">ðŸ¥</span> ${a.center}</div>
                    <div class="appt-card-detail"><span class="acd-icon">ðŸ©¸</span> ${donTypes[a.donationType] || a.donationType || 'Whole Blood'}</div>
                </div>
                ${a.notes ? `<div class="appt-card-notes">ðŸ“ ${a.notes}</div>` : ''}
                ${actions ? `<div class="appt-card-actions">${actions}</div>` : ''}
            </div>
        </div>`;
    }).join('');
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Appointment Actions
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
async function confirmAppointment(id) {
    try {
        await apiPut(`/appointments/${id}/confirm`);
        showToast('Appointment confirmed!', 'success');
        loadAppointments();
    } catch (e) {
        showToast('Failed to confirm', 'error');
    }
}

async function completeAppointment(id) {
    try {
        await apiPut(`/appointments/${id}/complete`);
        showToast('Appointment marked as completed!', 'success');
        loadAppointments();
    } catch (e) {
        showToast('Failed to complete', 'error');
    }
}

async function cancelAppointment(id) {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;
    try {
        await apiDelete(`/appointments/${id}`);
        showToast('Appointment cancelled', 'info');
        loadAppointments();
    } catch (e) {
        showToast('Failed to cancel', 'error');
    }
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Reschedule Modal
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function openReschedule(id) {
    document.getElementById('reschedule-id').value = id;
    document.getElementById('reschedule-modal').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

async function submitReschedule(e) {
    e.preventDefault();
    const form = e.target;
    const id = form.appointmentId.value;
    const date = form.date.value;
    const time = form.time.value;
    try {
        await apiPut(`/appointments/${id}/reschedule`, { date, time });
        showToast('Appointment rescheduled!', 'success');
        closeModal('reschedule-modal');
        loadAppointments();
    } catch (err) {
        showToast('Failed to reschedule', 'error');
    }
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

    // User message
    messages.innerHTML += `<div class="ai-message user"><div class="avatar">ðŸ‘¤</div><div class="bubble">${escapeHtml(text)}</div></div>`;
    input.value = '';
    messages.scrollTop = messages.scrollHeight;

    // Thinking
    const thinkId = 'think-' + Date.now();
    messages.innerHTML += `<div class="ai-message bot" id="${thinkId}"><div class="avatar">ðŸ¤–</div><div class="bubble"><em>Thinking...</em></div></div>`;
    messages.scrollTop = messages.scrollHeight;

    try {
        const res = await apiPost('/ai/chat', {
            message: `[Red Life Line Scheduling AI] The user is on the Appointment Scheduling page. Answer their question about blood donation scheduling, eligibility, or care: ${text}`
        });
        const reply = res.reply || res.response || 'I couldn\'t generate a response.';
        document.getElementById(thinkId).querySelector('.bubble').innerHTML = formatAIText(reply);
    } catch {
        document.getElementById(thinkId).querySelector('.bubble').innerHTML = '<em>Sorry, I could not reach the AI service.</em>';
    }
    messages.scrollTop = messages.scrollHeight;
}

function escapeHtml(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
}

/* â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
   Toast (if not in main.js)
   â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
function showToast(msg, type = 'info') {
    if (window.showToast && window.showToast !== showToast) {
        window.showToast(msg, type);
        return;
    }
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = msg;
    toast.style.cssText = `position:fixed;top:20px;right:20px;z-index:99999;padding:14px 24px;border-radius:12px;font-weight:600;font-size:.88rem;color:#fff;animation:fadeSlideDown .35s ease;`;
    const colors = { success: '#00c853', error: '#ff4444', warning: '#ffab00', info: '#2196F3' };
    toast.style.background = colors[type] || colors.info;
    document.body.appendChild(toast);
    setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 400); }, 3500);
}
