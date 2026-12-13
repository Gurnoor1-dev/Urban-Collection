# Urban Collection

A Next.js storefront for Urban Collection, rebuilt around Neon PostgreSQL, Managed Better Auth, Neon Realtime, Neon AI Gateway and Neon Functions.

## Stack

- Next.js App Router + React + TypeScript
- Neon PostgreSQL with Drizzle ORM and a restricted `urban_app` runtime role
- Neon Managed Better Auth (email/password + email OTP verification)
- Neon Realtime for the admin live-order feed
- Neon AI Gateway for aggregate store insights
- Neon Functions for secure expiry/reconciliation of unpaid inventory reservations
- Razorpay Test Mode only; live credentials are rejected by the checkout integration

## Local development

```bash
npm install
cp .env.example .env.local
# Fill the server-only values in .env.local using Neon CLI or Neon Console.
npm run dev
```

## Neon setup

The repository is linked through `.neon` to the Urban Collection production branch. The `neon.ts` file declares Managed Auth, AI Gateway, preview Realtime and the Store Operations function. PostgreSQL is the project's primary service.

```bash
npm i -g neon@latest
neon login
neon deploy
neon env pull
```

`neon deploy` requires an authenticated Neon CLI profile. Never paste `NEON_API_KEY` or other credentials into source control or chat. If the CLI cannot open a browser, create an API key in the Neon Console and store it as `NEON_API_KEY` in the terminal environment, then retry.

## Environment variables

Set these as server-only variables in `.env.local` and in the Vercel project before deployment:

- `DATABASE_URL`: pooled Neon connection URL for the `urban_app` read/write role.
- `MIGRATION_DATABASE_URL`: owner connection URL, used only for schema migrations.
- `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`: Managed Better Auth configuration.
- `NEON_AI_GATEWAY_BASE_URL`, `NEON_AI_GATEWAY_TOKEN`: branch-scoped AI Gateway credentials.
- `NEON_REALTIME_URL`, `NEON_REALTIME_SECRET`: server-side Realtime credentials.
- `NEXT_PUBLIC_NEON_REALTIME_URL`: Realtime endpoint URL only; it is not a secret.
- `NEON_STOREOPS_URL`: deployed Store Operations function URL.
- `ADMIN_EMAIL`: the verified email address that receives the first admin role.
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`: Razorpay **Test Mode** credentials. `RAZORPAY_KEY_ID` must start with `rzp_test_`.

Never expose database URLs, Better Auth cookie secrets, AI Gateway tokens, Realtime secrets, Razorpay secrets or function credentials through `NEXT_PUBLIC_*` variables.

## Database

```bash
npm run db:push
npm run db:seed
```

The schema includes profiles/roles, products, size-and-colour variants, orders, order items, order events, appointments, admin audit logs and rate-limit buckets. Checkout reserves variant stock inside a transaction and computes prices on the server.

## First administrator

1. Set `ADMIN_EMAIL` to the intended administrator's email.
2. Create an account using that email.
3. Complete the email OTP verification.
4. On the first authenticated request, the verified allowlisted email receives the admin role.
5. Admins can grant/revoke admin access for other existing users from **Admin → Customers**.

Do not create an admin role from client-supplied profile fields.

## Payments

Checkout is disabled until Razorpay Test Mode credentials are configured. Orders remain `pending_payment` until the backend validates the Razorpay signature and confirms the captured payment through the provider API or a signed webhook. Payment state is never editable from the admin UI. Refunds are requested through Razorpay and reconciled through signed webhooks.

## Verification

```bash
npm run lint
npm test
npm run build
npm audit
```

Do not promote or deploy to production until the required environment variables, test payment flow, auth email delivery, Realtime subscription and Function reconciliation have been verified in a preview environment.
