import chalk from "chalk";

export const prefixes = {
  wait: chalk.cyan("wait") + "  -",
  error: chalk.red("error") + " -",
  warn: chalk.yellow("warn") + "  -",
  ready: chalk.green("ready") + " -",
  info: chalk.cyan("info") + "  -",
  event: chalk.magenta("event") + " -",
};

const Log = {
  info: (...message: unknown[]) => console.log(prefixes.info, ...message),
  warn: (...message: unknown[]) => console.warn(prefixes.warn, ...message),
  error: (...message: unknown[]) => console.error(prefixes.error, ...message),
  ready: (...message: unknown[]) => console.log(prefixes.ready, ...message),
  wait: (...message: unknown[]) => console.log(prefixes.wait, ...message),
  event: (...message: unknown[]) => console.log(prefixes.event, ...message),
};

export default Log;
