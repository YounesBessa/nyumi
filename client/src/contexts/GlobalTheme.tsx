import React from "react";
import { ThemeProvider } from "styled-components";
import useThemeDetector from "../hooks/useThemeDetector";
import themes from "../services/themes";

type AppTheme = (typeof themes)[keyof typeof themes];

const byId = (id: string | null): AppTheme | undefined =>
  Object.values(themes).find((t) => t.id.toString() === id);

const GlobalThemeContext = React.createContext({
  globalTheme: themes.light as AppTheme,
  setGlobalTheme: (_theme: AppTheme): void => undefined,
});

const GlobalThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const isDarkTheme = useThemeDetector();
  // A theme picked in the Account screen is saved; otherwise follow the system.
  const [saved, setSaved] = React.useState(() =>
    byId(localStorage.getItem("theme"))
  );
  const globalTheme = saved ?? (isDarkTheme ? themes.dark : themes.light);

  const setGlobalTheme = React.useCallback((theme: AppTheme) => {
    localStorage.setItem("theme", theme.id.toString());
    setSaved(theme);
  }, []);

  React.useEffect(() => {
    document
      .querySelector("meta[name=theme-color]")
      ?.setAttribute("content", globalTheme.colors.layout.darker);
  }, [globalTheme]);

  return (
    <GlobalThemeContext.Provider value={{ globalTheme, setGlobalTheme }}>
      <ThemeProvider theme={globalTheme}>{children}</ThemeProvider>
    </GlobalThemeContext.Provider>
  );
};

export { GlobalThemeContext, GlobalThemeProvider };
