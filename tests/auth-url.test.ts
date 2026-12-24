import test from "node:test";
import assert from "node:assert/strict";
import { getAuthBaseUrl } from "../lib/auth/url";

test("production Auth.js URL follows the configured public application origin", () => {
  assert.equal(
    getAuthBaseUrl({
      NODE_ENV: "production",
      NEXT_PUBLIC_APP_URL: "https://alljobmitra.in/",
    }),
    "https://alljobmitra.in/api/auth",
  );
});

test("explicit Auth.js URL takes precedence over the public application URL", () => {
  assert.equal(
    getAuthBaseUrl({
      NODE_ENV: "production",
      AUTH_URL: "https://auth.example.com/api/auth/",
      NEXT_PUBLIC_APP_URL: "https://alljobmitra.in",
    }),
    "https://auth.example.com/api/auth",
  );
});

test("development keeps request-host inference when AUTH_URL is not explicitly configured", () => {
  assert.equal(
    getAuthBaseUrl({
      NODE_ENV: "development",
      NEXT_PUBLIC_APP_URL: "https://alljobmitra.in",
    }),
    undefined,
  );
});
