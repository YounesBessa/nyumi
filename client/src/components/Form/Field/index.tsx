import React from "react";
import styled from "styled-components";

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  /** Label shown above the input */
  label?: string;
  /** Error message shown under the input */
  error?: string;
  /** Help text shown under the input when there is no error */
  hint?: string;
  className?: string;
}

/** Text input with an optional label, hint and error message. */
const Field: React.FC<Props> = ({
  label,
  error,
  hint,
  className,
  id,
  ...rest
}: Props) => (
  <Wrapper>
    {label && <Label htmlFor={id}>{label}</Label>}
    <Container
      id={id}
      className={className}
      $invalid={!!error}
      aria-invalid={!!error}
      aria-describedby={error || hint ? `${id}-help` : undefined}
      {...rest}
    />
    {error ? (
      <Error id={`${id}-help`} role="alert">
        {error}
      </Error>
    ) : (
      hint && <Hint id={`${id}-help`}>{hint}</Hint>
    )}
  </Wrapper>
);

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const Label = styled.label`
  margin-bottom: 6px;
  font-size: ${({ theme }) => theme.size.small};
  font-weight: ${({ theme }) => theme.weight.medium};
  color: ${({ theme }) => theme.colors.text.lighter};
`;

export const Error = styled.p`
  margin-top: 6px;
  font-size: ${({ theme }) => theme.size.tiny};
  color: ${({ theme }) => theme.colors.accent.red};
  line-height: 1.4;
`;

const Hint = styled.p`
  margin-top: 6px;
  font-size: ${({ theme }) => theme.size.tiny};
  color: ${({ theme }) => theme.colors.text.light};
`;

export const Container = styled.input<{ $invalid?: boolean }>`
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid
    ${({ theme, $invalid }) =>
      $invalid ? theme.colors.accent.red : theme.colors.border};
  background-color: ${({ theme }) => theme.colors.layout.darkest};
  color: ${({ theme }) => theme.colors.text.lightest};
  font-size: ${({ theme }) => theme.size.normal};
  outline: none;
  transition:
    border-color 0.2s,
    box-shadow 0.2s;

  &:focus {
    border-color: ${({ theme }) => theme.colors.accent.light};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.border};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.text.light};
  }

  &[readonly] {
    opacity: 0.7;
  }

  &::-webkit-outer-spin-button,
  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

export default Field;
