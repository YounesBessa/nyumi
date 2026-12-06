import { useMutation } from "@apollo/client/react";
import React from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import Brand from "../../../components/Auth/Brand";
import Field from "../../../components/Form/Field";
import {
  AuthButton,
  AuthContainer,
  AuthForm,
  AuthLink,
  AuthStepDescription,
  AuthStepHeader,
  AuthStepTitle,
  FieldGroup,
  Notice,
} from "../../../components/Layout/Auth";
import Page from "../../../components/Page";
import APP from "../../../constants/app";
import ROUTES from "../../../constants/routes";
import { AuthContext } from "../../../contexts/Auth";
import { useForm } from "../../../hooks/useForm";
import { LOGIN_USER } from "../../../queries/auth";
import { User } from "../../../types/auth";
import { fieldErrors } from "../../../utils/graphQLErrors";

const SignIn: React.FC = () => {
  const navigate = useNavigate();
  const context = React.useContext(AuthContext);

  const [loginUser, { loading }] = useMutation<{ login: User }>(LOGIN_USER);

  const { onChange, onSubmit, values, setValues, errors, setErrors, filled } =
    useForm(
      (vars) => {
        loginUser({ variables: vars })
          .then(({ data }) => {
            if (!data) return;
            context.login(data.login);
            navigate(ROUTES.MAIN);
          })
          .catch((err) => setErrors(fieldErrors(err)));
      },
      { email: "", password: "" }
    );

  return (
    <Page>
      <AuthContainer>
        <Brand />
        <AuthStepHeader>
          <AuthStepTitle>Bon retour !</AuthStepTitle>
          <AuthStepDescription>
            Connecte-toi pour suivre ta consommation et tes pas.
          </AuthStepDescription>
        </AuthStepHeader>

        {APP.DEMO && (
          <DemoNotice>
            <span>
              Compte de démo : <strong>{APP.DEMO_EMAIL}</strong> /{" "}
              <strong>{APP.DEMO_PASSWORD}</strong>
            </span>
            <AuthButton
              type="button"
              outline
              onClick={() =>
                setValues({
                  email: APP.DEMO_EMAIL,
                  password: APP.DEMO_PASSWORD,
                })
              }
            >
              Remplir
            </AuthButton>
          </DemoNotice>
        )}

        <AuthForm onSubmit={onSubmit} noValidate>
          {errors.general && (
            <Notice $tone="error" role="alert">
              {errors.general}
            </Notice>
          )}
          <Field
            label="E-mail"
            onChange={onChange}
            value={values.email}
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            placeholder="toi@exemple.fr"
            error={errors.email}
          />
          <Field
            label="Mot de passe"
            onChange={onChange}
            value={values.password}
            type="password"
            id="password"
            name="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={errors.password}
          />
          <FieldGroup>
            <AuthButton type="submit" disabled={!filled || loading}>
              {loading ? "Connexion…" : "Se connecter"}
            </AuthButton>
            <AuthButton
              type="button"
              outline
              onClick={() => navigate(ROUTES.SIGN_UP)}
            >
              Créer un compte
            </AuthButton>
            <AuthLink href={ROUTES.RECOVERY}>Mot de passe oublié ?</AuthLink>
          </FieldGroup>
        </AuthForm>
      </AuthContainer>
    </Page>
  );
};

const DemoNotice = styled(Notice)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  button {
    min-height: 36px;
    padding: 6px 12px;
    font-size: ${({ theme }) => theme.size.small};
  }
`;

export default SignIn;
