// Input validation. Messages are user-facing (the app is in French).

type Errors = Record<string, string>;
const result = (errors: Errors) => ({
  errors,
  valid: Object.keys(errors).length === 0,
});

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PASSWORD_MIN = 8;
export const LIMITS = {
  firstname: 50,
  stepGoal: 100_000,
  smokeGoal: 100,
  walkAmount: 100_000,
};

export const normalizeEmail = (email: string): string =>
  (email || "").trim().toLowerCase();

const checkEmail = (email: string, errors: Errors) => {
  if (!email) errors.email = "L'e-mail est obligatoire";
  else if (email.length > 254 || !EMAIL_RE.test(email))
    errors.email = "Adresse e-mail invalide";
};

const checkPassword = (password: string, errors: Errors) => {
  if (!password) errors.password = "Le mot de passe est obligatoire";
  else if (password.length < PASSWORD_MIN)
    errors.password = `Au moins ${PASSWORD_MIN} caractères`;
  else if (password.length > 128) errors.password = "Mot de passe trop long";
};

export const validateFirstname = (firstname: string, errors: Errors = {}) => {
  const value = (firstname || "").trim();
  if (!value) errors.firstname = "Le prénom est obligatoire";
  else if (value.length > LIMITS.firstname)
    errors.firstname = `${LIMITS.firstname} caractères maximum`;
  return result(errors);
};

export const validateRegisterInput = (
  email: string,
  password: string,
  firstname: string
) => {
  const errors: Errors = {};
  checkEmail(email, errors);
  checkPassword(password, errors);
  validateFirstname(firstname, errors);
  return result(errors);
};

export const validateLoginInput = (email: string, password: string) => {
  const errors: Errors = {};
  if (!email) errors.email = "L'e-mail est obligatoire";
  if (!password) errors.password = "Le mot de passe est obligatoire";
  return result(errors);
};

export const validateChangePasswordInput = (
  email: string,
  code: string,
  password: string,
  confirmPassword: string
) => {
  const errors: Errors = {};
  checkEmail(email, errors);
  if (!/^\d{6}$/.test(code || "")) errors.code = "Le code contient 6 chiffres";
  checkPassword(password, errors);
  if (!errors.password && password !== confirmPassword)
    errors.confirmPassword = "Les mots de passe ne correspondent pas";
  return result(errors);
};

const isIntInRange = (value: unknown, max: number) =>
  Number.isInteger(value) && (value as number) >= 0 && (value as number) <= max;

export const validateGoals = (goals: { step: number; smoke: number }) => {
  const errors: Errors = {};
  if (!goals || !isIntInRange(goals.step, LIMITS.stepGoal))
    errors.step = `Entre 0 et ${LIMITS.stepGoal.toLocaleString("fr-FR")} pas`;
  if (!goals || !isIntInRange(goals.smoke, LIMITS.smokeGoal))
    errors.smoke = `Entre 0 et ${LIMITS.smokeGoal} cigarettes`;
  return result(errors);
};

export const validateWalkAmount = (amount: number) => {
  const errors: Errors = {};
  if (!isIntInRange(amount, LIMITS.walkAmount) || amount < 1)
    errors.amount = `Entre 1 et ${LIMITS.walkAmount.toLocaleString("fr-FR")} pas`;
  return result(errors);
};
