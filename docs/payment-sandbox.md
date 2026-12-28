# Future UI payment sandbox

With RAZORPAY_MODE=test, only the allowlisted user can purchase and download in the sandbox. Test orders never grant production access. The app derives ownership from verified paid orders, existing purchases and active subscriptions.

Use npm run build and npm run dev so the private preview preparation script runs first. A clean build and source delivery require a server-only GITHUB_PREMIUM_TOKEN with read access to futureui-pro. Use only trusted builds. The pinned release and checksums are in src/lib/premium/release.json.

## Setup

1. Skip this step on future-ui-db. For a fresh local database apply `supabase/schema.sql`, `supabase/seed.sql`, `supabase/access.sql`, `supabase/checkout-orders.sql`, then `supabase/checkout.sql` once. The seed covers Kanban and BMW M4 only. Populate the active catalog before offering additional components.
2. Copy the variable names in `.env.example` to your local environment. Supply the test project's Supabase keys. Sign in and set CHECKOUT_TEST_USER_ID to that user's Supabase UUID. Keep the service role, webhook secret, provider secret and GitHub token server-only.
3. For local checks, keep the webhook unregistered. Run `npm run test:payments` to simulate signed events and database settlement locally. Use the Billing tab to check an actual test payment if the browser callback is interrupted. For a later hosted test, follow the remaining instructions in this step. In Razorpay Test Mode generate API keys. Set RAZORPAY_KEY_ID (must start with rzp_test_) and RAZORPAY_KEY_SECRET. Configure automatic capture. Create a test webhook at your public HTTPS test origin plus `/api/checkout/webhook` for `payment.captured` and `refund.processed`. Set the same independent webhook secret in RAZORPAY_WEBHOOK_SECRET. Keep this account and secret configured until all test orders and refunds settle.
4. Restart Next.js. Open `http://localhost:3000/checkout/kanban` or choose Checkout in the Kanban preview. Google sign-in requires exactly `http://localhost:3000/auth/callback` in the Supabase redirect allowlist. Test the permanent purchase first and the yearly pass second. The latter covers all active catalog entries for one year without recurring charges. Use INR test payments only. The checkout shows simulated access and Billing shows test transactions.
5. Check Billing after payment. Use Check Razorpay to recover a missed notification. Confirm that only the designated sandbox user can download. Test full refunds and retry delivery. Partial refunds retain access. A failed payment attempt can be retried on the same pending order.
6. For production downloads separately, verify GITHUB_PREMIUM_TOKEN and a matching private manifest for a real owner. Test transactions cannot be converted to live purchases.

## Local checks

Run `npm run test:payments` with Node 24 or newer. Tests use ephemeral PostgreSQL, a loopback authentication fixture and no gateway credentials. They exercise login, checkout redirects, refresh cookie rotation, logout and test payment settlement. Sessions are scoped to the browser origin. Log into the same site where you open checkout. With the development server running, run `node --test tests/checkout.local.mjs` for navigation, plan preservation and authorization checks. Run `npx tsc --noEmit` for application types.

## Protected branch previews

Keep Razorpay test credentials and the test user ID scoped to the payment branch. A preview without Supabase settings cannot open checkout. Use an isolated test database for a hosted sandbox and keep the production service role out of preview builds. Register the stable branch origin plus `/auth/callback` for Google login.

Vercel Authentication also intercepts incoming Razorpay notifications. Keep protection enabled and use signed local event tests until a suitable webhook endpoint is available. A browser payment callback and the Billing status check can reconcile captured payments when the test database is configured. Neither replaces webhook delivery for unattended refunds.

## Before production

Verify private sources, public repository history and published package contents. Complete provider onboarding, catalog, pricing, tax and refund decisions. Verify webhook delivery, alerts, stale order reconciliation and dispute handling. Pending orders are reused per product. A price change or interrupted order creation may require manual reconciliation before retry. Check the provider ledger before closing such orders.

Live checkout requires VERCEL_ENV=production, RAZORPAY_MODE=live and separate live API and webhook credentials. A verified captured order grants access through the paid checkout_orders row. A full refund revokes that order's access. Keep live checkout disabled until the deployment and end-to-end tests pass.
