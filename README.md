# Campus Care — Clinic Booking

Registration **003** maps to variant 3: Clinic slot (A) → Appointment (B).

## Run locally

Requirements: Node.js 20+ and npm.

```powershell
npm install
npm --prefix backend install
npm --prefix frontend install
npm run dev
```

Open the frontend URL printed by Next.js (usually http://localhost:3000). Students can register from the sign-in page. Use the staff demo account to manage clinic slots and appointment requests.

For demo credentials, API routes, database and cache setup, data model, access rules, and live events, see [DESIGN.md](./DESIGN.md).
