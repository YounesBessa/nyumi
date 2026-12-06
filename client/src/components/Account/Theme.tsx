import React from "react";
import styled from "styled-components";
import { GlobalThemeContext } from "../../contexts/GlobalTheme";
import themes from "../../services/themes";

type AppTheme = (typeof themes)[keyof typeof themes];

/** Swatch that applies (and saves) a theme. */
const Theme = ({ theme }: { theme: AppTheme }) => {
  const { globalTheme, setGlobalTheme } = React.useContext(GlobalThemeContext);
  const selected = globalTheme.id === theme.id;

  return (
    <Container
      type="button"
      aria-pressed={selected}
      onClick={() => setGlobalTheme(theme)}
    >
      <Palette $color={theme.colors.layout.darker} $selected={selected}>
        <Dot $color={theme.colors.smoke} />
        <Dot $color={theme.colors.step} />
      </Palette>
      <Name>{theme.name}</Name>
    </Container>
  );
};

const Container = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  flex: 1;
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  font-family: inherit;
  cursor: pointer;
`;

const Palette = styled.div<{ $color: string; $selected: boolean }>`
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 4px;
  width: 100%;
  height: 64px;
  padding: 8px;
  border-radius: 12px;
  background-color: ${({ $color }) => $color};
  border: 2px solid
    ${({ theme, $selected }) =>
      $selected ? theme.colors.accent.light : theme.colors.border};
  box-shadow: ${({ $selected }) =>
    $selected ? "0 0 0 3px rgba(46, 213, 115, 0.45)" : "none"};
`;

const Dot = styled.span<{ $color: string }>`
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
`;

const Name = styled.span`
  font-size: ${({ theme }) => theme.size.small};
  font-weight: ${({ theme }) => theme.weight.medium};
`;

export default Theme;
