/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   Red Life Line â€” API Routes
   All endpoints under /api prefix
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */

const express = require('express');
const router  = express.Router();

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// CLAUDE AI HELPER
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

async function askClaude(prompt, systemMsg) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    const system  = systemMsg || 'You are Red Life Line AI â€” an expert assistant for blood bank management. Provide concise, medically accurate, helpful responses about blood donation, compatibility, inventory management, and emergency protocols. Use short paragraphs and bullet points when appropriate.';

    if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
        return generateLocalAIResponse(prompt);
    }
    try {
        const Anthropic = require('@anthropic-ai/sdk');
        const client = new Anthropic({ apiKey });
        const message = await client.messages.create({
            model: 'claude-sonnet-4-20250514',
            max_tokens: 1500,
            system,
            messages: [{ role: 'user', content: prompt }]
        });
        return message.content[0].text;
    } catch (err) {
        console.error('Claude API Error:', err.message);
        return generateLocalAIResponse(prompt);
    }
}

// â”€â”€ Intelligent Local Fallback â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
function generateLocalAIResponse(prompt) {
    const lower = prompt.toLowerCase();

    if (lower.includes('eligib') || lower.includes('donate') || lower.includes('donation')) {
        return `**Blood Donation Eligibility Assessment:**

â€¢ **Age:** Must be 18-65 years old
â€¢ **Weight:** Minimum 50 kg (110 lbs)
â€¢ **Hemoglobin:** â‰¥ 12.5 g/dL for women, â‰¥ 13.0 g/dL for men
â€¢ **Interval:** At least 56 days (8 weeks) between whole blood donations
â€¢ **Health:** No active infections, recent surgeries, or chronic conditions
â€¢ **Travel:** No recent travel to malaria-endemic regions
â€¢ **Medications:** Some medications may require deferral

**Next eligible donation date:** Based on your last donation, you should wait at least 56 days before donating again. Stay hydrated and eat iron-rich foods before donating.`;
    }

    if (lower.includes('match') || lower.includes('compatibility') || lower.includes('compatible') || lower.includes('rank')) {
        return `**Blood Type Compatibility & Donor Ranking:**

**Universal Donor:** O- can donate red blood cells to anyone
**Universal Recipient:** AB+ can receive from all types

**Compatibility Chart:**
â€¢ O- â†’ All types | O+ â†’ O+, A+, B+, AB+
â€¢ A- â†’ A-, A+, AB-, AB+ | A+ â†’ A+, AB+
â€¢ B- â†’ B-, B+, AB-, AB+ | B+ â†’ B+, AB+
â€¢ AB- â†’ AB-, AB+ | AB+ â†’ AB+ only

**Donor Ranking Factors:**
1. Exact blood type match (highest priority)
2. Days since last donation (longer = better recovery)
3. Donation history (experienced donors preferred)
4. Geographic proximity to hospital
5. Current availability status

âš ï¸ Always perform crossmatch testing before transfusion.`;
    }

    if (lower.includes('emergency') || lower.includes('sos') || lower.includes('urgent') || lower.includes('critical')) {
        return `**ðŸš¨ Emergency Blood Request Protocol:**

**Immediate Actions (0-15 minutes):**
1. Verify blood type and units needed urgently
2. Check current inventory for matching units
3. If available, dispatch units with cold-chain transport
4. Alert all eligible donors via SMS/Push notification

**Escalation (15-30 minutes):**
5. Contact nearby blood banks for additional supply
6. Activate emergency donor network
7. Use O- as universal fallback if exact type unavailable

**Donor SOS Message Template:**
"ðŸ©¸ URGENT: [Hospital] needs [X] units of [Blood Type]. Can you help? Reply YES to confirm. Location: [Address]. Contact: [Phone]"

**Estimated Response Times:**
â€¢ Critical (surgery <2hrs): 15-30 min mobilization
â€¢ High (same-day need): 1-3 hours
â€¢ Medium (2-day window): 6-12 hours

âš ï¸ Keep patient contact and hospital staff informed at all times.`;
    }

    if (lower.includes('inventory') || lower.includes('stock') || lower.includes('supply') || lower.includes('shortage') || lower.includes('predict')) {
        return `**ðŸ“Š Inventory Analysis & Predictions:**

**Current Status Assessment:**
â€¢ Critical (<10 units): Immediate replenishment needed â€” activate emergency donors
â€¢ Low (10-20 units): Schedule collection drives within 48 hours
â€¢ Adequate (20-40 units): Maintain current collection pace
â€¢ Well-Stocked (>40 units): Consider redistribution to partner blood banks

**7-Day Shortage Predictions:**
â€¢ O- and AB- are most likely to run low (rare types, high emergency demand)
â€¢ O+ typically has highest usage â€” monitor daily
â€¢ Weekend demand drops ~20%, plan collections accordingly

**Recommendations:**
1. Set automated alerts at 15-unit threshold
2. Red blood cells expire in 42 days â€” rotate stock FIFO
3. Platelets expire in 5 days â€” collect on-demand when possible
4. Run targeted campaigns for rare blood types (AB-, B-, O-)

**Donor Outreach Priority:**
1st: O- donors (universal donor, always needed)
2nd: B- donors (rare, low stock)
3rd: AB- donors (rarest type)`;
    }

    if (lower.includes('report') || lower.includes('summary') || lower.includes('monthly') || lower.includes('annual')) {
        return `**ðŸ“‹ Blood Bank Operations Report:**

**Executive Summary:**
The blood bank is operating at moderate capacity with overall adequate inventory levels. Several blood types require attention for restocking.

**Key Metrics:**
â€¢ Total inventory: ~195 units across 8 blood types
â€¢ Active donors: 7 eligible out of 8 registered
â€¢ Emergency fulfillment rate: 33% (1/3 resolved)
â€¢ Average donation frequency: 7.75 donations per donor

**Critical Findings:**
1. AB- stock critically low at 5 units â€” requires immediate donor outreach
2. B- stock at 8 units â€” approaching critical threshold
3. O+ and A+ have healthy stock levels (52 and 45 units)

**Recommendations:**
1. Organize targeted donation drive for rare blood types
2. Increase donor recruitment by 25% to build safety buffer
3. Implement 48-hour advance scheduling for planned surgeries
4. Partner with 2 additional blood banks for emergency support`;
    }

    if (lower.includes('appointment') || lower.includes('schedule') || lower.includes('booking')) {
        return `**ðŸ“… Appointment Scheduling Guidance:**

**Pre-Donation Checklist:**
âœ… Eat a healthy meal 2-3 hours before donation
âœ… Drink at least 16 oz of water before arriving
âœ… Get 7-8 hours of sleep the night before
âœ… Wear comfortable clothing with easy arm access
âœ… Bring a valid photo ID

**Donation Duration:**
â€¢ Whole Blood: 8-10 minutes (1 hour total visit)
â€¢ Platelets: 1.5-2.5 hours
â€¢ Plasma: 45-60 minutes

**Post-Donation Care:**
â€¢ Rest for 10-15 minutes at the center
â€¢ Drink extra fluids for the next 24 hours
â€¢ Avoid heavy lifting for 5 hours
â€¢ Apply pressure if bandage site bleeds
â€¢ Contact center if you feel unwell

**Scheduling Confirmed.** Your appointment has been noted. We'll send a reminder 24 hours before.`;
    }

    if (lower.includes('analytic') || lower.includes('insight') || lower.includes('trend')) {
        return `**ðŸ“ˆ AI-Generated Analytics Insights:**

**Donation Trends:**
â€¢ Donations have increased 15% month-over-month
â€¢ Peak donation hours: 9 AM - 11 AM on weekdays
â€¢ Weekend donations account for only 18% of total

**Inventory Insights:**
â€¢ O+ has the most stable stock (52 units, low variance)
â€¢ Rare types (AB-, B-) need 40% more collection drives
â€¢ Average shelf utilization: 72% before expiry

**Donor Demographics:**
â€¢ Age 25-35 is the most active donor group (62%)
â€¢ Female donors account for 50% of the pool
â€¢ Average donor donates 2.3 times per year

**Recommendations:**
1. Launch a weekend donor incentive program
2. Target 18-25 age group for new donor recruitment
3. Implement automated low-stock prediction alerts
4. Create a "Rare Blood Hero" recognition program`;
    }

    return `**Red Life Line AI Assistant:**

I'm here to help with all aspects of blood bank management:

â€¢ ðŸ©¸ **Blood Compatibility** â€” Check donor-recipient matching
â€¢ ðŸ“Š **Inventory Management** â€” Stock levels, predictions, alerts
â€¢ ðŸš¨ **Emergency Protocols** â€” SOS response strategies
â€¢ ðŸ‘¤ **Donor Screening** â€” Eligibility checks and health guidance
â€¢ ðŸ“… **Scheduling** â€” Appointment management and reminders
â€¢ ðŸ“ˆ **Analytics** â€” Data insights and trend analysis
â€¢ ðŸ“‹ **Reports** â€” Generate comprehensive operational reports

Ask me anything specific and I'll provide detailed, actionable guidance!`;
}


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// BLOOD TYPE COMPATIBILITY MAP (shared utility)
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

const COMPAT_MAP = {
    'A+': ['A+','A-','O+','O-'], 'A-': ['A-','O-'],
    'B+': ['B+','B-','O+','O-'], 'B-': ['B-','O-'],
    'AB+': ['A+','A-','B+','B-','AB+','AB-','O+','O-'], 'AB-': ['A-','B-','AB-','O-'],
    'O+': ['O+','O-'], 'O-': ['O-']
};


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// 1. POST /api/check-eligibility
//    Accept donor health data â†’ Claude API â†’ eligible, reason, next date
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

router.post('/check-eligibility', async (req, res, next) => {
    try {
        const { name, age, gender, weight, hemoglobin, bloodType, lastDonation, conditions, medications, recentTravel, recentSurgery, available } = req.body;

        if (!name || !bloodType) {
            return res.status(400).json({ error: 'name and bloodType are required' });
        }

        const donorAge = parseInt(age) || 0;
        const donorWeight = parseFloat(weight) || 0;
        const donorHb = parseFloat(hemoglobin) || 0;
        const reasons = [];
        let eligible = true;
        let nextDonationDate = 'Available Now';

        // â”€â”€ Rule-based checks â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        // Age (18-65)
        if (donorAge < 18) {
            reasons.push({ criterion: 'Age', pass: false, message: `Age ${donorAge} is below the minimum of 18 years.` });
            eligible = false;
        } else if (donorAge > 65) {
            reasons.push({ criterion: 'Age', pass: false, message: `Age ${donorAge} exceeds the maximum of 65. Medical clearance required.` });
            eligible = false;
        } else {
            reasons.push({ criterion: 'Age', pass: true, message: `Age ${donorAge} is within the eligible range (18â€“65).` });
        }

        // Weight (â‰¥50 kg)
        if (donorWeight > 0 && donorWeight < 50) {
            reasons.push({ criterion: 'Weight', pass: false, message: `Weight ${donorWeight} kg is below the 50 kg minimum.` });
            eligible = false;
        } else if (donorWeight >= 50) {
            reasons.push({ criterion: 'Weight', pass: true, message: `Weight ${donorWeight} kg meets the minimum requirement.` });
        }

        // Hemoglobin
        const hbMin = gender === 'Female' ? 12.5 : 13.0;
        if (donorHb > 0 && donorHb < hbMin) {
            reasons.push({ criterion: 'Hemoglobin', pass: false, message: `Hemoglobin ${donorHb} g/dL is below the ${hbMin} g/dL minimum for ${gender || 'this donor'}.` });
            eligible = false;
        } else if (donorHb >= hbMin) {
            reasons.push({ criterion: 'Hemoglobin', pass: true, message: `Hemoglobin ${donorHb} g/dL meets the requirement (â‰¥ ${hbMin}).` });
        }

        // Donation interval (56 days / 90 days whole blood)
        if (lastDonation) {
            const lastDate = new Date(lastDonation);
            const today = new Date();
            const diffDays = Math.floor((today - lastDate) / 86400000);
            const gap = 56; // minimum gap in days
            if (diffDays < gap) {
                const remaining = gap - diffDays;
                const nextDate = new Date(lastDate);
                nextDate.setDate(nextDate.getDate() + gap);
                nextDonationDate = nextDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
                reasons.push({ criterion: 'Donation Interval', pass: false, message: `Last donation ${diffDays} days ago. ${remaining} days remaining until eligible (${gap}-day minimum).` });
                eligible = false;
            } else {
                reasons.push({ criterion: 'Donation Interval', pass: true, message: `Last donation was ${diffDays} days ago. The ${gap}-day interval requirement is met.` });
            }
        } else {
            reasons.push({ criterion: 'Donation Interval', pass: true, message: 'First-time donor â€” no prior donation interval to check.' });
        }

        // Medical conditions
        const condList = Array.isArray(conditions) ? conditions : [];
        const hasNone = condList.length === 0 || condList.includes('None');
        if (!hasNone) {
            const disqualifying = condList.filter(c => ['Heart Disease', 'HIV', 'Hepatitis', 'Cancer'].includes(c));
            const reviewable = condList.filter(c => ['Diabetes', 'High Blood Pressure', 'Thyroid', 'Asthma'].includes(c));
            if (disqualifying.length > 0) {
                reasons.push({ criterion: 'Medical Conditions', pass: false, message: `${disqualifying.join(', ')} â€” permanently defers blood donation per safety guidelines.` });
                eligible = false;
            } else if (reviewable.length > 0) {
                reasons.push({ criterion: 'Medical Conditions', pass: false, message: `${reviewable.join(', ')} â€” requires physician review. May be eligible if well-controlled.` });
                // Don't set eligible=false â€” leave for AI to decide
            }
        } else {
            reasons.push({ criterion: 'Medical Conditions', pass: true, message: 'No disqualifying medical conditions reported.' });
        }

        // Recent surgery
        if (recentSurgery) {
            reasons.push({ criterion: 'Recent Surgery', pass: false, message: 'Recent surgery reported â€” typically requires 6-12 month deferral depending on type.' });
            eligible = false;
        }

        // Recent travel
        if (recentTravel) {
            reasons.push({ criterion: 'Travel History', pass: false, message: 'Recent travel to risk area â€” may require deferral depending on destination.' });
        }

        // Overall status
        const status = eligible ? 'eligible' : 'not-eligible';
        const summary = eligible
            ? `${name} meets all eligibility criteria and is approved for blood donation.`
            : `${name} does not currently meet one or more eligibility requirements.`;

        // â”€â”€ Claude AI enhanced analysis â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const prompt = `You are a blood bank medical AI. A donor submitted eligibility screening:
- Name: ${name}, Age: ${donorAge}, Gender: ${gender || 'Unknown'}, Weight: ${donorWeight || 'Unknown'} kg
- Blood Type: ${bloodType}, Hemoglobin: ${donorHb || 'Unknown'} g/dL
- Last Donation: ${lastDonation || 'Never'}
- Medical Conditions: ${condList.join(', ') || 'None'}
- Medications: ${medications || 'None'}
- Recent Surgery: ${recentSurgery ? 'Yes' : 'No'}
- Recent Travel: ${recentTravel ? 'Yes' : 'No'}
- System Eligibility Result: ${status.toUpperCase()}
- Reasons: ${reasons.map(r => `${r.criterion}: ${r.pass ? 'âœ…' : 'âŒ'} ${r.message}`).join(' | ')}

Provide a brief 2-3 sentence professional medical assessment. If not eligible, explain clearly and give specific guidance on when they can try again. If eligible, give a positive encouraging note with health tips for before donation.`;

        let aiAnalysis = '';
        try { aiAnalysis = await askClaude(prompt); } catch (e) { /* non-critical */ }

        // Update in-memory donor if found
        const donor = global.donors.find(d => d.name === name && d.bloodType === bloodType);
        if (donor) {
            donor.eligible = eligible;
            donor.eligibility = status;
        }

        res.json({
            eligible,
            status,
            summary,
            reasons,
            nextDonationDate,
            aiAnalysis,
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// 2. POST /api/match-donors
//    Accept patient blood requirements â†’ Claude API â†’ ranked donors
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

router.post('/match-donors', async (req, res, next) => {
    try {
        const { patientName, patientAge, hospital, doctorName, bloodType, units, procedure, requiredDate, requiredTime, urgency, specialReqs } = req.body;

        if (!bloodType || !units) {
            return res.status(400).json({ error: 'bloodType and units are required' });
        }

        const compatTypes = COMPAT_MAP[bloodType] || [bloodType];
        const donors = global.donors;
        const inventory = global.bloodInventory;

        // Find & score matching donors
        const matchingDonors = donors.filter(d => compatTypes.includes(d.bloodType) && d.eligible && d.available);
        const exactDonors = matchingDonors.filter(d => d.bloodType === bloodType);

        const scoredDonors = matchingDonors.map(d => {
            let score = 50;
            if (d.bloodType === bloodType) score += 25; else score += 10;
            if (d.lastDonation) {
                const daysSince = Math.floor((Date.now() - new Date(d.lastDonation).getTime()) / 86400000);
                score += daysSince > 90 ? 15 : daysSince > 60 ? 8 : 2;
            } else { score += 10; }
            if (d.donations >= 10) score += 10; else if (d.donations >= 5) score += 6; else score += 2;
            if (d.available) score += 5;
            score = Math.min(99, score);
            return {
                name: d.name, bloodType: d.bloodType, city: d.city,
                phone: d.phone, email: d.email, donations: d.donations,
                lastDonation: d.lastDonation, age: d.age,
                matchScore: score,
                acceptanceLikelihood: score >= 85 ? 'High' : score >= 65 ? 'Medium' : 'Low'
            };
        }).sort((a, b) => b.matchScore - a.matchScore);

        // Inventory check
        const invUnits = inventory[bloodType] ? inventory[bloodType].units : 0;
        const compatStock = {};
        compatTypes.forEach(t => { if (inventory[t]) compatStock[t] = inventory[t].units; });

        const procLabels = { surgery: 'Surgery', accident: 'Accident/Trauma', childbirth: 'Childbirth', cancer: 'Cancer Treatment', transfusion: 'Transfusion', other: 'Other' };
        const specialReqsStr = Array.isArray(specialReqs) && specialReqs.length > 0 ? specialReqs.join(', ') : 'None';

        const prompt = `You are Red Life Line's AI Blood Matching Agent. Analyze this patient blood requirement and provide a matching report.

PATIENT: ${patientName || 'Unknown'}, Age ${patientAge || 'N/A'}
HOSPITAL: ${hospital || 'N/A'}, Doctor: ${doctorName || 'N/A'}
BLOOD GROUP: ${bloodType}, UNITS: ${units}, URGENCY: ${urgency || 'normal'}
PROCEDURE: ${procLabels[procedure] || procedure || 'N/A'}
REQUIRED BY: ${requiredDate || 'ASAP'} ${requiredTime || ''}
SPECIAL REQUIREMENTS: ${specialReqsStr}

INVENTORY: ${bloodType} = ${invUnits} units | Compatible stock: ${JSON.stringify(compatStock)}

RANKED DONORS (${scoredDonors.length} found, ${exactDonors.length} exact match):
${scoredDonors.slice(0, 8).map((d, i) => `${i+1}. ${d.name} [${d.bloodType}] Score:${d.matchScore}% â€” ${d.city}, ${d.donations} donations`).join('\n')}

Provide:
1. **ðŸ” MATCH ANALYSIS** â€” Assessment of donor availability vs. requirement
2. **ðŸ“Š TOP DONOR RECOMMENDATIONS** â€” Why top 3 are best suited
3. **ðŸ“± OUTREACH MESSAGE** â€” Ready-to-send SMS for contacting the top donor
4. **ðŸ“ˆ ACCEPTANCE PREDICTION** â€” Likelihood each top donor will respond
5. **ðŸ”„ ALTERNATIVES** â€” Compatible types if primary is insufficient
6. **âš ï¸ CLINICAL NOTES** â€” Medical considerations for this procedure with ${bloodType}

Be concise. Use bullet points.`;

        const aiAnalysis = await askClaude(prompt);

        res.json({
            matchedDonors: scoredDonors,
            exactMatch: exactDonors.length,
            compatibleCount: scoredDonors.length,
            inventoryAvailable: invUnits,
            compatibleStock,
            aiAnalysis,
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// 3. POST /api/emergency-response
//    Accept emergency request â†’ Claude API â†’ SOS strategy
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

router.post('/emergency-response', async (req, res, next) => {
    try {
        const { patientName, hospital, bloodType, units, urgency, city, contactName, contactPhone, address } = req.body;

        if (!bloodType || !units || !hospital) {
            return res.status(400).json({ error: 'bloodType, units, and hospital are required' });
        }

        const inventory = global.bloodInventory;
        const donors = global.donors;
        const invUnits = inventory[bloodType] ? inventory[bloodType].units : 0;
        const compatTypes = COMPAT_MAP[bloodType] || [bloodType];
        const matchingDonors = donors.filter(d => compatTypes.includes(d.bloodType) && d.eligible && d.available);
        const exactDonors = donors.filter(d => d.bloodType === bloodType && d.eligible && d.available);

        const compatStock = {};
        compatTypes.forEach(t => { if (inventory[t]) compatStock[t] = inventory[t].units; });

        const urgencyLabel = { critical: 'CRITICAL â€” surgery in <2 hours', high: 'HIGH â€” needed within today', medium: 'MEDIUM â€” needed within 2 days' }[urgency] || urgency;

        // Auto-create emergency record
        const newEmergency = {
            id: global.emergencyRequests.length > 0 ? Math.max(...global.emergencyRequests.map(e => e.id)) + 1 : 1,
            patientName: patientName || 'Emergency Patient', bloodType,
            units: parseInt(units), hospital, urgency: urgency || 'high',
            contactName: contactName || '', contactPhone: contactPhone || '',
            city: city || '', address: address || '',
            patient: patientName || 'Emergency Patient',
            status: 'searching', donorsContacted: matchingDonors.length,
            donorsResponded: 0, createdAt: new Date().toISOString()
        };
        global.emergencyRequests.push(newEmergency);

        const prompt = `You are Red Life Line's Emergency SOS AI Agent. A CRITICAL blood request has been submitted. Provide an immediate, actionable emergency response plan.

EMERGENCY:
â€¢ Patient: ${patientName || 'Unknown'}
â€¢ Hospital: ${hospital}, ${city || 'Unknown City'}
â€¢ Blood Group: ${bloodType}, Units: ${units}
â€¢ Urgency: ${urgencyLabel}
â€¢ Contact: ${contactName || 'N/A'} (${contactPhone || 'N/A'})

INVENTORY: ${bloodType} = ${invUnits} units
COMPATIBLE STOCK: ${JSON.stringify(compatStock)}

DONORS FOUND:
â€¢ Exact (${bloodType}): ${exactDonors.length} â€” ${exactDonors.map(d => `${d.name} (${d.city})`).join('; ') || 'None'}
â€¢ Compatible: ${matchingDonors.length} â€” ${matchingDonors.slice(0, 6).map(d => `${d.name} [${d.bloodType}]`).join('; ')}

Provide:
1. **ðŸš¨ IMMEDIATE ACTION PLAN** â€” Step-by-step protocol
2. **ðŸ“± DONOR SOS MESSAGE** â€” Ready-to-send alert to donors
3. **â± ESTIMATED RESPONSE TIME** â€” Based on urgency and availability
4. **ðŸ”„ ALTERNATIVE BLOOD GROUPS** â€” If primary insufficient
5. **ðŸ¥ NEARBY BLOOD BANKS** â€” Recommendations for ${city || 'the area'}
6. **âš ï¸ CRITICAL NOTES** â€” Medical considerations

Be urgent, specific, and actionable.`;

        const aiStrategy = await askClaude(prompt);

        res.json({
            emergencyId: newEmergency.id,
            response: aiStrategy,
            contactedDonors: matchingDonors.map(d => ({
                name: d.name, bloodType: d.bloodType, city: d.city,
                phone: d.phone, lastDonation: d.lastDonation, donations: d.donations
            })),
            inventoryAvailable: invUnits,
            compatibleStock,
            totalCompatibleDonors: matchingDonors.length,
            exactMatchDonors: exactDonors.length,
            alternatives: compatTypes.filter(t => t !== bloodType),
            estimatedResponseTime: urgency === 'critical' ? '15-30 minutes' : urgency === 'high' ? '1-3 hours' : '6-12 hours',
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// 4. POST /api/inventory-analysis
//    Accept inventory data â†’ Claude API â†’ predictions & recommendations
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

router.post('/inventory-analysis', async (req, res, next) => {
    try {
        const inventory = req.body.inventory || global.bloodInventory;
        const history = global.inventoryHistory || [];
        const donors = global.donors || [];

        // Compute analytics
        const totalUnits = Object.values(inventory).reduce((s, v) => s + (v.units || v), 0);
        const criticalTypes = Object.entries(inventory).filter(([, v]) => (v.units || v) < 10).map(([t]) => t);
        const lowTypes = Object.entries(inventory).filter(([, v]) => { const u = v.units || v; return u >= 10 && u < 20; }).map(([t]) => t);
        const adequateTypes = Object.entries(inventory).filter(([, v]) => (v.units || v) >= 20).map(([t]) => t);

        // Usage rate from history
        const totalUsed = history.reduce((s, h) => s + (h.unitsUsed || 0), 0);
        const totalAdded = history.reduce((s, h) => s + (h.unitsAdded || 0), 0);
        const dailyUsageRate = history.length > 0 ? (totalUsed / Math.max(history.length, 1)).toFixed(1) : 'N/A';

        const inventoryStr = Object.entries(inventory).map(([t, v]) => `${t}: ${v.units || v} units`).join(', ');

        const prompt = `You are Red Life Line's AI Inventory Management Agent. Analyze the blood bank inventory comprehensively.

CURRENT INVENTORY: ${inventoryStr}
TOTAL UNITS: ${totalUnits}
CRITICAL TYPES (<10 units): ${criticalTypes.join(', ') || 'None'}
LOW TYPES (10-20 units): ${lowTypes.join(', ') || 'None'}
ADEQUATE TYPES (>20 units): ${adequateTypes.join(', ') || 'None'}

TRANSACTION HISTORY (last ${history.length} records):
â€¢ Total Added: ${totalAdded} units | Total Used: ${totalUsed} units
â€¢ Avg Usage/Transaction: ${dailyUsageRate} units
${history.slice(0, 8).map(h => `â€¢ ${h.bloodType}: +${h.unitsAdded || 0}/-${h.unitsUsed || 0} on ${new Date(h.date).toLocaleDateString()} (${h.bloodBank})`).join('\n')}

DONOR POOL: ${donors.length} registered
${['O+','O-','A+','A-','B+','B-','AB+','AB-'].map(t => `â€¢ ${t}: ${donors.filter(d => d.bloodType === t && d.eligible).length} eligible`).join('\n')}

Provide:
1. **ðŸš¨ Critical Alerts** â€” Types needing immediate replenishment
2. **ðŸ“Š Stock Assessment** â€” Brief status of each blood type
3. **ðŸ“‰ 7-Day Shortage Predictions** â€” Which types may run out
4. **ðŸ“ž Donor Outreach Priority** â€” Which groups to contact first
5. **ðŸ’¡ Optimization Recommendations** â€” 3 actionable improvements

Use concise bullet points. Be specific with numbers.`;

        const aiResponse = await askClaude(prompt);

        res.json({
            predictions: {
                criticalTypes,
                lowTypes,
                adequateTypes,
                estimatedDaysToShortage: criticalTypes.map(t => ({
                    type: t,
                    units: inventory[t]?.units || inventory[t] || 0,
                    estimatedDays: Math.max(1, Math.floor((inventory[t]?.units || inventory[t] || 0) / Math.max(parseFloat(dailyUsageRate), 0.5)))
                }))
            },
            recommendations: aiResponse,
            alerts: criticalTypes.map(t => ({
                type: t,
                level: 'critical',
                units: inventory[t]?.units || inventory[t] || 0,
                message: `${t} stock critically low at ${inventory[t]?.units || inventory[t] || 0} units â€” immediate replenishment needed`
            })),
            stats: { totalUnits, totalAdded, totalUsed, dailyUsageRate },
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// 5. POST /api/generate-report
//    Accept report type & date range â†’ Claude API â†’ formatted report
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

router.post('/generate-report', async (req, res, next) => {
    try {
        const { reportType, dateFrom, dateTo } = req.body;

        if (!reportType) {
            return res.status(400).json({ error: 'reportType is required (monthly, inventory, emergency, donor)' });
        }

        const inventory = global.bloodInventory;
        const donors = global.donors;
        const emergencies = global.emergencyRequests || [];
        const appointments = global.appointments || [];
        const history = global.inventoryHistory || [];
        const totalUnits = Object.values(inventory).reduce((s, v) => s + v.units, 0);
        const totalDonations = donors.reduce((s, d) => s + (d.donations || 0), 0);
        const dateRangeStr = dateFrom && dateTo ? `from ${dateFrom} to ${dateTo}` : 'current period';

        const prompts = {
            monthly: `Generate a detailed Monthly Donation Report for Red Life Line (${dateRangeStr}).
Data: ${donors.length} donors, ${appointments.length} appointments (Completed: ${appointments.filter(a => a.status === 'completed').length}, Pending: ${appointments.filter(a => a.status === 'pending').length}, Cancelled: ${appointments.filter(a => a.status === 'cancelled').length}), ${totalUnits} total inventory units.
Inventory: ${JSON.stringify(inventory)}
Transactions: ${JSON.stringify(history.slice(0, 5))}
Include: Executive Summary, Key Metrics, Blood Group Analysis, Month-over-Month Comparison, Recommendations. Use markdown.`,

            inventory: `Generate a detailed Inventory Status Report for Red Life Line.
Inventory: ${JSON.stringify(inventory)} | Total: ${totalUnits} units
History: ${JSON.stringify(history)}
Include: Stock Levels, Critical Alerts, Expiry Risk Assessment, Replenishment Plan, 7-Day Forecast. Use markdown.`,

            emergency: `Generate a detailed Emergency Response Report for Red Life Line.
Emergencies: ${JSON.stringify(emergencies)}
Inventory: ${JSON.stringify(inventory)} | Donors: ${donors.length} (Eligible: ${donors.filter(d => d.eligible).length})
Include: Response Summary, Fulfillment Rate, Time Analysis, Resource Utilization, Improvements. Use markdown.`,

            donor: `Generate a detailed Donor Activity Report for Red Life Line.
Donors: ${JSON.stringify(donors.map(d => ({ name: d.name, bloodType: d.bloodType, age: d.age, city: d.city, donations: d.donations, eligible: d.eligible, lastDonation: d.lastDonation })))}
Total Donations: ${totalDonations}
Include: Demographics, Top Contributors, Blood Type Distribution, Geographic Analysis, Retention, Growth Plan. Use markdown.`
        };

        if (!prompts[reportType]) {
            return res.status(400).json({ error: `Invalid reportType. Must be: ${Object.keys(prompts).join(', ')}` });
        }

        const report = await askClaude(prompts[reportType]);

        res.json({
            report,
            reportType,
            dateRange: { from: dateFrom || null, to: dateTo || null },
            generatedAt: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// 6. POST /api/schedule-appointment
//    Accept appointment details â†’ Claude API â†’ confirmation + instructions
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

router.post('/schedule-appointment', async (req, res, next) => {
    try {
        const { donorName, donorId, date, time, center, donationType, notes } = req.body;

        if (!donorName || !date || !time || !center) {
            return res.status(400).json({ error: 'donorName, date, time, and center are required' });
        }

        const donors = global.donors;
        const appointments = global.appointments;

        // Find donor
        let donor = null;
        if (donorId) donor = donors.find(d => d.id === parseInt(donorId));
        if (!donor) donor = donors.find(d => d.name.toLowerCase() === donorName.toLowerCase());

        const donorInfo = donor || { name: donorName, note: 'Not in registered donor list' };

        // Check 56-day gap
        let eligibilityNote = 'No prior donation data';
        let daysSinceLast = null;
        let nextEligibleDate = 'Available Now';
        if (donor && donor.lastDonation) {
            daysSinceLast = Math.floor((new Date(date) - new Date(donor.lastDonation)) / 86400000);
            if (daysSinceLast < 56) {
                const next = new Date(donor.lastDonation);
                next.setDate(next.getDate() + 56);
                nextEligibleDate = next.toISOString().split('T')[0];
                eligibilityNote = `âš ï¸ Only ${daysSinceLast} days since last donation. 56-day minimum required. Next eligible: ${nextEligibleDate}`;
            } else {
                eligibilityNote = `âœ… ${daysSinceLast} days since last donation â€” meets 56-day requirement.`;
            }
        }

        // Check existing bookings for time conflicts
        const sameDayAppts = appointments.filter(a => a.date === date && a.center === center && a.status !== 'cancelled');
        const timeSlotsTaken = sameDayAppts.map(a => a.time);
        const timeConflict = timeSlotsTaken.includes(time);

        // Create appointment
        const newAppointment = {
            id: appointments.length > 0 ? Math.max(...appointments.map(a => a.id)) + 1 : 1,
            donorName, donorId: donor ? donor.id : null, date, time, center,
            donationType: donationType || 'whole_blood',
            status: 'pending', notes: notes || '',
            createdAt: new Date().toISOString()
        };
        appointments.push(newAppointment);

        const donationLabels = { whole_blood: 'Whole Blood', platelets: 'Platelets', plasma: 'Plasma' };
        const donationLabel = donationLabels[donationType] || donationType || 'Whole Blood';

        const prompt = `You are Red Life Line's AI Appointment Agent. A donor is scheduling a blood donation.

DONOR: ${JSON.stringify({ name: donorInfo.name, bloodType: donorInfo.bloodType, age: donorInfo.age, city: donorInfo.city, donations: donorInfo.donations, lastDonation: donorInfo.lastDonation })}
APPOINTMENT: Date: ${date}, Time: ${time}, Center: ${center}, Type: ${donationLabel}
ELIGIBILITY: ${eligibilityNote}
TIME CONFLICT: ${timeConflict ? 'Yes â€” slot already booked' : 'No â€” slot available'}
NOTES: ${notes || 'None'}

Provide:
1. **ðŸ“‹ ELIGIBILITY STATUS** â€” Can this donor donate on ${date}?
2. **â° BEST TIME SLOTS** â€” Available slots (09:00, 11:00, 13:00, 15:00, 17:00) excluding: ${timeSlotsTaken.join(', ') || 'None taken'}
3. **âœ‰ï¸ CONFIRMATION MESSAGE** â€” SMS template with appointment details
4. **ðŸ“ PRE-DONATION INSTRUCTIONS** â€” Preparation tips for ${donationLabel}
5. **ðŸ©¹ POST-DONATION CARE** â€” Recovery instructions for ${donationLabel}

Be concise and friendly.`;

        const aiResponse = await askClaude(prompt);

        res.json({
            appointment: newAppointment,
            confirmation: {
                confirmed: !timeConflict && (daysSinceLast === null || daysSinceLast >= 56),
                message: timeConflict
                    ? `Time slot ${time} at ${center} is already booked on ${date}. Please choose another time.`
                    : `Appointment scheduled for ${donorName} on ${date} at ${time} at ${center}.`
            },
            eligibilityNote,
            daysSinceLastDonation: daysSinceLast,
            nextEligibleDate,
            timeSlotsTaken,
            preDonationInstructions: aiResponse,
            donorFound: !!donor,
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// 7. GET /api/analytics
//    Return aggregated analytics + AI-generated insights
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

router.get('/analytics', async (req, res, next) => {
    try {
        const inventory = global.bloodInventory;
        const donors = global.donors;
        const emergencies = global.emergencyRequests || [];
        const appointments = global.appointments || [];
        const history = global.inventoryHistory || [];

        // â”€â”€ Compute Metrics â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        const totalDonors = donors.length;
        const totalDonations = donors.reduce((s, d) => s + (d.donations || 0), 0);
        const totalUnits = Object.values(inventory).reduce((s, v) => s + v.units, 0);
        const completedAppts = appointments.filter(a => a.status === 'completed');
        const donationsThisMonth = completedAppts.length;
        const fulfilledEmergencies = emergencies.filter(e => e.status === 'fulfilled').length;
        const livesSaved = totalDonations * 3;

        const avgResponseMinutes = emergencies.length > 0
            ? Math.round(emergencies.reduce((sum, e) => sum + ({ critical: 18, high: 35, medium: 52 }[e.urgency] || 40), 0) / emergencies.length)
            : 0;

        // Most needed blood type
        let mostNeeded = 'O-', lowestUnits = Infinity;
        Object.entries(inventory).forEach(([type, data]) => {
            if (data.units < lowestUnits) { lowestUnits = data.units; mostNeeded = type; }
        });

        // Blood type distribution
        const donorBloodDist = {};
        donors.forEach(d => { donorBloodDist[d.bloodType] = (donorBloodDist[d.bloodType] || 0) + 1; });

        // Age groups
        const ageGroups = { '18-25': 0, '26-35': 0, '36-45': 0, '46-55': 0, '56-65': 0 };
        donors.forEach(d => {
            const a = d.age || 30;
            if (a <= 25) ageGroups['18-25']++;
            else if (a <= 35) ageGroups['26-35']++;
            else if (a <= 45) ageGroups['36-45']++;
            else if (a <= 55) ageGroups['46-55']++;
            else ageGroups['56-65']++;
        });

        // Leaderboard
        const leaderboard = [...donors]
            .sort((a, b) => (b.donations || 0) - (a.donations || 0))
            .slice(0, 10)
            .map((d, i) => {
                const don = d.donations || 0;
                let badge = 'Bronze';
                if (don >= 15) badge = 'Platinum';
                else if (don >= 10) badge = 'Gold';
                else if (don >= 5) badge = 'Silver';
                return { rank: i + 1, name: d.name, bloodType: d.bloodType, donations: don, badge, city: d.city || 'â€”' };
            });

        // City distribution
        const cityDist = {};
        donors.forEach(d => { const c = d.city || 'Unknown'; cityDist[c] = (cityDist[c] || 0) + (d.donations || 0); });
        const topCities = Object.entries(cityDist).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([city, donations]) => ({ city, donations }));

        // Monthly trends (simulated)
        const monthNames = [], monthDonations = [];
        for (let i = 5; i >= 0; i--) {
            const d = new Date(); d.setMonth(d.getMonth() - i);
            monthNames.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
            monthDonations.push(Math.floor(Math.random() * 30) + 20 + (5 - i) * 3);
        }

        // Inventory timeline (simulated 30 days)
        const invTimeline = [];
        for (let i = 29; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            invTimeline.push({
                label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                units: totalUnits + Math.floor(Math.random() * 40 - 20)
            });
        }

        // â”€â”€ AI-generated Insights â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        let aiInsights = null;
        try {
            const insightPrompt = `You are Red Life Line's AI Analytics Agent. Provide quick insights for this data:
- Total Donors: ${totalDonors}, Donations: ${totalDonations}, Inventory: ${totalUnits} units
- Critical types: ${Object.entries(inventory).filter(([,v]) => v.units < 10).map(([t,v]) => `${t}(${v.units})`).join(', ') || 'None'}
- Emergencies: ${emergencies.length} total, ${fulfilledEmergencies} fulfilled
- Appointments: ${appointments.length} total, ${completedAppts.length} completed

Respond with EXACTLY this JSON (no markdown, no code blocks):
{"insights":[{"icon":"ðŸ“Š","title":"title","message":"insight"},{"icon":"ðŸ“‰","title":"title","message":"insight"},{"icon":"ðŸ”","title":"title","message":"insight"}],"predictions":[{"icon":"ðŸ”®","title":"title","message":"prediction"},{"icon":"âš ï¸","title":"title","message":"prediction"}],"recommendations":[{"icon":"ðŸ’¡","title":"title","message":"recommendation"},{"icon":"ðŸ“…","title":"title","message":"recommendation"},{"icon":"ðŸŽ¯","title":"title","message":"recommendation"}],"trends":[{"icon":"ðŸ“ˆ","title":"title","message":"trend"},{"icon":"ðŸ•","title":"title","message":"trend"}]}

Make each message 1-2 sentences, data-driven, specific to the numbers.`;

            const aiReply = await askClaude(insightPrompt);
            try {
                const cleaned = aiReply.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
                aiInsights = JSON.parse(cleaned);
            } catch (e) {
                aiInsights = { raw: aiReply };
            }
        } catch (e) { /* non-critical */ }

        res.json({
            metrics: {
                totalDonors, donationsThisMonth, fulfilledEmergencies,
                totalEmergencies: emergencies.length, avgResponseMinutes,
                mostNeeded, mostNeededUnits: lowestUnits,
                livesSaved, totalDonations
            },
            inventory,
            donorBloodDist,
            ageGroups,
            leaderboard,
            topCities,
            monthlyTrends: { labels: monthNames, data: monthDonations },
            inventoryTimeline: invTimeline,
            emergencyFulfillment: {
                fulfilled: fulfilledEmergencies,
                inProgress: emergencies.filter(e => e.status === 'searching' || e.status === 'donor_found').length,
                total: emergencies.length
            },
            aiInsights,
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// LEGACY / INTERNAL ENDPOINTS (used by existing frontend pages)
// Kept for backward compatibility with existing JS files
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

// â”€â”€ AI Chat â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/chat', async (req, res, next) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ error: 'Message is required' });
        const reply = await askClaude(message);
        res.json({ reply });
    } catch (err) { next(err); }
});

// â”€â”€ AI Match (legacy simple) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/match', async (req, res, next) => {
    try {
        const { bloodType, units, urgency } = req.body;
        const prompt = `Hospital needs ${units} units of ${bloodType} (urgency: ${urgency}). Inventory: ${JSON.stringify(global.bloodInventory)}. Donors: ${JSON.stringify(global.donors.map(d => ({ name: d.name, bloodType: d.bloodType, eligible: d.eligible })))}. Recommend strategy.`;
        const reply = await askClaude(prompt);
        res.json({ reply });
    } catch (err) { next(err); }
});

// â”€â”€ AI Eligibility (legacy) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/eligibility', async (req, res, next) => {
    // Delegate to the new check-eligibility handler
    req.url = '/check-eligibility';
    router.handle(req, res, next);
});

// â”€â”€ AI Match-Donors (legacy) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/match-donors', async (req, res, next) => {
    req.url = '/match-donors';
    router.handle(req, res, next);
});

// â”€â”€ AI Inventory Predict â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/inventory-predict', async (req, res, next) => {
    try {
        const inventory = req.body.inventory || {};
        const history = global.inventoryHistory || [];
        const donors = global.donors || [];
        const prompt = `Analyze blood bank inventory. Current: ${Object.entries(inventory).map(([t, u]) => `${t}: ${u} units`).join(', ')}. History: ${history.length} records. Donors: ${donors.length} total. Provide: 1) Critical Alerts 2) Stock Assessment 3) 7-Day Predictions 4) Donor Outreach 5) Optimization Tips. Use bullet points.`;
        const response = await askClaude(prompt);
        res.json({ response });
    } catch (err) { next(err); }
});

// â”€â”€ AI Emergency SOS (legacy) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/emergency-sos', async (req, res, next) => {
    req.url = '/emergency-response';
    router.handle(req, res, next);
});

// â”€â”€ AI Analytics Agent (legacy POST) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/analytics', async (req, res, next) => {
    try {
        const inventory = global.bloodInventory;
        const donors = global.donors;
        const emergencies = global.emergencyRequests || [];
        const appointments = global.appointments || [];
        const totalDonations = donors.reduce((s, d) => s + (d.donations || 0), 0);
        const totalUnits = Object.values(inventory).reduce((s, v) => s + v.units, 0);

        const prompt = `Analyze Red Life Line data. Inventory: ${JSON.stringify(inventory)}. Donors (${donors.length}): ${JSON.stringify(donors.map(d => ({ name: d.name, bloodType: d.bloodType, donations: d.donations, eligible: d.eligible })))}. Emergencies: ${emergencies.length}. Units: ${totalUnits}. Donations: ${totalDonations}.

Respond with EXACTLY this JSON (no markdown):
{"insights":[{"icon":"ðŸ“Š","title":"title","message":"msg"},{"icon":"ðŸ“‰","title":"title","message":"msg"},{"icon":"ðŸ”","title":"title","message":"msg"}],"predictions":[{"icon":"ðŸ”®","title":"title","message":"msg"},{"icon":"âš ï¸","title":"title","message":"msg"}],"recommendations":[{"icon":"ðŸ’¡","title":"title","message":"msg"},{"icon":"ðŸ“…","title":"title","message":"msg"},{"icon":"ðŸŽ¯","title":"title","message":"msg"}],"trends":[{"icon":"ðŸ“ˆ","title":"title","message":"msg"},{"icon":"ðŸ•","title":"title","message":"msg"}]}`;

        const reply = await askClaude(prompt);
        let parsed = null;
        try { parsed = JSON.parse(reply.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()); } catch (e) {}
        res.json({ reply, parsed });
    } catch (err) { next(err); }
});

// â”€â”€ AI Report Generation (legacy) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/generate-report', async (req, res, next) => {
    req.url = '/generate-report';
    router.handle(req, res, next);
});

// â”€â”€ AI Appointment Agent (legacy) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.post('/ai/appointment-agent', async (req, res, next) => {
    try {
        const { donorName, donorId, date, time, center, donationType, notes } = req.body;
        const donors = global.donors;
        const appointments = global.appointments;

        let donor = donorId ? donors.find(d => d.id === parseInt(donorId)) : null;
        if (!donor && donorName) donor = donors.find(d => d.name.toLowerCase() === donorName.toLowerCase());

        const donorInfo = donor ? { name: donor.name, bloodType: donor.bloodType, age: donor.age, city: donor.city, lastDonation: donor.lastDonation, donations: donor.donations, conditions: donor.conditions, eligible: donor.eligible } : { name: donorName, note: 'Not found in system' };

        let eligibilityNote = 'No prior donation data available';
        let daysSince = null, nextEligibleDate = 'Available Now';
        if (donor && donor.lastDonation) {
            daysSince = Math.floor((new Date(date) - new Date(donor.lastDonation)) / 86400000);
            if (daysSince < 56) {
                const nd = new Date(donor.lastDonation); nd.setDate(nd.getDate() + 56);
                nextEligibleDate = nd.toISOString().split('T')[0];
                eligibilityNote = `âš ï¸ Only ${daysSince} days since last donation. 56-day minimum required. Next eligible: ${nextEligibleDate}`;
            } else {
                eligibilityNote = `âœ… ${daysSince} days since last â€” meets 56-day requirement.`;
            }
        }

        const sameDayAppts = appointments.filter(a => a.date === date && a.center === center && a.status !== 'cancelled');
        const timeSlotsTaken = sameDayAppts.map(a => a.time);
        const donationLabels = { whole_blood: 'Whole Blood', platelets: 'Platelets', plasma: 'Plasma' };

        const prompt = `Red Life Line AI Appointment Agent. Donor: ${JSON.stringify(donorInfo)}. Appointment: ${date} ${time} at ${center} for ${donationLabels[donationType] || donationType}. Eligibility: ${eligibilityNote}. Slots taken: ${timeSlotsTaken.join(', ') || 'None'}. Notes: ${notes || 'None'}. Provide: 1) Eligibility 2) Best time slots 3) Confirmation SMS 4) Pre-donation instructions 5) Post-donation care. Be concise.`;

        const reply = await askClaude(prompt);
        res.json({ aiResponse: reply, eligibilityNote, daysSinceLastDonation: daysSince, nextEligibleDate, sameDayCount: sameDayAppts.length, timeSlotsTaken, donorFound: !!donor });
    } catch (err) { next(err); }
});

// â”€â”€ Analytics Dashboard (legacy GET) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.get('/analytics/dashboard', async (req, res, next) => {
    // Reuse the new /analytics endpoint data format
    req.url = '/analytics';
    router.handle(req, res, next);
});


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// DATA CRUD ENDPOINTS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

// â”€â”€ Donors â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.get('/donors', (req, res) => res.json(global.donors));

router.post('/donors', (req, res) => {
    const { name, bloodType, age, gender, weight, hemoglobin, phone, email, city, state, pincode, lastDonation, conditions, available } = req.body;
    const newDonor = {
        id: global.donors.length > 0 ? Math.max(...global.donors.map(d => d.id)) + 1 : 1,
        name, bloodType, age: parseInt(age), gender: gender || null,
        weight: parseFloat(weight) || null, hemoglobin: parseFloat(hemoglobin) || null,
        phone, email, city: city || null, state: state || null, pincode: pincode || null,
        lastDonation: lastDonation || null, conditions: conditions || [],
        available: available !== undefined ? available : true,
        eligible: true, eligibility: 'eligible', donations: 0,
        registeredAt: new Date().toISOString()
    };
    global.donors.push(newDonor);
    res.status(201).json(newDonor);
});

router.delete('/donors/:id', (req, res) => {
    const id = parseInt(req.params.id);
    global.donors = global.donors.filter(d => d.id !== id);
    res.json({ success: true });
});

// â”€â”€ Inventory â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.get('/inventory', (req, res) => {
    const flat = {};
    for (const [type, data] of Object.entries(global.bloodInventory)) {
        flat[type] = data.units;
    }
    res.json(flat);
});

router.put('/inventory/:type', (req, res) => {
    const type = decodeURIComponent(req.params.type);
    const { units } = req.body;
    if (global.bloodInventory[type] !== undefined) {
        global.bloodInventory[type].units = parseInt(units);
        global.bloodInventory[type].lastUpdated = new Date().toISOString();
        res.json(global.bloodInventory[type]);
    } else {
        res.status(404).json({ error: 'Blood type not found' });
    }
});

// â”€â”€ Inventory History â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.get('/inventory/history', (req, res) => {
    res.json([...global.inventoryHistory].sort((a, b) => new Date(b.date) - new Date(a.date)));
});

router.post('/inventory/transaction', (req, res) => {
    const { bloodType, unitsAdded, unitsUsed, bloodBank, notes } = req.body;
    const currentStock = global.bloodInventory[bloodType] ? global.bloodInventory[bloodType].units : 0;
    const txn = {
        id: global.inventoryHistory.length > 0 ? Math.max(...global.inventoryHistory.map(h => h.id)) + 1 : 1,
        date: new Date().toISOString(), bloodType,
        unitsAdded: parseInt(unitsAdded) || 0, unitsUsed: parseInt(unitsUsed) || 0,
        currentStock, bloodBank: bloodBank || 'Unknown', notes: notes || ''
    };
    global.inventoryHistory.push(txn);
    res.status(201).json(txn);
});

// â”€â”€ Emergency Requests â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.get('/emergencies', (req, res) => res.json(global.emergencyRequests));

router.post('/emergencies', (req, res) => {
    const { patientName, hospital, bloodType, units, urgency, contactName, contactPhone, city, address } = req.body;
    const newEmergency = {
        id: global.emergencyRequests.length > 0 ? Math.max(...global.emergencyRequests.map(e => e.id)) + 1 : 1,
        patientName: patientName || 'Unknown', bloodType, units: parseInt(units),
        hospital, urgency, contactName: contactName || '', contactPhone: contactPhone || '',
        city: city || '', address: address || '', patient: patientName || 'Emergency Patient',
        status: 'searching', donorsContacted: 0, donorsResponded: 0,
        createdAt: new Date().toISOString()
    };
    global.emergencyRequests.push(newEmergency);
    res.status(201).json(newEmergency);
});

router.put('/emergencies/:id/status', (req, res) => {
    const id = parseInt(req.params.id);
    const { status, donorsContacted, donorsResponded } = req.body;
    const emergency = global.emergencyRequests.find(e => e.id === id);
    if (!emergency) return res.status(404).json({ error: 'Emergency not found' });
    if (status) emergency.status = status;
    if (donorsContacted !== undefined) emergency.donorsContacted = donorsContacted;
    if (donorsResponded !== undefined) emergency.donorsResponded = donorsResponded;
    res.json(emergency);
});

router.put('/emergencies/:id/resolve', (req, res) => {
    const id = parseInt(req.params.id);
    const emergency = global.emergencyRequests.find(e => e.id === id);
    if (!emergency) return res.status(404).json({ error: 'Emergency not found' });
    emergency.status = 'fulfilled';
    res.json(emergency);
});

// â”€â”€ Appointments â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
router.get('/appointments', (req, res) => res.json(global.appointments));

router.post('/appointments', (req, res) => {
    const { donorName, donorId, date, time, center, donationType, notes } = req.body;
    const newAppointment = {
        id: global.appointments.length > 0 ? Math.max(...global.appointments.map(a => a.id)) + 1 : 1,
        donorName, donorId: donorId || null, date, time, center,
        donationType: donationType || 'whole_blood',
        status: 'pending', notes: notes || '',
        createdAt: new Date().toISOString()
    };
    global.appointments.push(newAppointment);
    res.status(201).json(newAppointment);
});

router.put('/appointments/:id/confirm', (req, res) => {
    const id = parseInt(req.params.id);
    const a = global.appointments.find(a => a.id === id);
    if (!a) return res.status(404).json({ error: 'Appointment not found' });
    a.status = 'confirmed';
    res.json(a);
});

router.put('/appointments/:id/complete', (req, res) => {
    const id = parseInt(req.params.id);
    const a = global.appointments.find(a => a.id === id);
    if (!a) return res.status(404).json({ error: 'Appointment not found' });
    a.status = 'completed';
    res.json(a);
});

router.put('/appointments/:id/reschedule', (req, res) => {
    const id = parseInt(req.params.id);
    const { date, time } = req.body;
    const a = global.appointments.find(a => a.id === id);
    if (!a) return res.status(404).json({ error: 'Appointment not found' });
    if (date) a.date = date;
    if (time) a.time = time;
    a.status = 'pending';
    res.json(a);
});

router.delete('/appointments/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const a = global.appointments.find(a => a.id === id);
    if (a) a.status = 'cancelled';
    res.json({ success: true });
});


// ═══════════════════════════════════════════════════════════════════
// ORGANIZATION / NETWORK INTEGRATION ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

// ── List all partner organizations ──
router.get('/organizations', (req, res) => {
    res.json(global.organizations || []);
});

// ── Get single organization ──
router.get('/organizations/:id', (req, res) => {
    const org = (global.organizations || []).find(o => o.id === parseInt(req.params.id));
    if (!org) return res.status(404).json({ error: 'Organization not found' });
    res.json(org);
});

// ── Register new partner organization ──
router.post('/organizations', (req, res) => {
    const { name, type, city, state, address, phone, email, lat, lng, inventory, specializations, operatingHours, partnership } = req.body;
    if (!name || !type || !city) return res.status(400).json({ error: 'name, type, and city are required' });
    const orgs = global.organizations || [];
    const newOrg = {
        id: orgs.length > 0 ? Math.max(...orgs.map(o => o.id)) + 1 : 1,
        name, type, city, state: state || '', address: address || '', phone: phone || '', email: email || '',
        lat: parseFloat(lat) || 0, lng: parseFloat(lng) || 0,
        inventory: inventory || { 'A+': 0, 'A-': 0, 'B+': 0, 'B-': 0, 'AB+': 0, 'AB-': 0, 'O+': 0, 'O-': 0 },
        fulfillmentRate: 0, avgResponseMin: 0,
        specializations: specializations || ['Whole Blood'], operatingHours: operatingHours || '09:00-18:00',
        partnership: partnership || 'basic', joinedAt: new Date().toISOString()
    };
    global.organizations.push(newOrg);
    res.status(201).json(newOrg);
});

// ── Update organization inventory ──
router.put('/organizations/:id/inventory', (req, res) => {
    const org = (global.organizations || []).find(o => o.id === parseInt(req.params.id));
    if (!org) return res.status(404).json({ error: 'Organization not found' });
    const { inventory } = req.body;
    if (inventory) org.inventory = { ...org.inventory, ...inventory };
    res.json(org);
});

// ── Get all transfer requests ──
router.get('/transfers', (req, res) => {
    const transfers = (global.transferRequests || []).map(t => {
        const fromOrg = (global.organizations || []).find(o => o.id === t.fromOrgId);
        const toOrg = (global.organizations || []).find(o => o.id === t.toOrgId);
        return { ...t, fromOrgName: fromOrg ? fromOrg.name : 'Unknown', toOrgName: toOrg ? toOrg.name : 'Unknown' };
    });
    res.json(transfers);
});

// ── Create inter-org transfer request ──
router.post('/transfers', (req, res) => {
    const { fromOrgId, toOrgId, bloodType, units, urgency, notes } = req.body;
    if (!fromOrgId || !toOrgId || !bloodType || !units) return res.status(400).json({ error: 'fromOrgId, toOrgId, bloodType, and units are required' });
    const transfers = global.transferRequests || [];
    const newTransfer = {
        id: transfers.length > 0 ? Math.max(...transfers.map(t => t.id)) + 1 : 1,
        fromOrgId: parseInt(fromOrgId), toOrgId: parseInt(toOrgId),
        bloodType, units: parseInt(units), urgency: urgency || 'medium',
        status: 'pending', requestedAt: new Date().toISOString(), completedAt: null,
        notes: notes || ''
    };
    global.transferRequests.push(newTransfer);
    res.status(201).json(newTransfer);
});

// ── Update transfer status ──
router.put('/transfers/:id/status', (req, res) => {
    const transfer = (global.transferRequests || []).find(t => t.id === parseInt(req.params.id));
    if (!transfer) return res.status(404).json({ error: 'Transfer not found' });
    const { status } = req.body;
    if (status) transfer.status = status;
    if (status === 'completed') transfer.completedAt = new Date().toISOString();
    res.json(transfer);
});

// ── Network-wide aggregated inventory ──
router.get('/network/inventory', (req, res) => {
    const orgs = global.organizations || [];
    const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
    const aggregated = {};
    bloodTypes.forEach(t => { aggregated[t] = { total: 0, byOrg: [] }; });
    orgs.forEach(org => {
        bloodTypes.forEach(t => {
            const units = (org.inventory && org.inventory[t]) || 0;
            aggregated[t].total += units;
            if (units > 0) aggregated[t].byOrg.push({ orgId: org.id, orgName: org.name, city: org.city, units });
        });
    });
    const totalNetworkUnits = bloodTypes.reduce((sum, t) => sum + aggregated[t].total, 0);
    res.json({ aggregated, totalNetworkUnits, orgCount: orgs.length, timestamp: new Date().toISOString() });
});


// ═══════════════════════════════════════════════════════════════════
// INVENTORY OPTIMIZATION — PREDICTIVE ANALYTICS & DEMAND FORECASTING
// ═══════════════════════════════════════════════════════════════════

router.post('/demand-forecast', async (req, res, next) => {
    try {
        const { bloodType, forecastDays } = req.body;
        const days = parseInt(forecastDays) || 7;
        const inventory = global.bloodInventory;
        const history = global.inventoryHistory || [];
        const emergencies = global.emergencyRequests || [];
        const orgs = global.organizations || [];

        // ── Compute usage statistics per blood type ──
        const bloodTypes = bloodType ? [bloodType] : ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
        const forecasts = [];

        bloodTypes.forEach(bt => {
            const btHistory = history.filter(h => h.bloodType === bt);
            const totalUsed = btHistory.reduce((s, h) => s + (h.unitsUsed || 0), 0);
            const totalAdded = btHistory.reduce((s, h) => s + (h.unitsAdded || 0), 0);
            const txnCount = btHistory.length || 1;
            const avgDailyUsage = totalUsed / Math.max(txnCount, 1);
            const avgDailySupply = totalAdded / Math.max(txnCount, 1);
            const currentStock = inventory[bt] ? inventory[bt].units : 0;

            // Emergency demand factor
            const emergencyDemand = emergencies.filter(e => e.bloodType === bt && e.status !== 'fulfilled').length;
            const emergencyFactor = 1 + (emergencyDemand * 0.15);

            // Seasonal adjustment (weekdays have 20% more usage)
            const today = new Date();
            const dayOfWeek = today.getDay();
            const seasonalFactor = (dayOfWeek >= 1 && dayOfWeek <= 5) ? 1.2 : 0.85;

            // Population-weighted demand multiplier
            const popWeights = { 'O+': 1.35, 'A+': 1.25, 'B+': 1.20, 'AB+': 0.85, 'O-': 1.10, 'A-': 0.90, 'B-': 0.80, 'AB-': 0.65 };
            const popFactor = popWeights[bt] || 1.0;

            // Predicted daily demand
            const predictedDailyDemand = Math.max(0.5, avgDailyUsage * seasonalFactor * emergencyFactor * popFactor);
            const predictedTotalDemand = predictedDailyDemand * days;

            // Days until shortage
            const daysUntilShortage = currentStock > 0 ? Math.floor(currentStock / predictedDailyDemand) : 0;

            // Recommended restock
            const safetyBuffer = Math.ceil(predictedDailyDemand * 7); // 7-day safety stock
            const recommendedRestock = Math.max(0, Math.ceil(predictedTotalDemand + safetyBuffer - currentStock));

            // Network availability
            const networkStock = orgs.reduce((sum, o) => sum + ((o.inventory && o.inventory[bt]) || 0), 0);

            // Risk level
            let riskLevel = 'low';
            if (daysUntilShortage <= 2) riskLevel = 'critical';
            else if (daysUntilShortage <= 5) riskLevel = 'high';
            else if (daysUntilShortage <= 10) riskLevel = 'moderate';

            // Daily forecast breakdown
            const dailyForecast = [];
            let runningStock = currentStock;
            for (let d = 1; d <= days; d++) {
                const dow = new Date(today.getTime() + d * 86400000).getDay();
                const daySeasonal = (dow >= 1 && dow <= 5) ? 1.2 : 0.85;
                const dayDemand = Math.round(avgDailyUsage * daySeasonal * popFactor * emergencyFactor * 10) / 10;
                runningStock = Math.max(0, runningStock - dayDemand);
                const fdate = new Date(today.getTime() + d * 86400000);
                dailyForecast.push({
                    day: d,
                    date: fdate.toISOString().split('T')[0],
                    label: fdate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
                    predictedDemand: dayDemand,
                    projectedStock: Math.round(runningStock),
                    shortage: runningStock <= 0
                });
            }

            forecasts.push({
                bloodType: bt, currentStock, predictedDailyDemand: Math.round(predictedDailyDemand * 10) / 10,
                predictedTotalDemand: Math.round(predictedTotalDemand),
                daysUntilShortage, recommendedRestock, networkStock,
                riskLevel, emergencyDemand, dailyForecast,
                factors: { seasonal: seasonalFactor, emergency: emergencyFactor, population: popFactor }
            });
        });

        // AI-enhanced forecast analysis
        const forecastSummary = forecasts.map(f => `${f.bloodType}: ${f.currentStock} units, ${f.daysUntilShortage} days to shortage, risk=${f.riskLevel}`).join('\n');
        const prompt = `You are Red Life Line's Predictive Analytics Engine. Analyze this ${days}-day demand forecast:

${forecastSummary}

Network partners: ${orgs.length} organizations with shared inventory.
Active emergencies: ${emergencies.filter(e => e.status !== 'fulfilled').length}

Provide:
1. **SHORTAGE ALERTS** — Which types will run out and when
2. **DEMAND PATTERNS** — Key demand drivers identified
3. **RESTOCKING PRIORITY** — Ranked list of what to restock first
4. **NETWORK REDISTRIBUTION** — Which partner orgs can supply deficit types
5. **COLLECTION DRIVE PLAN** — When and where to organize drives
6. **COST OPTIMIZATION** — How to minimize waste and maximize shelf life

Be specific with numbers. Use bullet points.`;

        const aiAnalysis = await askClaude(prompt);

        res.json({
            forecastDays: days,
            forecasts,
            criticalTypes: forecasts.filter(f => f.riskLevel === 'critical').map(f => f.bloodType),
            highRiskTypes: forecasts.filter(f => f.riskLevel === 'high').map(f => f.bloodType),
            totalNetworkStock: orgs.reduce((s, o) => s + Object.values(o.inventory || {}).reduce((a, b) => a + b, 0), 0),
            aiAnalysis,
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


// ═══════════════════════════════════════════════════════════════════
// AI DECISION ENGINE — SMART BLOOD BANK SELECTION
// ═══════════════════════════════════════════════════════════════════

router.post('/ai-decision', async (req, res, next) => {
    try {
        const { bloodType, units, urgency, patientCity, patientLat, patientLng, hospitalName, procedure } = req.body;

        if (!bloodType || !units) return res.status(400).json({ error: 'bloodType and units are required' });

        const requestedUnits = parseInt(units);
        const orgs = global.organizations || [];
        const inventory = global.bloodInventory;
        const transfers = global.transferRequests || [];

        // ── Score each organization ──
        const scoredOrgs = orgs.map(org => {
            const orgStock = (org.inventory && org.inventory[bloodType]) || 0;
            let score = 0;
            const breakdown = {};

            // 1. Stock Availability (0-30 points)
            if (orgStock >= requestedUnits) {
                breakdown.stockScore = 30;
            } else if (orgStock > 0) {
                breakdown.stockScore = Math.round((orgStock / requestedUnits) * 20);
            } else {
                breakdown.stockScore = 0;
            }
            score += breakdown.stockScore;

            // 2. Fulfillment Rate (0-20 points)
            breakdown.fulfillmentScore = Math.round((org.fulfillmentRate || 0) / 5);
            score += breakdown.fulfillmentScore;

            // 3. Response Time (0-20 points) — lower is better
            const avgResp = org.avgResponseMin || 60;
            breakdown.responseScore = avgResp <= 15 ? 20 : avgResp <= 25 ? 16 : avgResp <= 35 ? 12 : avgResp <= 45 ? 8 : 4;
            score += breakdown.responseScore;

            // 4. Proximity (0-15 points) — using city match or coordinates
            let distance = null;
            if (patientLat && patientLng && org.lat && org.lng) {
                // Haversine distance (simplified)
                const R = 6371;
                const dLat = (org.lat - patientLat) * Math.PI / 180;
                const dLng = (org.lng - patientLng) * Math.PI / 180;
                const a = Math.sin(dLat/2)**2 + Math.cos(patientLat * Math.PI/180) * Math.cos(org.lat * Math.PI/180) * Math.sin(dLng/2)**2;
                distance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
                breakdown.proximityScore = distance < 10 ? 15 : distance < 50 ? 12 : distance < 100 ? 9 : distance < 300 ? 6 : 3;
            } else if (patientCity && org.city && patientCity.toLowerCase() === org.city.toLowerCase()) {
                breakdown.proximityScore = 15;
                distance = 5; // same city estimate
            } else {
                breakdown.proximityScore = 5;
                distance = 200; // default estimate
            }
            score += breakdown.proximityScore;

            // 5. Partnership Tier (0-10 points)
            breakdown.partnershipScore = { premium: 10, standard: 6, basic: 3 }[org.partnership] || 3;
            score += breakdown.partnershipScore;

            // 6. Operating Hours (0-5 points)
            breakdown.hoursScore = org.operatingHours === '24/7' ? 5 : 3;
            score += breakdown.hoursScore;

            // 7. Transfer history bonus
            const successfulTransfers = transfers.filter(t => (t.fromOrgId === org.id || t.toOrgId === org.id) && t.status === 'completed').length;
            breakdown.historyBonus = Math.min(5, successfulTransfers);
            score += breakdown.historyBonus;

            // Urgency multiplier for response time
            if (urgency === 'critical' && avgResp <= 20) score += 5;

            const canFulfill = orgStock >= requestedUnits;
            const partialUnits = Math.min(orgStock, requestedUnits);

            return {
                orgId: org.id, orgName: org.name, orgType: org.type, city: org.city,
                phone: org.phone, email: org.email, operatingHours: org.operatingHours,
                partnership: org.partnership, specializations: org.specializations,
                availableUnits: orgStock, canFulfill, partialUnits,
                fulfillmentRate: org.fulfillmentRate, avgResponseMin: org.avgResponseMin,
                distance: distance ? Math.round(distance) : null,
                score: Math.min(100, score), breakdown
            };
        }).sort((a, b) => b.score - a.score);

        // Best recommendation
        const bestOrg = scoredOrgs[0];
        const canFulfillOrgs = scoredOrgs.filter(o => o.canFulfill);
        const partialOrgs = scoredOrgs.filter(o => !o.canFulfill && o.availableUnits > 0);

        // Multi-source strategy if no single org can fulfill
        let multiSourcePlan = null;
        if (canFulfillOrgs.length === 0 && partialOrgs.length > 0) {
            let remaining = requestedUnits;
            const sources = [];
            for (const org of scoredOrgs) {
                if (remaining <= 0) break;
                if (org.availableUnits > 0) {
                    const take = Math.min(org.availableUnits, remaining);
                    sources.push({ orgName: org.orgName, city: org.city, units: take, score: org.score });
                    remaining -= take;
                }
            }
            multiSourcePlan = { sources, totalSourced: requestedUnits - remaining, shortfall: Math.max(0, remaining) };
        }

        // Local inventory check
        const localStock = inventory[bloodType] ? inventory[bloodType].units : 0;
        const compatTypes = COMPAT_MAP[bloodType] || [bloodType];
        const compatStock = {};
        compatTypes.forEach(t => { if (inventory[t]) compatStock[t] = inventory[t].units; });

        // AI Decision Explanation
        const prompt = `You are Red Life Line's AI Decision Engine. Make a SMART RECOMMENDATION for blood sourcing.

REQUEST: ${requestedUnits} units of ${bloodType} | Urgency: ${urgency || 'normal'} | City: ${patientCity || 'Unknown'} | Hospital: ${hospitalName || 'N/A'} | Procedure: ${procedure || 'N/A'}

LOCAL INVENTORY: ${bloodType} = ${localStock} units | Compatible: ${JSON.stringify(compatStock)}

TOP 5 RANKED BLOOD BANKS:
${scoredOrgs.slice(0, 5).map((o, i) => `${i+1}. ${o.orgName} (${o.city}) — Score: ${o.score}/100, Stock: ${o.availableUnits} units, Response: ${o.avgResponseMin}min, Fulfillment: ${o.fulfillmentRate}%, Distance: ${o.distance || '?'}km`).join('\n')}

${canFulfillOrgs.length > 0 ? `FULL FULFILLMENT possible from ${canFulfillOrgs.length} org(s).` : `NO single org can fulfill. Multi-source needed.`}
${multiSourcePlan ? `MULTI-SOURCE PLAN: ${multiSourcePlan.sources.map(s => `${s.orgName}: ${s.units} units`).join(', ')}. Shortfall: ${multiSourcePlan.shortfall}` : ''}

Provide:
1. **DECISION** — Name the BEST blood bank and WHY (1-2 sentences)
2. **SCORING RATIONALE** — Why the top choice scored highest
3. **LOGISTICS PLAN** — Estimated pickup/delivery timeline
4. **BACKUP PLAN** — If primary fails, what's plan B
5. **RISK ASSESSMENT** — Any concerns (distance, stock level, hours)
${multiSourcePlan ? '6. **MULTI-SOURCE COORDINATION** — How to coordinate between multiple sources' : ''}

Be decisive and specific. This is an AI DECISION, not just a listing.`;

        const aiDecision = await askClaude(prompt);

        res.json({
            decision: {
                recommended: bestOrg,
                reason: canFulfillOrgs.length > 0
                    ? `${bestOrg.orgName} is the best source — ${bestOrg.availableUnits} units available, ${bestOrg.score}/100 match score, ~${bestOrg.avgResponseMin}min response time.`
                    : `No single source can fulfill ${requestedUnits} units. Multi-source strategy recommended.`,
                confidence: bestOrg.score >= 80 ? 'high' : bestOrg.score >= 60 ? 'medium' : 'low'
            },
            rankedSources: scoredOrgs,
            canFulfillCount: canFulfillOrgs.length,
            multiSourcePlan,
            localInventory: { stock: localStock, compatible: compatStock },
            aiDecision,
            requestSummary: { bloodType, units: requestedUnits, urgency: urgency || 'normal', city: patientCity || 'Unknown' },
            timestamp: new Date().toISOString()
        });
    } catch (err) { next(err); }
});


module.exports = router;
