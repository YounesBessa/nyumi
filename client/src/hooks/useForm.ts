import React from "react";

/** Controlled form state with field errors (`errors.general` for the form). */
export const useForm = <T extends Record<string, string>>(
  callback: (values: T) => void,
  initialState: T
) => {
  const [values, setValues] = React.useState<T>(initialState);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setValues((v) => ({ ...v, [name]: value }));
    // Editing a field clears its error and the general one.
    setErrors(({ [name]: _field, general: _general, ...rest }) => rest);
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    callback(values);
  };

  /** true when every field has a value */
  const filled = Object.values(values).every((v) => v.trim() !== "");

  return { onChange, onSubmit, values, setValues, errors, setErrors, filled };
};
