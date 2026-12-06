// must stay the first import (loads .env files before other modules read process.env)
import "./env";
import mongoose from "mongoose";
import { buildApp, GRAPHQL_PATH } from "./app";
import config from "./config";
import Log from "./utils/log";

const main = async () => {
  Log.info(
    `env: ${process.env.NODE_ENV ?? "development"}${config.demo ? " (demo mode)" : ""}`
  );

  await mongoose.connect(config.mongoUri);
  Log.event("connected to mongodb");

  const app = await buildApp(config);
  const address = await app.listen({ port: config.port, host: config.host });
  Log.ready(`server on ${address}, graphql: ${address + GRAPHQL_PATH}`);

  const shutdown = async () => {
    await app.close();
    await mongoose.disconnect();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

main().catch((err) => {
  Log.error(err);
  process.exit(1);
});
