# Future UI payment sandbox

The application accepts only Razorpay test keys and one allowlisted user UUID. Test settlement only updates test rows in checkout_orders. The dashboard and download authorization read real purchases and subscriptions separately. No test payment grants a source download.

## Setup

1. Skip this step on future-ui-db. For a fresh local database apply `supabase/schema.sql`, `supabase/seed.sql`, `supabase/access.sql`, `supabase/checkout-orders.sql`, then `supabase/checkout.sql` once. The seed covers Kanban and BMW M4 only. Populate the active catalog before offering additional components.
2. Copy the variable names in `.env.example` to your local environment. Supply the test project's Supabase keys. Sign in and set CHECKOUT_TEST_USER_ID to that user's Supabase UUID. Keep the service role, webhook secret, provider secret and GitHub token server-only.
3. For local checks, keep the webhook unregistered. Run `npm run test:payments` to simulate signed events and database settlement locally. Use the Billing tab to check an actual test payment if the browser callback is interrupted. For a later hosted test, follow the remaining instructions in this step. In Razorpay Test Mode generate API keys. Set RAZORPAY_KEY_ID (must start with rzp_test_) and RAZORPAY_KEY_SECRET. Configure automatic capture. Create a test webhook at your public HTTPS test origin plus `/api/checkout/webhook` for `payment.captured` and `refund.processed`. Set the same independent webhook secret in RAZORPAY_WEBHOOK_SECRET. Keep this account and secret configured until all test orders and refunds settle.
4. Restart Next.js. Open `http://localhost:3000/checkout/kanban` or choose Checkout in the Kanban preview. Google sign-in requires exactly `http://localhost:3000/auth/callback` in the Supabase redirect allowlist. Test the permanent purchase first and the yearly pass second. The latter covers all active catalog entries for one year without recurring charges. Use INR test payments only. The checkout shows simulated access and Billing shows test transactions.
5. Close the tab after payment and check Billing. Use Check Razorpay to recover a missed notification. Confirm that simulated payments do not change real ownership or grant a download. Test full refunds and retry delivery. Partial refunds retain simulated access. A failed payment attempt can be retried on the same pending order.
6. For production downloads separately, verify GITHUB_PREMIUM_TOKEN and a matching private manifest for a real owner. Test transactions cannot be converted to live purchases.

## Local checks

Run `npm run test:payments` with Node 24 or newer. Tests use ephemeral PostgreSQL and no gateway credentials. With the development server running, run `node --test tests/checkout.local.mjs` for navigation, plan preservation and authorization checks. Run `npx tsc --noEmit` for application types.

## Before production

Verify the private sources, public repository history and published package contents. Complete provider onboarding, catalog, pricing, tax and refund decisions. Implement live settlement, separate live credentials and verified entitlement writes, operational alerts, stale order reconciliation, disputed payment handling and receipt history. Pending orders are reused per product. A price change or interrupted order creation may require manual reconciliation before retry. Check the provider ledger before closing such orders. Do not enable live payments by simply changing the key prefix.
