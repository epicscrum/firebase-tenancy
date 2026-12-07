const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const DEV_SECRET = "1x0000000000000000000000000000000AA";
const NON_PRODUCTION_TEST_TOKENS: ReadonlySet<string> = new Set([
  "1x00000000000000000000AA",
  "e2e-turnstile-pass",
]);
const MAX_TOKEN_LENGTH = 2048;
const REQUEST_TIMEOUT_MS = 5000;

export interface VerifyTurnstileInput {
  readonly token: string | null | undefined;
  readonly remoteIp?: string | null;
  readonly secretKey?: string | null;
}

export async function verifyTurnstileToken(input: VerifyTurnstileInput): Promise<boolean> {
  const token = typeof input.token === "string" ? input.token.trim() : "";
  if (!token || token.length > MAX_TOKEN_LENGTH) return false;

  const isProd = process.env.NODE_ENV === "production";
  const secret = input.secretKey?.trim() || process.env.TURNSTILE_SECRET_KEY?.trim() || (isProd ? "" : DEV_SECRET);
  if (!secret) return false;

  if ((!isProd || secret === DEV_SECRET) && NON_PRODUCTION_TEST_TOKENS.has(token)) {
    return true;
  }

  const body = new URLSearchParams({ secret, response: token });
  if (input.remoteIp) body.set("remoteip", input.remoteIp);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: controller.signal,
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
