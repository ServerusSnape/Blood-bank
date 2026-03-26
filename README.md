# 🩸 Red Life Line — AI-Powered Blood Donation Platform

An intelligent, full-stack blood bank management platform powered by **Claude AI**. Red Life Line connects donors, hospitals, blood banks, and private organizations in real-time to ensure no life is lost due to blood shortage.

![Node.js](https://img.shields.io/badge/Node.js-v24-green) ![Express](https://img.shields.io/badge/Express-4.21-blue) ![Claude AI](https://img.shields.io/badge/Claude_AI-Sonnet_4-orange) ![License](https://img.shields.io/badge/License-MIT-yellow)

---

## ✨ Features

### 🏥 Core Modules
- **Donor Registration & Management** — Register donors, check eligibility with AI, track donation history
- **Blood Inventory Dashboard** — Real-time stock levels, bar/line/pie charts, AI inventory agent
- **Emergency SOS Center** — Critical blood requests with AI-powered response strategies
- **AI Blood Matching** — Smart donor-patient matching with compatibility scoring
- **Appointment Scheduling** — Book donations with AI pre/post-donation instructions
- **Analytics & Insights** — AI-generated insights, leaderboard, trends, demographic analysis

### 🆕 Advanced Features
- **🏥 Network & Integration** — Connect hospitals, blood banks, and private organizations into a unified partner network with shared inventory visibility
- **📉 Predictive Analytics & Demand Forecasting** — AI-powered shortage prediction, daily demand projections, risk assessment per blood type, and smart restocking recommendations
- **🧠 AI Decision Engine** — Intelligent blood bank selection that scores organizations on **stock availability, proximity, response time, fulfillment rate, partnership tier, and transfer history** to recommend the optimal source

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3, JavaScript (Vanilla), Chart.js 4.4 |
| **Backend** | Node.js, Express 4.21 |
| **AI** | Anthropic Claude API (claude-sonnet-4-20250514) |
| **Fonts** | Google Fonts (Poppins + Inter) |
| **Security** | CORS, Rate Limiting, Helmet-ready |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) v18+ installed
- (Optional) [Anthropic API Key](https://console.anthropic.com/) for AI features

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/red-life-line.git
cd red-life-line

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env and add your Anthropic API key (optional — app works without it)

# Start the server
npm start
```

### Environment Variables

Create a `.env` file in the root directory:

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
PORT=3000
```

> **Note:** The app works fully without an API key — it uses an intelligent local fallback for all AI features.

---

## 📁 Project Structure

```
bloodconnect/
├── server/
│   ├── app.js              # Express server, middleware, data stores
│   └── routes.js           # All API routes (1200+ lines)
├── views/
│   ├── index.html          # Landing page
│   ├── donor.html          # Donor management
│   ├── inventory.html      # Blood inventory dashboard
│   ├── emergency.html      # Emergency SOS center
│   ├── matching.html       # AI blood matching
│   ├── appointment.html    # Appointment scheduling
│   ├── analytics.html      # Analytics & insights
│   └── network.html        # Network & AI Decision Engine
├── public/
│   ├── css/                # Page-specific stylesheets (9 files)
│   ├── js/                 # Page-specific scripts (8 files)
│   └── images/             # SVG favicon
├── .env                    # Environment variables (not committed)
├── .gitignore
├── package.json
└── README.md
```

---

## 🔌 API Endpoints

### AI-Powered Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/check-eligibility` | AI donor eligibility screening |
| POST | `/api/match-donors` | Smart donor-patient matching |
| POST | `/api/emergency-response` | Emergency SOS AI strategy |
| POST | `/api/inventory-analysis` | AI inventory analysis |
| POST | `/api/generate-report` | AI report generation |
| POST | `/api/schedule-appointment` | AI appointment scheduling |
| GET | `/api/analytics` | Aggregated analytics + AI insights |
| POST | `/api/demand-forecast` | Predictive demand forecasting |
| POST | `/api/ai-decision` | AI Decision Engine — smart blood bank selection |

### Network & Integration
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/organizations` | List all partner organizations |
| POST | `/api/organizations` | Register new partner |
| GET | `/api/network/inventory` | Network-wide aggregated inventory |
| GET/POST | `/api/transfers` | Inter-organization blood transfers |

### CRUD Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST/DELETE | `/api/donors` | Donor management |
| GET/PUT | `/api/inventory` | Inventory management |
| GET/POST | `/api/emergencies` | Emergency requests |
| GET/POST | `/api/appointments` | Appointment management |

---

## 🧠 AI Decision Engine

The decision engine scores every partner organization on **7 weighted criteria**:

| Criteria | Max Points | Description |
|----------|-----------|-------------|
| Stock Availability | 30 | Can the org fulfill the full request? |
| Fulfillment Rate | 20 | Historical success rate |
| Response Time | 20 | Average minutes to respond |
| Proximity | 15 | Distance to patient (Haversine) |
| Partnership Tier | 10 | Premium / Standard / Basic |
| Operating Hours | 5 | 24/7 availability bonus |
| Transfer History | 5 | Successful past transfers |

If no single organization can fulfill a request, the engine automatically creates a **multi-source strategy** coordinating multiple organizations.

---

## 📸 Pages

| Page | Description |
|------|-------------|
| 🏠 **Landing** | Hero section, counters, feature cards, CTA |
| 👥 **Donors** | Registration form, eligibility checker, donor table |
| 🩸 **Inventory** | Blood cards, charts, AI agent, history table |
| 🚨 **Emergency** | SOS form, active emergencies, AI response |
| 🔗 **Matching** | Compatibility matrix, AI matching, donor ranking |
| 📅 **Appointments** | Scheduling, calendar view, AI instructions |
| 📈 **Analytics** | Charts, leaderboard, AI insights, trends |
| 🏥 **Network** | Partner grid, demand forecast, AI decision engine, transfers |

---

## 👨‍💻 Author

**Arjun Santhosh**

---

## 📄 License

This project is licensed under the MIT License.
