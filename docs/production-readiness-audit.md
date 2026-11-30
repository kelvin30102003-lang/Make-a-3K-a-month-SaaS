# NexGenCloud production readiness audit

**Audit date:** 2026-11-30  
**Scope:** Read-only repository and Supabase audit  
**Supabase project inspected:** WebsiteBuilder (`ocoypcybtiqujlkguanu`)

## Architecture observed

- Next.js 16.4.6 App Router with React 19.3 and TypeScript.
- Public, authentication, admin, customer dashboard, and webhook routes live under `src/app`.
- Supabase Auth sessions use `@supabase/ssr`; a proxy refreshes claims and database authorization is also enforced with RLS.
- Marketplace and application data live in Supabase Postgres. Marketplace source files use the private `marketplace-products` bucket; team photos use a public bucket.
- Environment values are loaded from `.env.local`, which is ignored by Git and is not tracked. The service-role key name exists in the local environment but its value was not read or exposed.
- There is no configured test script or local Supabase `config.toml`. Existing automated checks are lint and production build.

## Findings by priority

### Critical

No critical vulnerability was proven by this read-only pass. This is not a production security certification: unauthorized behavior and race conditions still need isolated authenticated/anonymous tests.

### High

1. **Customer purchase/payment workflow is incomplete in the application.** The customer payment page explicitly says proof upload is unavailable. No app code invokes the existing `create_marketplace_order` database RPC, and the webhook route returns HTTP 501. Admin payment review exists and its database trigger changes the order and credits seller ledger entries, but the customer-facing workflow cannot be verified end to end.
2. **Order creation has no idempotency protection.** The live `create_marketplace_order(jsonb)` function creates a new pending order on every valid invocation. The observed schema has no idempotency key or uniqueness rule preventing repeat submissions. The application currently has no caller, so this is a latent risk until checkout is connected.

### Medium

1. **Security-definer RPC surface needs tightening.** Supabase security advisors report eight `SECURITY DEFINER` functions executable by `anon` and `authenticated`. The inspected order RPC checks `auth.uid()` and sets an empty search path; trigger functions are trigger-only in normal Postgres use. However, `has_role(_uid, _role)` accepts an arbitrary user ID and can disclose role membership for known IDs. Restrict execution and enforce caller identity where compatible with RLS callers.
2. **Migration history has drift.** The live schema contains `company_content`, but the remote migration history lists only the three platform-storage migrations. Local company-content and team-photo migrations are not represented in that history. Reconcile before using automated migration deployment; do not blindly replay DDL against the live project.
3. **Database indexing needs query-aware review.** Live Supabase advisors report 17 foreign keys without covering indexes. They also report 39 multiple-permissive-policy combinations and 11 unused indexes. Some policy overlap is expected when admin and owner policies coexist; unused indexes should not be dropped based only on current low observed traffic.
4. **Payout balance reservation should be stress-tested.** Payout insertion checks the current ledger balance, but pending/approved payout requests do not reserve balance. The paid trigger rechecks balance under a seller-row lock, which protects the ledger from overpayment but can cause a previously approved payout to fail at settlement.

### Low

1. Supabase reports `public.set_updated_at` has a mutable search path.
2. Supabase Auth leaked-password protection is disabled in project settings.
3. The webhook endpoint is an explicit 501 placeholder. This is only a defect if the deployment is expected to accept a webhook; manual payment verification is the current visible design.

## Positive checks

- Inspected RLS policies keep `user_roles` writes admin-only; users can read only their own roles or act as admins.
- The profile update policy constrains a user's profile role to `customer`.
- Admin layout and server actions independently check authenticated admin status.
- Payment review only transitions a pending payment; its database trigger updates the order and records seller credits.
- Marketplace product source files are stored in a private bucket and storage policies are present for admin, developer-owned assets, and entitled purchasers.
- `.env.local` is ignored and is not tracked by Git. Secret values were not inspected.

## Prioritized implementation plan

1. Tighten function grants and caller checks; test RLS and Storage policies as anonymous, customer, developer, and admin identities.
2. Reconcile local/remote migration history without replaying or destructively changing production data. Review the 17 FK index candidates against actual query plans and workload before adding indexes.
3. Complete or explicitly scope customer checkout: call authenticated order creation, prevent duplicate submissions, add private proof upload with ownership checks, retain admin-only verification, and expose downloads only after entitlement checks.
4. Add idempotent audit/notification records for business-critical application, product, payment, and payout transitions using existing tables where suitable.
5. Add consistent backend validation, structured non-sensitive logging, health checks, and isolated tests for authorization, failure cases, and concurrent requests.
6. Run lint/build plus security/workflow checks in a non-production environment; record remaining hosting and Supabase Auth configuration risks.

## Audit limits

This pass inspected source, local migrations, the linked live schema/policies/advisors, and selected functions. It did not modify or query customer row contents, run destructive tests, inspect secret values, simulate authenticated users, or verify deployment provider settings. No production data or database schema was changed.
