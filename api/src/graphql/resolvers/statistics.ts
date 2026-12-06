import StatisticSmoke from "../../models/StatisticSmoke";
import StatisticWalk from "../../models/StatisticWalk";
import checkAuth from "../../utils/checkAuth";
import { UserInputError } from "../../utils/errors";
import { validateWalkAmount } from "../../utils/validators";
import type { Context } from "../context";

const MAX_DAYS = 366;

/** Mongo filter for the user's entries of the last `days` days (all when omitted). */
export const sinceFilter = (userId: string, days?: number | null) => {
  if (days === undefined || days === null) return { user: userId };
  if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) {
    throw new UserInputError(`days doit être compris entre 1 et ${MAX_DAYS}`);
  }
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - (days - 1));
  return { user: userId, createdAt: { $gte: since.toISOString() } };
};

const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

export default {
  Query: {
    async getAllSmoke(
      _: unknown,
      { days }: { days?: number },
      context: Context
    ) {
      const auth = checkAuth(context);
      return StatisticSmoke.find(sinceFilter(auth.id, days))
        .sort({ createdAt: 1 })
        .lean();
    },
    async getAllWalk(
      _: unknown,
      { days }: { days?: number },
      context: Context
    ) {
      const auth = checkAuth(context);
      return StatisticWalk.find(sinceFilter(auth.id, days))
        .sort({ createdAt: 1 })
        .lean();
    },
  },
  Mutation: {
    /** Logs one cigarette and returns today's count. */
    async addSmoke(_: unknown, __: unknown, context: Context) {
      const auth = checkAuth(context);
      await StatisticSmoke.create({
        user: auth.id,
        createdAt: new Date().toISOString(),
      });
      return StatisticSmoke.countDocuments({
        user: auth.id,
        createdAt: { $gte: startOfToday() },
      });
    },
    /** Logs steps and returns today's total. */
    async addWalk(
      _: unknown,
      { amount }: { amount: number },
      context: Context
    ) {
      const auth = checkAuth(context);
      const { valid, errors } = validateWalkAmount(amount);
      if (!valid) throw new UserInputError(errors.amount, { errors });

      await StatisticWalk.create({
        user: auth.id,
        amount,
        createdAt: new Date().toISOString(),
      });
      const today = await StatisticWalk.find({
        user: auth.id,
        createdAt: { $gte: startOfToday() },
      }).lean();
      return today.reduce((sum, walk) => sum + walk.amount, 0);
    },
  },
};
