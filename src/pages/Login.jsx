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

  const { t } =
    useLanguage();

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
        loginError.message ||
          t(
            "auth.loginFailed"
          )
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <p className="login-eyebrow">
          {t("auth.eyebrow")}
        </p>

        <h1>
          {t("auth.title")}
        </h1>

        <p>
          {t(
            "auth.description"
          )}
        </p>

        <button
          type="button"
          onClick={handleLogin}
          disabled={loading}
        >
          {loading
            ? t(
                "auth.connecting"
              )
            : t(
                "auth.continueWithGoogle"
              )}
        </button>

        {error && (
          <p className="login-error">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default Login;