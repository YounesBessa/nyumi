// Integration tests: run the GraphQL schema against a real MongoDB.
// Set MONGODB_TEST_URI (for example mongodb://localhost:27017/nyumi-test);
// the tests are skipped otherwise. The database is wiped.
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createApolloServer } from "../src/app";
import User from "../src/models/User";
import { seedDemo } from "../src/scripts/seed";
import { hashRecoveryCode } from "../src/utils/recovery";

const uri = process.env.MONGODB_TEST_URI;
const server = createApolloServer();

type Result = { data?: Record<string, any> | null; errors?: any[] };

const run = async (
  query: string,
  variables: Record<string, unknown> = {},
  { token, ip = "10.0.0.1" }: { token?: string; ip?: string } = {}
): Promise<Result> => {
  const response = await server.executeOperation(
    { query, variables },
    {
      contextValue: {
        request: { headers: token ? { authorization: `Mskn ${token}` } : {} },
        ip,
      },
    }
  );
  if (response.body.kind !== "single") throw new Error("unexpected response");
  return response.body.singleResult as Result;
};

const REGISTER = `mutation($email: String!, $password: String!, $firstname: String!) {
  register(registerInput: { email: $email, password: $password, firstname: $firstname }) { id token email goals { step smoke } }
}`;
const LOGIN =
  "mutation($email: String!, $password: String!) { login(email: $email, password: $password) { id token firstname goals { step smoke } } }";

describe.skipIf(!uri)("GraphQL API (MongoDB)", () => {
  let token = "";

  beforeAll(async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(console, "log").mockImplementation(() => undefined);
    await mongoose.connect(uri as string);
    await mongoose.connection.dropDatabase();
    await server.start();
  });

  afterAll(async () => {
    await server.stop();
    await mongoose.disconnect();
  });

  it("registers a user with a normalized e-mail and validates input", async () => {
    const bad = await run(REGISTER, {
      email: "x",
      password: "1",
      firstname: "",
    });
    expect(bad.errors?.[0].extensions.code).toBe("BAD_USER_INPUT");
    expect(Object.keys(bad.errors?.[0].extensions.errors).sort()).toEqual([
      "email",
      "firstname",
      "password",
    ]);

    const res = await run(REGISTER, {
      email: "  Lou@Example.com ",
      password: "password-123",
      firstname: "Lou",
    });
    expect(res.errors).toBeUndefined();
    expect(res.data?.register.email).toBe("lou@example.com");
    token = res.data?.register.token;

    const again = await run(REGISTER, {
      email: "lou@example.com",
      password: "password-123",
      firstname: "Lou",
    });
    expect(again.errors?.[0].extensions.errors).toHaveProperty("email");
  });

  it("gives the same error for an unknown e-mail and a wrong password", async () => {
    const unknown = await run(LOGIN, {
      email: "nobody@example.com",
      password: "whatever-1",
    });
    const wrong = await run(LOGIN, {
      email: "lou@example.com",
      password: "wrong-password",
    });
    expect(unknown.errors?.[0].message).toBe(wrong.errors?.[0].message);
    const ok = await run(LOGIN, {
      email: "LOU@example.com",
      password: "password-123",
    });
    expect(ok.data?.login.firstname).toBe("Lou");
  });

  it("rate-limits login attempts", async () => {
    const codes: string[] = [];
    for (let i = 0; i < 12; i++) {
      const res = await run(
        LOGIN,
        { email: "lou@example.com", password: "nope-nope" },
        { ip: "10.0.0.99" }
      );
      codes.push(res.errors?.[0].extensions.code);
    }
    expect(codes.slice(0, 5)).toEqual(Array(5).fill("BAD_USER_INPUT"));
    expect(codes.at(-1)).toBe("TOO_MANY_REQUESTS");
  });

  it("requires authentication for private data", async () => {
    const res = await run("{ getAllSmoke { createdAt } }");
    expect(res.errors?.[0].extensions.code).toBe("UNAUTHENTICATED");
  });

  it("updates goals and returns a token with the new goals", async () => {
    const bad = await run(
      "mutation { updateUserGoals(goals: { step: -5, smoke: 3 }) { id } }",
      {},
      { token }
    );
    expect(bad.errors?.[0].extensions.errors).toHaveProperty("step");

    const res = await run(
      "mutation { updateUserGoals(goals: { step: 9000, smoke: 4 }) { token goals { step smoke } } }",
      {},
      { token }
    );
    expect(res.data?.updateUserGoals.goals).toEqual({ step: 9000, smoke: 4 });
    const payload = JSON.parse(
      Buffer.from(
        res.data?.updateUserGoals.token.split(".")[1],
        "base64url"
      ).toString()
    );
    expect(payload.goals).toEqual({ step: 9000, smoke: 4 });
  });

  it("logs cigarettes and steps and returns today's totals", async () => {
    expect(
      (await run("mutation { addSmoke }", {}, { token })).data?.addSmoke
    ).toBe(1);
    expect(
      (await run("mutation { addSmoke }", {}, { token })).data?.addSmoke
    ).toBe(2);
    expect(
      (await run("mutation { addWalk(amount: 1200) }", {}, { token })).data
        ?.addWalk
    ).toBe(1200);
    expect(
      (await run("mutation { addWalk(amount: 800) }", {}, { token })).data
        ?.addWalk
    ).toBe(2000);
    const bad = await run("mutation { addWalk(amount: -3) }", {}, { token });
    expect(bad.errors?.[0].extensions.code).toBe("BAD_USER_INPUT");

    const res = await run(
      "{ getAllSmoke(days: 7) { createdAt } getAllWalk(days: 7) { amount } }",
      {},
      { token }
    );
    expect(res.data?.getAllSmoke).toHaveLength(2);
    expect(
      res.data?.getAllWalk.map((w: { amount: number }) => w.amount)
    ).toEqual([1200, 800]);
  });

  it("resets a password with a valid code only, with limited attempts", async () => {
    const recover = await run(
      'mutation { recoverUser(email: "lou@example.com") { success message } }',
      {},
      { ip: "10.0.0.5" }
    );
    expect(recover.data?.recoverUser.success).toBe(true);
    const unknown = await run(
      'mutation { recoverUser(email: "ghost@example.com") { success message } }',
      {},
      { ip: "10.0.0.5" }
    );
    expect(unknown.data?.recoverUser).toEqual(recover.data?.recoverUser);

    const stored = await User.findOne({ email: "lou@example.com" });
    expect(stored?.recover?.codeHash).toMatch(/^[0-9a-f]{64}$/);
    // The real code was only "e-mailed": set a known one to finish the flow.
    await User.updateOne(
      { email: "lou@example.com" },
      { "recover.codeHash": hashRecoveryCode("123456"), "recover.attempts": 0 }
    );

    const CHANGE =
      'mutation($code: String!) { updateUserPassword(email: "lou@example.com", code: $code, password: "new-password-1", confirmPassword: "new-password-1") { token } }';
    const wrong = await run(CHANGE, { code: "654321" }, { ip: "10.0.0.6" });
    expect(wrong.errors?.[0].extensions.errors).toHaveProperty("code");
    const ok = await run(CHANGE, { code: "123456" }, { ip: "10.0.0.6" });
    expect(ok.data?.updateUserPassword.token).toBeTruthy();
    const reused = await run(CHANGE, { code: "123456" }, { ip: "10.0.0.7" });
    expect(reused.errors).toBeDefined();
    const login = await run(
      LOGIN,
      { email: "lou@example.com", password: "new-password-1" },
      { ip: "10.0.0.8" }
    );
    expect(login.data?.login).toBeTruthy();
  });

  it("seeds the demo account, which cannot be deleted in demo mode", async () => {
    await seedDemo({ reset: false });
    const login = await run(
      LOGIN,
      { email: "demo@example.com", password: "demo-password" },
      { ip: "10.0.0.20" }
    );
    const demoToken = login.data?.login.token;
    expect(login.data?.login.goals).toEqual({ step: 8000, smoke: 6 });
    const stats = await run(
      "{ getAllSmoke(days: 42) { createdAt } getAllWalk(days: 42) { amount } }",
      {},
      { token: demoToken }
    );
    expect(stats.data?.getAllSmoke.length).toBeGreaterThan(200);
    expect(stats.data?.getAllWalk.length).toBeGreaterThan(100);

    const del = await run("mutation { deleteUser }", {}, { token: demoToken });
    expect(del.errors?.[0].extensions.code).toBe("FORBIDDEN");

    // Other accounts can be deleted, with their statistics
    expect(
      (await run("mutation { deleteUser }", {}, { token })).data?.deleteUser
    ).toBe(true);
    const me = await run("{ getCurrentUser { id } }", {}, { token });
    expect(me.errors?.[0].extensions.code).toBe("UNAUTHENTICATED");
  });
});
