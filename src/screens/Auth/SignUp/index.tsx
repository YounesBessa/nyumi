import React from "react";
import { useNavigate } from "react-router-dom";
import Field from "../../../components/Form/Field";
import {
  AuthButton,
  AuthContainer,
  AuthForm,
  AuthHeader,
  AuthStepDescription,
  AuthStepHeader,
  AuthStepTitle,
  AuthTitle,
  FieldContainer,
  FieldGroup,
} from "../../../components/Layout/Auth";
import Page from "../../../components/Page";
import ROUTES from "../../../constants/routes";
import { AuthContext } from "../../../contexts/Auth";
import { useForm } from "../../../hooks/useForm";
import graphQLErrors from "../../../utils/graphQLErrors";
import { useMutation } from "@apollo/client/react";
import { REGISTER_USER } from "../../../queries/auth";
import APP from "../../../constants/app";
import capitalize from "../../../utils/captitalize";

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const context = React.useContext(AuthContext);

  const registerUserCallback = () => {
    // Errors are handled by onError below.
    addUser().catch(() => undefined);
  };

  const { onChange, onSubmit, values, valid, setErrors, errors } = useForm(
    registerUserCallback,
    {
      email: "",
      password: "",
      firstname: "",
    }
  );

  const [addUser, { loading }] = useMutation<any>(REGISTER_USER, {
    update(_, { data: { register: userData } }) {
      context.login(userData);
      navigate(ROUTES.GOAL);
    },
    onError(err) {
      setErrors(graphQLErrors(err)[0].extensions?.exception.errors);
    },
    variables: values,
  });

  return (
    <Page>
      <AuthContainer>
        <AuthHeader>
          <AuthTitle>{APP.NAME}</AuthTitle>
        </AuthHeader>
        <AuthStepHeader>
          <AuthStepTitle>Commençons</AuthStepTitle>
          <AuthStepDescription>
            Nous avons besoin de mieux vous connaître
          </AuthStepDescription>
        </AuthStepHeader>
        <AuthForm onSubmit={onSubmit}>
          <FieldGroup>
            <FieldContainer>
              <Field
                onChange={onChange}
                type="text"
                id="firstname"
                name="firstname"
                placeholder="Prénom"
                errors={errors}
                setErrors={setErrors}
                error={errors?.firstname}
                value={capitalize(values.firstname)}
                autoFocus
                required
              />
            </FieldContainer>
          </FieldGroup>
          <FieldGroup>
            <FieldContainer>
              <Field
                onChange={onChange}
                type="email"
                id="email"
                name="email"
                placeholder="Email"
                required
              />
            </FieldContainer>
          </FieldGroup>
          <FieldGroup>
            <FieldContainer>
              <Field
                onChange={onChange}
                type="password"
                id="password"
                name="password"
                placeholder="Mot de passe"
                required
              />
            </FieldContainer>
          </FieldGroup>
          <FieldGroup>
            <AuthButton type={"submit"} valid={valid}>
              {"S'enregistrer"}
            </AuthButton>
            <AuthButton
              valid
              outline
              onClick={() => {
                navigate(ROUTES.SIGN_IN);
              }}
            >
              {"Retour"}
            </AuthButton>
          </FieldGroup>
        </AuthForm>
      </AuthContainer>
    </Page>
  );
};

export default SignUp;
