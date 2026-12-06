import dotenv from "dotenv-flow";

// Load .env files before any other module is evaluated: some modules
// (resolvers, checkAuth, nodemailer) read process.env at import time, so
// loading the files later inside main() left SECRET_KEY and MAIL_* unset.
dotenv.config({
  default_node_env: "development",
  silent: true,
});
