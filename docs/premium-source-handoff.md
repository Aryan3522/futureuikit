# Premium delivery handoff

Applied both migrations to future-ui-db. The readiness query returned true. Backfill created one Kanban token and one sandbox yearly token, both unused. App changes are local. Runtime checks, npm publication and deployment are pending.

## Setup reference for new environments

1. The current setup uses the service-role fallback. For new environments configure the same stable, private ACCESS_TOKEN_ENCRYPTION_KEY for the backfill and trusted app servers before issuance. Without it the code derives a key from SUPABASE_SERVICE_ROLE_KEY. Changing the effective key later prevents decryption. Keep GITHUB_PREMIUM_TOKEN server-side with read access to Aryan3522/futureui-pro.
2. In the intended Supabase project's SQL Editor, check that the base schema, access functions and checkout orders already exist. Run supabase/source-access.sql once, then supabase/access-tokens.sql in full. Do not rerun the seed or recreate existing tables. Check with `select public.source_delivery_ready();` as an administrator. Expect true.
3. From the repository root with the intended server environment, run `node bin/backfill-access-tokens.mjs --dry-run`. Review the count before authorizing `node bin/backfill-access-tokens.mjs`. Sandbox orders are eligible only for the configured tester outside production with test credentials. The Kanban purchase is separate from the test pass.
4. Verify the isolated SQL tests, private release checks, lint, clean build and generated assets before deployment. Use approved sandbox fixtures for authenticated delivery and refund checks. Validate the CLI locally before publishing an updated package. Check the deployed site separately.

## Files reviewed or changed

- Registry and build changes cover bin/{prepare-premium,sync}.mjs, tsconfig.json, src/lib/registry-stats.ts, src/app/api/registry/[slug]/route.ts and docs/payment-sandbox.md. Reviewed public/registry.json, src/data/{registryData,registryMeta,component-library-data}.ts, src/lib/{site-config,component-props}.ts, package.json and ignore rules.
- Public previews use media or illustrations in src/components/internal/public-premium-preview.tsx, src/components/home/showcase-horizontal.tsx, src/route-components/PreviewRegistry.tsx and previews/{advanced,background,feedback,form,layout,migrated,navigation}-previews.tsx. Reviewed component-card-preview.tsx. Kanban uses an independent interactive demo in src/components/internal/kanban-demo.tsx.
- Reviewed supabase/{schema,access,checkout-orders,source-access}.sql. Changes cover supabase/access-tokens.sql, bin/backfill-access-tokens.mjs, src/lib/premium/{tokens,checkout,get-premium-source}.ts and bin/cli.mjs. Reviewed release.json, mode.ts and has-access.ts.
- Route and page changes under src/app cover api/{checkout,premium/[slug],registry/[slug],tokens}/route.ts and {components/[...segments],checkout/confirmation/[orderId],dashboard}/page.tsx.
- UI changes cover src/route-components/ComponentDetail.tsx, src/components/internal/{access-tokens-panel,dashboard-client,inline-premium-code,premium-source}.tsx and src/components/checkout/{confirmation-view,source-actions}.tsx. Reviewed src/components/shared/codeBlock.tsx.
- Updated tests/access-tokens.test.mjs and tests/premium-source.local.mjs. Include tests/source-access.test.mjs in regression checks. A single PGlite connection cannot prove concurrent behavior across separate PostgreSQL sessions.

## Retained files and limits

The ignored src/data/registryData.backup.ts contains 18 premium implementations. The ignored src/components/ui/*.tsx files are ai-chat, automotive-carousel, bmw-m4, browser-window, calculator, cinematic-error, command-palette, dynamic-form, filter-builder, form-builder, icon-cloud, kanban, noir-hero-3d, otp-verification, particles, project-deck, puzzle-video, rich-text-editor, scifi-helmet, terminal and workflow-builder. M4.jsx is a separate tracked model wrapper. All retained by request. Prior Git history and previously distributed builds are unchanged.

Single-use delivery counts the server claim. A lost connection after that point can consume a grant without a saved file. Keep the JSON before navigating away. Refunds block future deliveries but cannot erase copies already delivered.
