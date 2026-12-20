import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createSecureToken(bytes = 32) {
  return randomBytes(bytes).toString("hex");
}

export function createOtp() {
  return String(randomBytes(3).readUIntBE(0, 3) % 1000000).padStart(6, "0");
}
