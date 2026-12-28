# Decisions

## Rendering strategies

| Page | Strategy | Reason |
| --- | --- | --- |
| `/` | SSG (`dynamic = "force-static"`) | The landing page is the same for everyone, so it is built once and served as static HTML. |
| `/resources/[id]` | ISR (`revalidate = 60`) | Slot details rarely change. The page is cached for 60 seconds, and a booking refreshes it at once with `revalidatePath`. A Client Component reads live availability on top. |
| `/resources` | SSR (`dynamic = "force-dynamic"`) | Search, pagination and availability depend on the request and must be current. |
| `/staff` | SSR (`dynamic = "force-dynamic"`) | The page is private, needs a server-side role check, and lists current appointments. |
| `/dashboard` | SSR shell with Client Components | The server checks the user. TanStack Query then handles loading, errors and optimistic updates in the browser. |
| `/login` | Static page with a Client Component form | The page is the same for everyone. The form needs state and browser events. |

Server Components are the default. `"use client"` appears only where state, browser events or client data fetching need it.

## Other decisions

- **One Next.js application.** The interface and the REST API are deployed together, so there is one build and no CORS setup.
- **Double booking.** One transaction runs a conditional update (`AVAILABLE` to `BOOKED`) and inserts the appointment. A unique constraint on `Appointment.clinicSlotId` is the final safeguard. The losing request gets HTTP 409.
- **Status changes.** `PENDING` to `CONFIRMED` to `COMPLETED`, one step at a time. Any other change returns HTTP 422.
- **Authentication.** NextAuth's Credentials Provider calls `POST /api/v1/auth/login`. The browser holds only the httpOnly session cookie. The API also accepts the returned `accessToken` as a Bearer token.
- **Authorization.** `src/proxy.ts` redirects early. Pages and API routes check again on the server with the role stored in the database.
- **Prisma 7.** Its generated client uses the `pg` driver directly and needs no engine binary on Vercel.
