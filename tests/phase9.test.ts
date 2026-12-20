import test from "node:test";
import assert from "node:assert/strict";
import { consumeRateLimit } from "../lib/security/rate-limit";
import { DEFAULT_ROLE_PERMISSIONS } from "../lib/admin/permissions";

test("rate limiter blocks repeated attempts", () => {
  const key = `test:${Date.now()}`;
  assert.equal(consumeRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(consumeRateLimit(key, 2, 60_000).allowed, true);
  assert.equal(consumeRateLimit(key, 2, 60_000).allowed, false);
});

test("support agent cannot receive financial permissions", () => {
  assert.equal(DEFAULT_ROLE_PERMISSIONS.SUPPORT_AGENT.includes("withdrawals.approve"), false);
  assert.equal(DEFAULT_ROLE_PERMISSIONS.SUPPORT_AGENT.includes("refunds.approve"), false);
});

test("super admin retains all permission declarations", () => {
  assert.ok(DEFAULT_ROLE_PERMISSIONS.SUPER_ADMIN.length > 20);
});

test("finance manager has financial permissions but no role management", () => {
  assert.equal(DEFAULT_ROLE_PERMISSIONS.FINANCE_MANAGER.includes("finance.read"), true);
  assert.equal(DEFAULT_ROLE_PERMISSIONS.FINANCE_MANAGER.includes("roles.manage"), false);
});
