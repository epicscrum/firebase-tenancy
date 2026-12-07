import { resolveMx } from "node:dns/promises";
import {
  DISPOSABLE_EMAIL_DOMAINS,
  MX_SKIP_DOMAINS,
  PUBLIC_EMAIL_PROVIDERS,
} from "./disposable-domains.js";

const MX_TIMEOUT_MS = 2500;
const DEFINITIVE_DNS_CODES = new Set(["ENOTFOUND", "ENODATA"]);

export function extractEmailDomain(email: string): string {
  const value = email.trim().toLowerCase();
  const at = value.lastIndexOf("@");
  return at < 0 ? "" : value.slice(at + 1);
}

export function isDisposableEmailDomain(email: string): boolean {
  const domain = extractEmailDomain(email);
  return domain !== "" && DISPOSABLE_EMAIL_DOMAINS.has(domain);
}

export function isPublicEmailProvider(domainOrEmail: string): boolean {
  const value = domainOrEmail.trim().toLowerCase();
  const domain = value.includes("@") ? extractEmailDomain(value) : value;
  return domain !== "" && PUBLIC_EMAIL_PROVIDERS.has(domain);
}

export async function verifyEmailDomainMx(email: string): Promise<boolean> {
  const domain = extractEmailDomain(email);
  if (!domain) return false;
  if (process.env.NODE_ENV === "test" || MX_SKIP_DOMAINS.has(domain)) return true;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const records = await Promise.race([
      resolveMx(domain),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("MX_TIMEOUT")), MX_TIMEOUT_MS);
      }),
    ]);
    return Array.isArray(records) && records.length > 0;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    return !DEFINITIVE_DNS_CODES.has(code ?? "");
  } finally {
    if (timer) clearTimeout(timer);
  }
}
