// must stay the first import (loads .env files before other modules read process.env)
import "./env";
import { ApolloServer, ApolloServerPlugin } from "@apollo/server";
import fastifyApollo, {
  fastifyApolloDrainPlugin,
} from "@as-integrations/fastify";
import cors, { FastifyCorsOptions } from "@fastify/cors";
import dotenv from "dotenv-flow";
import fastify, { FastifyRequest } from "fastify";

import resolvers from "./graphql/resolvers";
import typeDefs from "./graphql/typeDefs";
import Log from "./utils/log";
import { MongoDBConfig } from "./services/mongodb/config";

type Context = { request: FastifyRequest };

const GRAPHQL_PATH = "/graphql";

// main function
const main = async () => {
  // load dotenv files
  // .env files are loaded in ./env (first import)
  Log.info(`current env ${process.env.NODE_ENV}`);

  // log dotenv files in console
  dotenv
    .listFiles({ path: ".", node_env: process.env.NODE_ENV })
    .forEach((file) => Log.info(`loaded env from ${file}`));

  // define app props with env vars
  const dbConfig = new MongoDBConfig({
    method: process.env.MONGODB_METHOD,
    username: process.env.MONGODB_USERNAME || "",
    password: process.env.MONGODB_PASSWORD || "",
    serverUri: process.env.MONGODB_SERVER_URI || "",
    databaseName: process.env.MONGODB_DATABASE || "",
    params: process.env.MONGODB_PARAMS?.split(",") || [],
  });

  // APOLLO PLUGINS

  const BASIC_LOGGING: ApolloServerPlugin<Context> = {
    // Fires whenever a GraphQL request is received from a client.
    async requestDidStart(requestContext) {
      Log.info("request started:", requestContext.request.query ?? "");

      return {
        // Fires whenever Apollo Server will parse a GraphQL
        // request to create its associated document AST.
        async parsingDidStart() {
          Log.info("parsing started");
        },

        // Fires whenever Apollo Server will validate a
        // request's document AST against your GraphQL schema.
        async validationDidStart() {
          Log.info("validation started");
        },

        async didEncounterErrors(requestContext) {
          Log.error(requestContext.errors);
        },
      };
    },
  };

  // CORS

  const allowedOrigins = [
    "capacitor://localhost",
    "ionic://localhost",
    "http://localhost",
    "http://localhost:8080",
    "http://localhost:8100",
    "http://172.20.10.12:8100",
    "http://172.20.10.10:8100",
    "http://172.24.14.29:8100",
    "https://studio.apollographql.com",
  ];

  // Reflect the origin if it's in the allowed list or not defined (cURL, Postman, etc.)
  const corsOptions: FastifyCorsOptions = {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Origin not allowed by CORS"), false);
      }
    },
    // same methods as the previous `cors` middleware (@fastify/cors defaults to GET,HEAD,POST)
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE",
  };

  // generate fastify app
  const app = fastify();

  // generate apollo server
  const server = new ApolloServer<Context>({
    typeDefs,
    resolvers,
    plugins: [BASIC_LOGGING, fastifyApolloDrainPlugin(app)],
  });

  // run server with mongo and apollo
  try {
    await app.register(cors, corsOptions);
    await dbConfig.connect();
    Log.event("connected to mongodb");
    await server.start();
    Log.event("apollo server started");
    await app.register(fastifyApollo(server), {
      path: GRAPHQL_PATH,
      context: async (request) => ({ request }),
    });
    const address = await app.listen({
      port: Number(process.env.PORT) || 8000,
      host: process.env.NODE_ENV === "production" ? "0.0.0.0" : "localhost",
    });
    Log.ready(
      `started server on ${address}, graphpql: ${address + GRAPHQL_PATH}`
    );
  } catch (err) {
    Log.error(err);
  }
};

// run main function
main();
