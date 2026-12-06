// Helpers that turn the raw statistics of the API into per-day series.

export type SmokeEntry = { createdAt: string };
export type WalkEntry = { createdAt: string; amount: number };

/** Local calendar day key, e.g. "2026-12-06". */
export const dayKey = (date: Date | string): string => {
  const d = new Date(date);
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** The last `count` days (oldest first), today included. */
export const lastDays = (count: number, now = new Date()): Date[] =>
  Array.from({ length: count }, (_, i) => {
    const d = new Date(now);
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (count - 1 - i));
    return d;
  });

/** Sum per day over the last `count` days; days without data are 0. */
export const perDay = <T extends { createdAt: string }>(
  entries: readonly T[],
  count: number,
  value: (entry: T) => number = () => 1,
  now = new Date()
): { date: Date; value: number }[] => {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    const key = dayKey(entry.createdAt);
    totals.set(key, (totals.get(key) ?? 0) + value(entry));
  }
  return lastDays(count, now).map((date) => ({
    date,
    value: totals.get(dayKey(date)) ?? 0,
  }));
};

const average = (values: number[]) =>
  values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;

/**
 * Today's value, the average of the 7 previous full days and the change
 * compared with the 7 days before them (in %, null when there is no data).
 */
export const summary = (series: { value: number }[]) => {
  const today = series.at(-1)?.value ?? 0;
  const week = series.slice(-8, -1).map((d) => d.value);
  const previous = series.slice(-15, -8).map((d) => d.value);
  const weekAverage = average(week);
  const previousAverage = average(previous);
  return {
    today,
    weekAverage,
    change:
      previous.length === 7 && previousAverage > 0
        ? Math.round(((weekAverage - previousAverage) / previousAverage) * 100)
        : null,
  };
};

/** Days of the last week (today excluded) on which the goal was met. */
export const goalDays = (
  series: { value: number }[],
  goal: number,
  kind: "max" | "min"
) =>
  goal > 0
    ? series
        .slice(-8, -1)
        .filter((d) => (kind === "max" ? d.value <= goal : d.value >= goal))
        .length
    : 0;

export const formatNumber = (n: number, digits = 0) =>
  n.toLocaleString("fr-FR", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  });

export const shortDay = (date: Date) =>
  date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" });
