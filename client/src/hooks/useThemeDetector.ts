import React from "react";

const query = "(prefers-color-scheme: dark)";

/** true when the system uses a dark colour scheme (updates live). */
const useThemeDetector = () => {
  const [isDarkTheme, setIsDarkTheme] = React.useState(
    () => window.matchMedia(query).matches
  );

  React.useEffect(() => {
    const mq = window.matchMedia(query);
    const listener = (e: MediaQueryListEvent) => setIsDarkTheme(e.matches);
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);
  return isDarkTheme;
};

export default useThemeDetector;
