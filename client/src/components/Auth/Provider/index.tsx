import { IonPage } from "@ionic/react";
import React from "react";
import { useNavigate } from "react-router-dom";
import ROUTES from "../../../constants/routes";
import { AuthContext } from "../../../contexts/Auth";
import Loading from "../../Loading";

interface Props {
  children: React.ReactNode;
}

const PrivateProvider: React.FC<Props> = ({ children }: Props) => {
  const { user } = React.useContext(AuthContext);
  const navigate = useNavigate();
  // React Router 6 returns a new navigate() after every location change. Keep
  // the latest one in a ref so the redirect only runs when `user` changes (as
  // with React Router 5's stable history object). Otherwise screens that Ionic
  // keeps mounted after logout would send every navigation back to sign-in.
  const navigateRef = React.useRef(navigate);
  navigateRef.current = navigate;

  React.useEffect(() => {
    if (!user) navigateRef.current(ROUTES.SIGN_IN);
  }, [user]);

  // Each private screen is its own route, so Ionic keeps it in the page stack
  // after logout. Wrapping the placeholder in an IonPage lets Ionic hide it;
  // it must not catch taps meant for the sign-in screens shown above it.
  return user ? (
    <>{children}</>
  ) : (
    <IonPage className="private-placeholder">
      <Loading />
    </IonPage>
  );
};

export default PrivateProvider;
