import {
  useLanguage,
} from "../context/LanguageContext";

const YOUTUBE_URL =
  "https://www.youtube.com/@ChaliDo";

const APP_VERSION =
  "v0.1.0";

function Footer() {
  const {
    language,
  } = useLanguage();

  const isTurkish =
    language === "tr";

  return (
    <footer className="app-footer">
      <div className="app-footer-brand">
        <strong>
          ScaleDex
        </strong>

        <span>
          {isTurkish
            ? "Pokémon Scale World koleksiyon asistanı"
            : "Pokémon Scale World collection companion"}
        </span>
      </div>

      <div className="app-footer-meta">
        <span>
          App by ChaliDo
        </span>

        <a
          href={YOUTUBE_URL}
          target="_blank"
          rel="noreferrer"
        >
          YouTube
        </a>

        <span>
          {APP_VERSION}
        </span>
      </div>
    </footer>
  );
}

export default Footer;