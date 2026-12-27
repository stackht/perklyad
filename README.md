# Perkly

Perkly is a permission based advertising and customer rewards platform. Customers choose the brands and categories they want to hear from, discover sponsored offers, and earn simulated rewards for qualifying interactions.

## Run locally

Requirements: Node.js 20+, Python 3.11+, and Docker Desktop (for PostgreSQL).

1. Start the database and API with `docker compose up --build db api`.
2. In another terminal run `cd frontend; npm install; npm run dev`.
3. Open `http://localhost:3000`. API docs are at `http://localhost:8000/docs`.

To run the API without Docker, install `backend/requirements.txt` and run `uvicorn app.main:app --reload` from `backend`. This uses a local SQLite database by default. Set `DATABASE_URL`, `JWT_SECRET`, and `CORS_ORIGINS` in the environment for a shared or deployed setup.

### Demo accounts

On the hosted site and mobile apps these credentials open a device-local sandbox. Demo sessions cannot access hosted accounts or change live records. Local FastAPI uses its seeded development database.

All seeded demo accounts use password `PerklyDemo123!`:

- Customer: `customer@perkly.demo`
- Advertiser: `advertiser@perkly.demo`
- Admin: `admin@perkly.demo`

## MVP capabilities

- Customer signup/login, category interests, reward/frequency/quiet-hour preferences, explicit per-brand consent and revocation, eligible offers, simulated qualifying interactions, wallet history, and simulated payout requests.
- Advertiser signup, campaign creation/submission, campaign list, pause control, and simulated analytics.
- Admin overview, campaign approval/rejection, advertiser approval, user suspension/reactivation, and payout review API.
- Backend JWT authentication, role checks, deterministic campaign matching, daily frequency caps, server-side reward ledger, unique event IDs, and admin audit records.
- Seeded demo brands/campaigns and OpenAPI docs.

All campaign delivery, engagement, rewards, and payouts are simulations. No WhatsApp messages or real money transfers occur.

## Cloudflare Pages

The hosted app uses Pages Functions in `frontend/functions/api` and a separate D1 database. Register a new account on the site. For sample offers, select Fashion & Lifestyle or Food & Restaurants in Preferences and approve Sunday Supply or Gather Coffee in Brands. The database has no default administrator. A database operator can promote a verified account by ID in D1 after checking ownership and revoking its existing sessions.

From `frontend` with Node 22+ and an authenticated Wrangler CLI, run `npm ci`, `npx wrangler d1 migrations apply perklyad-db --local`, `npm run build:pages`, then `npx wrangler pages dev out`. The API health check is at `/api/health`. To release, apply pending migrations with `npx wrangler d1 migrations apply perklyad-db --remote` and run `npm run deploy:pages`. This is a direct upload project. Git pushes alone do not deploy.

## Android and iOS

In `frontend`, run `npm ci` and `npm run mobile:sync` to export the shared cinematic UI and sync both Capacitor projects. Set NEXT_PUBLIC_MOBILE_API before the build to override the hosted API. Native tokens use secure storage.

- Android requires JDK 21 and Android SDK 36. Run `android\\gradlew.bat -p android assembleDebug` in PowerShell or open the project with `npx cap open android`. The test APK is in `android/app/build/outputs/apk/debug/`.
- For iOS, run `npx cap open ios` on a Mac with Xcode, select a signing team and run on a simulator or device.

## Structure

- `frontend/` — Next.js, React, TypeScript, and Tailwind application
- `backend/` — FastAPI services, SQLAlchemy models, and REST APIs
- PostgreSQL in Docker, or SQLite for a quick local API run
- Redis — optional background jobs

## Product principles

- Brand consent is explicit, independently stored, and immediately revocable.
- Category preferences do not grant brand permission.
- Matching and reward calculations are enforced by the backend.
- Demo brands and simulated activity are labelled clearly.
- No real money transfers or WhatsApp delivery are represented as live.
