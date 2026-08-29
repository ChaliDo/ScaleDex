import {
  useCallback,
  useMemo,
  useState,
} from "react";

import en from "../locales/en";
import tr from "../locales/tr";

import LanguageContext from "./LanguageContext.js";

const STORAGE_KEY =
  "scaledex-language";

const translations = {
  en,
  tr,
};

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

  const setLanguage =
    useCallback(
      (nextLanguage) => {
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
      },
      []
    );

  const toggleLanguage =
    useCallback(
      () => {
        setLanguage(
          language === "tr"
            ? "en"
            : "tr"
        );
      },
      [
        language,
        setLanguage,
      ]
    );

  const t =
    useCallback(
      (
        path,
        variables = {}
      ) => {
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
      },
      [language]
    );

  const value =
    useMemo(
      () => ({
        language,
        setLanguage,
        toggleLanguage,
        t,
      }),
      [
        language,
        setLanguage,
        toggleLanguage,
        t,
      ]
    );

  return (
    <LanguageContext.Provider
      value={value}
    >
      {children}
    </LanguageContext.Provider>
  );
}
