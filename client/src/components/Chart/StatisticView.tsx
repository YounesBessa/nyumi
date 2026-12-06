import React from "react";
import styled from "styled-components";
import Loading from "../Loading";
import { ErrorState, Muted, Panel, Section, Tile, Tiles } from "../Ui";
import { HISTORY_DAYS } from "../../hooks/useStatistics";
import { NETWORK_ERROR } from "../../utils/graphQLErrors";
import { formatNumber, goalDays, perDay, summary } from "../../utils/stats";
import DailyChart from "./DailyChart";

const RANGES = [7, 14, HISTORY_DAYS];

interface Props<T extends { createdAt: string }> {
  entries: readonly T[];
  value?: (entry: T) => number;
  loading: boolean;
  error?: unknown;
  onRetry: () => void;
  goal: number;
  /** "max": stay under the goal (cigarettes), "min": reach it (steps) */
  goalKind: "max" | "min";
  label: string;
  unit: string;
  color: string;
  digits?: number;
}

/** Chart with a period switch and three summary tiles. */
function StatisticView<T extends { createdAt: string }>({
  entries,
  value,
  loading,
  error,
  onRetry,
  goal,
  goalKind,
  label,
  unit,
  color,
  digits = 0,
}: Props<T>) {
  const [range, setRange] = React.useState(14);

  if (error) {
    return (
      <Section>
        <ErrorState message={NETWORK_ERROR} onRetry={onRetry} />
      </Section>
    );
  }
  if (loading && entries.length === 0) return <Loading />;

  const all = perDay(entries, HISTORY_DAYS, value);
  const stats = summary(all);
  const series = all.slice(-range);
  const best = series
    .slice(0, -1)
    .reduce(
      (acc, d) =>
        goalKind === "max" ? Math.min(acc, d.value) : Math.max(acc, d.value),
      goalKind === "max" ? Infinity : 0
    );

  return (
    <>
      <Section>
        <Tiles>
          <Tile label="aujourd’hui" value={formatNumber(stats.today)} />
          <Tile
            label={`${unit} / jour (7 j)`}
            value={formatNumber(stats.weekAverage, digits)}
          />
          <Tile
            label={goalKind === "max" ? "meilleur jour" : "record"}
            value={Number.isFinite(best) ? formatNumber(best) : "–"}
          />
        </Tiles>
      </Section>
      <Section>
        <Panel>
          <Ranges role="tablist" aria-label="Période">
            {RANGES.map((r) => (
              <RangeButton
                key={r}
                type="button"
                role="tab"
                aria-selected={range === r}
                $active={range === r}
                onClick={() => setRange(r)}
              >
                {r} jours
              </RangeButton>
            ))}
          </Ranges>
          <DailyChart series={series} goal={goal} label={label} color={color} />
          {goal > 0 ? (
            <Muted>
              Objectif {goalKind === "max" ? "tenu" : "atteint"}{" "}
              <strong>{goalDays(all, goal, goalKind)} jours sur 7</strong> la
              semaine passée (objectif :{" "}
              {goalKind === "max" ? "au plus" : "au moins"} {formatNumber(goal)}{" "}
              {unit} par jour).
            </Muted>
          ) : (
            <Muted>Aucun objectif défini pour le moment.</Muted>
          )}
        </Panel>
      </Section>
    </>
  );
}

const Ranges = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.layout.darker};
`;

const RangeButton = styled.button<{ $active: boolean }>`
  min-height: 36px;
  text-align: center;
  border: none;
  border-radius: 9px;
  font-family: inherit;
  font-size: ${({ theme }) => theme.size.small};
  font-weight: ${({ theme }) => theme.weight.semiBold};
  cursor: pointer;
  background: ${({ theme, $active }) =>
    $active ? theme.colors.layout.darkest : "transparent"};
  color: ${({ theme, $active }) =>
    $active ? theme.colors.text.lightest : theme.colors.text.light};
  box-shadow: ${({ $active }) =>
    $active ? "0 1px 3px rgba(0, 0, 0, 0.12)" : "none"};
`;

export default StatisticView;
