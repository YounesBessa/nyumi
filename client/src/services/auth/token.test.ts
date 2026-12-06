import { describe, expect, it } from "vitest";
import { userFromToken } from "./token";

const encode = (payload: object) =>
  [
    btoa(JSON.stringify({ alg: "HS256", typ: "JWT" })),
    btoa(JSON.stringify(payload)).replace(/=+$/, ""),
    "signature",
  ].join(".");

describe("userFromToken", () => {
  const payload = {
    id: "1",
    email: "demo@example.com",
    firstname: "Camille",
    goals: { step: 8000, smoke: 6 },
  };

  it("reads the user of a valid token", () => {
    const token = encode({ ...payload, exp: Date.now() / 1000 + 60 });
    expect(userFromToken(token)).toMatchObject({ ...payload, token });
  });

  it("ignores expired, malformed and missing tokens", () => {
    expect(
      userFromToken(encode({ ...payload, exp: Date.now() / 1000 - 60 }))
    ).toBeNull();
    expect(userFromToken("not-a-token")).toBeNull();
    expect(userFromToken(null)).toBeNull();
  });
});
