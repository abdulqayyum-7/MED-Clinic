# Clinic Booking — System Design & API Contract

**Course scenario:** CUI Campus Resource Booking Service  
**Assigned variant:** registration `003`; last digit modulo 4 = `3`  
**Resources:** A = Clinic slot; B = Appointment  
**Conflict:** HTTP `409`, `Slot already taken`  
**Live event required by variant sheet:** `slot:taken`

## Application and infrastructure diagram

```mermaid
flowchart LR
  U[Student / Staff / Admin] -->|HTTPS REST + SSE| N[Next.js frontend]
  N -->|JSON API /api| M[Express API gateway]
  M --> AU[JWT authentication + RBAC middleware]
  AU --> C[Controllers / validation]
  C --> S[Clinic and appointment services]
  S --> MO[Mongoose models]
  MO --> DB[(MongoDB: users, clinicSlots, appointments)]
  S --> RC[Redis 60s cache / process-local fallback]
  S --> EV[SSE event publisher]
  EV -->|availability updates to all| N
  EV -->|appointment updates to owner only| N
```

Requests pass through signed JWT validation, role checks, input validation and service rules before the model/database layer. Students can self-register; staff/admin are provisioned separately (the project seeds lab demo accounts). The frontend never accesses MongoDB or Redis directly. SSE uses the same bearer token as REST and sends appointment events only to clients whose verified subject matches the appointment owner. MongoDB is the durable store; if it is unavailable, the app persists demo data in `backend/data/store.json`. Redis is the shared cache; without Redis, the API uses a process-local 60-second cache.

## Data model

### `User`

| Field | Type | Rule |
|---|---|---|
| `_id` | ObjectId | Authenticated subject |
| `name` | String | Required |
| `email` | String | Required, normalized, unique |
| `passwordHash` | String | Bcrypt hash; plaintext is never stored |
| `role` | Enum | `student`, `staff`, or `admin`; public registration creates students only |

JWTs contain user ID, display name, and role and expire after 12 hours. Staff and admin accounts are provisioned by the server, not self-selected at sign-up.

### `ClinicSlot` (A)

| Field | Type | Rule |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `title` | String | Required, trimmed |
| `clinician` | String | Required |
| `specialty` | String | Required |
| `location` | String | Required |
| `startsAt`, `endsAt` | Date | Required; end must follow start |
| `capacity` | Number | Integer >= 1 |
| `bookedCount` | Number | Atomic reservation counter, 0..capacity |
| `active` | Boolean | Soft availability toggle |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Indexes: `{startsAt: 1, active: 1}`. Capacity is reserved atomically with a conditional MongoDB update (`bookedCount < capacity`); this closes the race where simultaneous requests might both claim the last place. A failed appointment insert releases its reservation.

### `Appointment` (B)

| Field | Type | Rule |
|---|---|---|
| `_id` | ObjectId | Primary key |
| `slotId` | ObjectId | Required reference to `ClinicSlot`; indexed |
| `studentId` | String | Authenticated subject; indexed |
| `studentName` | String | Display snapshot at booking time |
| `reason` | String | Required; max 500 characters |
| `status` | Enum | `pending`, `confirmed`, `completed`, `cancelled` |
| `statusHistory[]` | Object | `{status, at, by}` audit trail |
| `createdAt`, `updatedAt` | Date | Mongoose timestamps |

Indexes: `{slotId: 1, status: 1}`, `{studentId: 1}`, `{status: 1}`. Appointment lifecycle is `pending → confirmed → completed` or `pending/confirmed → cancelled`; no backward transition is allowed. Cancelled/completed appointments release reserved capacity.

## API contract

Base path: `/api`. JSON request and response bodies. Authentication uses a signed bearer JWT with a 12-hour expiry. Public registration creates student accounts only; staff/admin are provisioned by the server. Roles are `student`, `staff`, `admin`.

### Local demo accounts

Use these seeded accounts for local evaluation. Students can also create their own account from the sign-in page.

| Role | Email | Default password |
|---|---|---|
| Student | `student@campus.test` | `student123` |
| Staff | `staff@campus.test` | `staff123` |
| Admin | `admin@campus.test` | `admin123` |

Set `DEMO_STUDENT_PASSWORD`, `DEMO_STAFF_PASSWORD`, and `DEMO_ADMIN_PASSWORD` in `backend/.env` to change these defaults before first seed. The API hashes all passwords with bcrypt. This file is the project's detailed reference for demo access, API routes, data model, roles, caching, and live events.

| Method and URI | Access | Purpose / response |
|---|---|---|
| `GET /health` | Any | Storage/cache readiness |
| `POST /auth/register` | Public | Create student account; returns signed token and profile |
| `POST /auth/login` | Public | Authenticate account; returns signed token and profile |
| `GET /slots` | Signed in | List active A catalogue (cached); `?includeInactive=true` for staff/admin |
| `POST /slots` | Staff, Admin | Create slot; returns `201` and A |
| `PATCH /slots/:id` | Staff, Admin | Update A; returns updated slot |
| `DELETE /slots/:id` | Staff, Admin | Soft-remove A only when it has no pending/confirmed appointments; retains history; `204` |
| `GET /slots/:id/appointments` | Staff, Admin | Nested URI: list B for one A |
| `POST /appointments` | Student | Create own pending B; body `{slotId, reason}`; `201` |
| `GET /appointments` | Student, Staff, Admin | Students see only their B; staff/admin see all B |
| `PATCH /appointments/:id/status` | Student / Staff / Admin | Student may cancel own B; staff/admin may confirm, complete, or cancel subject to lifecycle |
| `GET /events` | Authenticated | Bearer-authenticated SSE availability stream and caller's own booking events |

### Error behavior

| Status | Meaning |
|---|---|
| `400` | Invalid fields or appointment transition |
| `401` | Missing, invalid, or expired bearer token |
| `403` | Role not allowed, or student tries to access another student's appointment |
| `404` | Slot/appointment not found or unavailable |
| `409` | Capacity conflict: `{ "error": "Slot already taken", "code": "SLOT_ALREADY_TAKEN" }` |

## Auth and RBAC matrix

| Action | Student | Staff | Admin |
|---|:---:|:---:|:---:|
| Read active clinic slots | ✓ | ✓ | ✓ |
| Create/update/delete clinic slot (A CRUD) | — | ✓ | ✓ |
| Create appointment for self | ✓ | — | — |
| List appointments | Own only | All | All |
| Nested list appointments for a slot | — | ✓ | ✓ |
| Cancel appointment | Own only | ✓ | ✓ |
| Confirm pending appointment | — | ✓ | ✓ |
| Complete confirmed appointment | — | ✓ | ✓ |
| Receive availability changes | ✓ | ✓ | ✓ |
| Receive appointment change events | Own only | Operational queue via API | Operational queue via API |

## Real-time event catalogue

The assignment names `slot:taken` as the event for variant 3. The implementation expresses this conflict synchronously as HTTP 409. For live state, it uses the following SSE events:

| Event | Audience | Payload | When |
|---|---|---|---|
| `availability:changed` | All connected clients | `{slotId, remaining?, type?}` | Slot created/updated/deleted, appointment reserved/released |
| `appointment:<studentId>` | That student only | `{appointmentId, status, slotId?}` | Their appointment created or status changed |
| `slot:taken` | Booking caller's signed-in account | `{slotId, message}` | Lost capacity race; request also receives HTTP 409 |

Client event handling must not expose names, reasons, or appointment IDs to other students. The API broadcasts only the student's own booking event, selected by authenticated subject. Availability messages contain no health or personal data.

## Caching plan

- Cache the most frequent read, active slot catalogue, under `clinic:slots:active` for 60 seconds.
- Staff's inactive-inclusive list uses the separate key `clinic:slots:all`.
- On a hit, API returns `X-Cache: HIT`; on cache miss or Redis outage it reads the database and responds normally (`MISS` where available).
- Invalidate both catalogue keys after slot create/update/delete, appointment reservation, cancellation, or completion so capacity shown to clients stays current.
- Redis is an optimization only; the source of truth remains MongoDB. A Redis failure uses a process-local cache and does not block booking. MongoDB failure uses durable JSON data under `backend/data/store.json` for local development.
- Deployments with multiple API instances should publish live events over Redis Pub/Sub or another shared broker; the lab's SSE publisher is process-local.

## Corrections applied to the handwritten design

1. Resource names follow the official variant mapping: catalogue A is a **clinic slot**, booking B is an **appointment**.
2. Booking mutation is student-only and automatically binds the student identity; a caller cannot create for someone else.
3. Students can read/cancel only their own appointment records. Staff can read all and use the required nested slot URI.
4. The lifecycle is enforced server-side and cannot move backward.
5. Capacity is enforced in the database, not only in the UI; conflict produces the required 409.
6. Catalogue cache keys are invalidated after every mutation that affects slots or availability.
7. Live availability is visible to signed-in users, while appointment events and `slot:taken` notices are filtered by authenticated user ID.
8. Demo role headers are replaced by JWT authentication and bcrypt password hashes. Local fallback storage persists hashed user records and appointments between restarts.
