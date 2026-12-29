# ClinicSlot

A clinic appointment booking system. Students find an open clinic slot and book it. Staff confirm and complete appointments.

**Hammad ur Rahman | FA23-BCS-029** | CSC337 Advanced Web Technologies, Lab Final | Variant 3 (Clinic Slot / Appointment)

**Live site:** https://csc337-clinic-slot-booking.vercel.app | **Health check:** https://csc337-clinic-slot-booking.vercel.app/api/health

## Stack

Next.js (App Router), TypeScript, Tailwind CSS, TanStack Query, NextAuth, PostgreSQL, Prisma, Pino, Jest, React Testing Library and Playwright.

## Test accounts

| Role | Username | Password |
| --- | --- | --- |
| Student | `student1` | `pass1234` |
| Staff | `staff1` | `pass1234` |

## Run it locally

You need Node.js 20.9 or later and a PostgreSQL database.

```bash
npm install
cp .env.example .env      # then fill in the values
npx prisma generate
npm run db:migrate
npm run db:seed
npm run dev
```

## API

| Method | Endpoint | Access | Success | Errors |
| --- | --- | --- | --- | --- |
| POST | `/api/v1/auth/login` | Public | 200 | 401, 422 |
| GET | `/api/v1/resources?page=&limit=&q=` | Public | 200 | 422 |
| GET | `/api/v1/resources/:id` | Public | 200 | 404 |
| POST | `/api/v1/bookings` with `{ "clinicSlotId": "..." }` | Student | 201 | 401, 403, 404, 409, 422 |
| GET | `/api/v1/bookings/mine` | Student | 200 | 401, 403 |
| PATCH | `/api/v1/bookings/:id/status` with `{ "status": "CONFIRMED" }` | Staff | 200 | 401, 403, 404, 409, 422 |
| GET | `/api/health` | Public | 200 | 503 |

Errors share one format: `{ "error": { "code", "message", "details"?, "correlationId" } }`.

Every response carries `x-correlation-id`. The API reuses the incoming header, or creates an ID, and adds it to each log entry for the request.

## Tests

```bash
npm test                  # component tests
npm run build && npm run test:e2e
E2E_BASE_URL=https://your-site npm run test:e2e
```

The end-to-end test books a real slot in the connected database.

## Deployment

The app runs on Vercel with Neon PostgreSQL. Set `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and `NEXTAUTH_SECRET` in the Vercel project settings. The `vercel-build` script applies migrations and seeds the database before each build. Seeding again keeps existing data.

Rendering choices are explained in [DECISIONS.md](DECISIONS.md). Test, log and screenshot evidence is in [evidence](evidence).
