// Demo data: a demo account with six weeks of cigarettes and steps.
//
//   node dist/scripts/seed.js            create the demo account if it is missing
//   node dist/scripts/seed.js --reset    wipe the database, then seed (nightly cron)
//
// In development: yarn seed / yarn reset (runs the TypeScript sources with tsx).
import "../env";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import config from "../config";
import StatisticSmoke from "../models/StatisticSmoke";
import StatisticWalk from "../models/StatisticWalk";
import User from "../models/User";
import Log from "../utils/log";

export const DEMO_DAYS = 42;

/** Small deterministic PRNG (mulberry32) so every reset gives similar data. */
export const createRandom = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const at = (day: Date, minutes: number) => {
  const d = new Date(day);
  d.setHours(0, minutes, 0, 0);
  return d;
};

/**
 * Builds the demo history: cigarettes go from ~14 to ~5 a day and steps from
 * ~4,500 to ~9,000 a day over six weeks, with weekend and day-to-day noise.
 * Entries are only generated up to `now` (today is partial).
 */
export const buildDemoHistory = (now = new Date(), days = DEMO_DAYS) => {
  const random = createRandom(2022);
  const smokes: Date[] = [];
  const walks: { date: Date; amount: number }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(now);
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - i);
    const progress = (days - 1 - i) / (days - 1); // 0 → 1
    const weekend = day.getDay() === 0 || day.getDay() === 6;

    // Cigarettes between 7:30 and 23:30
    const cigarettes = Math.max(
      2,
      Math.round(14 - 9 * progress + (weekend ? 2 : 0) + (random() - 0.5) * 4)
    );
    for (let c = 0; c < cigarettes; c++) {
      const date = at(day, 450 + Math.floor(random() * 960));
      if (date <= now) smokes.push(date);
    }

    // Steps logged in 3 to 5 walks between 8:00 and 21:00
    const target = Math.round(
      4500 + 4500 * progress + (weekend ? 1500 : 0) + (random() - 0.5) * 2500
    );
    const parts = 3 + Math.floor(random() * 3);
    for (let p = 0; p < parts; p++) {
      const date = at(day, 480 + Math.floor(((p + random()) / parts) * 780));
      if (date <= now)
        walks.push({ date, amount: Math.max(150, Math.round(target / parts)) });
    }
  }

  smokes.sort((a, b) => a.valueOf() - b.valueOf());
  walks.sort((a, b) => a.date.valueOf() - b.date.valueOf());
  return { smokes, walks };
};

export const seedDemo = async ({ reset = false } = {}) => {
  if (reset) {
    await Promise.all([
      User.deleteMany({}),
      StatisticSmoke.deleteMany({}),
      StatisticWalk.deleteMany({}),
    ]);
    Log.event("database wiped");
  } else if (await User.exists({ email: config.demoEmail })) {
    Log.info(`demo account ${config.demoEmail} already exists, nothing to do`);
    return;
  }

  const user = await User.create({
    email: config.demoEmail,
    password: await bcrypt.hash(config.demoPassword, 12),
    firstname: "Camille",
    goals: { step: 8000, smoke: 6 },
    createdAt: new Date(Date.now() - DEMO_DAYS * 86_400_000).toISOString(),
  });

  const { smokes, walks } = buildDemoHistory();
  await StatisticSmoke.insertMany(
    smokes.map((date) => ({ user: user._id, createdAt: date.toISOString() }))
  );
  await StatisticWalk.insertMany(
    walks.map(({ date, amount }) => ({
      user: user._id,
      amount,
      createdAt: date.toISOString(),
    }))
  );
  Log.ready(
    `demo account ${config.demoEmail}: ${smokes.length} cigarettes, ${walks.length} walks`
  );
};

if (require.main === module) {
  const reset = process.argv.includes("--reset");
  mongoose
    .connect(config.mongoUri)
    .then(() => seedDemo({ reset }))
    .then(() => mongoose.disconnect())
    .catch(async (err) => {
      Log.error(err);
      await mongoose.disconnect();
      process.exit(1);
    });
}
