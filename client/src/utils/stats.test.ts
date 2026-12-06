import { describe, expect, it } from "vitest";
import { dayKey, goalDays, lastDays, perDay, summary } from "./stats";

const now = new Date(2026, 11, 6, 15, 30);
const at = (daysAgo: number, hour = 10) =>
  new Date(2026, 11, 6 - daysAgo, hour).toISOString();

describe("perDay", () => {
  it("counts entries per local day and fills empty days with 0", () => {
    const entries = [
      { createdAt: at(0) },
      { createdAt: at(0, 20) },
      { createdAt: at(2) },
    ];
    const series = perDay(entries, 4, undefined, now);
    expect(series.map((d) => d.value)).toEqual([0, 1, 0, 2]);
    expect(dayKey(series[3].date)).toBe("2026-12-06");
  });

  it("sums a value (steps) and ignores entries older than the range", () => {
    const entries = [
      { createdAt: at(0), amount: 1200 },
      { createdAt: at(0, 18), amount: 800 },
      { createdAt: at(10), amount: 5000 },
    ];
    const series = perDay(entries, 3, (e) => e.amount, now);
    expect(series.map((d) => d.value)).toEqual([0, 0, 2000]);
  });
});

describe("summary", () => {
  it("averages the previous 7 full days and compares with the week before", () => {
    // 15 days: two weeks at 10 then 5 a day, today 3
    const values = [...Array(7).fill(10), ...Array(7).fill(5), 3];
    const s = summary(values.map((value) => ({ value })));
    expect(s).toEqual({ today: 3, weekAverage: 5, change: -50 });
  });

  it("returns no change without a full previous week", () => {
    expect(summary([{ value: 4 }, { value: 2 }]).change).toBeNull();
  });
});

describe("goalDays", () => {
  const series = [1, 2, 3, 4, 5, 6, 7, 99].map((value) => ({ value }));
  it("counts days under a maximum or over a minimum, today excluded", () => {
    expect(goalDays(series, 4, "max")).toBe(4);
    expect(goalDays(series, 6, "min")).toBe(2);
    expect(goalDays(series, 0, "max")).toBe(0);
  });
});

describe("lastDays", () => {
  it("returns consecutive days ending today", () => {
    const days = lastDays(3, now).map(dayKey);
    expect(days).toEqual(["2026-12-04", "2026-12-05", "2026-12-06"]);
  });
});
