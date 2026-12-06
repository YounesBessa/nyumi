import { useMutation } from "@apollo/client/react";
import React from "react";
import { useNavigate } from "react-router-dom";
import Brand from "../../../components/Auth/Brand";
import Field from "../../../components/Form/Field";
import {
  AuthButton,
  AuthContainer,
  AuthForm,
  AuthStepDescription,
  AuthStepHeader,
  AuthStepTitle,
  FieldGroup,
  Notice,
} from "../../../components/Layout/Auth";
import Page from "../../../components/Page";
import ROUTES from "../../../constants/routes";
import { useForm } from "../../../hooks/useForm";
import { RECOVER_USER } from "../../../queries/auth";
import { fieldErrors } from "../../../utils/graphQLErrors";

/** Step 1 of the password recovery: send a code by e-mail. */
const Recovery: React.FC = () => {
  const navigate = useNavigate();
  const [message, setMessage] = React.useState("");

  const [recover, { loading }] = useMutation<{
    recoverUser: { success: boolean; message?: string };
  }>(RECOVER_USER);

  const { onChange, onSubmit, values, errors, setErrors, filled } = useForm(
    ({ email }) => {
      setMessage("");
      recover({ variables: { email: email.trim() } })
        .then(({ data }) =>
          setMessage(
            data?.recoverUser.message ||
              "Si un compte existe pour cette adresse, un code vient d’être envoyé."
          )
        )
        .catch((err) => setErrors(fieldErrors(err)));
    },
    { email: "" }
  );

  const goToCode = () =>
    navigate(
      `${ROUTES.RECOVERY_CODE}?email=${encodeURIComponent(values.email.trim())}`
    );

  return (
    <Page>
      <AuthContainer>
        <Brand />
        <AuthStepHeader>
          <AuthStepTitle>Mot de passe oublié ?</AuthStepTitle>
          <AuthStepDescription>
            Entre ton e-mail : nous t’envoyons un code à 6 chiffres pour choisir
            un nouveau mot de passe.
          </AuthStepDescription>
        </AuthStepHeader>
        <AuthForm onSubmit={onSubmit} noValidate>
          {errors.general && (
            <Notice $tone="error" role="alert">
              {errors.general}
            </Notice>
          )}
          {message && <Notice role="status">{message}</Notice>}
          <Field
            label="E-mail"
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            placeholder="toi@exemple.fr"
            value={values.email}
            error={errors.email}
            onChange={onChange}
          />
          <FieldGroup>
            <AuthButton type="submit" disabled={!filled || loading}>
              {loading ? "Envoi…" : "Recevoir un code"}
            </AuthButton>
            <AuthButton
              type="button"
              outline
              disabled={!filled}
              onClick={goToCode}
            >
              J’ai reçu un code
            </AuthButton>
            <AuthButton
              type="button"
              outline
              onClick={() => navigate(ROUTES.SIGN_IN)}
            >
              Retour
            </AuthButton>
          </FieldGroup>
        </AuthForm>
      </AuthContainer>
    </Page>
  );
};

export default Recovery;
