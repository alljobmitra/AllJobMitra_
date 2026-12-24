import test from "node:test";
import assert from "node:assert/strict";
import { loginSchema, registerSchema } from "../lib/validations/auth";

const validRegistration = {
  name: "Example User",
  email: "  EXAMPLE@example.com  ",
  phone: "+1 (555) 123-4567",
  password: "SecurePass123!",
  confirmPassword: "SecurePass123!",
  role: "CUSTOMER",
  termsAccepted: true,
};

test("registration normalizes email and phone and enforces a strong matching password", () => {
  const parsed = registerSchema.safeParse(validRegistration);
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.email, "example@example.com");
  assert.equal(parsed.data.phone, "+15551234567");
});

test("registration rejects weak passwords, mismatched confirmation, and unaccepted terms", () => {
  assert.equal(registerSchema.safeParse({ ...validRegistration, password: "short", confirmPassword: "short" }).success, false);
  assert.equal(registerSchema.safeParse({ ...validRegistration, confirmPassword: "DifferentPass123!" }).success, false);
  assert.equal(registerSchema.safeParse({ ...validRegistration, termsAccepted: false }).success, false);
});

test("login normalizes email and rejects malformed credentials", () => {
  const parsed = loginSchema.safeParse({ email: " USER@example.com ", password: "secret" });
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.email, "user@example.com");
  assert.equal(loginSchema.safeParse({ email: "invalid", password: "" }).success, false);
});
