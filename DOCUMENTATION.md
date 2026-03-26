# 🩸 Red Life Line — Complete Project Documentation

> **AI-Powered Blood Donation Management Platform**
> Built by Arjun Santhosh | © 2026 Red Life Line

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Backend Deep Dive](#4-backend-deep-dive)
5. [Tab-by-Tab Breakdown](#5-tab-by-tab-breakdown)
   - [Landing Page](#51--landing-page)
   - [Donors](#52--donors)
   - [Inventory](#53--inventory)
   - [Emergency SOS](#54--emergency-sos)
   - [AI Matching](#55--ai-matching)
   - [Appointments](#56--appointments)
   - [Analytics](#57--analytics)
   - [Network](#58--network)
6. [Shared Features](#6-shared-features)
7. [API Endpoints Reference](#7-api-endpoints-reference)
8. [Data Models](#8-data-models)
9. [AI Integration](#9-ai-integration)
10. [Setup & Installation](#10-setup--installation)

---

## 1. Architecture Overview

Red Life Line is a full-stack, AI-powered blood donation management platform. It connects donors, patients, hospitals, and blood banks through intelligent AI agents that handle everything from eligibility screening to emergency response coordination.

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Browser)                    │
│  8 HTML Pages + 9 CSS Files + 8 JS Files + Chart.js     │
│  Google Fonts (Poppins + Inter) | SVG Favicon            │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP (fetch API)
                       ▼
┌─────────────────────────────────────────────────────────┐
│               EXPRESS.JS SERVER (port 3000)              │
│  CORS | Morgan Logging | Rate Limiting | Error Handling  │
├─────────────────────────────────────────────────────────┤
│                    ROUTE HANDLERS                        │
│  30+ API Endpoints (routes.js — 1,569 lines)            │
│  7 Core AI Routes + Legacy Routes + CRUD + Network      │
├─────────────────────────────────────────────────────────┤
│                  AI LAYER                                │
│  askClaude() → Anthropic Claude API (claude-sonnet-4-20250514)  │
│  Fallback → generateLocalAIResponse() (keyword-based)   │
├─────────────────────────────────────────────────────────┤
│               IN-MEMORY DATA STORES                     │
│  bloodInventory | donors | appointments | emergencies   │
│  inventoryHistory | organizations | transferRequests    │
└─────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Action → Frontend JS (apiGet/apiPost)
  → Express Router (/api/*)
    → Rule-based logic (scoring, validation, calculations)
    → askClaude() → Claude API (or local fallback)
    → JSON Response
  → Frontend renders UI
```

---

## 2. Technology Stack

| Layer             | Technology                                                  |
|-------------------|-------------------------------------------------------------|
| **Runtime**       | Node.js v24.14.0                                            |
| **Backend**       | Express.js 4.21.0                                           |
| **AI Engine**     | Anthropic Claude API (`claude-sonnet-4-20250514`) with local fallback |
| **Frontend**      | Vanilla HTML5 / CSS3 / JavaScript (ES6+)                    |
| **Charts**        | Chart.js 4.4.1 (CDN)                                       |
| **Fonts**         | Google Fonts — Poppins (headings) + Inter (body)            |
| **Data Storage**  | In-memory JavaScript objects on `global`                    |
| **Middleware**     | CORS, Morgan, express-rate-limit, dotenv                   |
| **Version Control**| Git 2.53.0 → GitHub                                       |

### Dependencies (package.json)

| Package              | Version  | Purpose                        |
|----------------------|----------|--------------------------------|
| `express`            | ^4.21.0  | Web server framework           |
| `@anthropic-ai/sdk`  | ^0.30.0  | Claude AI API client           |
| `cors`               | ^2.8.5   | Cross-origin resource sharing  |
| `dotenv`             | ^16.4.5  | Environment variable loader    |
| `morgan`             | ^1.10.1  | HTTP request logger            |
| `express-rate-limit`  | ^8.3.1  | API rate limiting              |

---

## 3. Project Structure

```
bloodconnect/
├── server/
│   ├── app.js              # Express server entry point (~230 lines)
│   │                        # Middleware, view routes, data stores, error handling
│   └── routes.js           # All API route handlers (~1,569 lines)
│                            # 7 AI routes + legacy + CRUD + network + decision engine
├── views/
│   ├── index.html          # Landing page (~584 lines)
│   ├── donor.html          # Donor registration & management (~368 lines)
│   ├── inventory.html      # Blood inventory dashboard (~376 lines)
│   ├── emergency.html      # Emergency SOS center (~279 lines)
│   ├── matching.html       # AI blood matching (~390 lines)
│   ├── appointment.html    # Appointment scheduling (~379 lines)
│   ├── analytics.html      # Analytics dashboard (~315 lines)
│   └── network.html        # Network integration (~300 lines)
├── public/
│   ├── css/
│   │   ├── style.css       # Global styles (animations, accessibility, variables)
│   │   ├── landing.css     # Landing page styles
│   │   ├── donor.css       # Donor page styles
│   │   ├── inventory.css   # Inventory page styles
│   │   ├── emergency.css   # Emergency page styles
│   │   ├── matching.css    # Matching page styles
│   │   ├── appointment.css # Appointment page styles
│   │   ├── analytics.css   # Analytics page styles
│   │   └── network.css     # Network page styles (~500 lines)
│   ├── js/
│   │   ├── main.js         # Shared utilities (~728 lines)
│   │   │                    # Toast, sidebar, clock, API helpers, page loaders
│   │   ├── donor.js        # Donor page logic
│   │   ├── inventory.js    # Inventory page logic (~478 lines, Chart.js)
│   │   ├── emergency.js    # Emergency page logic
│   │   ├── matching.js     # Matching page logic (~355 lines)
│   │   ├── appointment.js  # Appointment page logic
│   │   ├── analytics.js    # Analytics page logic
│   │   └── network.js      # Network page logic (~350 lines)
│   └── images/
│       └── favicon.svg     # Blood drop SVG favicon
├── .env                    # Environment variables (API key, port)
├── .env.example            # Template for .env
├── .gitignore              # Git ignore rules
├── package.json            # Project metadata & dependencies
├── README.md               # Project overview & setup guide
└── DOCUMENTATION.md        # This file — complete project documentation
```

---

## 4. Backend Deep Dive

### Server Configuration (app.js)

The Express server initializes with the following middleware stack:

1. **CORS** — Allows cross-origin requests from any origin (configurable via `CORS_ORIGIN` env var)
2. **Body Parsers** — JSON and URL-encoded with 2MB limit
3. **Morgan Logging** — Color-coded status codes in dev mode, combined format in production
4. **Global Rate Limiter** — 300 requests per 15-minute window
5. **AI Rate Limiter** — 20 requests per minute for all AI endpoints
6. **Static Files** — Serves `/public` directory with 1-day cache in production
7. **API Routes** — All under `/api` prefix
8. **View Routes** — 8 HTML pages served from `/views`
9. **404 Handler** — JSON for API, redirect for pages
10. **Global Error Handler** — Stack traces in dev, clean messages in production

### In-Memory Data Stores

The server maintains 7 data stores on the `global` object:

| Store                  | Records | Description                                      |
|------------------------|---------|--------------------------------------------------|
| `bloodInventory`       | 8       | Stock levels for each blood type (A+, A-, B+, B-, O+, O-, AB+, AB-) |
| `donors`               | 8       | Registered donor profiles with full medical data |
| `appointments`         | 7       | Scheduled donation appointments                  |
| `emergencyRequests`    | 3       | Active/resolved emergency blood requests         |
| `inventoryHistory`     | 10      | Transaction log (units added/used per blood type)|
| `organizations`        | 8       | Partner hospitals, blood banks, NGOs             |
| `transferRequests`     | 5       | Inter-organization blood transfer records        |

---

## 5. Tab-by-Tab Breakdown

---

### 5.1 🏠 Landing Page

**Route:** `/` → `views/index.html`
**Styles:** `landing.css`
**Scripts:** Inline `<script>` (no external JS file)

#### Purpose

Public-facing marketing homepage designed to attract donors and partner hospitals. Uses a traditional navbar layout (not the dashboard sidebar).

#### Sections

| Section | Description |
|---------|-------------|
| **Navbar** | Logo, nav links (Home, Find Donor, Blood Inventory, Emergency SOS, Analytics, Network, Login), pulsing "Donate Now" CTA, hamburger menu for mobile |
| **Hero** | Animated floating blood drops, gradient headline "Every Drop Saves a Life", two CTAs: "I Want to Donate" → `/donor`, "I Need Blood" → `/emergency` |
| **Counter Cards** | 4 animated counters (15,847 Donors, 342 Donations Today, 48,250 Lives Saved, 520 Blood Banks) using `requestAnimationFrame` with cubic easing |
| **Stats Bar** | 99.7% Match Accuracy, 3min Emergency Response, 24/7 AI Monitoring, 150+ Partner Hospitals |
| **How It Works** | 4-step timeline: Register → Get Matched → Donate → Save a Life |
| **AI Features** | 6 agent cards showcasing the platform's AI capabilities with performance stats |
| **CTA Section** | "Ready to Save Lives?" with registration and partnership links |
| **Footer** | Emergency hotline (1800-BLOOD-NOW), social links, platform links, contact info |

#### Key Technical Details

- **Scroll Animations:** `IntersectionObserver` with 20% threshold triggers visibility classes
- **Counter Animation:** `requestAnimationFrame` with cubic easing: `1 - Math.pow(1 - progress, 3)`
- **Navbar:** Adds `.scrolled` class on `window.scrollY > 50` for sticky background
- **Mobile Navigation:** Hamburger toggle with CSS transform transitions
- **Auto-trigger:** Hero section gets `.visible` class on page load with staggered card animations

---

### 5.2 👥 Donors

**Route:** `/donor` → `views/donor.html`
**Styles:** `style.css` + `donor.css`
**Scripts:** `main.js` + `donor.js`

#### Purpose

Register new blood donors and manage existing donor records with AI-powered eligibility screening.

#### UI Components

| Component | Description |
|-----------|-------------|
| **Stats Row** | 4 cards: Total Donors, Eligible Now, Under Review, Total Donations |
| **Registration Form** | 3-section form: Personal Info → Contact Details → Medical History |
| **AI Eligibility Panel** | Shows pass/fail for each screening criterion after form submission |
| **Donor Profile Card** | Appears after registration with blood badge, status, next eligible date |
| **Donors Table** | Searchable/filterable table of all registered donors with delete action |
| **AI Chat** | Chat widget for donor eligibility questions |

#### How Registration Works (Data Flow)

```
1. User fills out donor form (name, age, gender, blood type, phone,
   email, city, state, pincode, last donation, medical conditions)

2. Form submits → POST /api/check-eligibility

3. Backend performs RULE-BASED CHECKS:
   ├── Age: Must be 18-65 years
   ├── Weight: Minimum 50 kg
   ├── Hemoglobin: ≥ 12.5 g/dL (female), ≥ 13.0 g/dL (male)
   ├── Donation Interval: 56-day minimum since last donation
   ├── Medical Conditions:
   │   ├── Disqualifying: Heart Disease, HIV, Hepatitis, Cancer → INELIGIBLE
   │   └── Reviewable: Diabetes, High BP, Thyroid, Asthma → NEEDS REVIEW
   ├── Recent Surgery: 6-12 month deferral
   └── Recent Travel: Risk area deferral

4. Results sent to Claude AI for professional medical assessment

5. Response returned to frontend:
   {
     eligible: true/false,
     status: "eligible" | "not-eligible",
     summary: "...",
     reasons: [{ criterion, pass, message }],
     nextDonationDate: "...",
     aiAnalysis: "Claude's assessment"
   }

6. Frontend renders:
   ├── Eligibility card with ✅/❌ per criterion
   ├── AI assessment text
   ├── Donor profile card (if registered)
   └── Updates donors table
```

#### API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/donors` | Fetch all registered donors |
| `POST` | `/api/donors` | Register a new donor |
| `DELETE` | `/api/donors/:id` | Remove a donor |
| `POST` | `/api/check-eligibility` | AI-powered eligibility screening |

---

### 5.3 🩸 Inventory

**Route:** `/inventory` → `views/inventory.html`
**Styles:** `style.css` + `inventory.css`
**Scripts:** `main.js` + `inventory.js` + Chart.js (CDN)

#### Purpose

Real-time blood stock management with visual dashboards, Chart.js analytics, AI-powered predictions, and quick action buttons.

#### UI Components

| Component | Description |
|-----------|-------------|
| **Stats Row** | 5 cards: Total Units (195), Critical Types, Adequate Types, Types Tracked (8), Low Stock Types |
| **Blood Group Cards** | 8 cards (one per blood type) with progress bars, +/- buttons, color-coded status |
| **AI Inventory Agent** | "Analyze" button triggers comprehensive AI inventory analysis |
| **Quick Actions** | 4 buttons (O−, O+, A+, B+) for rapid unit requests |
| **Critical Alert Box** | Auto-shows when stock levels are dangerously low |
| **Bar Chart** | Current stock levels by blood group |
| **Line Chart** | 30-day inventory trends |
| **Pie Chart** | Usage distribution across blood types |
| **History Table** | Filterable by blood group and date range, shows 10 recent transactions |
| **Add/Update Modal** | Form for blood bank, blood group, operation (add/remove), units, dates, notes |
| **Request Units Modal** | Quick request form with blood group, units, hospital, urgency |
| **AI Chat** | Inventory-specific chat for optimization questions |

#### Blood Group Card Color Coding

| Stock Level | Color | Label | Threshold |
|-------------|-------|-------|-----------|
| Critical | 🔴 Red | ⚠ Critical | < 10 units |
| Low | 🟠 Orange | ⚡ Low | 10-19 units |
| Normal | 🟢 Green | ✓ Normal | 20-39 units |
| Well Stocked | 🔵 Blue | ★ Well Stocked | ≥ 40 units |

#### AI Inventory Analysis (POST /api/inventory-analysis)

When the user clicks "Analyze", the backend:

1. Computes analytics from current inventory + transaction history
2. Identifies critical types (< 10 units), low types (10-20), adequate types (> 20)
3. Calculates daily usage rate from history
4. Maps eligible donors per blood type
5. Sends all data to Claude AI with a detailed prompt
6. Returns structured response:
   - 🚨 Critical Alerts — Types needing immediate replenishment
   - 📊 Stock Assessment — Status of each blood type
   - 📉 7-Day Shortage Predictions — Which types may run out
   - 📞 Donor Outreach Priority — Which groups to contact first
   - 💡 Optimization Recommendations — 3 actionable improvements

#### API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/inventory` | Fetch current stock levels |
| `PUT` | `/api/inventory/:type` | Update units for a blood type |
| `GET` | `/api/inventory/history` | Fetch transaction history |
| `POST` | `/api/inventory/transaction` | Record a new transaction |
| `POST` | `/api/inventory-analysis` | AI-powered inventory analysis |

---

### 5.4 🚨 Emergency SOS

**Route:** `/emergency` → `views/emergency.html`
**Styles:** `style.css` + `emergency.css`
**Scripts:** `main.js` + `emergency.js`

#### Purpose

Submit urgent blood requests and receive AI-generated emergency response strategies including donor SOS messages, action plans, and alternative blood group recommendations.

#### UI Components

| Component | Description |
|-----------|-------------|
| **Stats Row** | 4 cards: Active Emergencies, Searching Donors, Fulfilled, Donors Contacted |
| **Emergency Form** | 4 sections: Patient & Hospital → Contact → Location → Urgency Level |
| **Urgency Selector** | 3 visual radio cards: 🔴 CRITICAL (< 2hrs), 🟠 HIGH (today), 🟡 MEDIUM (2 days) |
| **AI Response Agent** | Displays full emergency strategy after form submission |
| **Live Emergency Alerts** | Real-time alert cards for active emergencies |
| **Emergency Response Map** | Placeholder for donor/hospital location visualization |
| **Live Tracker** | Grid of all emergency cards with status, urgency, and "Mark Resolved" button |
| **AI Chat** | Emergency-specific advisor for protocols and strategies |

#### Emergency Response Flow

```
1. User submits emergency form (patient, hospital, blood type,
   units, urgency, contact, location)

2. POST /api/emergency-response

3. Backend:
   ├── Checks inventory for requested blood type
   ├── Finds compatible donors using COMPAT_MAP
   ├── Identifies exact-match vs compatible donors
   ├── Calculates compatible stock across all blood types
   ├── Auto-creates emergency record in data store
   └── Sends everything to Claude AI

4. Claude AI generates:
   ├── 🚨 IMMEDIATE ACTION PLAN — Step-by-step protocol
   ├── 📱 DONOR SOS MESSAGE — Ready-to-send SMS template
   ├── ⏱ ESTIMATED RESPONSE TIME — Based on urgency
   ├── 🔄 ALTERNATIVE BLOOD GROUPS — If primary insufficient
   ├── 🏥 NEARBY BLOOD BANKS — Location-based recommendations
   └── ⚠ CRITICAL NOTES — Medical considerations

5. Response includes:
   {
     emergencyId: 4,
     response: "AI strategy text",
     contactedDonors: [...],
     inventoryAvailable: 20,
     compatibleStock: { "O-": 20, ... },
     totalCompatibleDonors: 5,
     estimatedResponseTime: "15-30 minutes",
     alternatives: ["O+", "A-", ...]
   }
```

#### Estimated Response Times

| Urgency | Response Time | Description |
|---------|---------------|-------------|
| Critical | 15-30 minutes | Surgery in < 2 hours |
| High | 1-3 hours | Needed within today |
| Medium | 6-12 hours | Needed within 2 days |

#### API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/api/emergency-response` | Submit emergency + get AI strategy |
| `GET` | `/api/emergencies` | Fetch all emergency requests |
| `POST` | `/api/emergencies` | Create emergency (CRUD) |
| `PUT` | `/api/emergencies/:id/resolve` | Mark emergency as fulfilled |

---

### 5.5 🔗 AI Matching

**Route:** `/matching` → `views/matching.html`
**Styles:** `style.css` + `matching.css`
**Scripts:** `main.js` + `matching.js`

#### Purpose

Find the best donor-patient matches using an AI scoring algorithm and comprehensive blood compatibility analysis.

#### UI Components

| Component | Description |
|-----------|-------------|
| **Patient Form** | Patient name, age, hospital, doctor, blood group, units, procedure, date/time, urgency, special requirements |
| **Match Results** | Ranked donor cards with match score, acceptance likelihood, contact info |
| **Compatibility Matrix** | Interactive 8×8 grid showing donor→recipient compatibility |
| **Compatible Donors Table** | Available donors with blood badge, score, history, quick-contact links |
| **AI Chat** | Blood compatibility and cross-matching questions |

#### Donor Scoring Algorithm

When a match request is submitted (`POST /api/match-donors`), each eligible donor is scored on a 0-99 scale:

| Factor | Points | Criteria |
|--------|--------|----------|
| **Blood Type Match** | +25 (exact) / +10 (compatible) | Exact type gets highest priority |
| **Days Since Last Donation** | +15 (> 90 days) / +8 (> 60) / +2 (recent) | Longer recovery = better candidate |
| **Donation Experience** | +10 (≥ 10 donations) / +6 (≥ 5) / +2 (new) | Experienced donors preferred |
| **Availability** | +5 | Currently marked as available |
| **Base Score** | 50 | Starting baseline |

Acceptance likelihood: **High** (≥ 85), **Medium** (≥ 65), **Low** (< 65)

#### Blood Type Compatibility Map (COMPAT_MAP)

```
Patient Needs → Can Receive From:
─────────────────────────────────
A+  → A+, A-, O+, O-
A-  → A-, O-
B+  → B+, B-, O+, O-
B-  → B-, O-
AB+ → A+, A-, B+, B-, AB+, AB-, O+, O- (Universal Recipient)
AB- → A-, B-, AB-, O-
O+  → O+, O-
O-  → O- (Universal Donor only)
```

#### Claude AI Enhancement

After scoring, Claude AI provides:
1. **Match Analysis** — Assessment of donor availability vs. requirement
2. **Top Donor Recommendations** — Why top 3 are best suited
3. **Outreach Message** — Ready-to-send SMS template
4. **Acceptance Prediction** — Likelihood each top donor will respond
5. **Alternatives** — Compatible types if primary is insufficient
6. **Clinical Notes** — Medical considerations for the procedure

#### API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/api/match-donors` | Full AI-powered matching with scoring |
| `POST` | `/api/ai/match` | Simple legacy match endpoint |

---

### 5.6 📅 Appointments

**Route:** `/appointment` → `views/appointment.html`
**Styles:** `style.css` + `appointment.css`
**Scripts:** `main.js` + `appointment.js`

#### Purpose

Schedule, confirm, and manage blood donation appointments with AI-powered guidance including pre-donation instructions and post-donation care.

#### UI Components

| Component | Description |
|-----------|-------------|
| **Stats Row** | Total Appointments, Confirmed, Pending, Completed |
| **Schedule Form** | Donor name/dropdown, date, time, center, donation type, notes |
| **AI Agent Panel** | Shows AI response with eligibility, available slots, prep instructions |
| **Appointments List** | Cards with date badge, donor info, status, Confirm/Cancel buttons |
| **AI Chat** | Scheduling and donation preparation questions |

#### Appointment Scheduling Flow

```
1. User fills form (donor, date, time, center, donation type)

2. POST /api/schedule-appointment

3. Backend:
   ├── Looks up donor in database (by ID or name)
   ├── Checks 56-day donation interval
   │   ├── If < 56 days → eligibility warning + next eligible date
   │   └── If ≥ 56 days → eligible ✅
   ├── Checks for time slot conflicts at same center
   ├── Creates appointment record (status: "pending")
   └── Sends to Claude AI

4. Claude AI generates:
   ├── 📋 ELIGIBILITY STATUS — Can this donor donate?
   ├── ⏰ BEST TIME SLOTS — Available alternatives
   ├── ✉️ CONFIRMATION MESSAGE — SMS template
   ├── 📝 PRE-DONATION INSTRUCTIONS — Preparation tips
   └── 🩹 POST-DONATION CARE — Recovery instructions

5. Appointment statuses: pending → confirmed → completed | cancelled
```

#### Donation Types

| Type | Duration | Description |
|------|----------|-------------|
| Whole Blood | 8-10 min (1hr total) | Standard blood donation |
| Platelets | 1.5-2.5 hours | Platelet apheresis |
| Plasma | 45-60 minutes | Plasma collection |

#### Available Centers

- City Blood Bank
- Red Cross Center
- Apollo Hospital Blood Bank
- Community Hospital
- St. Mary's Hospital

#### API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/api/schedule-appointment` | Schedule with AI guidance |
| `GET` | `/api/appointments` | Fetch all appointments |
| `POST` | `/api/appointments` | Create appointment (CRUD) |
| `PUT` | `/api/appointments/:id/confirm` | Confirm an appointment |
| `DELETE` | `/api/appointments/:id` | Cancel an appointment |

---

### 5.7 📈 Analytics

**Route:** `/analytics` → `views/analytics.html`
**Styles:** `style.css` + `analytics.css`
**Scripts:** `main.js` + `analytics.js` + Chart.js (CDN)

#### Purpose

Comprehensive data visualization and AI-generated insights across the entire platform, including report generation, leaderboards, and trend analysis.

#### UI Components

| Component | Description |
|-----------|-------------|
| **Metric Cards** | Lives Saved, Monthly Donations, Emergency Response Rate, Most Needed Type, Avg Response Time |
| **Report Generator** | Select type (Monthly/Inventory/Emergency/Donor) + date range → AI report |
| **Monthly Trends Chart** | Line chart of donation trends over 6 months |
| **Inventory Timeline** | 30-day area chart of total inventory units |
| **Blood Type Distribution** | Doughnut chart of donor blood types |
| **Age Group Distribution** | Bar chart of donor ages |
| **Emergency Fulfillment** | Pie chart of fulfilled vs. in-progress |
| **Donor Leaderboard** | Top 10 donors with Platinum/Gold/Silver/Bronze badges |
| **Top Cities** | Bar chart of donations by city |
| **AI Insights Panel** | Auto-generated insights, predictions, recommendations, trends |
| **AI Chat** | Analytics and forecasting questions |

#### Report Types (POST /api/generate-report)

| Type | Content Generated |
|------|-------------------|
| **Monthly** | Executive Summary, Key Metrics, Blood Group Analysis, Month-over-Month Comparison, Recommendations |
| **Inventory** | Stock Levels, Critical Alerts, Expiry Risk Assessment, Replenishment Plan, 7-Day Forecast |
| **Emergency** | Response Summary, Fulfillment Rate, Time Analysis, Resource Utilization, Improvements |
| **Donor** | Demographics, Top Contributors, Blood Type Distribution, Geographic Analysis, Retention, Growth Plan |

#### Analytics Metrics Computed (GET /api/analytics)

| Metric | Calculation |
|--------|-------------|
| Lives Saved | Total donations × 3 |
| Most Needed | Blood type with lowest stock |
| Avg Response Time | Mean of urgency-based estimates (critical=18min, high=35min, medium=52min) |
| Donor Leaderboard | Top 10 by donation count with badge tiers |
| Age Groups | 18-25, 26-35, 36-45, 46-55, 56-65 |
| Monthly Trends | Simulated with random variation + growth factor |
| Inventory Timeline | 30-day simulated stock levels around current total |

#### Leaderboard Badges

| Badge | Requirement |
|-------|-------------|
| 🏆 Platinum | ≥ 15 donations |
| 🥇 Gold | ≥ 10 donations |
| 🥈 Silver | ≥ 5 donations |
| 🥉 Bronze | < 5 donations |

#### API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/analytics` | Full analytics dashboard data + AI insights |
| `POST` | `/api/generate-report` | AI-generated detailed report |
| `POST` | `/api/ai/analytics` | Legacy AI analytics endpoint |

---

### 5.8 🏥 Network

**Route:** `/network` → `views/network.html`
**Styles:** `style.css` + `network.css`
**Scripts:** `main.js` + `network.js`

#### Purpose

Inter-organization integration hub with 4 tabs: partner management, demand forecasting, AI decision engine for smart blood bank selection, and inter-org blood transfer management.

#### Tab 1 — Partners

Displays all 8 partner organizations (hospitals, blood banks, NGOs) as detailed cards.

**Each card shows:**
- Organization name and type badge (Hospital / Blood Bank / Private Org)
- City and address
- Inventory summary across all 8 blood types
- Fulfillment rate (%)
- Average response time (minutes)
- Partnership tier (Premium / Standard / Basic)
- Operating hours
- Specializations (Whole Blood, Platelets, Plasma, Cryoprecipitate, Rare Types)

**Pre-seeded Organizations:**

| # | Name | Type | City | Fulfillment | Response | Tier |
|---|------|------|------|-------------|----------|------|
| 1 | City Central Blood Bank | Blood Bank | Mumbai | 94% | 22 min | Premium |
| 2 | Red Cross Center | Blood Bank | Chennai | 88% | 30 min | Standard |
| 3 | Apollo Hospital Blood Bank | Hospital | Hyderabad | 91% | 18 min | Premium |
| 4 | LifeBlood Foundation | Private Org | Bangalore | 82% | 35 min | Standard |
| 5 | St. Mary's Hospital | Hospital | Kochi | 86% | 25 min | Premium |
| 6 | Community Hospital | Hospital | Delhi | 90% | 20 min | Premium |
| 7 | BloodConnect NGO | Private Org | Pune | 78% | 40 min | Basic |
| 8 | AIIMS Blood Centre | Hospital | Delhi | 97% | 12 min | Premium |

#### Tab 2 — Demand Forecast

Select a forecast period (3/7/14/30 days) → `POST /api/demand-forecast`

**Forecasting Algorithm:**

For each blood type, the system calculates:

```
Predicted Daily Demand = avgDailyUsage × seasonalFactor × emergencyFactor × populationFactor

Where:
├── avgDailyUsage = totalUsed / transactionCount (from history)
├── seasonalFactor = 1.2 (weekdays) or 0.85 (weekends)
├── emergencyFactor = 1 + (activeEmergencies × 0.15)
└── populationFactor = weighted by blood type prevalence:
    O+ = 1.35 (most common)
    A+ = 1.25
    B+ = 1.20
    O- = 1.10
    A- = 0.90
    AB+ = 0.85
    B- = 0.80
    AB- = 0.65 (rarest)
```

**Output includes:**
- **Risk Cards** — Color-coded per blood type (Critical/High/Moderate/Low)
- **Daily Forecast Table** — Day-by-day projected stock levels
- **Days Until Shortage** — Per blood type
- **Recommended Restock** — Quantity = predictedDemand + 7-day safety buffer - currentStock
- **Network Availability** — Total stock across all partner organizations
- **AI Analysis** — Claude provides shortage alerts, demand patterns, restocking priority, network redistribution plan, collection drive suggestions

**Risk Level Thresholds:**

| Level | Days to Shortage | Color |
|-------|------------------|-------|
| Critical | ≤ 2 days | 🔴 Red |
| High | ≤ 5 days | 🟠 Orange |
| Moderate | ≤ 10 days | 🟡 Yellow |
| Low | > 10 days | 🟢 Green |

#### Tab 3 — AI Decision Engine

The crown jewel of the platform. Input a blood requirement and the AI Decision Engine selects the **best blood bank** using a multi-criteria scoring algorithm.

**Input:** Blood type, units, urgency, city, hospital, procedure

**7-Criteria Scoring Algorithm (POST /api/ai-decision):**

| # | Criterion | Max Points | How it's Scored |
|---|-----------|------------|-----------------|
| 1 | **Stock Availability** | 30 | Full stock = 30, partial = proportional to 20, none = 0 |
| 2 | **Fulfillment Rate** | 20 | Organization's historical success rate ÷ 5 |
| 3 | **Response Time** | 20 | ≤15min = 20, ≤25min = 16, ≤35min = 12, ≤45min = 8, >45min = 4 |
| 4 | **Proximity** | 15 | Haversine distance: <10km = 15, <50km = 12, <100km = 9, <300km = 6, else = 3. Same city = 15 |
| 5 | **Partnership Tier** | 10 | Premium = 10, Standard = 6, Basic = 3 |
| 6 | **Operating Hours** | 5 | 24/7 = 5, limited = 3 |
| 7 | **Transfer History** | 5 | Bonus: min(5, successful past transfers count) |

**Urgency Bonus:** +5 points if urgency = "critical" AND response time ≤ 20 minutes

**Multi-Source Strategy:** If no single organization can fulfill the request:
1. Iterates through ranked organizations
2. Takes maximum available units from each
3. Combines into a multi-source plan with total sourced and shortfall

**Confidence Levels:**
- **High:** Score ≥ 80
- **Medium:** Score 60-79
- **Low:** Score < 60

**Claude AI Enhancement:** Provides a decisive recommendation with scoring rationale, logistics plan, backup plan, and risk assessment.

#### Tab 4 — Transfers

Manages inter-organization blood transfers.

**Each transfer shows:**
- Source organization → Destination organization
- Blood type and units
- Urgency level
- Status: Pending → In Transit → Completed
- Request date and completion date
- Notes

**Pre-seeded Transfers:**

| From | To | Type | Units | Status |
|------|----|------|-------|--------|
| City Central → Apollo Hospital | O- | 5 | Completed |
| AIIMS → Community Hospital | AB- | 3 | In Transit |
| Red Cross → St. Mary's | B+ | 10 | Pending |
| LifeBlood → BloodConnect NGO | A+ | 8 | Completed |
| Community Hospital → Red Cross | O+ | 15 | Completed |

#### API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `GET` | `/api/organizations` | List all partner organizations |
| `POST` | `/api/organizations` | Register new partner |
| `PUT` | `/api/organizations/:id/inventory` | Update org inventory |
| `GET` | `/api/transfers` | List all transfers |
| `POST` | `/api/transfers` | Create new transfer |
| `PUT` | `/api/transfers/:id/status` | Update transfer status |
| `GET` | `/api/network/inventory` | Aggregated network-wide inventory |
| `POST` | `/api/demand-forecast` | Predictive demand forecasting |
| `POST` | `/api/ai-decision` | AI decision engine for bank selection |

---

## 6. Shared Features

These features are present across all dashboard pages (every page except the landing page).

### Page Loader

A blood-drop SVG spinner animation that appears on page load and auto-hides after 400ms (or max 1.5s timeout). Injected dynamically by `injectPageLoader()` in `main.js`.

### SOS Floating Action Button

A red "SOS" button fixed to the bottom-right corner of every page (except landing and emergency pages). Links to `/emergency` for quick emergency access.

### AI Chat Widget

Every dashboard page has a chat widget at the bottom. Messages are sent to `POST /api/ai/chat` which routes to Claude AI (or the local fallback). Features:
- User and bot message bubbles with avatars
- Loading spinner while AI responds
- Markdown-like formatting (bold, bullets, numbered lists)
- Enter key to send

### Live Clock

Top-right header shows current date and time in format: "Thu, Mar 26, 10:30 AM". Updates every 30 seconds via `setInterval`.

### Toast Notifications

Slide-in notifications from the right side with 4 types:
- ✓ **Success** (green)
- ✕ **Error** (red)
- ℹ **Info** (blue)
- ⚠ **Warning** (orange)

Auto-dismiss after 3.5 seconds with fade-out animation.

### Mobile Sidebar

Responsive sidebar with hamburger toggle button. Closes on outside click. All navigation links with emoji icons organized into 3 sections: Main, Operations, Intelligence.

### Modal System

Reusable modal overlays with:
- Focus trapping (first focusable element receives focus on open)
- Escape key to close
- Click outside to close
- Smooth CSS transitions

### Accessibility Features

- Skip-to-content links on every page
- ARIA roles (`navigation`, `main`, `status`, `alert`)
- ARIA labels on interactive elements
- Semantic HTML5 structure
- Keyboard-accessible modals and forms

---

## 7. API Endpoints Reference

### Core AI Endpoints

| Method | Endpoint | Description | Rate Limit |
|--------|----------|-------------|------------|
| `POST` | `/api/check-eligibility` | Donor eligibility screening | 20/min |
| `POST` | `/api/match-donors` | AI-powered donor matching | 20/min |
| `POST` | `/api/emergency-response` | Emergency SOS strategy | 20/min |
| `POST` | `/api/inventory-analysis` | Inventory prediction & alerts | 20/min |
| `POST` | `/api/generate-report` | Generate formatted reports | 20/min |
| `POST` | `/api/schedule-appointment` | Schedule with AI guidance | 20/min |
| `GET` | `/api/analytics` | Full analytics + AI insights | 20/min |

### Legacy AI Endpoints (backward compatibility)

| Method | Endpoint | Maps To |
|--------|----------|---------|
| `POST` | `/api/ai/chat` | Direct Claude AI chat |
| `POST` | `/api/ai/match` | Simple match analysis |
| `POST` | `/api/ai/eligibility` | → `/api/check-eligibility` |
| `POST` | `/api/ai/match-donors` | → `/api/match-donors` |
| `POST` | `/api/ai/inventory-predict` | Inventory prediction |
| `POST` | `/api/ai/emergency-sos` | → `/api/emergency-response` |
| `POST` | `/api/ai/analytics` | AI analytics insights |
| `POST` | `/api/ai/generate-report` | → `/api/generate-report` |
| `POST` | `/api/ai/appointment-agent` | Appointment AI agent |
| `GET` | `/api/analytics/dashboard` | → `/api/analytics` |

### CRUD Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/donors` | List all donors |
| `POST` | `/api/donors` | Create donor |
| `DELETE` | `/api/donors/:id` | Delete donor |
| `GET` | `/api/inventory` | Get stock levels |
| `PUT` | `/api/inventory/:type` | Update blood type units |
| `GET` | `/api/inventory/history` | Transaction history |
| `POST` | `/api/inventory/transaction` | Record transaction |
| `GET` | `/api/emergencies` | List emergencies |
| `POST` | `/api/emergencies` | Create emergency |
| `PUT` | `/api/emergencies/:id/status` | Update emergency status |
| `PUT` | `/api/emergencies/:id/resolve` | Mark as fulfilled |
| `GET` | `/api/appointments` | List appointments |
| `POST` | `/api/appointments` | Create appointment |
| `PUT` | `/api/appointments/:id/confirm` | Confirm appointment |
| `PUT` | `/api/appointments/:id/complete` | Mark completed |
| `PUT` | `/api/appointments/:id/reschedule` | Reschedule |
| `DELETE` | `/api/appointments/:id` | Cancel appointment |

### Network & Decision Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/organizations` | List partner organizations |
| `GET` | `/api/organizations/:id` | Get single organization |
| `POST` | `/api/organizations` | Register new partner |
| `PUT` | `/api/organizations/:id/inventory` | Update org inventory |
| `GET` | `/api/transfers` | List transfers |
| `POST` | `/api/transfers` | Create transfer request |
| `PUT` | `/api/transfers/:id/status` | Update transfer status |
| `GET` | `/api/network/inventory` | Aggregated network inventory |
| `POST` | `/api/demand-forecast` | Predictive demand forecast |
| `POST` | `/api/ai-decision` | AI decision engine |

---

## 8. Data Models

### Donor

```javascript
{
  id: 1,
  name: "Arjun Santhosh",
  bloodType: "O+",
  age: 28,
  gender: "Male",
  weight: 75,
  hemoglobin: 14.2,
  lastDonation: "2025-12-15",
  phone: "555-0101",
  email: "arjun@email.com",
  city: "Kochi",
  state: "Kerala",
  pincode: "682001",
  conditions: ["None"],
  available: true,
  eligible: true,
  eligibility: "eligible",    // "eligible" | "not-eligible" | "review"
  donations: 8,
  registeredAt: "2025-06-01T10:00:00Z"
}
```

### Blood Inventory

```javascript
{
  "A+":  { units: 45, lastUpdated: "2026-03-26T..." },
  "A-":  { units: 12, lastUpdated: "2026-03-26T..." },
  "B+":  { units: 38, lastUpdated: "2026-03-26T..." },
  "B-":  { units: 8,  lastUpdated: "2026-03-26T..." },
  "AB+": { units: 15, lastUpdated: "2026-03-26T..." },
  "AB-": { units: 5,  lastUpdated: "2026-03-26T..." },
  "O+":  { units: 52, lastUpdated: "2026-03-26T..." },
  "O-":  { units: 20, lastUpdated: "2026-03-26T..." }
}
```

### Emergency Request

```javascript
{
  id: 1,
  patientName: "Ramesh Kumar",
  bloodType: "O-",
  units: 5,
  hospital: "City General Hospital",
  urgency: "critical",           // "critical" | "high" | "medium"
  status: "searching",           // "searching" | "donor_found" | "fulfilled"
  contactName: "Dr. Anil Mehta",
  contactPhone: "555-9001",
  city: "Mumbai",
  address: "123 Marine Drive, Mumbai",
  patient: "Ramesh Kumar",
  donorsContacted: 4,
  donorsResponded: 1,
  createdAt: "2026-03-25T08:00:00Z"
}
```

### Appointment

```javascript
{
  id: 1,
  donorName: "Arjun Santhosh",
  donorId: 1,
  date: "2026-04-01",
  time: "09:00",
  center: "City Blood Bank",
  donationType: "whole_blood",   // "whole_blood" | "platelets" | "plasma"
  status: "confirmed",           // "pending" | "confirmed" | "completed" | "cancelled"
  notes: "",
  createdAt: "2026-03-20T10:00:00Z"
}
```

### Organization

```javascript
{
  id: 1,
  name: "City Central Blood Bank",
  type: "blood_bank",            // "blood_bank" | "hospital" | "private_org"
  city: "Mumbai",
  state: "Maharashtra",
  address: "45 Marine Drive, Mumbai",
  phone: "022-2200-1001",
  email: "admin@citybloodbank.org",
  lat: 18.9220,
  lng: 72.8347,
  inventory: { "A+": 60, "A-": 15, "B+": 45, ... },
  fulfillmentRate: 94,
  avgResponseMin: 22,
  specializations: ["Whole Blood", "Platelets", "Plasma"],
  operatingHours: "24/7",
  partnership: "premium",        // "premium" | "standard" | "basic"
  joinedAt: "2024-01-15T00:00:00Z"
}
```

### Transfer Request

```javascript
{
  id: 1,
  fromOrgId: 1,
  toOrgId: 3,
  bloodType: "O-",
  units: 5,
  urgency: "high",               // "critical" | "high" | "medium" | "low"
  status: "completed",           // "pending" | "in_transit" | "completed"
  requestedAt: "2026-03-20T08:00:00Z",
  completedAt: "2026-03-20T10:30:00Z",
  notes: "Emergency surgery requirement"
}
```

### Inventory History Record

```javascript
{
  id: 1,
  date: "2026-03-20T09:00:00Z",
  bloodType: "O+",
  unitsAdded: 15,
  unitsUsed: 0,
  currentStock: 52,
  bloodBank: "City Central Blood Bank",
  notes: "Regular collection drive"
}
```

---

## 9. AI Integration

### Claude AI Connection

The platform uses `askClaude()` as the central AI function:

```javascript
async function askClaude(prompt, systemMsg) {
    // 1. Check if API key is configured
    if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
        return generateLocalAIResponse(prompt);  // Use fallback
    }

    // 2. Call Claude API
    const message = await client.messages.create({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        system: systemMsg || defaultSystemPrompt,
        messages: [{ role: 'user', content: prompt }]
    });

    return message.content[0].text;
}
```

### System Prompt

> "You are Red Life Line AI — an expert assistant for blood bank management. Provide concise, medically accurate, helpful responses about blood donation, compatibility, inventory management, and emergency protocols. Use short paragraphs and bullet points when appropriate."

### Local Fallback (generateLocalAIResponse)

When the Claude API key is not configured or the API call fails, the system falls back to a keyword-based response generator that provides medically accurate information for:

| Keyword Triggers | Response Topic |
|------------------|---------------|
| `eligib`, `donate`, `donation` | Blood Donation Eligibility Assessment |
| `match`, `compatibility`, `compatible` | Blood Type Compatibility & Donor Ranking |
| `emergency`, `sos`, `urgent`, `critical` | Emergency Blood Request Protocol |
| `inventory`, `stock`, `supply`, `shortage` | Inventory Analysis & Predictions |
| `report`, `summary`, `monthly` | Blood Bank Operations Report |
| `appointment`, `schedule`, `booking` | Appointment Scheduling Guidance |
| `analytic`, `insight`, `trend` | AI-Generated Analytics Insights |
| (default) | General assistant capabilities overview |

### Rate Limiting

AI endpoints are protected with a stricter rate limiter:
- **AI Limit:** 20 requests per 1-minute window
- **Global Limit:** 300 requests per 15-minute window
- Applied to all `/api/ai/*`, `/api/check-eligibility`, `/api/match-donors`, `/api/emergency-response`, `/api/inventory-analysis`, `/api/generate-report`, `/api/schedule-appointment`, `/api/analytics`

---

## 10. Setup & Installation

### Prerequisites

- Node.js ≥ 18.0.0
- npm ≥ 9.0.0
- (Optional) Anthropic API key for Claude AI

### Installation Steps

```bash
# 1. Clone the repository
git clone https://github.com/ServerusSnape/Blood-bank.git
cd Blood-bank

# 2. Install dependencies
npm install

# 3. Create environment file
cp .env.example .env

# 4. (Optional) Add your Anthropic API key to .env
# ANTHROPIC_API_KEY=sk-ant-...

# 5. Start the server
npm start

# 6. Open in browser
# http://localhost:3000
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `ANTHROPIC_API_KEY` | `your_anthropic_api_key_here` | Claude AI API key (optional — falls back to local AI) |
| `CORS_ORIGIN` | `*` | Allowed CORS origins |
| `NODE_ENV` | `development` | Environment mode |

### Running in Production

```bash
NODE_ENV=production npm start
```

This enables:
- Combined morgan logging format
- 1-day static file caching
- Clean error messages (no stack traces)

---

## License

© 2026 Red Life Line. All rights reserved.

**Built with ❤️ by Arjun Santhosh**
**Powered by Claude AI**
