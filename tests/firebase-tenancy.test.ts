import { describe, expect, it } from "vitest";
import {
  assertTenantId,
  assertTenantOwnership,
  canAccessOwnerOnlyArea,
  canMutateWorkspaceData,
  isAccountantRole,
  isWorkspaceOwnerRole,
} from "../src/index";
import {
  clientIpFromHeaders,
  isDisposableEmailDomain,
  isPublicEmailProvider,
  verifyTurnstileToken,
} from "../src/server";

describe("@epicscrum/firebase-tenancy", () => {
  it("enforces workspace RBAC roles", () => {
    expect(isWorkspaceOwnerRole(undefined)).toBe(true);
    expect(isAccountantRole("accountant")).toBe(true);
    expect(canMutateWorkspaceData("accountant")).toBe(false);
    expect(canMutateWorkspaceData("bookkeeper")).toBe(true);
    expect(canAccessOwnerOnlyArea("bookkeeper", "billing")).toBe(false);
  });

  it("enforces tenant isolation", () => {
    expect(assertTenantId(" biz_1 ")).toBe("biz_1");
    expect(() => assertTenantId("")).toThrow();
    expect(() => assertTenantOwnership({ business_id: "biz_2" }, "biz_1")).toThrow();
    expect(() => assertTenantOwnership({ business_id: "biz_1" }, "biz_1")).not.toThrow();
  });

  it("extracts client IP and classifies email domains", () => {
    const headers = new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" });
    expect(clientIpFromHeaders(headers)).toBe("1.2.3.4");
    expect(isDisposableEmailDomain("a@mailinator.com")).toBe(true);
    expect(isPublicEmailProvider("gmail.com")).toBe(true);
  });

  it("accepts non-production Turnstile test token", async () => {
    await expect(verifyTurnstileToken({ token: "e2e-turnstile-pass" })).resolves.toBe(true);
    await expect(verifyTurnstileToken({ token: "" })).resolves.toBe(false);
  });
});
