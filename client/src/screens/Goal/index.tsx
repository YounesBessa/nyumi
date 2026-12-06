import { useMutation } from "@apollo/client/react";
import React from "react";
import { useNavigate } from "react-router-dom";
import styled from "styled-components";
import Field from "../../components/Form/Field";
import { Notice } from "../../components/Layout/Auth";
import Button from "../../components/Layout/Button";
import Page from "../../components/Page";
import { Muted, Panel, Section } from "../../components/Ui";
import ROUTES from "../../constants/routes";
import { AuthContext } from "../../contexts/Auth";
import { useForm } from "../../hooks/useForm";
import { UPDATE_USER_GOALS } from "../../queries/users";
import { User } from "../../types/auth";
import { fieldErrors } from "../../utils/graphQLErrors";
import { formatNumber } from "../../utils/stats";

const LIMITS = { step: 100000, smoke: 100 };

const Stepper: React.FC<{
  id: "step" | "smoke";
  label: string;
  description: string;
  value: string;
  step: number;
  error?: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onSet: (value: string) => void;
}> = ({ id, label, description, value, step, error, onChange, onSet }) => {
  const current = Number(value) || 0;
  const set = (n: number) =>
    onSet(String(Math.min(LIMITS[id], Math.max(0, n))));
  return (
    <Panel>
      <div>
        <GoalName htmlFor={id}>{label}</GoalName>
        <Muted>{description}</Muted>
      </div>
      <Row>
        <RoundButton
          type="button"
          aria-label={`Moins ${step}`}
          onClick={() => set(current - step)}
        >
          −
        </RoundButton>
        <GoalField
          id={id}
          name={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={LIMITS[id]}
          value={value}
          onChange={onChange}
          error={error}
        />
        <RoundButton
          type="button"
          aria-label={`Plus ${step}`}
          onClick={() => set(current + step)}
        >
          +
        </RoundButton>
      </Row>
    </Panel>
  );
};

const Goal: React.FC = () => {
  const navigate = useNavigate();
  const { user, login } = React.useContext(AuthContext);
  const [saved, setSaved] = React.useState(false);

  const [updateUserGoals, { loading }] = useMutation<{
    updateUserGoals: User;
  }>(UPDATE_USER_GOALS);

  const { values, setValues, onChange, onSubmit, errors, setErrors } = useForm(
    (vars) => {
      const step = Number(vars.step);
      const smoke = Number(vars.smoke);
      const errs: Record<string, string> = {};
      if (!Number.isInteger(step) || step < 0 || step > LIMITS.step)
        errs.step = `Entre 0 et ${formatNumber(LIMITS.step)} pas`;
      if (!Number.isInteger(smoke) || smoke < 0 || smoke > LIMITS.smoke)
        errs.smoke = `Entre 0 et ${LIMITS.smoke} cigarettes`;
      if (Object.keys(errs).length) {
        setErrors(errs);
        return;
      }
      updateUserGoals({ variables: { step, smoke } })
        .then(({ data }) => {
          if (!data) return;
          login(data.updateUserGoals);
          setSaved(true);
          navigate(ROUTES.MAIN);
        })
        .catch((err) => setErrors(fieldErrors(err)));
    },
    {
      step: String(user?.goals.step || 8000),
      smoke: String(user?.goals.smoke || 10),
    }
  );

  // Show the saved goals when coming back to the screen.
  React.useEffect(() => {
    if (user)
      setValues({
        step: String(user.goals.step || 8000),
        smoke: String(user.goals.smoke || 10),
      });
  }, [user, setValues]);

  const firstTime = !user?.goals.step && !user?.goals.smoke;

  return (
    <Page toolbar title="Mes objectifs">
      <form onSubmit={onSubmit} noValidate>
        <Section>
          <Muted>
            {firstTime
              ? "Choisis des objectifs réalistes : tu pourras les ajuster à tout moment."
              : "Ajuste tes objectifs quotidiens au fil de tes progrès."}
          </Muted>
          {errors.general && (
            <Notice $tone="error" role="alert">
              {errors.general}
            </Notice>
          )}
          <Stepper
            id="smoke"
            label="Cigarettes par jour"
            description="Le maximum à ne pas dépasser."
            value={values.smoke}
            step={1}
            error={errors.smoke}
            onChange={onChange}
            onSet={(smoke) => {
              setSaved(false);
              setValues((v) => ({ ...v, smoke }));
            }}
          />
          <Stepper
            id="step"
            label="Pas par jour"
            description="L’OMS conseille environ 8 000 à 10 000 pas."
            value={values.step}
            step={500}
            error={errors.step}
            onChange={onChange}
            onSet={(step) => {
              setSaved(false);
              setValues((v) => ({ ...v, step }));
            }}
          />
          <Button type="submit" disabled={loading}>
            {loading
              ? "Enregistrement…"
              : firstTime
                ? "Démarrer l’expérience !"
                : saved
                  ? "Enregistré"
                  : "Enregistrer"}
          </Button>
        </Section>
      </form>
    </Page>
  );
};

const GoalName = styled.label`
  display: block;
  margin-bottom: 2px;
  font-size: ${({ theme }) => theme.size.normal};
  font-weight: ${({ theme }) => theme.weight.semiBold};
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 48px 1fr 48px;
  align-items: start;
  gap: 10px;
`;

const RoundButton = styled.button`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.layout.darker};
  color: ${({ theme }) => theme.colors.text.lightest};
  font-size: 22px;
  text-align: center;
  cursor: pointer;
`;

const GoalField = styled(Field)`
  text-align: center;
  font-size: ${({ theme }) => theme.size.large};
  font-weight: ${({ theme }) => theme.weight.bold};
`;

export default Goal;
