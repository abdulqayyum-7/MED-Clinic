# Rendering decisions

| Page | Strategy | Reason |
|---|---|---|
| `/` | **SSG** (`dynamic = 'force-static'`) | The text is the same for everyone and changes only when the code does, so it is built once and served from the CDN. The "Next available" panel is a small Client Component that fetches live times after load, so the page stays static without showing old times. |
| `/resources` | **SSR** (`dynamic = 'force-dynamic'`, `cache: 'no-store'`) | Results depend on the search, filters and page in the URL, and places left change with every booking. A cached copy would offer slots that are already taken. |
| `/resources/[id]` | **ISR** (`revalidate = 60`, `generateStaticParams`) | A slot's details rarely change and the page is the same for every visitor, so a cached copy is fast. It is rebuilt at most once a minute, and a booking, cancellation or staff edit made on the site refreshes it at once with `revalidatePath`. If a copy is briefly behind, the API still refuses a taken slot with a 409. |
| `/dashboard` | **Client Component** with TanStack Query, inside a static frame | The list is private and interactive. It needs optimistic updates, rollback and background refresh, which only work in the browser. No personal data is put in server-rendered HTML. |
| `/staff` | **SSR** (`dynamic = 'force-dynamic'`), then a Client Component | The data is private and must never be cached. The server checks the role again and sends the first page of data with the HTML. TanStack Query then keeps the lists current. |
| `/login`, `/register` | **SSG** with a Client Component form | The page is the same for everyone. Only the form needs JavaScript. |
| `/access-denied`, 404 pages | **SSG** or rendered with the route | Fixed text with no data. |

## Related choices

**Server Components by default.** `'use client'` is used only where a component needs state, effects or browser events: the header, forms, dialogs and live lists.

**The header reads the session in the browser.** Reading it in the root layout would call `cookies()` there, which would make every page dynamic and remove the benefit of SSG and ISR.

**The browser never calls the API directly.** It calls this app's Route Handlers, which add the access token on the server. The token stays in an encrypted, HTTP-only cookie, and `useSession()` exposes only the name and role.

**`proxy.ts` is the middleware.** Next.js 16 renamed `middleware.ts` to `proxy.ts`. It does the same job, and runs on Node.js, which pino needs.

**Two role checks.** The proxy redirects people away from pages they cannot use. `requireViewer('staff')` in each staff Route Handler and `getViewer()` in the staff page check the role again before any data is read. The API then checks the token a third time.
