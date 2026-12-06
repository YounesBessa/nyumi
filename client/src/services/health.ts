import { Capacitor } from "@capacitor/core";
import { Health } from "@awesome-cordova-plugins/health";

/**
 * Today's step count from Apple Health / Google Health Connect, or null on
 * the web or when the user refuses access.
 */
export const readTodaySteps = async (): Promise<number | null> => {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    if (!(await Health.isAvailable())) return null;
    await Health.requestAuthorization([{ read: ["steps"] }]);
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const data = await Health.queryAggregated({
      startDate: start,
      endDate: new Date(),
      dataType: "steps",
      bucket: "day",
    });
    const value = Number(data?.[0]?.value);
    return Number.isFinite(value) ? Math.round(value) : null;
  } catch (error) {
    console.warn("health data unavailable", error);
    return null;
  }
};
