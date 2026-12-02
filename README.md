# مركز شفاء الطبي — Shifaa Medical Center

A full-stack, bilingual (**Arabic RTL / English LTR**), bright-mode-only **Medical Clinic Appointment Booking & Management System** built with Next.js 15, TypeScript, Tailwind CSS v4, PostgreSQL, Prisma ORM, and Vitest.

### Live Demo
- **Patient Portal:** https://shifaa-clinic-demo.vercel.app
- **Admin & Reception Portal:** https://shifaa-clinic-demo.vercel.app/admin

---

## Screenshots

### Desktop
| Patient Home | Doctor Profile & Booking | Admin Portal |
|---|---|---|
| ![Home Desktop](docs/screenshots/home-desktop.png) | ![Booking Desktop](docs/screenshots/booking-desktop.png) | ![Admin Desktop](docs/screenshots/admin-desktop.png) |

### Mobile
| Home (Mobile) | Doctors Directory (Mobile) | Admin Portal (Mobile) |
|---|---|---|
| ![Home Mobile](docs/screenshots/home-mobile.png) | ![Doctors Mobile](docs/screenshots/doctors-mobile.png) | ![Admin Mobile](docs/screenshots/admin-mobile.png) |

---

## Tech Stack

- **Framework:** Next.js 15 (App Router, Turbopack)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + `lucide-react`
- **Database & ORM:** PostgreSQL + Prisma ORM
- **Validation & Security:** Zod, `bcryptjs`, `nodemailer` (with `DEMO_MODE` fallback), HMAC-SHA256 `HttpOnly` sessions, Same-Origin CSRF checks, and sliding-window rate limiting
- **Testing:** Vitest

---

## Key Features

### Patient Portal (`/`, `/doctors`, `/doctors/[slug]`, `/appointments`)
- **Zero-Friction Guest Booking:** Browse specialists, inspect fees (**New Visit** vs **Follow-up**), and book without creating an account.
- **Instant Bilingual Switching (`AR / EN`):** Native RTL (`Cairo` / `IBM Plex Sans Arabic`) and LTR (`Plus Jakarta Sans` / `Inter`) persisted via cookies across Server & Client components.
- **Smart Real-Time Time-Slot Engine:** Calendar highlights only the doctor's active working days, excludes blocked dates/days-off, filters past slots on the current day, and enforces database-level double-booking prevention via a transactional `activeSlotKey` unique lock (freed automatically upon cancellation).
- **Self-Service Lookup (`/appointments`):** Patients can inspect, **Reschedule**, or **Cancel** upcoming appointments using their **Booking Reference Code** (`SHF-2026-XXXX`) + **Mobile Number**.
- **Clinic Contact & Location:** Hotline click-to-call, WhatsApp direct link, email, Dokki clinic address, working hours, and Google Maps link driven by `.env`.

### Clinic Admin & Reception Dashboard (`/admin`)
- **2FA Email OTP Authentication (`/admin/login`):** Password checked via `bcryptjs` + 6-digit cryptographically random HMAC-signed OTP (5-minute TTL).
  - With `DEMO_MODE="true"` (default in `.env.example`), a 1-click **"Fill Demo Admin Credentials"** helper and on-screen OTP display let you sign in immediately without configuring SMTP.
  - Set `DEMO_MODE="false"` and configure `SMTP_*` variables to deliver real OTP emails via `nodemailer`.
- **Overview Dashboard (`/admin`):** Today's KPIs (Today's Appointments, Pending Confirmation, Checked-In, Completed Visits, Active Doctors) and Today's Schedule filterable by doctor.
- **Queue & Appointments (`/admin/appointments`):** Filter by date (`Today`, `Upcoming`, `All`, `Custom Date`), doctor, status, or search by patient/phone/code; 1-click status transitions (`Pending -> Confirmed -> Checked-In -> Completed`, `Cancelled`, `No-Show`), plus **Walk-in / Phone Booking**.
- **Doctors & Schedules (`/admin/doctors`):** Add/edit doctors, toggle active status, configure 7-day shift hours and slot durations (`15/20/30/45/60` min), and manage **Blocked Dates / Days Off**.
- **Specialties & Services (`/admin/specialties`):** Manage AR/EN medical specialties and clinic services.

---

## Local Setup Instructions

### 1. Environment Configuration
Copy `.env.example` to `.env` (already pre-configured for local demo):
```bash
cp .env.example .env
```

### 2. Start PostgreSQL (Automatic or External)
- **Zero-config local mode (default):** `.env` is already configured to use Prisma's built-in local PostgreSQL server (`shifaa` on port `51214`). Running `npm run dev` automatically starts the local PostgreSQL database if it isn't already running, then launches Next.js!
- **Docker / External PostgreSQL (optional):** If you prefer Docker or a standalone PostgreSQL server, run `docker compose up -d` and set `DATABASE_URL` in `.env` to `postgresql://postgres:postgres@localhost:5432/shifaa_clinic?schema=public`.

### 3. Install Dependencies & Initialize Database
```bash
npm install
npm run db:setup
```
`npm run db:setup` executes `prisma generate && prisma db push && tsx prisma/seed.ts`.

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

---

## Demo Seed Data & Credentials

### Staff Portal (`/admin/login`)
- **Admin:** `admin@shifaa-clinic.demo` / `ShifaaAdmin@2026`
- **Receptionist:** `reception@shifaa-clinic.demo` / `ShifaaReception@2026`
*(With `DEMO_MODE="true"`, the 6-digit 2FA OTP appears directly on the verification screen.)*

### Sample Patient Booking Codes (for `/appointments`)
| Booking Code | Patient Mobile | Doctor |
|---|---|---|
| `SHF-2026-1001` | `01001234567` | Dr. Tariq Al-Mansour (Internal Medicine) |
| `SHF-2026-1002` | `01112345678` | Dr. Tariq Al-Mansour (Internal Medicine) |
| `SHF-2026-1003` | `01223456789` | Dr. Salma Hassan (Pediatrics) |
| `SHF-2026-1004` | `01098765432` | Dr. Nadia Farouk (Dermatology) |

---

## Scripts

- `npm run dev` — Start Next.js 15 dev server with Turbopack
- `npm run build` — Generate Prisma client and run production build
- `npm run typecheck` — TypeScript strict check (`tsc --noEmit`)
- `npm run test` — Run Vitest unit tests (slot generation, double-booking prevention, Zod validation)
- `npm run db:setup` — Generate Prisma client, push schema, and seed demo data

---

## Deploying to Neon, GitHub & Vercel

### 1. Create & Seed the Neon Database
1. Create a PostgreSQL project in [Neon](https://neon.tech).
2. Copy both connection strings from the Neon dashboard:
   - **Pooled connection** (contains `-pooler` in the host) → `DATABASE_URL`
   - **Direct connection** (unpooled) → `DIRECT_URL`
3. Push the Prisma schema and seed demo data from your local machine:
   ```bash
   # PowerShell example (or set DATABASE_URL and DIRECT_URL in .env temporarily)
   $env:DATABASE_URL="postgresql://<user>:<password>@<endpoint>-pooler.<region>.aws.neon.tech/<db>?sslmode=require"
   $env:DIRECT_URL="postgresql://<user>:<password>@<endpoint>.<region>.aws.neon.tech/<db>?sslmode=require"
   npm run db:push
   npm run db:seed
   ```

### 2. Push to GitHub
```bash
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 3. Deploy on Vercel
1. Import your GitHub repository in [Vercel](https://vercel.com/new).
2. Add the following **Environment Variables** in Vercel Project Settings:
   - `DATABASE_URL` — Neon **pooled** connection string
   - `DIRECT_URL` — Neon **direct** connection string
   - `SESSION_SECRET` — Strong random 32+ character string
   - `OTP_SECRET` — Strong random 32+ character string
   - `DEMO_MODE` — `"true"` for showcase mode (on-screen OTP & demo Google login) or `"false"` for production SMTP
   - `NEXT_PUBLIC_APP_URL` — Your production URL (e.g. `https://your-app.vercel.app`)
   - `CLINIC_TIMEZONE` — `"Africa/Cairo"`
   - Optional Google OAuth: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (add `https://your-app.vercel.app/api/auth/google/callback` to Authorized Redirect URIs in Google Cloud Console)
   - Optional SMTP (when `DEMO_MODE="false"`): `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
3. Deploy and verify `GET /api/health` returns `{"status":"ok","db":"connected"}`.
