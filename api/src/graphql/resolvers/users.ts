import bcrypt from "bcryptjs";
import config from "../../config";
import APP from "../../constants/app";
import MESSAGES from "../../constants/messages";
import StatisticSmoke from "../../models/StatisticSmoke";
import StatisticWalk from "../../models/StatisticWalk";
import User from "../../models/User";
import { sendMail } from "../../services/mail";
import HTML_CHANGE_PASSWORD from "../../services/mail/models/changePassword";
import checkAuth, { generateToken } from "../../utils/checkAuth";
import {
  AuthenticationError,
  ForbiddenError,
  UserInputError,
} from "../../utils/errors";
import { enforce, limiters } from "../../utils/rateLimit";
import {
  generateRecoveryCode,
  hashRecoveryCode,
  RECOVERY_MAX_ATTEMPTS,
  recoveryCodeMatches,
  recoveryExpired,
} from "../../utils/recovery";
import {
  normalizeEmail,
  validateChangePasswordInput,
  validateFirstname,
  validateGoals,
  validateLoginInput,
  validateRegisterInput,
} from "../../utils/validators";
import type { Context } from "../context";

const BCRYPT_ROUNDS = 12;
// Compared against when the e-mail is unknown, so login takes the same time.
const DUMMY_HASH = bcrypt.hashSync("nyumi-dummy-password", BCRYPT_ROUNDS);

const invalidInput = (errors: Record<string, string>) =>
  new UserInputError(MESSAGES.ERROR_INVALID_INPUT, { errors });

/** GraphQL `User` shape with a fresh token built from the stored document. */
const toGraphQLUser = (user: InstanceType<typeof User>) => ({
  id: String(user._id),
  email: user.email,
  firstname: user.firstname,
  createdAt: user.createdAt,
  goals: { step: user.goals?.step ?? 0, smoke: user.goals?.smoke ?? 0 },
  token: generateToken({
    id: user._id,
    email: user.email,
    firstname: user.firstname,
    goals: user.goals,
  }),
});

export const getUserOrFail = async (userId: string) => {
  const user = await User.findById(userId);
  // Token of a deleted account
  if (!user) throw new AuthenticationError(MESSAGES.ERROR_USER_NOT_FOUND);
  return user;
};

const isDemoAccount = (email: string) =>
  config.demo && normalizeEmail(email) === config.demoEmail;

export default {
  Query: {
    async getCurrentUser(_: unknown, __: unknown, context: Context) {
      const auth = checkAuth(context);
      return toGraphQLUser(await getUserOrFail(auth.id));
    },
  },
  Mutation: {
    async login(
      _: unknown,
      args: { email: string; password: string },
      context: Context
    ) {
      const email = normalizeEmail(args.email);
      const { errors, valid } = validateLoginInput(email, args.password);
      if (!valid) throw invalidInput(errors);

      enforce(limiters.login, [`ip:${context.ip}`, `email:${email}`]);

      const user = await User.findOne({ email });
      // Same message (and similar timing) whether the e-mail exists or not.
      const match = await bcrypt.compare(
        args.password,
        user?.password ?? DUMMY_HASH
      );
      if (!user || !match) {
        throw new UserInputError(MESSAGES.ERROR_CREDENTIALS, {
          errors: { general: MESSAGES.ERROR_CREDENTIALS },
        });
      }

      limiters.login.reset(`email:${email}`);
      return toGraphQLUser(user);
    },

    async register(
      _: unknown,
      {
        registerInput,
      }: {
        registerInput: { email: string; password: string; firstname: string };
      },
      context: Context
    ) {
      const email = normalizeEmail(registerInput?.email);
      const firstname = (registerInput?.firstname || "").trim();
      const { password } = registerInput || { password: "" };
      const { valid, errors } = validateRegisterInput(
        email,
        password,
        firstname
      );
      if (!valid) throw invalidInput(errors);

      enforce(limiters.register, [`ip:${context.ip}`]);

      if (await User.exists({ email })) {
        throw new UserInputError(MESSAGES.ERROR_EMAIL_TAKEN, {
          errors: { email: MESSAGES.ERROR_EMAIL_TAKEN },
        });
      }

      const user = await new User({
        email,
        password: await bcrypt.hash(password, BCRYPT_ROUNDS),
        firstname,
        goals: { step: 0, smoke: 0 },
        createdAt: new Date().toISOString(),
      }).save();

      return toGraphQLUser(user);
    },

    async updateUser(
      _: unknown,
      { firstname }: { firstname: string },
      context: Context
    ) {
      const auth = checkAuth(context);
      const { valid, errors } = validateFirstname(firstname);
      if (!valid) throw invalidInput(errors);

      const user = await getUserOrFail(auth.id);
      user.firstname = firstname.trim();
      await user.save();
      return toGraphQLUser(user);
    },

    async updateUserGoals(
      _: unknown,
      { goals }: { goals: { step: number; smoke: number } },
      context: Context
    ) {
      const auth = checkAuth(context);
      const { valid, errors } = validateGoals(goals);
      if (!valid) throw invalidInput(errors);

      const user = await getUserOrFail(auth.id);
      user.goals = { step: goals.step, smoke: goals.smoke };
      await user.save();
      // The token embeds the goals, so it is regenerated from the saved user.
      return toGraphQLUser(user);
    },

    async recoverUser(_: unknown, args: { email: string }, context: Context) {
      const email = normalizeEmail(args.email);
      enforce(limiters.recovery, [`ip:${context.ip}`, `recover:${email}`]);

      // Always answer the same way so the API does not reveal which e-mails exist.
      const response = {
        success: true,
        message: config.demo
          ? "Mode démo : les e-mails sont désactivés, aucun code n'a été envoyé."
          : "Si un compte existe pour cette adresse, un code vient d'être envoyé.",
      };

      const user = await User.findOne({ email });
      if (!user || isDemoAccount(email)) return response;

      const code = generateRecoveryCode();
      user.recover = {
        codeHash: hashRecoveryCode(code),
        createdAt: new Date(),
        attempts: 0,
      };
      await user.save();

      await sendMail({
        to: email,
        subject: `Changement de mot de passe | ${APP.NAME}`,
        text: `Votre code ${APP.NAME} : ${code} (valable 30 minutes)`,
        html: HTML_CHANGE_PASSWORD(code),
      });

      return response;
    },

    async updateUserPassword(
      _: unknown,
      args: {
        email: string;
        code: string;
        password: string;
        confirmPassword: string;
      },
      context: Context
    ) {
      const email = normalizeEmail(args.email);
      const { valid, errors } = validateChangePasswordInput(
        email,
        args.code,
        args.password,
        args.confirmPassword
      );
      if (!valid) throw invalidInput(errors);

      enforce(limiters.recovery, [`ip:${context.ip}`]);

      const invalidCode = () =>
        new UserInputError(MESSAGES.ERROR_RECOVERY_CODE, {
          errors: { code: MESSAGES.ERROR_RECOVERY_CODE },
        });

      const user = await User.findOne({ email });
      const recover = user?.recover;
      if (!user || !recover?.codeHash || !recover.createdAt)
        throw invalidCode();

      if (
        recoveryExpired(recover.createdAt) ||
        (recover.attempts ?? 0) >= RECOVERY_MAX_ATTEMPTS
      ) {
        user.recover = undefined;
        await user.save();
        throw invalidCode();
      }

      if (!recoveryCodeMatches(args.code, recover.codeHash)) {
        recover.attempts = (recover.attempts ?? 0) + 1;
        await user.save();
        throw invalidCode();
      }

      user.password = await bcrypt.hash(args.password, BCRYPT_ROUNDS);
      user.recover = undefined;
      await user.save();
      limiters.login.reset(`email:${email}`);
      return toGraphQLUser(user);
    },

    async deleteUser(_: unknown, __: unknown, context: Context) {
      const auth = checkAuth(context);
      if (isDemoAccount(auth.email)) {
        throw new ForbiddenError(MESSAGES.ERROR_DEMO_FORBIDDEN);
      }

      await Promise.all([
        User.findByIdAndDelete(auth.id),
        StatisticSmoke.deleteMany({ user: auth.id }),
        StatisticWalk.deleteMany({ user: auth.id }),
      ]);
      return true;
    },
  },
};
