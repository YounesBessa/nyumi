import styled from "styled-components";

/** Primary button; `outline` gives the secondary style, `danger` the red one. */
export default styled.button<{ outline?: boolean; danger?: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 48px;
  padding: 12px 18px;
  border-radius: 12px;
  font-family: ${({ theme }) => theme.family.primary};
  font-size: ${({ theme }) => theme.size.normal};
  font-weight: ${({ theme }) => theme.weight.semiBold};
  text-align: center;
  line-height: 1.2;
  cursor: pointer;
  user-select: none;
  outline: none;
  transition:
    filter 0.2s,
    opacity 0.2s;
  background-color: ${({ theme, outline }) =>
    outline ? "transparent" : theme.colors.accent.light};
  color: ${({ theme, outline, danger }) =>
    danger
      ? theme.colors.accent.red
      : outline
        ? theme.colors.text.lightest
        : theme.colors.text.darkest};
  border: 1px solid
    ${({ theme, outline, danger }) =>
      danger
        ? theme.colors.accent.red
        : outline
          ? theme.colors.border
          : theme.colors.accent.light};

  &:hover {
    filter: brightness(0.92);
  }

  &:focus-visible {
    box-shadow: 0 0 0 3px ${({ theme }) => theme.colors.border};
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;
