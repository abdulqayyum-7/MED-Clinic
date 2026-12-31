# MED Clinic

A campus clinic booking service. Students find an open clinic slot, request an appointment and follow its status. Clinic staff confirm requests and manage the timetable.

CSC337 Advanced Web Technologies, Lab Final. **Abdul Qayyum, FA23-BCS-003.** Variant 3: clinic slot (A), appointment (B), and `409 Slot already taken`.

| | |
|---|---|
| Frontend | Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, TanStack Query 5, NextAuth 4 |
| API | Express 5, MongoDB with Mongoose, JWT, Zod |
| Quality | Jest, React Testing Library, Playwright, Supertest, pino, GitHub Actions |

Rendering choices are explained in [DECISIONS.md](./DECISIONS.md).

## Run it locally

You need Node.js 20.9 or later, MongoDB on port 27017, and Google Chrome for the browser tests.

```bash
npm run setup
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local   # then set NEXTAUTH_SECRET
npm run dev
```

Open http://localhost:3000. On first start the API creates the two exam accounts and publishes two weeks of clinic slots.

| Role | Username | Password |
|---|---|---|
| Student | `student1` | `pass1234` |
| Staff | `staff1` | `pass1234` |

## Tests

```bash
npm test            # everything below, in order
npm run test:unit   # component tests: Jest and React Testing Library
npm run test:api    # API tests: node:test and Supertest, on a temporary database
npm run test:e2e    # browser tests: Playwright, on a production build
```

Tests never touch the development database.

## How it fits together

```mermaid
flowchart LR
  B[Browser] -->|pages and /api/*| P[proxy.ts<br/>correlation ID, route guard]
  P --> N[Next.js<br/>pages and Route Handlers]
  N -->|bearer token + x-correlation-id| A[Express API<br/>/api/v1]
  A --> M[(MongoDB)]
```

```
backend/src
  app.js            Express app, also the Vercel entry point
  routes/           HTTP and input validation
  services/         booking rules
  models/           Mongoose schemas and indexes
frontend/src
  proxy.ts          correlation ID and route protection
  app/              pages and Route Handlers
  components/       UI, grouped by feature
  lib/              API client, auth, logging and queries
```

## API

| Method | Path | Access | Result |
|---|---|---|---|
| POST | `/api/v1/auth/login` | Public | `accessToken` and `user` with `role` |
| POST | `/api/v1/auth/register` | Public | Creates a student account |
| GET | `/api/v1/resources?page=&limit=&q=` | Public | `data` and `meta`. Also accepts `specialty` and `available=true` |
| GET | `/api/v1/resources/:id` | Public | 404 if not found |
| POST, PATCH, DELETE | `/api/v1/resources[/:id]` | Staff | Manage slots |
| GET | `/api/v1/resources/:id/bookings` | Staff | Appointments in one slot |
| POST | `/api/v1/bookings` | Student | 201, 409 if the slot is taken, 422 if invalid |
| GET | `/api/v1/bookings/mine` | Student | Own appointments |
| POST | `/api/v1/bookings/:id/cancel` | Student | Cancel an own appointment |
| GET | `/api/v1/bookings` | Staff | All appointments, by `status` and `page` |
| PATCH | `/api/v1/bookings/:id/status` | Staff | Forward only: pending → confirmed → completed, or cancelled |
| GET | `/api/v1/health` | Public | 503 if the database is down |

Errors have one shape: `{ "error": { "code", "message", "details" } }`.

**No double booking.** A place is taken with one conditional MongoDB update (`bookedCount < capacity`), so two simultaneous requests cannot both get the last one. A unique index stops a student holding two places in the same slot.

## Health and logging

`GET /api/health` returns `status`, `uptime`, `timestamp` and `dependencies.api`. It answers 200 when the API is reachable and 503 when it is not.

Every request has an `x-correlation-id`. The proxy keeps the caller's or creates one, returns it in the response, and passes it to the API, so one ID finds the log lines of both services:

```bash
curl -i -H "x-correlation-id: exam-FA23-BCS-003" http://localhost:3000/api/health
```

## Deploy to Vercel

The repository is deployed as two Vercel projects.

1. **API.** Import the repository with Root Directory `backend`. Set `MONGODB_URI` (a MongoDB Atlas connection string) and `JWT_SECRET`.
2. **Frontend.** Import it again with Root Directory `frontend`. Set `API_BASE_URL` to `https://<api-project>.vercel.app/api/v1`, and `NEXTAUTH_SECRET`.

No address or secret is committed. The `.env.example` files list every variable.

## Changes from the midterm

The API was rebuilt on the exam's `/api/v1` contract, with usernames instead of emails. Redis was replaced by Next.js caching (ISR). Server-sent events were replaced by short-interval refreshing, because serverless functions do not share open connections. The original design is in [docs/midterm-design.md](./docs/midterm-design.md).

## Evidence

[Test output](./evidence/tests.png), [correlated logs](./evidence/logs.txt), [Lighthouse](./evidence/lighthouse.md) and [page screenshots](./evidence/screenshots).
