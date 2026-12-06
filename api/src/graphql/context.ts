import type { FastifyRequest } from "fastify";

export type Context = {
  request: Pick<FastifyRequest, "headers">;
  /** Client IP (used for rate limiting) */
  ip: string;
};
