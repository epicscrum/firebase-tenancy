/**
 * 🏛️ CodeSentry | Anti-Spam Domain Catalogues (EPIC-AUTH-004, TASK-1A)
 * FILEPATH: src/lib/security/disposable-domains.constants.ts
 *
 * Two static catalogues used by the self-serve sign-up guardrails:
 *
 *   1. `DISPOSABLE_EMAIL_DOMAINS` — throw-away inbox providers that are refused
 *      outright at `/register` (curated; extend as abuse patterns emerge).
 *   2. `PUBLIC_EMAIL_PROVIDERS` — consumer mailbox providers. A public provider
 *      domain is shared by millions of unrelated people, so the 1-trial cap
 *      checks those sign-ups per email and per phone only, never per domain.
 *
 * Every entry is lower-case and compared against the part after the last `@`.
 */

export const DISPOSABLE_EMAIL_DOMAINS: ReadonlySet<string> = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamail.biz",
  "guerrillamailblock.com",
  "sharklasers.com",
  "grr.la",
  "10minutemail.com",
  "10minutemail.net",
  "20minutemail.com",
  "tempmail.com",
  "temp-mail.org",
  "temp-mail.io",
  "tempmailo.com",
  "tempail.com",
  "throwawaymail.com",
  "trashmail.com",
  "trashmail.net",
  "trashmail.de",
  "yopmail.com",
  "yopmail.net",
  "yopmail.fr",
  "getnada.com",
  "nada.email",
  "dispostable.com",
  "maildrop.cc",
  "mailnesia.com",
  "mintemail.com",
  "mohmal.com",
  "fakeinbox.com",
  "fakemail.net",
  "emailondeck.com",
  "burnermail.io",
  "spamgourmet.com",
  "getairmail.com",
  "mytemp.email",
  "tmpmail.org",
  "tmpmail.net",
  "discard.email",
  "moakt.com",
  "mailcatch.com",
  "inboxkitten.com",
  "harakirimail.com",
  "33mail.com",
  "anonbox.net",
  "mailforspam.com",
  "spambox.us",
  "spam4.me",
  "tempinbox.com",
  "zetmail.com",
  "mail.tm",
  "emailfake.com",
  "crazymailing.com",
  "owlymail.com",
  "luxusmail.org",
  "jetable.org",
  "email-fake.com",
  "tempr.email",
  "1secmail.com",
  "1secmail.net",
  "1secmail.org",
]);

export const PUBLIC_EMAIL_PROVIDERS: ReadonlySet<string> = new Set([
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "outlook.co.za",
  "hotmail.com",
  "hotmail.co.za",
  "live.com",
  "live.co.za",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "yahoo.com",
  "yahoo.co.uk",
  "yahoo.co.za",
  "ymail.com",
  "aol.com",
  "mweb.co.za",
  "vodamail.co.za",
  "telkomsa.net",
  "afrihost.co.za",
  "webmail.co.za",
  "isat.co.za",
  "absamail.co.za",
  "vodacom.blackberry.com",
  "proton.me",
  "protonmail.com",
  "pm.me",
  "gmx.com",
  "zoho.com",
  "mail.com",
  "yandex.com",
  "fastmail.com",
]);

/**
 * Domains that never have (or never need) live DNS resolution. Used by the MX
 * guard so tests, fixtures and Resend's sandbox sender are not looked up.
 */
export const MX_SKIP_DOMAINS: ReadonlySet<string> = new Set([
  "example.com",
  "example.test",
  "client.test",
  "merchant.test",
  "resend.dev",
]);
