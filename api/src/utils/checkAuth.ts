import jwt, { JwtPayload, SignOptions } from "jsonwebtoken";
import config from "../config";
import MESSAGES from "../constants/messages";
import { AuthenticationError } from "./errors";

// Payload signed by generateToken()
export type AuthUser = JwtPayload & {
  id: string;
  email: string;
  firstname: string;
  goals: { step: number; smoke: number };
};

type TokenUser = {
  id?: unknown;
  _id?: unknown;
  email: string;
  firstname: string;
  goals?: { step?: number | null; smoke?: number | null } | null;
};

export const generateToken = (
  user: TokenUser,
  secret = config.secretKey,
  expiresIn = config.tokenTtl
): string =>
  jwt.sign(
    {
      id: String(user.id ?? user._id),
      email: user.email,
      firstname: user.firstname,
      goals: { step: user.goals?.step ?? 0, smoke: user.goals?.smoke ?? 0 },
    },
    secret,
    { expiresIn: expiresIn as SignOptions["expiresIn"] }
  );

/** Returns the user of the `Authorization: Mskn <token>` header or throws UNAUTHENTICATED. */
const checkAuth = (
  context: { request: { headers: Record<string, unknown> } },
  secret = config.secretKey
): AuthUser => {
  const authHeader = context.request.headers.authorization;
  if (typeof authHeader !== "string" || !authHeader) {
    throw new AuthenticationError(MESSAGES.ERROR_AUTH_HEADER);
  }
  const [scheme, token] = authHeader.split(" ");
  if (scheme !== "Mskn" || !token) {
    throw new AuthenticationError(MESSAGES.ERROR_AUTH_TOKEN);
  }
  try {
    return jwt.verify(token, secret) as AuthUser;
  } catch {
    throw new AuthenticationError(MESSAGES.ERROR_AUTH_TOKEN_INVALID);
  }
};

export default checkAuth;
