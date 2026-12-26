# @epicscrum/firebase-tenancy

Multi-tenant RBAC permission predicates, tenant-isolation assertions, Firestore-backed
rate-limiting, Cloudflare Turnstile verification, and disposable/public email-domain
guards for Firebase-backed multi-tenant applications. Written in TypeScript, published
as dual ESM/CJS with generated type declarations.

This README is written for both human developers and AI coding agents integrating the
package: every export listed below is derived directly from the package's source and
its public entry points (`./src/index.ts`, `./src/server.ts`), so it can be used as an
accurate reference without reading the source.

## Install

Pin the exact version — this package does not follow semver guarantees across minor
releases yet:

```sh
npm install --save-exact @epicscrum/firebase-tenancy
```

## Entry points

The package exposes two subpaths with a strict client/server split:

### `@epicscrum/firebase-tenancy` (client-safe)

Pure functions with no Node-only or network dependencies. Safe to bundle into
browser/client code.

- `isWorkspaceOwnerRole(teamRole): boolean` — true when the role represents the
  workspace owner (no team role, or `"owner"`).
- `isAccountantRole(teamRole): boolean` — true for the read-only accountant role.
- `isBookkeeperRole(teamRole): boolean` — true for the full-access bookkeeper role.
- `canMutateWorkspaceData(teamRole): boolean` — false only for the accountant role.
- `canAccessOwnerOnlyArea(teamRole, area): boolean` — true only for the workspace owner.
- `TEAM_MEMBER_ROLES` — `["user", "accountant", "bookkeeper"]`.
- `OWNER_ONLY_AREAS` / `OwnerOnlyArea` — `"billing" | "team_seats" | "banking_details" | "workspace_deletion"`.
- `TenantIsolationError` — thrown by the tenant-assertion helpers below.
- `assertTenantId(tenantId, fieldName?): string` — throws `TenantIsolationError` unless
  given a non-empty tenant identifier (defaults to validating a `business_id` field).
- `assertTenantOwnership(record, activeTenantId): void` — throws `TenantIsolationError`
  if a loaded record's `business_id`/`org_id` does not match the caller's active tenant.

### `@epicscrum/firebase-tenancy/server` (server-only)

Depends on Node APIs (`node:crypto`, `node:dns/promises`) and outbound network calls.
Do not import this subpath from client/browser bundles.

- `createRateLimiter(store, options?)` — returns a `consumeRateLimit(rule)` function
  that enforces a fixed-window limit against a Firestore-like transactional store
  (`RateLimitStoreLike`). Fails open (returns `true`) if the store transaction throws.
- `clientIpFromHeaders(headers): string` — extracts a client IP from
  `x-forwarded-for`/`x-real-ip` request headers.
- `RateLimitRule`, `RateLimitStoreLike` — supporting types for `createRateLimiter`.
- `verifyTurnstileToken(input): Promise<boolean>` — verifies a Cloudflare Turnstile
  token against Cloudflare's `siteverify` endpoint, reading `TURNSTILE_SECRET_KEY` from
  the environment when no `secretKey` is supplied.
- `extractEmailDomain(email): string` — lowercases and returns the domain portion of an
  email address.
- `isDisposableEmailDomain(email): boolean` — checks the email's domain against a
  curated disposable-inbox-provider list.
- `isPublicEmailProvider(domainOrEmail): boolean` — checks against a curated list of
  consumer mailbox providers (Gmail, Outlook, etc.).
- `verifyEmailDomainMx(email): Promise<boolean>` — resolves MX records for the email's
  domain to confirm it can receive mail; short-circuits to `true` in `NODE_ENV=test` or
  for known-safe domains, and fails open on ambiguous DNS errors.

## Security notes

- **RBAC predicates are advisory, not enforcement.** `isWorkspaceOwnerRole`,
  `canMutateWorkspaceData`, and `canAccessOwnerOnlyArea` are pure, client-safe
  predicates meant to drive UI state. The real authorization boundary must live in your
  Firestore security rules and server-side (Admin SDK) checks — never trust these
  functions alone to gate a privileged action.
- **Tenant isolation must be asserted on every cross-tenant-capable read.**
  `assertTenantOwnership` throws `TenantIsolationError` on mismatch rather than
  returning a boolean, specifically so a forgotten check fails loudly (as an uncaught
  exception) instead of silently granting access.
- **The rate limiter fails open.** `createRateLimiter`'s `consumeRateLimit` returns
  `true` if the underlying Firestore transaction throws, so a store outage does not
  block legitimate traffic — but it also means the limiter is not a hard backstop
  against abuse during an outage. Pair it with upstream infrastructure-level limits for
  defense in depth.
- **Turnstile verification has a non-production bypass.** `verifyTurnstileToken`
  accepts a fixed set of test tokens when not running with `NODE_ENV=production` (or
  when using Cloudflare's published dummy secret). Confirm `NODE_ENV=production` is set
  in every real deployment environment.
- **The MX guard fails open on ambiguous DNS errors.** `verifyEmailDomainMx` only
  returns `false` for definitive non-existence (`ENOTFOUND`/`ENODATA`); timeouts and
  other transient DNS failures resolve to `true` so a flaky resolver cannot be used to
  block legitimate sign-ups. Use it alongside, not instead of, the disposable/public
  domain lists.

## Verification

After cloning or modifying this package, run:

```sh
npm run typecheck
npm test
npm run build
npm run smoke
```

`npm run smoke` imports the built ESM entry point (`dist/esm/index.js`) to catch
packaging regressions (e.g. missing `.js` extensions on internal imports) that
type-checking and unit tests alone would not surface. All four are run together via
`prepublishOnly` before every publish.

## Choosing this package

For guidance on when to pull this package into an `@epicscrum` application versus
implementing tenancy/security logic locally, see the
[package selection guide](https://github.com/epicscrum/EpicScrum/blob/main/docs/package-selection-guide.md).
