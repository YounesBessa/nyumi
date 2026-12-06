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
import { AuthContext } from "../../../contexts/Auth";
import { useForm } from "../../../hooks/useForm";
import { REGISTER_USER } from "../../../queries/auth";
import { User } from "../../../types/auth";
import capitalize from "../../../utils/captitalize";
import { fieldErrors } from "../../../utils/graphQLErrors";

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const context = React.useContext(AuthContext);

  const [addUser, { loading }] = useMutation<{ register: User }>(REGISTER_USER);

  const { onChange, onSubmit, values, errors, setErrors, filled } = useForm(
    (vars) => {
      if (vars.password.length < 8) {
        setErrors({ password: "Au moins 8 caractères" });
        return;
      }
      addUser({
        variables: { ...vars, firstname: capitalize(vars.firstname.trim()) },
      })
        .then(({ data }) => {
          if (!data) return;
          context.login(data.register);
          navigate(ROUTES.GOAL);
        })
        .catch((err) => setErrors(fieldErrors(err)));
    },
    { firstname: "", email: "", password: "" }
  );

  return (
    <Page>
      <AuthContainer>
        <Brand />
        <AuthStepHeader>
          <AuthStepTitle>Commençons</AuthStepTitle>
          <AuthStepDescription>
            Crée ton compte, puis fixe-toi des objectifs.
          </AuthStepDescription>
        </AuthStepHeader>
        <AuthForm onSubmit={onSubmit} noValidate>
          {errors.general && (
            <Notice $tone="error" role="alert">
              {errors.general}
            </Notice>
          )}
          <Field
            label="Prénom"
            onChange={onChange}
            value={values.firstname}
            type="text"
            id="firstname"
            name="firstname"
            autoComplete="given-name"
            maxLength={50}
            error={errors.firstname}
          />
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
            autoComplete="new-password"
            hint="Au moins 8 caractères"
            error={errors.password}
          />
          <FieldGroup>
            <AuthButton type="submit" disabled={!filled || loading}>
              {loading ? "Création…" : "Créer mon compte"}
            </AuthButton>
            <AuthButton
              type="button"
              outline
              onClick={() => navigate(ROUTES.SIGN_IN)}
            >
              J’ai déjà un compte
            </AuthButton>
          </FieldGroup>
        </AuthForm>
      </AuthContainer>
    </Page>
  );
};

export default SignUp;
