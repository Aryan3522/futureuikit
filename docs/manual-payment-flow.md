# Future UI manual payments · Mendspire

New manual orders use UPI. Older staff-issued links remain supported.

## One Kanban order

```mermaid
sequenceDiagram
    actor Buyer
    participant UI as Future UI
    actor Staff as Mendspire admin
    participant Pay as UPI app and receiving bank
    participant DB as Supabase
    Buyer->>UI: Sign in, choose Kanban or yearly pass
    Buyer->>UI: Provide payer UPI ID and bank name
    UI->>DB: Validate price and delivery, reserve order and five-minute window
    DB-->>UI: Order reference and fixed payment destination
    UI-->>Buyer: QR code, UPI ID and countdown
    Buyer->>Pay: Pay once and check success
    Buyer->>UI: Request verification (no grant)
    Staff->>Pay: Check captured amount, payer, reference and time
    Staff->>UI: Approve the verified payment
    UI->>DB: Commit paid order, token and audit event together
    Buyer->>UI: Open library, choose View Source or copy CLI command
    UI->>DB: Check and claim entitlement before returning private files
```

Checkout opens the payment screen immediately. Reopen it from **Dashboard → Orders**. Buyers can cancel only while unpaid and before requesting review. After five minutes, verification requests receive lower priority. The timer does not cancel the order or verify payment. A payment screenshot, browser redirect or click on “I’ve paid” never activates access. Free components remain public, including `npx futureuikit add button`.

## Activation checklist

1. Keep `PAYMENT_MODE=disabled` during setup. Use separate development credentials and an isolated database for verification. Do not point preview builds at production service-role credentials.
2. Confirm the target has the existing schema, access, checkout-orders, source-access and access-tokens migrations, including the refund trigger. After explicit approval apply **supabase/manual-orders.sql** once in SQL Editor. It extends the existing checkout mode constraint, creates the order details and event tables, adds reservation and transition functions, and updates the token entitlement predicate. Do not rerun seeds or older migrations on production.
3. Apply `supabase/owner-dashboard.sql`, then the private `supabase/owner-bootstrap.local.sql` once after separate approval. Apply the reviewed `supabase/upi-owner.sql` migration after a verified backup and rehearsal. Sign in as the owner at `/admin` to delegate roles to verified accounts. Use a separate buyer account. Enable MFA for staff. No role is derived from email, user-editable metadata or client input. Admin actions are accepted only through authenticated server actions. SQL RPCs are service-role only. Keep service credentials off client devices.
4. Keep `NEXT_PUBLIC_SUPABASE_URL` and the existing public anon/publishable key. Preserve `SUPABASE_SERVICE_ROLE_KEY`, the exact existing token encryption configuration, and server-only `GITHUB_PREMIUM_TOKEN` with read access to the private release. If the encryption key currently derives from the service-role secret, do not change either key without migrating ciphertext. Set `NEXT_PUBLIC_APP_URL` to the approved site origin.
5. Verify the catalog has correct active INR prices, source packages and licenses. Set `PAYMENT_MODE=manual` on the approved host and restart/redeploy after authorization. New requests stay paused without a configured administrator. No gateway API key is required for manual orders. Set the server-only `MANUAL_UPI_ID` to the verified receiving address before enabling checkout. Preview deployments are excluded from manual administration and new manual orders.
6. For legacy link orders only, verify Razorpay account activation and Payment Links eligibility. No website server should create these links. Hosting quotas, provider fees and eligibility still apply.

## Daily administration

- Visit **/admin/orders** or follow **Dashboard → Orders → Manage orders**. Filter by request status, email or full UUID. Never approve your own order. Contact the buyer separately if verification is unclear.
- For older requests without instructions only, create one standard Razorpay link for the exact INR amount. Record the order UUID as reference, use the registered email and disable partial payments. Verify the merchant, expiry, amount and reference in Razorpay before attaching its original `https://rzp.io/rzp/…` link. The application validates the URL shape and checks package availability. It cannot verify merchant ownership of a link. The UPI method uses only the configured destination.
- After a payment, independently check the provider dashboard or bank statement. Match the full order and captured payment, enter the payment ID (or 12-digit UPI reference), amount in rupees and payment date/time in IST. Approve once. Repeating approval cannot issue a second token. Incorrect or reused references must be investigated.
- Review can start even if the buyer forgot to click “I’ve paid”. For rejected, expired or cancelled requests first verify that no payment was received and cancel any outstanding link externally. Expiry is recorded manually. If money arrives after closure, investigate and resolve with the provider before issuing another link.
- For refunds, review source delivery events against policy, issue the full refund with the original payment provider, wait for confirmation, then record the unique refund reference. Recording a refund revokes the associated token and access. It does not move funds or remove downloaded files. Partial refunds require separate review.
- Customers can reopen the approved order, check the token status and use the library. Singles include one server claim across browser and CLI. Save the JSON before navigating away. A yearly token is reusable until one year from verified payment or refund. Other independently purchased grants remain valid.

## Returning to automated checkout

Keep the manual schema and staff roles. Configure the fixed outbound network and allowlist it in Razorpay. Verify live credentials, webhook signing and delivery to `/api/checkout/webhook`. Set `RAZORPAY_MODE=live` and `PAYMENT_MODE=razorpay` only on an approved production host. Keep provider settings for any outstanding automated orders even if new requests are disabled. Do not assume a Netlify move supplies a fixed IP.

Manual orders stay in Orders, including pending reviews. Automated orders use the existing checkout and webhook paths. New orders cannot overlap an open order for the same component or a pending pass. Resolve earlier pending provider orders before collecting again. Roll back new checkout via `PAYMENT_MODE=disabled`. This does not invalidate external links, existing grants or administrative review.

## Netlify migration plan

1. Verify current commercial plan terms and available bandwidth, compute, deployment and function quotas. Confirm the Next.js adapter supports this exact version, SSR, Server Actions, route handlers, proxy, image optimization and private no-store responses on a non-production deployment with isolated data.
2. Set public build values and server-only runtime secrets in the intended context. Ensure deployment context is available at runtime for production and sandbox separation. Preserve secret scanning. Register exact new Supabase callback URLs before changing the canonical site URL. Users may need to sign in again across origins.
3. Validate signed-in checkout, order ownership, admin authorization, protected GitHub fetches, source claim concurrency, downloads, refunds and auth callbacks on the candidate host. Keep all permanent grants and token ciphertext in the same database at cutover.
4. Existing CLI versions trust the Vercel origin. Keep the old endpoint available only under hosting terms that permit it. Plan an explicitly approved CLI release targeting the new trusted origin and update generated registry URLs, docs and canonical metadata together. Do not forward bearer tokens through redirects or broaden the allowed hosts arbitrarily. If the old endpoint cannot remain, require a CLI upgrade before paid cutover.
5. Change production hosting, DNS, provider callbacks or npm publication only after separate approval. Maintain a rollback host and reconcile open orders before retiring anything.

## File map

- Payment policy and ownership in `src/lib/premium/{mode,manual,has-access,tokens}.ts`, `bin/backfill-access-tokens.mjs`, `.env.example`, `src/proxy.ts`.
- Purchase paths in `src/app/api/checkout/route.ts`, `src/app/checkout/{page.tsx,[slug]/page.tsx}`, `src/app/components/[...segments]/page.tsx`, `src/route-components/ComponentDetail.tsx`.
- Review and fulfillment in `src/app/dashboard/orders/{page.tsx,actions.ts}`, `src/app/admin/orders/page.tsx`, `src/components/checkout/{manual-checkout,order-history,plan-selector}.tsx`, `src/components/internal/dashboard-client.tsx`.
- Customer text in `src/app/{terms,privacy,refunds}/page.tsx`. Review the wording before publishing.
- Database and isolated checks in `supabase/manual-orders.sql` and `tests/manual-orders.test.mjs`. PGlite does not establish real multi-session concurrency or deployed browser behavior.

## Owner console

The verified owner's account and contact details are intentionally kept in the ignored local SQL bootstrap. Never commit that file. Apply the manual order schema, the owner dashboard schema and the one-time bootstrap in that order, only after explicit approval. The bootstrap grants the unique owner role and an unpriced lifetime plan using the existing subscription system. No synthetic payments are created. Account tokens are minted on first authorized use. Owner changes require a trusted database operator to address both the role and the lifetime subscription.

Open Dashboard → Owner dashboard (`/admin`). Search for an exact verified email. Confirm the displayed account, select a role and save. Use Manage role → Remove staff access to revoke staff permissions without removing purchases. Staff sign in and open Dashboard → Manage orders. Viewer reads orders and customer payment history. Reviewer can also publish payment details and approve verified orders. Admin can also close requests and record refunds. Only the owner assigns roles. No one reviews their own orders. Treat all staff access as sensitive. Revocation blocks later requests but cannot retract records already viewed.
