import { useMutation } from "@apollo/client/react";
import React from "react";
import { useNavigate } from "react-router";
import styled from "styled-components";
import Theme from "../../components/Account/Theme";
import ConfirmDialog from "../../components/ConfirmDialog";
import Field from "../../components/Form/Field";
import { AuthForm, Notice } from "../../components/Layout/Auth";
import Button from "../../components/Layout/Button";
import { ArrowRight, Flag, Logout, Trash } from "../../components/Icon";
import Page from "../../components/Page";
import { Muted, Panel, Section, SectionTitle } from "../../components/Ui";
import ROUTES from "../../constants/routes";
import { AuthContext } from "../../contexts/Auth";
import { useForm } from "../../hooks/useForm";
import { DELETE_USER, UPDATE_USER } from "../../queries/users";
import themes from "../../services/themes";
import { User } from "../../types/auth";
import capitalize from "../../utils/captitalize";
import { fieldErrors } from "../../utils/graphQLErrors";
import { formatNumber } from "../../utils/stats";

const Account: React.FC = () => {
  const navigate = useNavigate();
  const { user, login, logout } = React.useContext(AuthContext);
  const [saved, setSaved] = React.useState(false);
  const [deleteError, setDeleteError] = React.useState("");
  const [confirmingDelete, setConfirmingDelete] = React.useState(false);

  const [updateUser, { loading }] = useMutation<{ updateUser: User }>(
    UPDATE_USER
  );
  const [deleteUser] = useMutation(DELETE_USER);

  const { values, setValues, onChange, onSubmit, errors, setErrors } = useForm(
    ({ firstname }) => {
      updateUser({ variables: { firstname: capitalize(firstname.trim()) } })
        .then(({ data }) => {
          if (!data) return;
          login(data.updateUser);
          setSaved(true);
        })
        .catch((err) => setErrors(fieldErrors(err)));
    },
    { firstname: user?.firstname || "" }
  );

  React.useEffect(() => {
    if (user) setValues({ firstname: user.firstname });
  }, [user, setValues]);

  const signOut = () => {
    logout();
    navigate(ROUTES.SIGN_IN);
  };

  const deleteAccount = () => {
    setConfirmingDelete(false);
    setDeleteError("");
    deleteUser()
      .then(signOut)
      .catch((err) => setDeleteError(fieldErrors(err).general));
  };

  return (
    <Page toolbar title="Compte">
      <Section>
        <Panel>
          <SectionTitle>Profil</SectionTitle>
          <AuthForm onSubmit={onSubmit} noValidate>
            <Field
              label="Prénom"
              id="firstname"
              name="firstname"
              autoComplete="given-name"
              maxLength={50}
              value={values.firstname}
              onChange={(e) => {
                setSaved(false);
                onChange(e);
              }}
              error={errors.firstname || errors.general}
            />
            <Field
              label="E-mail"
              id="email"
              name="email"
              type="email"
              value={user?.email || ""}
              readOnly
            />
            <Button
              type="submit"
              disabled={
                loading ||
                !values.firstname.trim() ||
                saved ||
                values.firstname.trim() === user?.firstname
              }
            >
              {loading
                ? "Enregistrement…"
                : saved
                  ? "Enregistré"
                  : "Enregistrer"}
            </Button>
          </AuthForm>
        </Panel>
      </Section>

      <Section>
        <LinkRow type="button" onClick={() => navigate(ROUTES.GOAL)}>
          <Flag />
          <span>
            <strong>Mes objectifs</strong>
            <Muted>
              {user?.goals.smoke ?? 0} cigarettes max ·{" "}
              {formatNumber(user?.goals.step ?? 0)} pas par jour
            </Muted>
          </span>
          <ArrowRight />
        </LinkRow>
      </Section>

      <Section>
        <SectionTitle>Thème</SectionTitle>
        <Themes>
          <Theme theme={themes.light} />
          <Theme theme={themes.dark} />
          <Theme theme={themes.red} />
        </Themes>
      </Section>

      <Section>
        <SectionTitle>Sécurité</SectionTitle>
        <Button type="button" outline onClick={() => navigate(ROUTES.RECOVERY)}>
          Changer de mot de passe
        </Button>
        <Button type="button" outline onClick={signOut}>
          <Logout /> Déconnexion
        </Button>
        <Button
          type="button"
          outline
          danger
          onClick={() => setConfirmingDelete(true)}
        >
          <Trash /> Supprimer mon compte
        </Button>
        {deleteError && (
          <Notice $tone="error" role="alert">
            {deleteError}
          </Notice>
        )}
      </Section>

      <ConfirmDialog
        open={confirmingDelete}
        title="Supprimer le compte ?"
        message="Ton compte et toutes tes statistiques seront supprimés définitivement."
        cancelLabel="Annuler"
        confirmLabel="Supprimer"
        danger
        onConfirm={deleteAccount}
        onCancel={() => setConfirmingDelete(false)}
      />
    </Page>
  );
};

const Themes = styled.div`
  display: flex;
  gap: 12px;
`;

const LinkRow = styled.button`
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.layout.darkest};
  color: ${({ theme }) => theme.colors.text.lightest};
  font-family: inherit;
  text-align: left;
  cursor: pointer;

  span {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
`;

export default Account;
