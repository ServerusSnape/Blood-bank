/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” Donor Registration Page JavaScript
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

// â”€â”€ Global state â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
let allDonors = [];
let lastRegisteredDonor = null;

// â”€â”€ Init â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
document.addEventListener('DOMContentLoaded', () => {
    loadDonorPage();
    initFormInteractions();
    setMaxDateToToday();
});

async function loadDonorPage() {
    try {
        allDonors = await apiGet('/donors');
        renderDonorsTable(allDonors);
        updateDonorStats(allDonors);
    } catch (err) {
        console.error('Failed to load donor page:', err);
    }
}

// â”€â”€ Stats â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function updateDonorStats(donors) {
    setTextIfExists('donor-count', donors.length);
    setTextIfExists('eligible-count', donors.filter(d => d.eligible === true).length);
    setTextIfExists('review-count', donors.filter(d => d.eligibility === 'review').length);
    const totalDon = donors.reduce((sum, d) => sum + (d.donations || 0), 0);
    setTextIfExists('total-donations-count', totalDon);
}

// â”€â”€ Form Interactions â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function initFormInteractions() {
    // "None" checkbox logic
    const noneCheckbox = document.getElementById('condition-none');
    const conditionCheckboxes = document.querySelectorAll('input[name="conditions"]');
    
    if (noneCheckbox) {
        noneCheckbox.addEventListener('change', () => {
            if (noneCheckbox.checked) {
                conditionCheckboxes.forEach(cb => {
                    if (cb !== noneCheckbox) cb.checked = false;
                });
            }
        });
        conditionCheckboxes.forEach(cb => {
            if (cb !== noneCheckbox) {
                cb.addEventListener('change', () => {
                    if (cb.checked) noneCheckbox.checked = false;
                });
            }
        });
    }

    // Availability toggle label
    const toggle = document.getElementById('availability-toggle');
    const label = document.getElementById('availability-label');
    if (toggle && label) {
        toggle.addEventListener('change', () => {
            label.textContent = toggle.checked 
                ? 'âœ… Available for Donation' 
                : 'âŒ Not Available';
        });
    }
}

function setMaxDateToToday() {
    const dateInput = document.querySelector('input[name="lastDonation"]');
    if (dateInput) {
        dateInput.max = new Date().toISOString().split('T')[0];
    }
}

function scrollToForm() {
    const section = document.getElementById('registration-section');
    if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function resetForm() {
    const form = document.getElementById('donor-registration-form');
    if (form) form.reset();
    const label = document.getElementById('availability-label');
    if (label) label.textContent = 'âœ… Available for Donation';
}

// â”€â”€ Register Donor â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function registerDonor(event) {
    event.preventDefault();
    const form = event.target;
    const submitBtn = document.getElementById('submit-btn');

    // Gather conditions
    const conditions = [];
    form.querySelectorAll('input[name="conditions"]:checked').forEach(cb => {
        conditions.push(cb.value);
    });

    const donorData = {
        name: form.name.value.trim(),
        age: parseInt(form.age.value),
        gender: form.gender.value,
        bloodType: form.bloodType.value,
        phone: form.phone.value.trim(),
        email: form.email.value.trim(),
        city: form.city.value.trim(),
        state: form.state.value.trim(),
        pincode: form.pincode.value.trim(),
        lastDonation: form.lastDonation.value || null,
        conditions: conditions,
        available: form.available.checked
    };

    // Disable submit
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:18px;height:18px;border-width:2px"></span> Registering...';

    try {
        // 1. Register donor
        const newDonor = await apiPost('/donors', donorData);
        showToast('Donor registered successfully!', 'success');

        // 2. Show loading in eligibility card
        showEligibilityLoading();

        // 3. Call AI eligibility check
        const eligibility = await apiPost('/ai/eligibility', donorData);

        // 4. Show eligibility result
        showEligibilityResult(eligibility, donorData);

        // 5. Show profile card
        showProfileCard(newDonor, eligibility, donorData);

        // 6. Refresh table
        lastRegisteredDonor = newDonor;
        await loadDonorPage();

        // 7. Reset form
        form.reset();
        const label = document.getElementById('availability-label');
        if (label) label.textContent = 'âœ… Available for Donation';

    } catch (err) {
        console.error('Registration error:', err);
        showToast('Registration failed. Please try again.', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="16" y1="11" x2="22" y2="11"/></svg>
            Register & Check Eligibility`;
    }
}

// â”€â”€ Eligibility UI â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function showEligibilityLoading() {
    const body = document.getElementById('eligibility-body');
    body.innerHTML = `
        <div class="eligibility-loading">
            <div class="loading-brain"></div>
            <div class="loading-dots">
                <span></span><span></span><span></span>
            </div>
            <p>AI is analyzing donor eligibility...</p>
            <span style="font-size:0.75rem;color:var(--text-muted)">Checking age, donation history, medical conditions</span>
        </div>`;
}

function showEligibilityResult(result, donorData) {
    const body = document.getElementById('eligibility-body');
    const status = result.status || 'review';
    const statusLabel = status === 'eligible' ? 'ELIGIBLE' : status === 'not-eligible' ? 'NOT ELIGIBLE' : 'REVIEW NEEDED';
    const statusIcon = status === 'eligible' ? 'âœ…' : status === 'not-eligible' ? 'âŒ' : 'âš ï¸';
    const statusClass = status === 'eligible' ? 'eligible' : status === 'not-eligible' ? 'not-eligible' : 'review';

    let detailsHTML = '';

    if (result.reasons && result.reasons.length > 0) {
        result.reasons.forEach(r => {
            detailsHTML += `
                <div class="eligibility-detail-item">
                    <div class="detail-icon">${r.pass ? 'âœ…' : 'âŒ'}</div>
                    <div class="detail-content">
                        <div class="detail-label">${r.criterion}</div>
                        <div class="detail-value">${r.message}</div>
                    </div>
                </div>`;
        });
    }

    if (result.aiAnalysis) {
        detailsHTML += `
            <div class="eligibility-detail-item">
                <div class="detail-icon">ðŸ¤–</div>
                <div class="detail-content">
                    <div class="detail-label">AI Assessment</div>
                    <div class="detail-value">${formatAIResponse(result.aiAnalysis)}</div>
                </div>
            </div>`;
    }

    const nextDate = result.nextEligibleDate || calculateNextEligibleDate(donorData.lastDonation);

    body.innerHTML = `
        <div class="eligibility-result">
            <div class="eligibility-status-banner ${statusClass}">
                <div class="status-icon-large">${statusIcon}</div>
                <div class="status-text">
                    <h4>${statusLabel}</h4>
                    <p>${result.summary || 'Eligibility assessment complete.'}</p>
                </div>
            </div>
            <div class="eligibility-details">
                ${detailsHTML}
            </div>
            <div class="next-donation-box">
                <div class="nd-icon">ðŸ“…</div>
                <div class="nd-text">
                    <h5>Next Eligible Donation Date</h5>
                    <p>${nextDate}</p>
                </div>
            </div>
        </div>`;
}

function showProfileCard(donor, eligibility, donorData) {
    const card = document.getElementById('profile-card');
    card.style.display = 'block';

    document.getElementById('profile-blood-badge').textContent = donorData.bloodType;
    document.getElementById('profile-name').textContent = donorData.name;
    document.getElementById('profile-location').textContent = `ðŸ“ ${donorData.city}, ${donorData.state}`;
    document.getElementById('profile-donations').textContent = donor.donations || 0;

    const status = eligibility.status || 'review';
    const badge = document.getElementById('profile-status-badge');
    badge.className = `eligibility-badge ${status === 'eligible' ? 'eligible' : status === 'not-eligible' ? 'not-eligible' : 'review'}`;
    badge.textContent = status === 'eligible' ? 'ELIGIBLE' : status === 'not-eligible' ? 'NOT ELIGIBLE' : 'REVIEW';

    const nextDate = eligibility.nextEligibleDate || calculateNextEligibleDate(donorData.lastDonation);
    document.getElementById('profile-next-date').textContent = nextDate;
    document.getElementById('profile-availability').textContent = donorData.available ? 'âœ… Yes' : 'âŒ No';

    // Scroll to profile card
    setTimeout(() => {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 300);
}

function calculateNextEligibleDate(lastDonation) {
    if (!lastDonation) return 'Available Now';
    const last = new Date(lastDonation);
    const next = new Date(last);
    next.setDate(next.getDate() + 90);
    const today = new Date();
    if (next <= today) return 'Available Now';
    return next.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function editProfile() {
    scrollToForm();
    showToast('Edit the form fields and resubmit to update.', 'info');
}

// â”€â”€ Donors Table â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function renderDonorsTable(donors) {
    const tbody = document.getElementById('donors-tbody');
    if (!tbody) return;

    if (donors.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;padding:40px">
                    <div class="empty-state">
                        <div class="icon">ðŸ‘¥</div>
                        <h3>No donors found</h3>
                        <p>Register a new donor to get started</p>
                    </div>
                </td>
            </tr>`;
        document.getElementById('table-count').textContent = 'Showing 0 donors';
        return;
    }

    tbody.innerHTML = donors.map(d => {
        const initials = getInitials(d.name);
        const statusClass = d.eligibility === 'not-eligible' ? 'danger' : d.eligibility === 'review' ? 'warning' : (d.eligible ? 'success' : 'danger');
        const statusText = d.eligibility === 'not-eligible' ? 'Not Eligible' : d.eligibility === 'review' ? 'Under Review' : (d.eligible ? 'Eligible' : 'Not Eligible');
        const city = d.city || 'â€”';
        const lastDon = d.lastDonation ? formatDate(d.lastDonation) : 'First time';
        const isHighlighted = lastRegisteredDonor && lastRegisteredDonor.id === d.id;

        return `
            <tr class="${isHighlighted ? 'highlight-row' : ''}">
                <td>
                    <div class="donor-name-cell">
                        <div class="donor-avatar">${initials}</div>
                        <div class="donor-name-text">
                            <strong>${d.name}</strong>
                            <span>${d.email || ''}</span>
                        </div>
                    </div>
                </td>
                <td><span class="badge blood-type">${d.bloodType}</span></td>
                <td>${city}</td>
                <td><span class="badge ${statusClass}">${statusText}</span></td>
                <td>${lastDon}</td>
                <td>
                    <div class="donor-row-actions">
                        <button class="btn-icon" title="View" onclick="viewDonor(${d.id})">ðŸ‘</button>
                        <button class="btn-icon danger" title="Remove" onclick="deleteDonorFromPage(${d.id})">âœ•</button>
                    </div>
                </td>
            </tr>`;
    }).join('');

    document.getElementById('table-count').textContent = `Showing ${donors.length} donor${donors.length !== 1 ? 's' : ''}`;
}

// â”€â”€ Filter & Search â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function filterDonors() {
    const query = (document.getElementById('donor-search')?.value || '').toLowerCase();
    const bloodFilter = document.getElementById('filter-blood')?.value || '';
    const statusFilter = document.getElementById('filter-status')?.value || '';

    let filtered = allDonors.filter(d => {
        // Text search
        const matchText = !query || 
            d.name.toLowerCase().includes(query) || 
            d.bloodType.toLowerCase().includes(query) ||
            (d.city || '').toLowerCase().includes(query) ||
            (d.email || '').toLowerCase().includes(query);

        // Blood type filter
        const matchBlood = !bloodFilter || d.bloodType === bloodFilter;

        // Status filter
        let matchStatus = true;
        if (statusFilter === 'eligible') matchStatus = d.eligible === true && d.eligibility !== 'review';
        else if (statusFilter === 'not-eligible') matchStatus = d.eligible === false || d.eligibility === 'not-eligible';
        else if (statusFilter === 'review') matchStatus = d.eligibility === 'review';

        return matchText && matchBlood && matchStatus;
    });

    renderDonorsTable(filtered);
}

// â”€â”€ Delete Donor â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
async function deleteDonorFromPage(id) {
    if (!confirm('Remove this donor permanently?')) return;
    try {
        await apiDelete(`/donors/${id}`);
        showToast('Donor removed', 'info');
        await loadDonorPage();
    } catch (err) {
        showToast('Failed to remove donor', 'error');
    }
}

// â”€â”€ View Donor Detail â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function viewDonor(id) {
    const donor = allDonors.find(d => d.id === id);
    if (!donor) return;

    const city = donor.city || 'â€”';
    const state = donor.state || '';
    const conditions = donor.conditions && donor.conditions.length > 0 ? donor.conditions.join(', ') : 'None';
    const statusClass = donor.eligibility === 'not-eligible' ? 'not-eligible' : donor.eligibility === 'review' ? 'review' : (donor.eligible ? 'eligible' : 'not-eligible');
    const statusText = donor.eligibility === 'not-eligible' ? 'NOT ELIGIBLE' : donor.eligibility === 'review' ? 'REVIEW NEEDED' : (donor.eligible ? 'ELIGIBLE' : 'NOT ELIGIBLE');

    // Use a quick toast / alert-style popup via overlay
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay active';
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    overlay.innerHTML = `
        <div class="modal" style="max-width:440px">
            <div class="modal-header">
                <h3>Donor Profile</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">âœ•</button>
            </div>
            <div class="modal-body" style="padding:0">
                <div class="profile-header">
                    <div class="profile-blood-badge">${donor.bloodType}</div>
                    <div class="profile-info">
                        <h3>${donor.name}</h3>
                        <p>ðŸ“ ${city}${state ? ', ' + state : ''}</p>
                    </div>
                    <div class="eligibility-badge ${statusClass}">${statusText}</div>
                </div>
                <div style="padding:20px">
                    <div class="eligibility-detail-item">
                        <div class="detail-icon">ðŸŽ‚</div>
                        <div class="detail-content">
                            <div class="detail-label">Age / Gender</div>
                            <div class="detail-value">${donor.age} years / ${donor.gender || 'â€”'}</div>
                        </div>
                    </div>
                    <div class="eligibility-detail-item">
                        <div class="detail-icon">ðŸ“ž</div>
                        <div class="detail-content">
                            <div class="detail-label">Contact</div>
                            <div class="detail-value">${donor.phone} Â· ${donor.email}</div>
                        </div>
                    </div>
                    <div class="eligibility-detail-item">
                        <div class="detail-icon">ðŸ©º</div>
                        <div class="detail-content">
                            <div class="detail-label">Medical Conditions</div>
                            <div class="detail-value">${conditions}</div>
                        </div>
                    </div>
                    <div class="eligibility-detail-item">
                        <div class="detail-icon">ðŸ“…</div>
                        <div class="detail-content">
                            <div class="detail-label">Last Donation</div>
                            <div class="detail-value">${donor.lastDonation ? formatDate(donor.lastDonation) : 'First time donor'}</div>
                        </div>
                    </div>
                    <div class="eligibility-detail-item">
                        <div class="detail-icon">ðŸ©¸</div>
                        <div class="detail-content">
                            <div class="detail-label">Total Donations</div>
                            <div class="detail-value">${donor.donations || 0}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>`;
    document.body.appendChild(overlay);
}

// â”€â”€ Utilities â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function getInitials(name) {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0][0].toUpperCase();
}

function formatDate(dateStr) {
    if (!dateStr) return 'â€”';
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
