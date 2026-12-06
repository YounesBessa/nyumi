// Central place for environment variables. ./env must be imported first so
// .env files are loaded before this module reads process.env.

const isTrue = (value: string | undefined): boolean =>
  ["1", "true", "yes", "on"].includes((value || "").trim().toLowerCase());

const DEFAULT_ORIGINS = [
  "capacitor://localhost",
  "ionic://localhost",
  "http://localhost",
  "http://localhost:5173",
  "http://localhost:8100",
];

export const DEV_SECRET = "nyumi-dev-secret-change-me";

/** Builds the MongoDB connection string from MONGODB_URI or the MONGODB_* parts. */
export const buildMongoUri = (env: NodeJS.ProcessEnv): string => {
  if (env.MONGODB_URI) return env.MONGODB_URI;
  const method = env.MONGODB_METHOD || "mongodb+srv";
  const user = env.MONGODB_USERNAME || "";
  const pass = env.MONGODB_PASSWORD || "";
  const host = env.MONGODB_SERVER_URI || "localhost:27017";
  const db = env.MONGODB_DATABASE || "nyumi";
  const params = (env.MONGODB_PARAMS || "").split(",").filter(Boolean);
  const credentials = user
    ? `${encodeURIComponent(user)}:${encodeURIComponent(pass)}@`
    : "";
  const query = params.length > 0 ? `?${params.join("&")}` : "";
  return `${method}://${credentials}${host}/${db}${query}`;
};

export const loadConfig = (env: NodeJS.ProcessEnv = process.env) => {
  const production = env.NODE_ENV === "production";
  const secretKey = env.SECRET_KEY || "";
  if (production && (secretKey.length < 16 || secretKey === DEV_SECRET)) {
    throw new Error(
      "SECRET_KEY must be set to a random string of at least 16 characters in production"
    );
  }

  return {
    production,
    port: Number(env.PORT) || 8000,
    host: env.HOST || (production ? "0.0.0.0" : "localhost"),
    mongoUri: buildMongoUri(env),
    secretKey: secretKey || DEV_SECRET,
    tokenTtl: env.JWT_EXPIRES_IN || "30d",
    demo: isTrue(env.APP_DEMO),
    demoEmail: (env.DEMO_EMAIL || "demo@example.com").toLowerCase(),
    demoPassword: env.DEMO_PASSWORD || "demo-password",
    trustProxy: isTrue(env.TRUST_PROXY),
    corsOrigins: env.CORS_ORIGINS
      ? env.CORS_ORIGINS.split(",")
          .map((o) => o.trim())
          .filter(Boolean)
      : DEFAULT_ORIGINS,
    mail: {
      host: env.MAIL_HOST || "",
      port: Number(env.MAIL_PORT) || 465,
      user: env.MAIL_USER || "",
      pass: env.MAIL_PASS || "",
      from: env.MAIL_FROM || env.MAIL_USER || "no-reply@nyumi.local",
    },
  };
};

export type Config = ReturnType<typeof loadConfig>;

const config = loadConfig();

export default config;
