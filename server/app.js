/* ═══════════════════════════════════════════════════════════════════
   Red Life Line — Express Server
   AI-Powered Blood Donation Management Platform
   ═══════════════════════════════════════════════════════════════════ */

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');
const path       = require('path');
const routes     = require('./routes');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── CORS ────────────────────────────────────────────────────────────
app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// ── Body Parsers ────────────────────────────────────────────────────
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// ── Request Logging (morgan) ────────────────────────────────────────
// Custom token: response time coloured by duration
morgan.token('status-color', (req, res) => {
    const s = res.statusCode;
    if (s >= 500) return `\x1b[31m${s}\x1b[0m`;      // red
    if (s >= 400) return `\x1b[33m${s}\x1b[0m`;      // yellow
    if (s >= 300) return `\x1b[36m${s}\x1b[0m`;      // cyan
    return `\x1b[32m${s}\x1b[0m`;                     // green
});

const logFormat = process.env.NODE_ENV === 'production'
    ? 'combined'
    : ':method :url :status-color :response-time ms - :res[content-length]';

app.use(morgan(logFormat, {
    skip: (req) => req.url === '/favicon.ico'   // skip noisy favicon requests
}));

// ── Global Rate Limiter ─────────────────────────────────────────────
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,   // 15 minutes
    max: 300,                     // 300 requests per window
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Too many requests. Please try again later.' }
});
app.use(globalLimiter);

// ── Stricter AI-endpoint Rate Limiter ───────────────────────────────
const aiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000,    // 1 minute
    max: 20,                      // 20 AI calls per minute
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'AI rate limit reached. Please wait before making more AI requests.' }
});
app.use('/api/ai', aiLimiter);
app.use('/api/check-eligibility', aiLimiter);
app.use('/api/match-donors', aiLimiter);
app.use('/api/emergency-response', aiLimiter);
app.use('/api/inventory-analysis', aiLimiter);
app.use('/api/generate-report', aiLimiter);
app.use('/api/schedule-appointment', aiLimiter);
app.use('/api/analytics', aiLimiter);

// ── Static Files ────────────────────────────────────────────────────
app.use(express.static(path.join(__dirname, '..', 'public'), {
    maxAge: process.env.NODE_ENV === 'production' ? '1d' : 0
}));

// ── API Routes ──────────────────────────────────────────────────────
app.use('/api', routes);

// ── View Routes (HTML pages) ────────────────────────────────────────
const viewsDir = path.join(__dirname, '..', 'views');
const pages = ['donor', 'inventory', 'emergency', 'matching', 'analytics', 'appointment', 'network'];

app.get('/', (req, res) => res.sendFile(path.join(viewsDir, 'index.html')));
pages.forEach(page => {
    app.get(`/${page}`, (req, res) => res.sendFile(path.join(viewsDir, `${page}.html`)));
});

// ═══════════════════════════════════════════════════════════════════
// IN-MEMORY DATA STORES (Mock Data)
// ═══════════════════════════════════════════════════════════════════

// ── Partner Organizations (Hospitals, Blood Banks, Private Orgs) ──
global.organizations = [
    { id: 1, name: 'City Central Blood Bank', type: 'blood_bank', city: 'Mumbai', state: 'Maharashtra', address: '45 Marine Drive, Mumbai', phone: '022-2200-1001', email: 'admin@citybloodbank.org', lat: 18.9220, lng: 72.8347, inventory: { 'A+': 60, 'A-': 15, 'B+': 45, 'B-': 10, 'AB+': 20, 'AB-': 8, 'O+': 70, 'O-': 25 }, fulfillmentRate: 94, avgResponseMin: 22, specializations: ['Whole Blood', 'Platelets', 'Plasma'], operatingHours: '24/7', partnership: 'premium', joinedAt: '2024-01-15T00:00:00Z' },
    { id: 2, name: 'Red Cross Center', type: 'blood_bank', city: 'Chennai', state: 'Tamil Nadu', address: '12 Anna Nagar, Chennai', phone: '044-2800-2002', email: 'ops@redcross-chennai.org', lat: 13.0827, lng: 80.2707, inventory: { 'A+': 35, 'A-': 8, 'B+': 30, 'B-': 5, 'AB+': 12, 'AB-': 3, 'O+': 50, 'O-': 18 }, fulfillmentRate: 88, avgResponseMin: 30, specializations: ['Whole Blood', 'Platelets'], operatingHours: '06:00-22:00', partnership: 'standard', joinedAt: '2024-03-10T00:00:00Z' },
    { id: 3, name: 'Apollo Hospital Blood Bank', type: 'hospital', city: 'Hyderabad', state: 'Telangana', address: '78 Jubilee Hills, Hyderabad', phone: '040-2300-3003', email: 'bloodbank@apollo-hyd.com', lat: 17.3850, lng: 78.4867, inventory: { 'A+': 40, 'A-': 10, 'B+': 35, 'B-': 7, 'AB+': 15, 'AB-': 4, 'O+': 55, 'O-': 20 }, fulfillmentRate: 91, avgResponseMin: 18, specializations: ['Whole Blood', 'Platelets', 'Plasma', 'Cryoprecipitate'], operatingHours: '24/7', partnership: 'premium', joinedAt: '2024-02-20T00:00:00Z' },
    { id: 4, name: 'LifeBlood Foundation', type: 'private_org', city: 'Bangalore', state: 'Karnataka', address: '200 MG Road, Bangalore', phone: '080-4100-4004', email: 'connect@lifeblood.org', lat: 12.9716, lng: 77.5946, inventory: { 'A+': 25, 'A-': 6, 'B+': 20, 'B-': 4, 'AB+': 8, 'AB-': 2, 'O+': 35, 'O-': 12 }, fulfillmentRate: 82, avgResponseMin: 35, specializations: ['Whole Blood', 'Rare Blood Types'], operatingHours: '08:00-20:00', partnership: 'standard', joinedAt: '2024-06-01T00:00:00Z' },
    { id: 5, name: 'St. Mary\'s Hospital', type: 'hospital', city: 'Kochi', state: 'Kerala', address: '33 MG Road, Kochi', phone: '0484-2400-5005', email: 'blood@stmarys-kochi.in', lat: 9.9312, lng: 76.2673, inventory: { 'A+': 30, 'A-': 7, 'B+': 25, 'B-': 6, 'AB+': 10, 'AB-': 3, 'O+': 40, 'O-': 15 }, fulfillmentRate: 86, avgResponseMin: 25, specializations: ['Whole Blood', 'Platelets'], operatingHours: '24/7', partnership: 'premium', joinedAt: '2024-04-12T00:00:00Z' },
    { id: 6, name: 'Community Hospital', type: 'hospital', city: 'Delhi', state: 'Delhi', address: '90 Connaught Place, Delhi', phone: '011-2300-6006', email: 'bloodbank@community-delhi.org', lat: 28.6139, lng: 77.2090, inventory: { 'A+': 50, 'A-': 12, 'B+': 40, 'B-': 9, 'AB+': 18, 'AB-': 5, 'O+': 60, 'O-': 22 }, fulfillmentRate: 90, avgResponseMin: 20, specializations: ['Whole Blood', 'Plasma', 'Platelets'], operatingHours: '24/7', partnership: 'premium', joinedAt: '2024-01-28T00:00:00Z' },
    { id: 7, name: 'BloodConnect NGO', type: 'private_org', city: 'Pune', state: 'Maharashtra', address: '15 FC Road, Pune', phone: '020-2500-7007', email: 'info@bloodconnect-ngo.org', lat: 18.5204, lng: 73.8567, inventory: { 'A+': 18, 'A-': 4, 'B+': 15, 'B-': 3, 'AB+': 6, 'AB-': 2, 'O+': 22, 'O-': 8 }, fulfillmentRate: 78, avgResponseMin: 40, specializations: ['Whole Blood'], operatingHours: '09:00-18:00', partnership: 'basic', joinedAt: '2024-08-15T00:00:00Z' },
    { id: 8, name: 'AIIMS Blood Centre', type: 'hospital', city: 'Delhi', state: 'Delhi', address: 'AIIMS Campus, Ansari Nagar, Delhi', phone: '011-2600-8008', email: 'bloodcentre@aiims.edu', lat: 28.5672, lng: 77.2100, inventory: { 'A+': 80, 'A-': 20, 'B+': 65, 'B-': 15, 'AB+': 30, 'AB-': 10, 'O+': 90, 'O-': 35 }, fulfillmentRate: 97, avgResponseMin: 12, specializations: ['Whole Blood', 'Platelets', 'Plasma', 'Cryoprecipitate', 'Rare Blood Types'], operatingHours: '24/7', partnership: 'premium', joinedAt: '2024-01-05T00:00:00Z' }
];

// ── Inter-Organization Transfer Requests ──
global.transferRequests = [
    { id: 1, fromOrgId: 1, toOrgId: 3, bloodType: 'O-', units: 5, urgency: 'high', status: 'completed', requestedAt: '2026-03-20T08:00:00Z', completedAt: '2026-03-20T10:30:00Z', notes: 'Emergency surgery requirement' },
    { id: 2, fromOrgId: 8, toOrgId: 6, bloodType: 'AB-', units: 3, urgency: 'critical', status: 'in_transit', requestedAt: '2026-03-25T06:00:00Z', completedAt: null, notes: 'Critical shortage at Community Hospital' },
    { id: 3, fromOrgId: 2, toOrgId: 5, bloodType: 'B+', units: 10, urgency: 'medium', status: 'pending', requestedAt: '2026-03-25T09:00:00Z', completedAt: null, notes: 'Routine stock replenishment' },
    { id: 4, fromOrgId: 4, toOrgId: 7, bloodType: 'A+', units: 8, urgency: 'low', status: 'completed', requestedAt: '2026-03-18T14:00:00Z', completedAt: '2026-03-19T09:00:00Z', notes: 'Inter-org stock sharing' },
    { id: 5, fromOrgId: 6, toOrgId: 2, bloodType: 'O+', units: 15, urgency: 'medium', status: 'completed', requestedAt: '2026-03-15T10:00:00Z', completedAt: '2026-03-15T16:00:00Z', notes: 'Donation drive surplus redistribution' }
];

global.bloodInventory = {
    'A+':  { units: 45, lastUpdated: new Date().toISOString() },
    'A-':  { units: 12, lastUpdated: new Date().toISOString() },
    'B+':  { units: 38, lastUpdated: new Date().toISOString() },
    'B-':  { units: 8,  lastUpdated: new Date().toISOString() },
    'AB+': { units: 15, lastUpdated: new Date().toISOString() },
    'AB-': { units: 5,  lastUpdated: new Date().toISOString() },
    'O+':  { units: 52, lastUpdated: new Date().toISOString() },
    'O-':  { units: 20, lastUpdated: new Date().toISOString() }
};

global.donors = [
    { id: 1, name: 'Arjun Santhosh', bloodType: 'O+', age: 28, gender: 'Male', weight: 75, hemoglobin: 14.2, lastDonation: '2025-12-15', phone: '555-0101', email: 'arjun@email.com', city: 'Kochi', state: 'Kerala', pincode: '682001', conditions: ['None'], available: true, eligible: true, eligibility: 'eligible', donations: 8, registeredAt: '2025-06-01T10:00:00Z' },
    { id: 2, name: 'Priya Sharma', bloodType: 'A+', age: 32, gender: 'Female', weight: 62, hemoglobin: 13.1, lastDonation: '2026-01-20', phone: '555-0102', email: 'priya@email.com', city: 'Mumbai', state: 'Maharashtra', pincode: '400001', conditions: ['None'], available: true, eligible: true, eligibility: 'eligible', donations: 5, registeredAt: '2025-07-15T09:00:00Z' },
    { id: 3, name: 'Rahul Patel', bloodType: 'B+', age: 25, gender: 'Male', weight: 70, hemoglobin: 15.0, lastDonation: '2026-02-10', phone: '555-0103', email: 'rahul@email.com', city: 'Ahmedabad', state: 'Gujarat', pincode: '380001', conditions: ['None'], available: true, eligible: true, eligibility: 'eligible', donations: 3, registeredAt: '2025-08-20T14:00:00Z' },
    { id: 4, name: 'Sneha Reddy', bloodType: 'AB+', age: 30, gender: 'Female', weight: 58, hemoglobin: 12.8, lastDonation: '2025-11-05', phone: '555-0104', email: 'sneha@email.com', city: 'Hyderabad', state: 'Telangana', pincode: '500001', conditions: ['None'], available: true, eligible: true, eligibility: 'eligible', donations: 12, registeredAt: '2025-03-10T11:00:00Z' },
    { id: 5, name: 'Vikram Singh', bloodType: 'O-', age: 35, gender: 'Male', weight: 82, hemoglobin: 14.5, lastDonation: '2026-03-01', phone: '555-0105', email: 'vikram@email.com', city: 'Delhi', state: 'Delhi', pincode: '110001', conditions: ['High Blood Pressure'], available: true, eligible: false, eligibility: 'review', donations: 15, registeredAt: '2025-01-05T08:00:00Z' },
    { id: 6, name: 'Ananya Iyer', bloodType: 'A-', age: 27, gender: 'Female', weight: 55, hemoglobin: 13.5, lastDonation: '2025-10-22', phone: '555-0106', email: 'ananya@email.com', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', conditions: ['None'], available: true, eligible: true, eligibility: 'eligible', donations: 6, registeredAt: '2025-05-18T16:00:00Z' },
    { id: 7, name: 'Karthik Nair', bloodType: 'B-', age: 29, gender: 'Male', weight: 68, hemoglobin: 14.8, lastDonation: '2026-01-08', phone: '555-0107', email: 'karthik@email.com', city: 'Bangalore', state: 'Karnataka', pincode: '560001', conditions: ['None'], available: true, eligible: true, eligibility: 'eligible', donations: 4, registeredAt: '2025-09-01T12:00:00Z' },
    { id: 8, name: 'Meera Joshi', bloodType: 'AB-', age: 31, gender: 'Female', weight: 60, hemoglobin: 13.0, lastDonation: '2025-09-15', phone: '555-0108', email: 'meera@email.com', city: 'Pune', state: 'Maharashtra', pincode: '411001', conditions: ['None'], available: true, eligible: true, eligibility: 'eligible', donations: 9, registeredAt: '2025-04-22T13:00:00Z' }
];

global.appointments = [
    { id: 1, donorName: 'Arjun Santhosh', donorId: 1, date: '2026-04-01', time: '09:00', center: 'City Blood Bank', donationType: 'whole_blood', status: 'confirmed', notes: '', createdAt: '2026-03-20T10:00:00Z' },
    { id: 2, donorName: 'Priya Sharma', donorId: 2, date: '2026-04-02', time: '11:00', center: 'Red Cross Center', donationType: 'platelets', status: 'pending', notes: 'First time platelet donation', createdAt: '2026-03-21T09:00:00Z' },
    { id: 3, donorName: 'Rahul Patel', donorId: 3, date: '2026-04-03', time: '13:00', center: 'Community Hospital', donationType: 'whole_blood', status: 'confirmed', notes: '', createdAt: '2026-03-22T14:00:00Z' },
    { id: 4, donorName: 'Sneha Reddy', donorId: 4, date: '2026-03-20', time: '09:00', center: 'Apollo Hospital Blood Bank', donationType: 'plasma', status: 'completed', notes: 'Routine plasma donation', createdAt: '2026-03-15T11:00:00Z' },
    { id: 5, donorName: 'Ananya Iyer', donorId: 6, date: '2026-03-22', time: '15:00', center: 'Red Cross Center', donationType: 'whole_blood', status: 'completed', notes: '', createdAt: '2026-03-18T16:00:00Z' },
    { id: 6, donorName: 'Karthik Nair', donorId: 7, date: '2026-04-05', time: '11:00', center: 'City Blood Bank', donationType: 'whole_blood', status: 'pending', notes: '', createdAt: '2026-03-24T12:00:00Z' },
    { id: 7, donorName: 'Meera Joshi', donorId: 8, date: '2026-03-18', time: '09:00', center: 'Community Hospital', donationType: 'platelets', status: 'cancelled', notes: 'Donor had cold symptoms', createdAt: '2026-03-14T13:00:00Z' }
];

global.emergencyRequests = [
    { id: 1, patientName: 'Ramesh Kumar', bloodType: 'O-', units: 5, hospital: 'City General Hospital', urgency: 'critical', status: 'searching', contactName: 'Dr. Anil Mehta', contactPhone: '555-9001', city: 'Mumbai', address: '123 Marine Drive, Mumbai', patient: 'Ramesh Kumar', donorsContacted: 4, donorsResponded: 1, createdAt: '2026-03-25T08:00:00Z' },
    { id: 2, patientName: 'Lakshmi Devi', bloodType: 'AB+', units: 3, hospital: 'St. Mary\'s Hospital', urgency: 'high', status: 'donor_found', contactName: 'Nurse Priya', contactPhone: '555-9002', city: 'Chennai', address: '45 Anna Nagar, Chennai', patient: 'Lakshmi Devi', donorsContacted: 2, donorsResponded: 2, createdAt: '2026-03-25T06:30:00Z' },
    { id: 3, patientName: 'Suresh Babu', bloodType: 'B+', units: 2, hospital: 'Apollo Hospital', urgency: 'medium', status: 'fulfilled', contactName: 'Dr. Kavitha', contactPhone: '555-9003', city: 'Hyderabad', address: '78 Jubilee Hills, Hyderabad', patient: 'Suresh Babu', donorsContacted: 3, donorsResponded: 3, createdAt: '2026-03-24T14:00:00Z' }
];

global.inventoryHistory = [
    { id: 1, date: '2026-03-20T09:00:00Z', bloodType: 'O+', unitsAdded: 15, unitsUsed: 0, currentStock: 52, bloodBank: 'City Central Blood Bank', notes: 'Regular collection drive' },
    { id: 2, date: '2026-03-19T14:30:00Z', bloodType: 'A+', unitsAdded: 0, unitsUsed: 5, currentStock: 45, bloodBank: 'Red Cross Center', notes: 'Surgery requirement' },
    { id: 3, date: '2026-03-18T11:00:00Z', bloodType: 'O-', unitsAdded: 10, unitsUsed: 0, currentStock: 20, bloodBank: 'Community Hospital', notes: 'Emergency replenishment' },
    { id: 4, date: '2026-03-17T16:00:00Z', bloodType: 'B+', unitsAdded: 8, unitsUsed: 0, currentStock: 38, bloodBank: 'City Central Blood Bank', notes: 'Donor walk-in' },
    { id: 5, date: '2026-03-16T10:00:00Z', bloodType: 'AB-', unitsAdded: 3, unitsUsed: 0, currentStock: 5, bloodBank: 'Red Cross Center', notes: 'Rare type collection' },
    { id: 6, date: '2026-03-15T08:30:00Z', bloodType: 'A-', unitsAdded: 0, unitsUsed: 2, currentStock: 12, bloodBank: 'St. Mary\'s Hospital', notes: 'Transfusion for patient' },
    { id: 7, date: '2026-03-14T13:00:00Z', bloodType: 'B-', unitsAdded: 5, unitsUsed: 0, currentStock: 8, bloodBank: 'Community Hospital', notes: 'Donor camp collection' },
    { id: 8, date: '2026-03-13T09:00:00Z', bloodType: 'AB+', unitsAdded: 0, unitsUsed: 3, currentStock: 15, bloodBank: 'City General Hospital', notes: 'Planned surgery' },
    { id: 9, date: '2026-03-12T15:00:00Z', bloodType: 'O+', unitsAdded: 20, unitsUsed: 0, currentStock: 52, bloodBank: 'City Central Blood Bank', notes: 'Mega donation camp' },
    { id: 10, date: '2026-03-11T10:30:00Z', bloodType: 'A+', unitsAdded: 12, unitsUsed: 0, currentStock: 50, bloodBank: 'Red Cross Center', notes: 'Regular collection' }
];

// ═══════════════════════════════════════════════════════════════════
// ERROR HANDLING MIDDLEWARE
// ═══════════════════════════════════════════════════════════════════

// 404 handler — unmatched routes
app.use((req, res) => {
    // If it's an API request, return JSON
    if (req.path.startsWith('/api')) {
        return res.status(404).json({
            error: 'Not Found',
            message: `Route ${req.method} ${req.path} does not exist`,
            timestamp: new Date().toISOString()
        });
    }
    // Otherwise redirect to home
    res.redirect('/');
});

// Global error handler
app.use((err, req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = process.env.NODE_ENV === 'production'
        ? 'Internal Server Error'
        : err.message || 'Something went wrong';

    console.error(`\x1b[31m[ERROR]\x1b[0m ${req.method} ${req.path} — ${err.message}`);
    if (process.env.NODE_ENV !== 'production') console.error(err.stack);

    res.status(status).json({
        error: true,
        message,
        ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
        timestamp: new Date().toISOString()
    });
});

// ── Start Server ────────────────────────────────────────────────────
app.listen(PORT, () => {
    console.log(`
  ╔══════════════════════════════════════════════════╗
  ║   ❤️  Red Life Line Server                       ║
  ║   🌐 http://localhost:${PORT}                      ║
  ║   📋 Morgan logging: enabled                     ║
  ║   🛡️  Rate limiting: 300/15min (20/min for AI)   ║
  ║   🤖 Claude AI: ${process.env.ANTHROPIC_API_KEY && process.env.ANTHROPIC_API_KEY !== 'your_anthropic_api_key_here' ? 'connected       ' : 'fallback mode   '}              ║
  ╚══════════════════════════════════════════════════╝
`);
});
