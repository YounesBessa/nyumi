import { useMutation } from "@apollo/client/react";
import React from "react";
import { useLocation, useNavigate } from "react-router";
import styled from "styled-components";
import Brand from "../../../../components/Auth/Brand";
import Field from "../../../../components/Form/Field";
import {
  AuthButton,
  AuthContainer,
  AuthForm,
  AuthStepDescription,
  AuthStepHeader,
  AuthStepTitle,
  FieldGroup,
  Notice,
} from "../../../../components/Layout/Auth";
import Page from "../../../../components/Page";
import ROUTES from "../../../../constants/routes";
import { AuthContext } from "../../../../contexts/Auth";
import { useForm } from "../../../../hooks/useForm";
import { UPDATE_USER_PASSWORD } from "../../../../queries/auth";
import { User } from "../../../../types/auth";
import { fieldErrors } from "../../../../utils/graphQLErrors";

/** Step 2 of the password recovery: code + new password. */
const RecoveryCode: React.FC = () => {
  const navigate = useNavigate();
  const { search } = useLocation();
  const { login } = React.useContext(AuthContext);

  const [updatePassword, { loading }] = useMutation<{
    updateUserPassword: User;
  }>(UPDATE_USER_PASSWORD);

  const { onChange, onSubmit, values, setValues, errors, setErrors, filled } =
    useForm(
      (vars) => {
        if (!/^\d{6}$/.test(vars.code)) {
          setErrors({ code: "Le code contient 6 chiffres" });
          return;
        }
        if (vars.password !== vars.confirmPassword) {
          setErrors({
            confirmPassword: "Les mots de passe ne correspondent pas",
          });
          return;
        }
        updatePassword({ variables: { ...vars, email: vars.email.trim() } })
          .then(({ data }) => {
            if (!data) return;
            login(data.updateUserPassword);
            navigate(ROUTES.MAIN);
          })
          .catch((err) => setErrors(fieldErrors(err)));
      },
      {
        email: new URLSearchParams(search).get("email") || "",
        code: "",
        password: "",
        confirmPassword: "",
      }
    );

  // The screen stays mounted when only the query changes: follow the e-mail
  // of the latest visit.
  React.useEffect(() => {
    const email = new URLSearchParams(search).get("email");
    if (email) setValues((v) => ({ ...v, email }));
  }, [search, setValues]);

  return (
    <Page>
      <AuthContainer>
        <Brand />
        <AuthStepHeader>
          <AuthStepTitle>Nouveau mot de passe</AuthStepTitle>
          <AuthStepDescription>
            Entre le code reçu par e-mail (valable 30 minutes), puis ton nouveau
            mot de passe.
          </AuthStepDescription>
        </AuthStepHeader>
        <AuthForm onSubmit={onSubmit} noValidate>
          {errors.general && (
            <Notice $tone="error" role="alert">
              {errors.general}
            </Notice>
          )}
          <Field
            label="E-mail"
            type="email"
            id="email"
            name="email"
            autoComplete="email"
            value={values.email}
            error={errors.email}
            onChange={onChange}
          />
          <CodeField
            label="Code"
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            value={values.code}
            error={errors.code}
            onChange={(e) => {
              e.target.value = e.target.value.replace(/\D/g, "");
              onChange(e);
            }}
          />
          <Field
            label="Nouveau mot de passe"
            type="password"
            id="password"
            name="password"
            autoComplete="new-password"
            hint="Au moins 8 caractères"
            value={values.password}
            error={errors.password}
            onChange={onChange}
          />
          <Field
            label="Confirmation"
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            autoComplete="new-password"
            value={values.confirmPassword}
            error={errors.confirmPassword}
            onChange={onChange}
          />
          <FieldGroup>
            <AuthButton type="submit" disabled={!filled || loading}>
              {loading ? "Enregistrement…" : "Changer le mot de passe"}
            </AuthButton>
            <AuthButton
              type="button"
              outline
              onClick={() => navigate(ROUTES.RECOVERY)}
            >
              Renvoyer un code
            </AuthButton>
          </FieldGroup>
        </AuthForm>
      </AuthContainer>
    </Page>
  );
};

const CodeField = styled(Field)`
  font-size: ${({ theme }) => theme.size.large};
  letter-spacing: 0.5em;
  text-align: center;
`;

export default RecoveryCode;
