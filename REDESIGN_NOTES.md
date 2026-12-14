# Redesign notes — what's new and how to run it

This pass redesigned the entire storefront (visual system + new pages + new
account/checkout logic) end to end. Everything below is what's needed to get
it running and what changed.

## 1. Install & configure

```bash
npm install
cp .env.example .env.local   # fill in real values
```

Required env vars (see `.env.example` for the full list):
- `DATABASE_URL` / `MIGRATION_DATABASE_URL` — Neon Postgres connection strings.
- `NEON_AUTH_BASE_URL` / `NEON_AUTH_COOKIE_SECRET` — Neon Auth (handles
  sign-up/sign-in, email OTP verification, forgot/reset password, change
  password — all used by the new auth pages).
- `ADMIN_EMAIL` — grants the admin dashboard.
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` —
  test-mode payments (live keys are rejected by the app).

## 2. Apply the schema changes

`db/schema.ts` adds new tables (`addresses`, `wishlist_items`, `reviews`,
`return_requests`, `wallet_transactions`, `coupons`, `contact_messages`) and
new columns on `orders` (payment method, shipping method, coupon/discount,
shipped/delivered timestamps) and `profiles` (gender, wallet balance). Push it
with whatever migration tool the project already uses, e.g.:

```bash
npx drizzle-kit push
```

No seed data exists yet for the new tables. Coupons in particular — there are
none in the database until you insert some, so the checkout coupon box will
report "invalid code" for everything until a row exists in `coupons`. A
couple of starter rows (e.g. a flat `WELCOME200` or percent `SAVE10`) are
worth seeding for testing.

## 3. What's new

**Storefront:** full visual redesign (new typography, color tokens, motion),
Home, Shop with real filtering/sorting/faceting, Search, Lookbook (untouched,
already fit), About, Contact, PDP with reviews + related products + size
chart.

**Auth:** sign-in/sign-up (existing, untouched logic), forgot password, reset
password.

**Cart & checkout:** coupon codes, shipping method choice (standard/express
with live pricing), Razorpay or Cash on Delivery (capped and disabled above
₹15,000), order confirmation page.

**Account area:** dashboard/overview, order history, order detail + tracking
timeline, printable GST invoice, wishlist, saved addresses (full CRUD),
returns & exchanges (7-day window, delivered orders only), wallet (read-only
ledger — no spend/earn flow was built this pass), profile + password change.

**Legal/support:** FAQ, shipping policy, returns policy, privacy policy,
terms — all with real written content, not placeholders.

## 4. Known gaps / things to revisit

- **No automated verification was possible in the build environment** (no
  network access for `npm install`, so no `tsc`/`next build` could be run).
  Everything was checked manually against existing type signatures and
  exports. Run `npm run build` (or `tsc --noEmit`) as the first step after
  installing dependencies, and fix anything that surfaces.
- **Wallet is read-only.** There's a balance column and a transactions table
  and a GET endpoint, but no flow yet that actually credits or debits it
  (e.g. refund-to-wallet, referral credit, redemption at checkout).
- **Coupons need seeding** (see above).
- **Reviews, addresses, returns, wishlist tables have no seed data** — they
  populate naturally as real users use the site.
- **Product images:** the schema/catalog only supports one image per
  product, so the PDP gallery reuses that single image for all three
  thumbnails. Adding real multi-image support would need a schema change.
