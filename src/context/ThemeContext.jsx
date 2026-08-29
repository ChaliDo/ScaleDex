import {
  useEffect,
  useMemo,
  useState,
} from "react";

import ThemeContext from "./ThemeContext.js";

const STORAGE_KEY =
  "scaledex-theme";

function getInitialTheme() {
  const savedTheme =
    window.localStorage.getItem(
      STORAGE_KEY
    );

  if (
    savedTheme === "light" ||
    savedTheme === "dark"
  ) {
    return savedTheme;
  }

  return window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches
    ? "dark"
    : "light";
}

export function ThemeProvider({
  children,
}) {
  const [
    theme,
    setTheme,
  ] = useState(
    getInitialTheme
  );

  useEffect(() => {
    document.documentElement.dataset.theme =
      theme;

    window.localStorage.setItem(
      STORAGE_KEY,
      theme
    );

    document.documentElement.style.colorScheme =
      theme;
  }, [theme]);

  function toggleTheme() {
    setTheme(
      (currentTheme) =>
        currentTheme === "dark"
          ? "light"
          : "dark"
    );
  }

  const value =
    useMemo(
      () => ({
        theme,
        setTheme,
        toggleTheme,
      }),
      [theme]
    );

  return (
    <ThemeContext.Provider
      value={value}
    >
      {children}
    </ThemeContext.Provider>
  );
}
