# PressPoint — Campus Laundry Tracking PWA

A calm, mobile-first web app (PWA) for tracking campus laundry orders across a single Nigerian university campus. Core promise: **no item goes missing without a record, and no order is late without everyone knowing.**

## Status

Currently in **Phase 1: Plan, schema, design tokens and clickable screens**.

- Phase 1: Project scaffold, PostgreSQL schema + Alembic migration (with append-only triggers on `order_events` and `audit_logs`), design tokens, ticket components, and clickable screens across Student, Operator, and Admin roles.
- Phase 2: Auth, RBAC, operator profiles, price lists, and dev-only seed script.
- Phase 3: Booking, intake, QR tags, confirmation (app + PIN), status timeline, release code, append-only event log.
- Phase 4: Capacity/schedule locking, payment records, disputes, admin dashboard.
- Phase 5: Offline drafts, Leaflet map, security review, deployment guide.

## Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, `vite-plugin-pwa`, Lucide icons, `Source Sans 3`, `IBM Plex Mono`.
- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2.x, Alembic, Pydantic v2.
- **Database:** PostgreSQL 16.
- **Maps (Phase 5):** Leaflet with OpenStreetMap tiles and visible attribution.
- **Tests:** Pytest, Vitest, Playwright.

## Quick start (Docker Compose)

1. Copy `.env.example` to `.env` and set strong random values for `APP_SECRET_KEY`, `RELEASE_CODE_ENCRYPTION_KEY`, and `POSTGRES_PASSWORD`.
2. Start services:
   ```bash
   docker compose up --build
   ```
3. Run database migrations:
   ```bash
   docker compose exec backend alembic upgrade head
   ```
4. Open the app:
   - Frontend: `http://localhost:5173`
   - Backend API docs (dev only): `http://localhost:8000/docs`
   - Health check: `http://localhost:8000/api/v1/health`

## Local development (without Docker)

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\Activate.ps1 on Windows
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Security notes

- No secrets are committed to this repository.
- Demo data will live exclusively in `backend/app/scripts/seed.py` (added in Phase 2) and never inside production code.
- Operator and admin accounts are invite-only; there is no public admin sign-up.
- Liability terms and NDPA 2023 privacy notice copy are clearly marked placeholders pending final legal text.
