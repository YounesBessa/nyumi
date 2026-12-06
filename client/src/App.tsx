import { Route } from "react-router-dom";
import { IonApp, IonRouterOutlet, setupIonicReact } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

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

setupIonicReact();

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
            <IonApp>
              <IonReactRouter>
                <IonRouterOutlet>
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

                  <Route
                    path={ROUTES.RECOVERY_CODE}
                    element={<RecoveryCode />}
                  />
                  <Route path={ROUTES.RECOVERY} element={<Recovery />} />
                  <Route path={ROUTES.SIGN_IN} element={<SignIn />} />
                  <Route path={ROUTES.SIGN_UP} element={<SignUp />} />
                </IonRouterOutlet>
              </IonReactRouter>
            </IonApp>
          </GlobalThemeProvider>
        </AuthProvider>
      </StyleSheetManager>
    </ApolloProvider>
  );
};

export default App;
