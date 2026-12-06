import { createHash, randomInt, timingSafeEqual } from "node:crypto";

export const RECOVERY_TTL_MS = 30 * 60 * 1000;
export const RECOVERY_MAX_ATTEMPTS = 5;

/** Random 6-digit code from a cryptographically secure source. */
export const generateRecoveryCode = (): string =>
  randomInt(0, 1_000_000).toString().padStart(6, "0");

/** Only the SHA-256 hash of the code is stored in the database. */
export const hashRecoveryCode = (code: string): string =>
  createHash("sha256").update(code).digest("hex");

export const recoveryCodeMatches = (code: string, hash: string): boolean => {
  const a = Buffer.from(hashRecoveryCode(code), "hex");
  const b = Buffer.from(hash || "", "hex");
  return a.length === b.length && timingSafeEqual(a, b);
};

export const recoveryExpired = (createdAt: Date | string, now = Date.now()) =>
  now - new Date(createdAt).valueOf() > RECOVERY_TTL_MS;
