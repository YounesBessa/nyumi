import { ApolloServer, type ApolloServerPlugin } from "@apollo/server";
import fastifyApollo, {
  fastifyApolloDrainPlugin,
} from "@as-integrations/fastify";
import cors from "@fastify/cors";
import fastify from "fastify";
import mongoose from "mongoose";
import type { Config } from "./config";
import type { Context } from "./graphql/context";
import resolvers from "./graphql/resolvers";
import typeDefs from "./graphql/typeDefs";
import Log from "./utils/log";

export const GRAPHQL_PATH = "/graphql";

// Logs unexpected errors (input/auth errors are part of normal use).
const ERROR_LOGGING: ApolloServerPlugin<Context> = {
  async requestDidStart() {
    return {
      async didEncounterErrors({ errors, operationName }) {
        for (const error of errors) {
          const code = error.extensions?.code;
          if (
            code === "BAD_USER_INPUT" ||
            code === "UNAUTHENTICATED" ||
            code === "FORBIDDEN" ||
            code === "TOO_MANY_REQUESTS"
          )
            continue;
          Log.error(`${operationName ?? "anonymous"}:`, error);
        }
      },
    };
  },
};

export const createApolloServer = (
  plugins: ApolloServerPlugin<Context>[] = []
) =>
  new ApolloServer<Context>({
    typeDefs,
    resolvers,
    plugins: [ERROR_LOGGING, ...plugins],
  });

/** Builds the Fastify app with the GraphQL endpoint (does not listen). */
export const buildApp = async (config: Config) => {
  const app = fastify({ trustProxy: config.trustProxy, bodyLimit: 100_000 });

  await app.register(cors, {
    origin: (origin, callback) => {
      // Requests without Origin (mobile WebView on some platforms, curl) are allowed.
      // Other origins get no CORS headers, so browsers block the response.
      callback(null, !origin || config.corsOrigins.includes(origin));
    },
    methods: ["GET", "HEAD", "POST"],
  });

  app.get("/health", async (_request, reply) => {
    const db = mongoose.connection.readyState === 1;
    return reply.code(db ? 200 : 503).send({ ok: db, demo: config.demo });
  });

  const server = createApolloServer([fastifyApolloDrainPlugin(app)]);
  await server.start();
  await app.register(fastifyApollo(server), {
    path: GRAPHQL_PATH,
    context: async (request) => ({ request, ip: request.ip }),
  });

  return app;
};
