import {
  useState,
} from "react";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  signInWithGoogle,
} from "../services/authService";


function Login() {
  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const {
    t,
    language,
  } = useLanguage();

  const isTurkish =
    language === "tr";


  async function handleLogin() {
    if (loading) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      await signInWithGoogle();

    } catch (loginError) {
      console.error(
        "Google login failed:",
        loginError
      );

      setError(
        loginError?.message ||
        t("auth.loginFailed")
      );

    } finally {
      setLoading(false);
    }
  }


  return (
    <main className="login-page">

      <section className="login-card">

        {/* ===============================================
            BRAND
        =============================================== */}

        <div className="login-brand">

          <div className="login-logo-wrap">

            <img
              src="/images/branding/scaledex-logo-transparent.png"
              alt="ScaleDex"
              className="login-logo"
            />

          </div>


          <div className="login-brand-text">

            <span>
              SCALEDEX
            </span>

            <small>
              Pokémon Scale World Collection
            </small>

          </div>

        </div>


        <div className="login-divider" />


        {/* ===============================================
            MAIN CONTENT
        =============================================== */}

        <div className="login-content">

          <p className="login-eyebrow">
            SCALEDEX
          </p>


          <h1>
            Pokémon Scale World
          </h1>


          <p className="login-description">

            {isTurkish
              ? (
                <>
                  Koleksiyonunu takip et,
                  arkadaşlarınla karşılaştır
                  ve kataloğunu çevrimdışı
                  kullanmaya devam et.
                </>
              )
              : (
                <>
                  Track your collection,
                  compare with friends and
                  keep your catalogue
                  available offline.
                </>
              )}

          </p>


          {/* =============================================
              FEATURES
          ============================================= */}

          <div className="login-features">

            <div className="login-feature">

              <span className="login-feature-check">
                ✓
              </span>

              <span>
                {isTurkish
                  ? "Koleksiyonunu takip et"
                  : "Track your collection"}
              </span>

            </div>


            <div className="login-feature">

              <span className="login-feature-check">
                ✓
              </span>

              <span>
                {isTurkish
                  ? "Arkadaşlarınla karşılaştır"
                  : "Compare with friends"}
              </span>

            </div>


            <div className="login-feature">

              <span className="login-feature-check">
                ✓
              </span>

              <span>
                {isTurkish
                  ? "Çevrimdışı kullan"
                  : "Available offline"}
              </span>

            </div>

          </div>


          {/* =============================================
              GOOGLE LOGIN
          ============================================= */}

          <button
            type="button"
            className="login-google-button"
            onClick={handleLogin}
            disabled={loading}
          >

            <span
              className="login-google-icon"
              aria-hidden="true"
            >
              G
            </span>


            <span>

              {loading
                ? (
                  isTurkish
                    ? "Google'a bağlanılıyor..."
                    : "Connecting to Google..."
                )
                : (
                  isTurkish
                    ? "Google ile devam et"
                    : "Continue with Google"
                )}

            </span>

          </button>


          {/* =============================================
              ERROR
          ============================================= */}

          {error && (

            <p
              className="login-error"
              role="alert"
            >
              {error}
            </p>

          )}

        </div>


        {/* ===============================================
            FOOTER
        =============================================== */}

        <p className="login-footer-note">

          {isTurkish
            ? "ScaleDex · Hayran yapımı ücretsiz koleksiyon takip uygulaması"
            : "ScaleDex · Free fan-made collection tracker"}

        </p>

      </section>

    </main>
  );
}


export default Login;