import test from "node:test";
import assert from "node:assert/strict";
import { getDatabaseErrorCode, isDatabaseUnavailableError, isMissingDatabaseTableError } from "../lib/db/errors";

test("database table error guard only accepts Prisma missing-table errors", () => {
  assert.equal(isMissingDatabaseTableError({ code: "P2021" }), true);
  assert.equal(isMissingDatabaseTableError({ code: "P2022" }), false);
  assert.equal(isMissingDatabaseTableError(new Error("P2021")), false);
  assert.equal(isMissingDatabaseTableError(null), false);
});

test("database connectivity errors are identified without treating arbitrary errors as outages", () => {
  assert.equal(getDatabaseErrorCode({ code: "P1001" }), "P1001");
  assert.equal(isDatabaseUnavailableError({ code: "P1001" }), true);
  assert.equal(isDatabaseUnavailableError({ code: "P1002" }), true);
  assert.equal(isDatabaseUnavailableError({ code: "P1017" }), true);
  assert.equal(isDatabaseUnavailableError({ code: "P2002" }), false);
  assert.equal(isDatabaseUnavailableError(new Error("P1001")), false);
});
