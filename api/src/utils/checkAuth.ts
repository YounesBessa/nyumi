import jwt, { JwtPayload } from "jsonwebtoken";
import dotenv from "dotenv-flow";
import MESSAGES from "../constants/messages";
import { AuthenticationError } from "./errors";

dotenv.config({
  silent: true,
});

const SECRET_KEY = process.env.SECRET_KEY || "secretKey";

// Payload signed by generateToken() in graphql/resolvers/users.ts
export type AuthUser = JwtPayload & {
  id: string;
  email: string;
  firstname: string;
  lastname?: string;
  goals: { step: number; smoke: number };
};

const checkAuth = (context: any): AuthUser => {
  const authHeader = context.request.headers.authorization;
  if (authHeader) {
    const token = authHeader.split("Mskn ")[1];
    if (token) {
      try {
        const user = jwt.verify(token, SECRET_KEY) as AuthUser;
        return user;
      } catch (err) {
        throw new AuthenticationError(MESSAGES.ERROR_AUTH_TOKEN_INVALID);
      }
    }
    throw new Error(MESSAGES.ERROR_AUTH_TOKEN);
  }
  throw new Error(MESSAGES.ERROR_AUTH_HEADER);
};

export default checkAuth;
