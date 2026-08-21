import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

import en from "../locales/en";
import tr from "../locales/tr";

const STORAGE_KEY =
  "scaledex-language";

const translations = {
  en,
  tr,
};

const LanguageContext =
  createContext(null);

function getInitialLanguage() {
  const savedLanguage =
    window.localStorage.getItem(
      STORAGE_KEY
    );

  if (
    savedLanguage === "tr" ||
    savedLanguage === "en"
  ) {
    return savedLanguage;
  }

  const browserLanguage =
    navigator.language
      ?.toLowerCase();

  return browserLanguage?.startsWith(
    "tr"
  )
    ? "tr"
    : "en";
}

function getNestedValue(
  source,
  path
) {
  return path
    .split(".")
    .reduce(
      (value, key) =>
        value?.[key],
      source
    );
}

function replaceVariables(
  text,
  variables
) {
  if (
    typeof text !== "string"
  ) {
    return text;
  }

  return Object.entries(
    variables || {}
  ).reduce(
    (result, [key, value]) =>
      result.replaceAll(
        `{${key}}`,
        String(value)
      ),
    text
  );
}

export function LanguageProvider({
  children,
}) {
  const [
    language,
    setLanguageState,
  ] = useState(
    getInitialLanguage
  );

  function setLanguage(
    nextLanguage
  ) {
    if (
      nextLanguage !== "tr" &&
      nextLanguage !== "en"
    ) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      nextLanguage
    );

    document.documentElement.lang =
      nextLanguage;

    setLanguageState(
      nextLanguage
    );
  }

  function toggleLanguage() {
    setLanguage(
      language === "tr"
        ? "en"
        : "tr"
    );
  }

  function t(
    path,
    variables = {}
  ) {
    const selectedText =
      getNestedValue(
        translations[language],
        path
      );

    const fallbackText =
      getNestedValue(
        translations.en,
        path
      );

    const text =
      selectedText ??
      fallbackText ??
      path;

    return replaceVariables(
      text,
      variables
    );
  }

  const value =
    useMemo(
      () => ({
        language,
        setLanguage,
        toggleLanguage,
        t,
      }),
      [language]
    );

  return (
    <LanguageContext.Provider
      value={value}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context =
    useContext(
      LanguageContext
    );

  if (!context) {
    throw new Error(
      "useLanguage must be used inside LanguageProvider."
    );
  }

  return context;
}

export default LanguageContext;