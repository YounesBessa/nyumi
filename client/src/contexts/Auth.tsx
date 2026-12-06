import React from "react";
import { client } from "../services/apollo/client";
import { TOKEN_KEY, userFromToken } from "../services/auth/token";
import { GET_CURRENT_USER } from "../queries/users";
import { User } from "../types/auth";
import { isUnauthenticated } from "../utils/graphQLErrors";

type AuthValue = {
  user: User | null;
  login: (userData: User) => void;
  logout: () => void;
};

const storedUser = () => {
  const user = userFromToken(localStorage.getItem(TOKEN_KEY));
  if (!user) localStorage.removeItem(TOKEN_KEY);
  return user;
};

const AuthContext = React.createContext<AuthValue>({
  user: null,
  login: () => undefined,
  logout: () => undefined,
});

const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = React.useState<User | null>(storedUser);

  const login = React.useCallback((userData: User) => {
    if (userData.token) localStorage.setItem(TOKEN_KEY, userData.token);
    setUser(userData);
  }, []);

  const logout = React.useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    // Drop the previous account's cached statistics.
    client.clearStore().catch(() => undefined);
  }, []);

  // The stored token may be outdated (goals changed on another device,
  // account deleted...): refresh the user from the API once at start-up.
  React.useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    client
      .query<{ getCurrentUser: User }>({
        query: GET_CURRENT_USER,
        fetchPolicy: "network-only",
      })
      .then(({ data }) => {
        if (data) login(data.getCurrentUser);
      })
      .catch((error) => {
        if (isUnauthenticated(error)) logout();
      });
  }, [login, logout]);

  const value = React.useMemo(
    () => ({ user, login, logout }),
    [user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthContext, AuthProvider };
