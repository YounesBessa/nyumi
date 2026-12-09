import { BrowserRouter, Navigate, Route, Routes } from "react-router";

/* Poppins (bundled, works offline in the native apps) */
import "@fontsource/poppins/400.css";
import "@fontsource/poppins/500.css";
import "@fontsource/poppins/600.css";
import "@fontsource/poppins/700.css";

import SignUp from "./screens/Auth/SignUp";
import ROUTES from "./constants/routes";
import SignIn from "./screens/Auth/SignIn";
import Recovery from "./screens/Auth/Recovery";
import Account from "./screens/Account";
import Goal from "./screens/Goal";
import React from "react";
import GlobalStyle from "./components/Layout/GlobalStyle";
import RecoveryCode from "./screens/Auth/Recovery/Code";
import Home from "./screens/Home";
import PrivateProvider from "./components/Auth/Provider";

import { client as apolloClient } from "./services/apollo/client";
import { ApolloProvider } from "@apollo/client/react";
import { StyleSheetManager } from "styled-components";
import isPropValid from "@emotion/is-prop-valid";
import { AuthProvider } from "./contexts/Auth";
import { GlobalThemeProvider } from "./contexts/GlobalTheme";
import StatisticSmoke from "./screens/Statistic/Smoke";
import StatisticStep from "./screens/Statistic/Step";

// styled-components v6 forwards every prop to the DOM. Keep the v5 behaviour:
// only valid HTML attributes reach DOM elements, custom components get all props.
const shouldForwardProp = (prop: string, target: unknown) =>
  typeof target === "string" ? isPropValid(prop) : true;

const App: React.FC = () => {
  return (
    <ApolloProvider client={apolloClient}>
      <StyleSheetManager shouldForwardProp={shouldForwardProp}>
        <AuthProvider>
          <GlobalThemeProvider>
            <GlobalStyle />
            <BrowserRouter>
              <Routes>
                {/* Private screens: PrivateProvider redirects to sign-in when logged out */}
                <Route
                  path={ROUTES.WELCOME}
                  element={
                    <PrivateProvider>
                      <Home />
                    </PrivateProvider>
                  }
                />
                <Route
                  path={ROUTES.GOAL}
                  element={
                    <PrivateProvider>
                      <Goal />
                    </PrivateProvider>
                  }
                />
                <Route
                  path={ROUTES.STATISTICS_SMOKE}
                  element={
                    <PrivateProvider>
                      <StatisticSmoke />
                    </PrivateProvider>
                  }
                />
                <Route
                  path={ROUTES.STATISTICS_STEP}
                  element={
                    <PrivateProvider>
                      <StatisticStep />
                    </PrivateProvider>
                  }
                />
                <Route
                  path={ROUTES.ACCOUNT}
                  element={
                    <PrivateProvider>
                      <Account />
                    </PrivateProvider>
                  }
                />
                <Route
                  path={ROUTES.MAIN}
                  element={
                    <PrivateProvider>
                      <Home />
                    </PrivateProvider>
                  }
                />

                <Route path={ROUTES.RECOVERY_CODE} element={<RecoveryCode />} />
                <Route path={ROUTES.RECOVERY} element={<Recovery />} />
                <Route path={ROUTES.SIGN_IN} element={<SignIn />} />
                <Route path={ROUTES.SIGN_UP} element={<SignUp />} />
                <Route
                  path="*"
                  element={<Navigate to={ROUTES.MAIN} replace />}
                />
              </Routes>
            </BrowserRouter>
          </GlobalThemeProvider>
        </AuthProvider>
      </StyleSheetManager>
    </ApolloProvider>
  );
};

export default App;
