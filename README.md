# Christeena & Jettin — Luxury MERN Wedding Invitation & Heirloom Platform

A production-ready, full-stack MERN application for **Christeena & Jettin** designed around the **Warm Editorial Nuptial** luxury aesthetic inspired directly by the Google Stitch project `Wedding Invitation Website Design` (`projects/5689350337810826700`).

---

## 1. Overview & Key Features

- **Google Stitch Visual Direction:** Implements the Warm Editorial Nuptial design system featuring `#fcf9f4` Warm Alabaster, `#38312b` Espresso Charcoal, `#c5a880` Antique Champagne Gold, and `#768271` Soft Sage with `Playfair Display` and `Hanken Grotesk` typography.
- **3-Element Polaroid Hero Collage:** Natural overlapping collage featuring the couple's portrait, featured venue card, and location directions.
- **Dynamic 4-Phase Countdown:** Computes real-time days, hours, minutes, and seconds in `Asia/Kolkata`:
  1. *Before Nov 29, 2026, 6:00 PM IST:* Counts down to the Engagement at Bhagat Shree Garden.
  2. *Between Engagement end and Jan 24, 2027, 3:00 PM IST:* Automatically switches target to Holy Matrimony.
  3. *During Wedding window (Jan 24, 2027, 3:00 PM – 5:00 PM IST):* Displays exact status text **"Today is the Date"** (no negative countdown).
  4. *After Wedding:* Displays **"Today is the Date"** / celebration message.
- **Instant Google Calendar Synchronizations:** Generates valid, zero-friction calendar URLs for both Engagement and Wedding.
- **Cloudinary Image Ingestion & Moderation:**
  - Guests scan their personalized invitation QR code to sign in directly to the upload portal.
  - Only authenticated guests can upload photos (JPEG, PNG, WebP up to 10 MB); the API rejects anonymous uploads.
  - Streamed to Cloudinary with secure backend metadata storage in MongoDB.
  - Photos enter a private curation queue with status `pending`.
  - Only photos approved by an admin appear in the public gallery.
- **Admin-Editable Couple Photograph:** Changeable from the Admin Settings at any time via file upload, updating MongoDB without database recreation and deleting old assets safely.
- **Shared Wedding Background Music:** An admin can replace the site's music for every visitor by uploading an authorized MP3, M4A, WAV, OGG, or AAC track in Wedding Settings. Audio is stored in Cloudinary; playback starts automatically when the browser permits, with an on-page play/pause fallback.
- **Cinematic Film Strip & Bento Gallery:** 5-second auto-rotating film strip with pause/resume controls, event filter pills, and a full-screen details lightbox.
- **Guest Access & Table Place Card QR Codes:** Unique passcode login for guests, table assignments, and printable SVG/PNG QR codes.

---

## 2. Confirmed Wedding Information

| Event | Date & Time (Asia/Kolkata) | Venue | Verified Location |
| :--- | :--- | :--- | :--- |
| **Engagement** | 29 November 2026, 6:00 PM Onwards | Bhagat Shree Garden | *Bhagat Shree Garden (Dewas Road / Pending Pune confirmation)* |
| **Holy Matrimony** | 24 January 2027, 3:00 PM – 5:00 PM | St. George Orthodox Syrian Church | *Dattawadi, Akurdi, Pimpri-Chinchwad, Pune, Maharashtra 411035* |
| **Gala Reception** | 24 January 2027, 6:00 PM – 11:00 PM | Grand Reception Pavilion | *Dattawadi, Akurdi, Pune, Maharashtra 411035* |

---

## 3. Demo Credentials for Local Testing

| Role | Username / Email | Password / Passcode | Description |
| :--- | :--- | :--- | :--- |
| **Guest** | `demo.guest` | `GuestDemo2026!` | Guest portal access & upload viewing |
| **Admin** | `admin@example.com` | `AdminDemo2026!` | Moderation, couple photo update, settings |

*Note: These credentials are automatically initialized by the idempotent seed script `npm run seed:demo`.*

---

## 4. Repository Structure

```text
├── frontend/                     # React + Vite + Tailwind CSS + Framer Motion
│   ├── public/
│   ├── src/
│   │   ├── components/           # Navbar, Footer, PolaroidCollage, Countdown, BibleQuote, Upload, etc.
│   │   ├── context/              # AuthContext (JWT & session state)
│   │   ├── hooks/                # useCountdown (Asia/Kolkata event switcher)
│   │   ├── layouts/              # WeddingLayout, AdminLayout
│   │   ├── pages/                # Home, Story, Schedule, Gallery, Address, Login, GuestMyUploads
│   │   │   └── admin/            # Dashboard (Moderation Queue), Settings, Guests & QR
│   │   ├── services/             # Axios API client
│   │   ├── utils/                # Google Calendar generator
│   │   ├── App.jsx               # Client routes
│   │   ├── main.jsx              # React DOM entry
│   │   └── index.css             # Tailwind base & Stitch typography
│   ├── tailwind.config.js        # Stitch Warm Editorial Nuptial design tokens
│   ├── vite.config.js            # Vite config with backend proxy
│   └── vercel.json               # SPA routing rewrite for Vercel
│
├── backend/                      # Node.js + Express + Mongoose + Cloudinary
│   ├── config/                   # db.js, env.js, cloudinary.js
│   ├── controllers/              # wedding, event, memory, auth, admin controllers
│   ├── middleware/               # authMiddleware, uploadMiddleware, rateLimit, errorMiddleware
│   ├── models/                   # Wedding, Event, Guest, Memory, Quote, Admin
│   ├── routes/                   # API routes
│   ├── utils/                    # seedDemo.js, mockStore.js, asyncHandler.js
│   ├── tests/                    # countdown.test.js, api.test.js
│   ├── app.js                    # Express app configuration & middleware
│   ├── server.js                 # Server entrypoint with graceful shutdown
│   ├── render.yaml               # Render deployment blueprint
│   └── .env.example              # Documented backend environment variables
│
├── package.json                  # Root orchestration (concurrently)
└── README.md                     # Documentation
```

---

## 5. Quick Start (Local Development)

### Prerequisites
- Node.js v18+ (tested on v24.14.0)
- MongoDB (local daemon or MongoDB Atlas URI)

### 1. Installation
Install all root, backend, and frontend dependencies:
```bash
npm run install:all
```

### 2. Configure Environment
Backend (`backend/.env`):
```dotenv
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/wedding_platform
FRONTEND_URL=http://localhost:5173
JWT_SECRET=super_secret_jwt_key_wedding_2026_christeena_jettin
COOKIE_SECRET=super_secret_cookie_key_wedding_2026
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=AdminDemo2026!
GUEST_USERNAME=demo.guest
GUEST_PASSCODE=GuestDemo2026!
# Optional Cloudinary (Mock in-memory fallback runs automatically if omitted):
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Frontend (`frontend/.env`):
```dotenv
VITE_API_BASE_URL=/api
```

### 3. Seed Demo Data
Run the idempotent seed script to populate Christeena & Jettin's invitation, events, scripture quotes, demo accounts, and sample memories:
```bash
npm run seed:demo
```

### 4. Run Development Servers
Start both the backend API (port 5000) and Vite frontend (port 5173) concurrently:
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

---

## 6. How to Test Critical Flows

### 1. Run Automated Test Suite
Execute the backend unit & integration tests covering the 4-phase countdown rules, authentication, and moderation endpoints:
```bash
npm test
```
Result: **20/20 tests passing**.

### 2. Live Couple Photograph Replacement
1. Navigate to **[http://localhost:5173/admin/login](http://localhost:5173/admin/login)**.
2. Sign in with `admin@example.com` / `AdminDemo2026!`.
3. Click on the **Invitation Settings** tab.
4. Under **Featured Couple Photograph**, choose a new image file from your device.
5. Click **Save & Publish**.
6. Visit the public **Home Page**; the Polaroid collage displays your new couple photograph instantly.

### 3. Guest Memory Upload to Moderation Queue
1. In the Admin Portal, open **Guest Invitations & QR Codes** and generate that guest's personalized QR code.
2. Scan the QR code with the guest's phone. It signs the guest in and opens the upload portal; the QR credential is valid for one year.
3. Select a photograph, choose an event, and click **Share This Memory**. Uploads require an active guest session and are attributed to the signed-in guest.
4. Log in to the Admin Dashboard (**`/admin/dashboard`**).
5. View the photo in the **Pending Review** queue. Click **Approve & Publish**.
6. Visit **`/gallery`**; the photo is now live in the **Cinematic Film Strip** and the **Guestbook & Keepsake Album** grid.

### 4. Change the Website Music
1. Sign in to the Admin Portal and open **Wedding Settings & Asset Management**.
2. Under **Wedding Background Music**, choose an audio file you are authorized to use, set its title, and click **Save & Publish Music**.
3. The selected music is stored in Cloudinary and becomes the shared track on the public wedding site. Autoplay may be blocked by browser settings; visitors can use the on-page music control to start or pause playback.

---

## 7. Production Deployment Guide

### Frontend Deployment (Vercel)
1. Push this repository to GitHub.
2. Import the project into Vercel and set the Root Directory to `frontend`.
3. Framework Preset: **Vite**.
4. Set Environment Variable: `VITE_API_BASE_URL=https://your-backend.onrender.com/api`.
5. Deploy. The included `frontend/vercel.json` ensures client-side routing works for all routes (`/story`, `/schedule`, `/gallery`, `/admin`).

### Backend Deployment (Render)
1. In Render, create a new **Web Service** pointing to the `backend` directory.
2. Build Command: `npm install`.
3. Start Command: `npm start`.
4. Configure Environment Variables in Render:
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `FRONTEND_URL`: Your Vercel frontend URL
   - `JWT_SECRET`: Random 64-char string
   - `COOKIE_SECRET`: Random 64-char string
   - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
5. Render uses `render.yaml` for automatic provisioning.

---

## 8. License & Privacy Note
All guest uploads remain private to Christeena & Jettin's family archive until approved by an administrator. Built for personal wedding celebration and family archival use.
