import React from "react";
import styled, { useTheme } from "styled-components";
import StatisticView from "../../../components/Chart/StatisticView";
import { Share } from "../../../components/Icon";
import Button from "../../../components/Layout/Button";
import Page from "../../../components/Page";
import { Section } from "../../../components/Ui";
import { AuthContext } from "../../../contexts/Auth";
import { useSmokes } from "../../../hooks/useStatistics";
import { dayKey } from "../../../utils/stats";

const shareUrl = (today: number) => {
  const text =
    today === 0
      ? "Aujourd'hui je n'ai fumé aucune cigarette grâce à l'application Nyumi !"
      : `Je suis ma consommation de tabac avec l'application Nyumi : aujourd'hui je n'ai fumé que ${today} cigarette${today > 1 ? "s" : ""} !`;
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&via=onRuntime`;
};

const StatisticSmoke: React.FC = () => {
  const theme = useTheme();
  const { user } = React.useContext(AuthContext);
  const { entries, loading, error, refetch } = useSmokes();
  const todayKey = dayKey(new Date());
  const today = entries.filter((e) => dayKey(e.createdAt) === todayKey).length;

  return (
    <Page toolbar title="Cigarettes">
      <StatisticView
        entries={entries}
        loading={loading}
        error={error}
        onRetry={() => refetch()}
        goal={user?.goals.smoke ?? 0}
        goalKind="max"
        label="Cigarettes"
        unit="cigarettes"
        color={theme.colors.smoke}
        digits={1}
      />
      <Section>
        <ShareButton
          as="a"
          href={shareUrl(today)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Share /> Partager ma journée
        </ShareButton>
      </Section>
    </Page>
  );
};

const ShareButton = styled(Button)`
  background: rgb(28, 155, 239);
  border-color: rgb(28, 155, 239);
  color: white;
`;

export default StatisticSmoke;
