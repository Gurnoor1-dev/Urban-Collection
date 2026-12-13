# Urban Collection — Security Audit & Remediation

**Scope:** Vite/Express/Firebase storefront migration to Next.js, Neon PostgreSQL, Managed Better Auth, Neon Realtime, Neon AI Gateway, Neon Functions and Razorpay Test Mode.

**Status legend:** Fixed = implemented in code; Pending = code/config exists but cannot be end-to-end verified until credentials or CLI authentication are supplied; N/A = feature is not present; Unverified = requires a broader history or production scan.

## Architecture and trust boundaries

- Browser: public catalogue, cart state, sign-in/OTP UI and customer/admin dashboards. No privileged database or payment credentials are exposed to the browser.
- Next.js server: Better Auth session checks, ownership checks, pricing, inventory reservation, Razorpay verification/webhooks, admin authorization and rate limits.
- Neon PostgreSQL: product catalogue, colour/size inventory, profiles/roles, orders, order events, appointments, audit logs and rate-limit buckets.
- Neon Realtime: sealed admin-only order query; browser receives a sealed query, not arbitrary SQL.
- Neon Functions: admin-authorized expired-reservation reconciliation; it checks Razorpay Test payment state before releasing stock.
- External payment provider: Razorpay Test Mode; server verifies HMAC signatures and provider-side payment state.

## 30-category audit

| # | Category | Result | Evidence / remediation |
|---:|---|---|---|
| 1 | Broken access control | Fixed | `proxy.ts`, `lib/session.ts`; protected pages and server-side `requireAdmin()` checks. API handlers independently authorize requests. |
| 2 | IDOR / BOLA | Fixed | `app/api/orders/route.ts` filters by authenticated `userId`; `app/api/orders/[id]/route.ts` checks owner or admin before returning an order. |
| 3 | Exposed API keys | Pending | Secrets are server-only env vars; `.env*` is ignored and `.env.example` contains placeholders. Full historical secret scan/rotation is not verified. |
| 4 | Price manipulation | Fixed | Checkout reads product/variant price from PostgreSQL; client-supplied prices are ignored. |
| 5 | Negative quantity | Fixed | Shared Zod validation requires integer quantities 1–5; inventory is locked and checked before reservation. |
| 6 | Fake payment | Pending | Razorpay Test Mode order creation, signature verification, provider-side captured-state check, signed webhook and refund handling implemented. Test keys are not configured, so live test-payment flow remains unverified. |
| 7 | Coupon / reward abuse | N/A | No coupon, reward or referral system exists. |
| 8 | Privilege escalation | Fixed | First admin is granted only to a verified `ADMIN_EMAIL`; role changes require an existing admin and are audited. |
| 9 | Authentication / OTP bypass | Pending | Managed Better Auth email/password + OTP verification configured. Real email delivery and account lifecycle require CLI env pull and a test mailbox. |
| 10 | Prompt injection | Fixed | AI insights receive aggregate sales and stock data only; no model tools, customer records or privileged actions are exposed. |
| 11 | XSS | Fixed | React text rendering, bounded Zod inputs and a restrictive Content Security Policy; no raw user HTML rendering. |
| 12 | Malicious file upload | N/A | No file-upload feature is implemented. |
| 13 | Environment variable exposure | Pending | `.env.local` is ignored; secrets are absent from the authored source. A full Git-history and deployment-artifact secret scan is still unverified. |
| 14 | SQL injection | Fixed | Drizzle queries and parameterized `pg` statements; no string interpolation of user-controlled SQL. |
| 15 | JWT vulnerabilities | Fixed | Managed Better Auth handles sessions; the Neon Function verifies signed JWTs against the Auth JWKS with an explicit algorithm allowlist and checks the database admin role. |
| 16 | Rate-limit bypass / DoS | Fixed | Atomic PostgreSQL rate limits cover checkout, appointments and AI insights; Better Auth provides auth-level protection. Production traffic/load testing remains pending. |
| 17 | RLS bypass | N/A | No browser-to-database access or Supabase RLS is used. Access is through server APIs with a restricted `urban_app` read/write role. |
| 18 | Predictable tokens | Fixed | Order IDs use UUIDs and cryptographically random order-number suffixes. |
| 19 | CSRF | Fixed | Same-origin validation on state-changing browser APIs; Razorpay webhook uses HMAC verification. |
| 20 | CORS misconfiguration | Fixed | No permissive cross-origin API policy; Neon Realtime origins are explicitly allowlisted. |
| 21 | SSRF | N/A | No user-controlled URL fetch/proxy/import endpoint exists; payment and AI destinations are fixed provider hosts. |
| 22 | Insecure session management | Fixed | Managed Better Auth cookies/session handling; session revocation on password reset configured. |
| 23 | OAuth / SSO | N/A | Store sign-in uses email/password + OTP; no custom OAuth/SSO callback is implemented. |
| 24 | Prototype pollution | Fixed | Request bodies are parsed through explicit Zod object schemas; protected fields are not spread into database updates. |
| 25 | ReDoS | Fixed | Validation regexes are short and bounded by field-length limits. |
| 26 | WebSocket hijacking | Pending | Realtime subscription is exposed only after admin authorization and uses sealed SQL; origin allowlist is configured. Full authenticated subscription test awaits Realtime env credentials. |
| 27 | SSTI | N/A | No server-side user-controlled template engine is used. |
| 28 | Dependency vulnerabilities | Fixed | `npm audit` reports 0 vulnerabilities after dependency resolution/override. |
| 29 | Mass assignment | Fixed | Zod allowlists define editable order/product fields; regression test confirms `paymentStatus`, `userId` and totals are stripped from admin order updates. |
| 30 | Security misconfiguration | Fixed | `poweredByHeader` disabled; CSP, HSTS, frame/content-type/referrer/permissions headers configured; generic API errors avoid leaking exception details. |

## Additional business-logic controls

- Checkout uses a database transaction and `SELECT ... FOR UPDATE` on the selected size/colour variant.
- Inventory is reserved before payment and has an expiry; the Neon Function checks Razorpay for captured/authorized payments before releasing stock.
- Late captured payments after an expired reservation trigger a refund path rather than silently confirming an order without stock.
- Customers can read only their own orders. Only admins can edit order status, delivery tracking, product catalogue, roles and appointments.
- Payment status is provider-controlled and is not editable in the admin order form.
- Admin actions create audit-log entries and order status history.

## Verification evidence

- `npm run lint` — passed.
- `npm test` — 7 security regression tests passed.
- `npm audit` — 0 vulnerabilities.
- `npm run build` — passed with Next.js 16.5.1.
- Local production server — `/api/health`, `/sign-in`, `/lookbook` and `/stores` returned HTTP 200 using placeholder local configuration.
- Neon PostgreSQL — 24 products and 144 size variants seeded; required tables exist.
- Neon Realtime — enabled; allowed origins include localhost and the existing Urban Collection domain.
- Neon Auth — email/password and OTP verification configured; trusted domains include localhost and the existing site.
- Neon AI Gateway — enabled on the production branch.
- Neon Functions — Store Operations health endpoint verified; the full database-backed reconciliation source is in `functions/storeops/index.ts` and is applied by `neon deploy`.

## Remaining gates before preview / production

1. Authenticate the Neon CLI (`neon login`) and run `neon deploy` so the declared Function source and service environment variables are applied/pulled. The current cloud shell has no browser and no `NEON_API_KEY`, so this command could not complete here.
2. Set `DATABASE_URL` to the `urban_app` pooled connection and `MIGRATION_DATABASE_URL` to the owner connection; never use the owner URL as the runtime app credential.
3. Set `ADMIN_EMAIL` to the intended verified administrator email.
4. Configure Razorpay **Test Mode** keys and webhook secret; run a complete test checkout, captured-payment webhook, cancellation and refund test.
5. Verify Better Auth OTP delivery, Neon Realtime live updates, AI Gateway model access/credits and the database-backed Function reconciliation after `neon deploy`.
6. Configure the same server-only environment variables in Vercel Preview. Production variables and production deployment have not been changed.
7. Scan the complete Git history and Vercel build artifacts for historical secrets before launch; rotate any exposed credential.

**Deployment status:** no Git push, Vercel Preview deployment or production deployment has been performed. The GitHub branch `update` exists; code changes are still in the isolated build workspace pending approval to push (a push may trigger Vercel Preview).
