export class TenantIsolationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TenantIsolationError";
  }
}

/** Ensures a non-empty tenant identifier (`business_id` / `org_id`). */
export function assertTenantId(tenantId: unknown, fieldName = "business_id"): string {
  if (typeof tenantId !== "string" || tenantId.trim().length === 0) {
    throw new TenantIsolationError(`Missing or invalid ${fieldName}`);
  }
  return tenantId.trim();
}

/** Verifies a loaded record belongs to the caller's active tenant. */
export function assertTenantOwnership(
  record: { readonly business_id?: unknown; readonly org_id?: unknown } | null | undefined,
  activeTenantId: string
): void {
  const expected = assertTenantId(activeTenantId);
  const actual = record?.business_id ?? record?.org_id;
  if (actual !== expected) {
    throw new TenantIsolationError("Cross-tenant access denied");
  }
}
