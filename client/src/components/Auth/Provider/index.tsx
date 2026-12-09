import React from "react";
import { Navigate } from "react-router";
import ROUTES from "../../../constants/routes";
import { AuthContext } from "../../../contexts/Auth";

interface Props {
  children: React.ReactNode;
}

/** Shows a private screen, or sends the visitor to sign-in when logged out. */
const PrivateProvider: React.FC<Props> = ({ children }: Props) => {
  const { user } = React.useContext(AuthContext);

  return user ? <>{children}</> : <Navigate to={ROUTES.SIGN_IN} replace />;
};

export default PrivateProvider;
