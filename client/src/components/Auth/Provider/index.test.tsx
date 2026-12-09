import { renderToString } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import PrivateProvider from ".";
import ROUTES from "../../../constants/routes";
import { AuthContext } from "../../../contexts/Auth";
import { User } from "../../../types/auth";

const user: User = {
  id: "1",
  email: "demo@example.com",
  firstname: "Demo",
  goals: { step: 8000, smoke: 5 },
};

const render = (current: User | null) =>
  renderToString(
    <AuthContext
      value={{ user: current, login: () => undefined, logout: () => undefined }}
    >
      <MemoryRouter initialEntries={[ROUTES.ACCOUNT]}>
        <Routes>
          <Route
            path={ROUTES.ACCOUNT}
            element={
              <PrivateProvider>
                <p>private screen</p>
              </PrivateProvider>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthContext>
  );

describe("PrivateProvider", () => {
  it("shows the private screen to a logged-in user", () => {
    expect(render(user)).toContain("private screen");
  });

  it("does not show the private screen when logged out", () => {
    expect(render(null)).not.toContain("private screen");
  });
});
