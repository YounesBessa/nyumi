import { useMutation } from "@apollo/client/react";
import React from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import { Add, Chart, Setting2 } from "../../components/Icon";
import Page, { IconButton } from "../../components/Page";
import {
  ErrorState,
  Muted,
  Panel,
  Progress,
  Section,
  SectionTitle,
  Tile,
  Tiles,
} from "../../components/Ui";
import ROUTES from "../../constants/routes";
import { AuthContext } from "../../contexts/Auth";
import {
  HISTORY_DAYS,
  STAT_QUERIES,
  useSmokes,
  useWalks,
} from "../../hooks/useStatistics";
import { ADD_SMOKE } from "../../queries/smoke";
import { ADD_WALK } from "../../queries/walk";
import { readTodaySteps } from "../../services/health";
import { NETWORK_ERROR } from "../../utils/graphQLErrors";
import {
  formatNumber,
  goalDays,
  perDay,
  summary,
  WalkEntry,
} from "../../utils/stats";

const STEP_SHORTCUTS = [500, 1000, 2500];

const trend = (change: number | null, lowerIsBetter: boolean) => {
  if (change === null) return undefined;
  const good = lowerIsBetter ? change < 0 : change > 0;
  const sign = change > 0 ? "+" : change < 0 ? "−" : "";
  return `${sign}${Math.abs(change)} %${good ? " ✓" : ""}`;
};

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { user } = React.useContext(AuthContext);
  const smokes = useSmokes();
  const walks = useWalks();

  const [addSmoke, { loading: addingSmoke }] = useMutation(ADD_SMOKE, {
    refetchQueries: STAT_QUERIES,
    awaitRefetchQueries: true,
  });
  const [addWalk, { loading: addingWalk }] = useMutation(ADD_WALK, {
    refetchQueries: STAT_QUERIES,
    awaitRefetchQueries: true,
  });
  const [actionError, setActionError] = React.useState("");

  const smokeSeries = perDay(smokes.entries, HISTORY_DAYS);
  const stepSeries = perDay(
    walks.entries,
    HISTORY_DAYS,
    (w: WalkEntry) => w.amount
  );
  const smoke = summary(smokeSeries);
  const step = summary(stepSeries);
  const goals = user?.goals ?? { step: 0, smoke: 0 };

  // On a phone, add the steps counted by Apple Health / Health Connect that
  // are not in the API yet.
  const todaySteps = walks.data ? step.today : null;
  const syncedRef = React.useRef(false);
  React.useEffect(() => {
    // once, as soon as the history is loaded
    if (todaySteps === null || syncedRef.current) return;
    syncedRef.current = true;
    readTodaySteps().then((deviceSteps) => {
      if (deviceSteps && deviceSteps > todaySteps)
        addWalk({ variables: { amount: deviceSteps - todaySteps } }).catch(
          () => undefined
        );
    });
  }, [todaySteps, addWalk]);

  const run = (promise: Promise<unknown>) => {
    setActionError("");
    promise.catch(() => setActionError(NETWORK_ERROR));
  };

  const loadError = smokes.error || walks.error;
  const firstLoad = (!smokes.data || !walks.data) && !loadError;
  const today = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <Page
      toolbar
      disableBack
      header={
        <IconButton
          type="button"
          aria-label="Compte et réglages"
          onClick={() => navigate(ROUTES.ACCOUNT)}
        >
          <Setting2 />
        </IconButton>
      }
    >
      <Greeting>
        <Muted>{today.charAt(0).toUpperCase() + today.slice(1)}</Muted>
        <Hello>Bonjour {user?.firstname}</Hello>
      </Greeting>

      {loadError && (
        <Section>
          <ErrorState
            message={NETWORK_ERROR}
            onRetry={() => {
              smokes.refetch();
              walks.refetch();
            }}
          />
        </Section>
      )}

      {goals.smoke === 0 && goals.step === 0 && (
        <Section>
          <Panel>
            <SectionTitle>Fixe-toi des objectifs</SectionTitle>
            <Muted>
              Un nombre maximum de cigarettes et un nombre de pas par jour :
              Nyumi suit ta progression.
            </Muted>
            <CardButton
              type="button"
              $dark
              onClick={() => navigate(ROUTES.GOAL)}
            >
              Choisir mes objectifs
            </CardButton>
          </Panel>
        </Section>
      )}

      <Section>
        <Card $color="smoke" aria-busy={firstLoad}>
          <CardTitle>Cigarettes aujourd’hui</CardTitle>
          <Counter>
            <strong>{firstLoad ? "–" : smoke.today}</strong>
            {goals.smoke > 0 && <span>/ {goals.smoke} max</span>}
          </Counter>
          {goals.smoke > 0 && (
            <Progress
              label="Cigarettes par rapport à l’objectif"
              value={smoke.today}
              max={goals.smoke}
              over={smoke.today > goals.smoke}
            />
          )}
          <CardActions>
            <CardButton
              type="button"
              $dark
              disabled={addingSmoke || firstLoad}
              onClick={() => run(addSmoke())}
            >
              <Add /> 1 cigarette
            </CardButton>
            <CardButton
              type="button"
              onClick={() => navigate(ROUTES.STATISTICS_SMOKE)}
            >
              <Chart /> Statistiques
            </CardButton>
          </CardActions>
        </Card>

        <Card $color="step" aria-busy={firstLoad}>
          <CardTitle>Pas aujourd’hui</CardTitle>
          <Counter>
            <strong>{firstLoad ? "–" : formatNumber(step.today)}</strong>
            {goals.step > 0 && <span>/ {formatNumber(goals.step)}</span>}
          </Counter>
          {goals.step > 0 && (
            <Progress
              label="Pas par rapport à l’objectif"
              value={step.today}
              max={goals.step}
            />
          )}
          <CardActions>
            {STEP_SHORTCUTS.map((amount) => (
              <Chip
                key={amount}
                type="button"
                disabled={addingWalk || firstLoad}
                onClick={() => run(addWalk({ variables: { amount } }))}
              >
                +{formatNumber(amount)}
              </Chip>
            ))}
            <CardButton
              type="button"
              aria-label="Statistiques des pas"
              onClick={() => navigate(ROUTES.STATISTICS_STEP)}
            >
              <Chart />
            </CardButton>
          </CardActions>
        </Card>
        {actionError && <Muted role="alert">{actionError}</Muted>}
      </Section>

      <Section>
        <SectionTitle>Les 7 derniers jours</SectionTitle>
        <Tiles>
          <Tile
            label="cigarettes / jour"
            value={formatNumber(smoke.weekAverage, 1)}
            hint={trend(smoke.change, true)}
          />
          <Tile
            label="pas / jour"
            value={formatNumber(step.weekAverage)}
            hint={trend(step.change, false)}
          />
          <Tile
            label="jours sous l’objectif cigarettes"
            value={`${goalDays(smokeSeries, goals.smoke, "max")} / 7`}
          />
        </Tiles>
      </Section>
    </Page>
  );
};

const Greeting = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px 16px 0;
`;

const Hello = styled.h1`
  font-size: ${({ theme }) => theme.size.title};
  font-weight: ${({ theme }) => theme.weight.bold};
  letter-spacing: -0.02em;
`;

const Card = styled.section<{ $color: "smoke" | "step" }>`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px;
  border-radius: 20px;
  background: ${({ theme, $color }) => theme.colors[$color]};
  color: ${({ theme }) => theme.colors.onCard};
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
`;

const CardTitle = styled.h2`
  font-size: ${({ theme }) => theme.size.normal};
  font-weight: ${({ theme }) => theme.weight.semiBold};
`;

const Counter = styled.p`
  display: flex;
  align-items: baseline;
  gap: 8px;

  strong {
    font-size: 44px;
    font-weight: ${({ theme }) => theme.weight.bold};
    line-height: 1;
    letter-spacing: -0.02em;
  }

  span {
    font-weight: ${({ theme }) => theme.weight.medium};
    opacity: 0.75;
  }
`;

const CardActions = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const CardButton = styled.button<{ $dark?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 12px;
  border: none;
  font-family: inherit;
  font-size: ${({ theme }) => theme.size.small};
  font-weight: ${({ theme }) => theme.weight.semiBold};
  cursor: pointer;
  background: ${({ $dark }) =>
    $dark ? "rgba(16, 32, 24, 0.92)" : "rgba(255, 255, 255, 0.55)"};
  color: ${({ $dark }) => ($dark ? "white" : "rgb(16, 32, 24)")};
  flex: ${({ $dark }) => ($dark ? 1 : "0 0 auto")};
  transition: filter 0.2s;

  &:hover {
    filter: brightness(0.95);
  }

  &:disabled {
    opacity: 0.6;
    cursor: progress;
  }
`;

const Chip = styled(CardButton)`
  flex: 1;
  padding: 0 8px;
  background: rgba(16, 32, 24, 0.92);
  color: white;
`;

export default Home;
