import test from "node:test";
import assert from "node:assert/strict";
import { getDashboardPathForRoles } from "../lib/auth/routes";

test("single-role accounts land on the matching role dashboard", () => {
  assert.equal(getDashboardPathForRoles(["CUSTOMER"]), "/customer/dashboard");
  assert.equal(getDashboardPathForRoles(["WORKER"]), "/worker/dashboard");
  assert.equal(getDashboardPathForRoles(["JOB_SEEKER"]), "/job-seeker/dashboard");
  assert.equal(getDashboardPathForRoles(["EMPLOYER"]), "/employer/dashboard");
  assert.equal(getDashboardPathForRoles(["RECRUITER"]), "/recruiter/dashboard");
  assert.equal(getDashboardPathForRoles(["BUSINESS"]), "/business/dashboard");
});

test("multi-role and administrative accounts use the unified dashboard", () => {
  assert.equal(getDashboardPathForRoles(["CUSTOMER", "WORKER"]), "/dashboard");
  assert.equal(getDashboardPathForRoles(["ADMIN"]), "/dashboard");
  assert.equal(getDashboardPathForRoles([]), "/dashboard");
});
