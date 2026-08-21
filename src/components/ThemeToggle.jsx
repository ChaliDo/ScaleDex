import {
  useTheme,
} from "../context/ThemeContext";

function ThemeToggle() {
  const {
    theme,
    toggleTheme,
  } = useTheme();

  const isDark =
    theme === "dark";

  const label =
    isDark
      ? "Switch to light mode"
      : "Switch to dark mode";

  const iconPath =
    isDark
      ? "/images/theme/light.png"
      : "/images/theme/dark.png";

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      <img
        src={iconPath}
        alt=""
        className="theme-toggle-icon"
        aria-hidden="true"
      />
    </button>
  );
}

export default ThemeToggle;