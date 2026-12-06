import { describe, expect, it, vi } from "vitest";
import jwt from "jsonwebtoken";
import { buildMongoUri, loadConfig } from "../src/config";
import { sendMail } from "../src/services/mail";
import { buildDemoHistory } from "../src/scripts/seed";
import checkAuth, { generateToken } from "../src/utils/checkAuth";
import { RateLimiter } from "../src/utils/rateLimit";
import {
  generateRecoveryCode,
  hashRecoveryCode,
  recoveryCodeMatches,
  recoveryExpired,
} from "../src/utils/recovery";
import {
  validateChangePasswordInput,
  validateGoals,
  validateRegisterInput,
  validateWalkAmount,
} from "../src/utils/validators";

describe("validators", () => {
  it("rejects bad registration input", () => {
    const { valid, errors } = validateRegisterInput(
      "not-an-email",
      "short",
      " "
    );
    expect(valid).toBe(false);
    expect(Object.keys(errors).sort()).toEqual([
      "email",
      "firstname",
      "password",
    ]);
  });

  it("accepts good registration input", () => {
    expect(validateRegisterInput("a@b.fr", "long-enough", "Lou").valid).toBe(
      true
    );
  });

  it("checks goals are integers in range", () => {
    expect(validateGoals({ step: 8000, smoke: 5 }).valid).toBe(true);
    expect(validateGoals({ step: -1, smoke: 5 }).errors).toHaveProperty("step");
    expect(validateGoals({ step: 10, smoke: 2.5 }).errors).toHaveProperty(
      "smoke"
    );
  });

  it("checks step amounts", () => {
    expect(validateWalkAmount(1200).valid).toBe(true);
    expect(validateWalkAmount(0).valid).toBe(false);
    expect(validateWalkAmount(1_000_000).valid).toBe(false);
  });

  it("requires a 6-digit code and matching passwords", () => {
    const r = validateChangePasswordInput(
      "a@b.fr",
      "1234",
      "password1",
      "password2"
    );
    expect(r.errors).toHaveProperty("code");
    expect(r.errors).toHaveProperty("confirmPassword");
  });
});

describe("recovery code", () => {
  it("is 6 random digits, stored hashed", () => {
    const codes = new Set(Array.from({ length: 50 }, generateRecoveryCode));
    for (const code of codes) expect(code).toMatch(/^\d{6}$/);
    expect(codes.size).toBeGreaterThan(40);
    const code = generateRecoveryCode();
    const hash = hashRecoveryCode(code);
    expect(hash).not.toContain(code);
    expect(recoveryCodeMatches(code, hash)).toBe(true);
    expect(
      recoveryCodeMatches("000000" === code ? "111111" : "000000", hash)
    ).toBe(false);
  });

  it("expires after 30 minutes", () => {
    const now = Date.now();
    expect(recoveryExpired(new Date(now - 29 * 60_000), now)).toBe(false);
    expect(recoveryExpired(new Date(now - 31 * 60_000), now)).toBe(true);
  });
});

describe("RateLimiter", () => {
  it("blocks after the limit until the window ends", () => {
    let now = 0;
    const limiter = new RateLimiter(3, 60_000, () => now);
    expect([1, 2, 3].map(() => limiter.hit("ip"))).toEqual([0, 0, 0]);
    expect(limiter.hit("ip")).toBe(60);
    expect(limiter.hit("other")).toBe(0);
    now = 60_001;
    expect(limiter.hit("ip")).toBe(0);
  });
});

describe("auth token", () => {
  const secret = "unit-test-secret-0123456789";
  const user = {
    id: "abc",
    email: "a@b.fr",
    firstname: "Lou",
    goals: { step: 1, smoke: 2 },
  };
  const ctx = (authorization?: string) => ({
    request: { headers: { authorization } },
  });

  it("round-trips through checkAuth", () => {
    const token = generateToken(user, secret, "1h");
    const auth = checkAuth(ctx(`Mskn ${token}`), secret);
    expect(auth).toMatchObject({ id: "abc", goals: { step: 1, smoke: 2 } });
  });

  it("rejects missing, malformed, forged and expired tokens", () => {
    expect(() => checkAuth(ctx(), secret)).toThrow(/header/);
    expect(() => checkAuth(ctx("Bearer x"), secret)).toThrow(/Mskn/);
    const forged = generateToken(user, "another-secret-0123456789", "1h");
    expect(() => checkAuth(ctx(`Mskn ${forged}`), secret)).toThrow(/Invalid/);
    const expired = jwt.sign(
      { id: "abc", exp: Math.floor(Date.now() / 1000) - 10 },
      secret
    );
    expect(() => checkAuth(ctx(`Mskn ${expired}`), secret)).toThrow(/Invalid/);
  });
});

describe("config", () => {
  it("refuses to start in production without a real secret", () => {
    expect(() => loadConfig({ NODE_ENV: "production" })).toThrow(/SECRET_KEY/);
    expect(
      loadConfig({ NODE_ENV: "production", SECRET_KEY: "x".repeat(32) })
        .production
    ).toBe(true);
  });

  it("builds the Mongo URI", () => {
    expect(buildMongoUri({ MONGODB_URI: "mongodb://m/x" })).toBe(
      "mongodb://m/x"
    );
    expect(
      buildMongoUri({
        MONGODB_METHOD: "mongodb",
        MONGODB_USERNAME: "u",
        MONGODB_PASSWORD: "p@ss",
        MONGODB_SERVER_URI: "db:27017",
        MONGODB_DATABASE: "nyumi",
      })
    ).toBe("mongodb://u:p%40ss@db:27017/nyumi");
  });
});

describe("mail", () => {
  it("does not send anything in demo mode", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const result = await sendMail(
      { to: "a@b.fr", subject: "s", text: "t", html: "h" },
      {
        demo: true,
        mail: {
          host: "smtp.example.com",
          port: 465,
          user: "",
          pass: "",
          from: "x",
        },
      }
    );
    expect(result).toEqual({ delivered: false, reason: "demo" });
    warn.mockRestore();
  });
});

describe("demo history", () => {
  it("covers six weeks, trending the right way, never in the future", () => {
    const now = new Date(2026, 11, 6, 15, 0);
    const { smokes, walks } = buildDemoHistory(now);
    expect(smokes.every((d) => d <= now)).toBe(true);
    const day = (d: Date) => d.toDateString();
    const perDay = (dates: Date[]) =>
      dates.reduce<Record<string, number>>(
        (acc, d) => ({ ...acc, [day(d)]: (acc[day(d)] || 0) + 1 }),
        {}
      );
    const counts = Object.values(perDay(smokes));
    expect(counts.length).toBe(42);
    const firstWeek = counts.slice(0, 7).reduce((a, b) => a + b, 0);
    const lastWeek = counts.slice(-8, -1).reduce((a, b) => a + b, 0);
    expect(lastWeek).toBeLessThan(firstWeek);
    expect(walks.every((w) => w.amount > 0)).toBe(true);
  });
});
