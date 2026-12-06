import { useMutation } from "@apollo/client/react";
import React from "react";
import { useTheme } from "styled-components";
import StatisticView from "../../../components/Chart/StatisticView";
import Field from "../../../components/Form/Field";
import { AuthForm } from "../../../components/Layout/Auth";
import Button from "../../../components/Layout/Button";
import Page from "../../../components/Page";
import { Muted, Panel, Section, SectionTitle } from "../../../components/Ui";
import { AuthContext } from "../../../contexts/Auth";
import { STAT_QUERIES, useWalks } from "../../../hooks/useStatistics";
import { ADD_WALK } from "../../../queries/walk";
import { fieldErrors } from "../../../utils/graphQLErrors";
import { WalkEntry } from "../../../utils/stats";

const StatisticStep: React.FC = () => {
  const theme = useTheme();
  const { user } = React.useContext(AuthContext);
  const { entries, loading, error, refetch } = useWalks();
  const [amount, setAmount] = React.useState("");
  const [formError, setFormError] = React.useState("");

  const [addWalk, { loading: adding }] = useMutation(ADD_WALK, {
    refetchQueries: STAT_QUERIES,
    awaitRefetchQueries: true,
  });

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const value = Number(amount);
    if (!Number.isInteger(value) || value < 1 || value > 100000) {
      setFormError("Entre un nombre de pas entre 1 et 100 000");
      return;
    }
    setFormError("");
    addWalk({ variables: { amount: value } })
      .then(() => setAmount(""))
      .catch((err) => {
        const errors = fieldErrors(err);
        setFormError(errors.amount || errors.general);
      });
  };

  return (
    <Page toolbar title="Pas">
      <StatisticView
        entries={entries}
        value={(w: WalkEntry) => w.amount}
        loading={loading}
        error={error}
        onRetry={() => refetch()}
        goal={user?.goals.step ?? 0}
        goalKind="min"
        label="Pas"
        unit="pas"
        color={theme.colors.step}
      />
      <Section>
        <Panel>
          <SectionTitle>Ajouter une marche</SectionTitle>
          <Muted>
            Sur téléphone, les pas d’Apple Santé ou de Health Connect sont
            ajoutés automatiquement. Tu peux aussi les saisir ici.
          </Muted>
          <AuthForm onSubmit={submit} noValidate>
            <Field
              id="amount"
              name="amount"
              type="number"
              inputMode="numeric"
              min={1}
              max={100000}
              placeholder="Nombre de pas, ex. 3 000"
              aria-label="Nombre de pas"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              error={formError}
            />
            <Button type="submit" disabled={adding || !amount}>
              {adding ? "Ajout…" : "Ajouter les pas"}
            </Button>
          </AuthForm>
        </Panel>
      </Section>
    </Page>
  );
};

export default StatisticStep;
