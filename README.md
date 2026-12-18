# Street Vendor Digital Registry and Support Portal

A full-stack web portal designed with an **iOS Liquid Glass on Obsidian & Orange** visual system. Street vendors can register digitally via OTP, track their application, download a QR-enabled Digital Vendor ID Card and Certificate of Vending (PDF), raise grievances, and check government scheme eligibility. Officers/admins review applications side-by-side, manage vendors, zones, and complaints, and broadcast announcements. Citizens can verify any vendor via QR or pay via UPI QR.

---

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Recharts, Leaflet + OpenStreetMap, jsPDF, SheetJS (`xlsx`), `jsqr`
- **Backend:** Node.js, Express, SQLite (`sql.js` — zero native build dependencies), JWT Auth, `bcryptjs`, Multer, `qrcode`
- **Languages (i18n):** English (`en`), Hindi (`hi`), Kannada (`kn`)

---

## Folder Structure

```text
├── package.json
├── README.md
├── .gitignore
├── server/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js                # Express app entry & auto-seed startup
│       ├── config.js               # Environment configuration
│       ├── db/
│       │   ├── database.js         # SQLite (sql.js) schema & query helpers
│       │   └── seed.js             # Seeds 35 vendors, 10 zones, 14 complaints, 6 schemes
│       ├── middleware/
│       │   ├── auth.js             # JWT verification & role-based access control
│       │   └── upload.js           # Multer photo/ID upload validation (5 MB max)
│       └── routes/
│           ├── auth.js             # Demo OTP login, admin login, /me
│           ├── vendors.js          # Multi-step registration, search/filter/export, approval
│           ├── verify.js           # Public QR verification + UPI QR generation
│           ├── complaints.js       # Vendor grievances & officer resolution
│           ├── schemes.js          # Government schemes + eligibility checker
│           ├── zones.js            # Vending/restricted/no-vending geo-zones
│           ├── notifications.js    # Vendor notification center
│           ├── announcements.js    # Admin broadcasts to all vendors
│           └── analytics.js        # Public stats & admin chart aggregations
└── client/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── index.css               # Liquid glass recipe, SVG lens & shimmer utilities
        ├── main.jsx
        ├── App.jsx                 # Animated routes & role-protected guards
        ├── i18n/translations.js    # EN / HI / KN translations
        ├── utils/
        │   ├── api.js              # Fetch client + asset URL resolver
        │   └── pdfExport.js        # Certificate PDF, ID Card PNG/PDF, Excel/PDF exports
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── LanguageContext.jsx
        │   └── ToastContext.jsx    # Spring pop-in glass toasts
        ├── components/
        │   ├── glass/              # LiquidBackground, GlassCard, GlassButton, GlassIconTile, GlassInput, GlassNav, GlassSkeleton, AnimatedNumber
        │   └── shared/             # DigitalIdCard (3D flip), StatusTimeline, ZoneMap, HelpChatbot
        └── pages/
            ├── LandingPage.jsx
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── VendorDashboardPage.jsx
            ├── VendorComplaintsPage.jsx
            ├── VendorSchemesPage.jsx
            ├── VerifyPage.jsx
            ├── ZonesPage.jsx
            ├── InfoPage.jsx
            ├── AdminDashboardPage.jsx
            ├── AdminApplicationsPage.jsx
            ├── AdminVendorsPage.jsx
            ├── AdminComplaintsPage.jsx
            ├── AdminZonesPage.jsx
            └── AdminAnnouncementsPage.jsx
```

---

## Setup & Run Instructions

### 1. Prerequisites
Install **Node.js (v18 or v20+)** and **npm**.

### 2. Configure Environment Files (Optional — safe defaults included)
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### 3. Install Dependencies
```bash
npm run install:all
```

### 4. Seed Demo Database
*(The server also auto-seeds on first boot if the database is empty. Run this anytime to reset demo data.)*
```bash
npm run seed
```

### 5. Run Backend & Frontend (Two Terminals)
Terminal 1 (API Server on `http://localhost:5000`):
```bash
npm run dev:server
```

Terminal 2 (Vite React Client on `http://localhost:5173`):
```bash
npm run dev:client
```

Open **http://localhost:5173** in your browser.

---

## Demo Login Credentials

### Vendor OTP Login (`/login`)
- **Approved Vendor:** Mobile `9876543210` (Ramesh Kumar — `SV-BLR-2026-0001`)
- **Under Review Vendor:** Mobile `9876543215` (Anitha Kumari)
- **New Vendor Registration:** Any valid 10-digit mobile starting with `6–9` (e.g. `9998887776`)
- **OTP:** Displayed directly on screen & in the server console in Demo Mode (or enter `123456`).

### Officer / Admin Login (`/login` → Officer / Admin tab)
- **Admin (TVC Commissioner):** `admin@vendorportal.gov.in` / `Admin@123`
- **Field Officer (Ward Inspector):** `officer@vendorportal.gov.in` / `Officer@123`
