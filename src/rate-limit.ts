import { createHash } from "node:crypto";

export interface RateLimitRule {
  readonly key: string;
  readonly limit: number;
  readonly windowMs: number;
}

export interface RateLimitStoreLike {
  collection(name: string): {
    doc(id: string): unknown;
  };
  runTransaction<T>(fn: (tx: {
    get(ref: unknown): Promise<{ exists: boolean; data(): unknown }>;
    set(ref: unknown, data: Record<string, unknown>): void;
    update(ref: unknown, data: Record<string, unknown>): void;
  }) => Promise<T>): Promise<T>;
}

export function clientIpFromHeaders(headers: { get(name: string): string | null }): string {
  const forwarded = headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  return first || headers.get("x-real-ip")?.trim() || "unknown";
}

export function createRateLimiter(
  store: RateLimitStoreLike,
  options?: { readonly collection?: string; readonly createExpiry?: (ms: number) => unknown }
) {
  const collection = options?.collection ?? "rate_limits";
  const createExpiry = options?.createExpiry ?? ((ms: number) => new Date(ms));

  return async function consumeRateLimit(rule: RateLimitRule): Promise<boolean> {
    const docId = createHash("sha256").update(rule.key).digest("hex");
    const ref = store.collection(collection).doc(docId);
    try {
      return await store.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const now = Date.now();
        const data = snap.exists
          ? (snap.data() as { count?: number; window_start_ms?: number } | undefined)
          : undefined;
        const windowStart = data?.window_start_ms ?? 0;

        if (!snap.exists || now - windowStart >= rule.windowMs) {
          tx.set(ref, {
            count: 1,
            window_start_ms: now,
            expires_at: createExpiry(now + rule.windowMs),
          });
          return true;
        }

        const nextCount = (data?.count ?? 0) + 1;
        if (nextCount > rule.limit) return false;
        tx.update(ref, {
          count: nextCount,
          expires_at: createExpiry(windowStart + rule.windowMs),
        });
        return true;
      });
    } catch {
      return true;
    }
  };
}
