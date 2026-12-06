import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    env: {
      NODE_ENV: "test",
      APP_DEMO: "1",
      SECRET_KEY: "test-secret-key-0123456789",
      DEMO_EMAIL: "demo@example.com",
    },
    // the integration test shares one database
    fileParallelism: false,
    testTimeout: 20_000,
  },
});
