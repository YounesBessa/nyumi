import { jwtDecode } from "jwt-decode";
import { User } from "../../types/auth";

export const TOKEN_KEY = "jwtToken";

/** User stored in a token that has not expired, or null. */
export const userFromToken = (
  token: string | null,
  now = Date.now()
): User | null => {
  if (!token) return null;
  try {
    const decoded = jwtDecode<User & { exp?: number }>(token);
    if (!decoded.exp || decoded.exp * 1000 < now) return null;
    return {
      id: decoded.id,
      email: decoded.email,
      firstname: decoded.firstname,
      goals: {
        step: decoded.goals?.step ?? 0,
        smoke: decoded.goals?.smoke ?? 0,
      },
      token,
    };
  } catch {
    return null;
  }
};
