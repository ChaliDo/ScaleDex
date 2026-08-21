import {
  useLanguage,
} from "../context/LanguageContext";

function LanguageSwitcher() {
  const {
    language,
    setLanguage,
    changeLanguage,
  } = useLanguage();

  function selectLanguage(
    nextLanguage
  ) {
    if (
      nextLanguage ===
      language
    ) {
      return;
    }

    if (
      typeof changeLanguage ===
      "function"
    ) {
      changeLanguage(
        nextLanguage
      );

      return;
    }

    if (
      typeof setLanguage ===
      "function"
    ) {
      setLanguage(
        nextLanguage
      );
    }
  }

  return (
    <div
      className="language-switcher"
      aria-label="Language"
    >
      <button
        type="button"
        className={
          language === "en"
            ? "language-button language-button-active"
            : "language-button"
        }
        onClick={() =>
          selectLanguage(
            "en"
          )
        }
        aria-label="English"
        aria-pressed={
          language === "en"
        }
        title="English"
      >
        <img
          src="/images/languages/en.png"
          alt="English"
          className="language-button-icon"
        />
      </button>

      <button
        type="button"
        className={
          language === "tr"
            ? "language-button language-button-active"
            : "language-button"
        }
        onClick={() =>
          selectLanguage(
            "tr"
          )
        }
        aria-label="Türkçe"
        aria-pressed={
          language === "tr"
        }
        title="Türkçe"
      >
        <img
          src="/images/languages/tr.png"
          alt="Türkçe"
          className="language-button-icon"
        />
      </button>
    </div>
  );
}

export default LanguageSwitcher;