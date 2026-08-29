import { NavLink } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";

import { ADMIN_UID } from "../config/admin";

import LanguageSwitcher from "./LanguageSwitcher";
import ThemeToggle from "./ThemeToggle";


const navigationItems = [
  {
    id: "home",
    path: "/",
    iconPath: "/images/navigation/ana-sayfa.png",
  },
  {
    id: "regions",
    path: "/regions",
    iconPath: "/images/navigation/bolgeler.png",
  },
  {
    id: "collection",
    path: "/collection",
    iconPath: "/images/navigation/koleksiyon.png",
  },
  {
    id: "friends",
    path: "/friends",
    iconPath: "/images/navigation/arkadaslar.png",
  },
  {
    id: "settings",
    path: "/settings",
    iconPath: "/images/navigation/ayarlar.png",
  },
];


function Navbar() {
  const { user } = useAuth();
  const { t } = useLanguage();

  const isAdmin =
    user?.uid === ADMIN_UID;

  const visibleItems =
    isAdmin
      ? [
          ...navigationItems,
          {
            id: "admin",
            path: "/admin",
            iconPath: "/images/admin/admin.png",
          },
        ]
      : navigationItems;

  return (
    <>
      {/* DESKTOP NAVBAR */}
      <nav className="desktop-navbar">

        <NavLink
          to="/"
          className="navbar-brand"
          aria-label="ScaleDex Home"
        >
          <span className="scaledex-brand-icon">
            <img
              src="/images/branding/scaledex-logo-navbar.png"
              alt=""
              aria-hidden="true"
            />
          </span>

          <span className="navbar-brand-copy">
            <strong>ScaleDex</strong>
            <small>Pokémon Scale World</small>
          </span>
        </NavLink>


        <div className="navbar-right">

          <div className="navbar-links">
            {visibleItems.map((item) => (
              <NavigationLink
                key={item.id}
                item={item}
                label={
                  item.id === "admin"
                    ? "Admin"
                    : t(`navigation.${item.id}`)
                }
              />
            ))}
          </div>


          <div className="navbar-controls">
            <LanguageSwitcher />
            <ThemeToggle />
          </div>

        </div>

      </nav>


      {/* MOBILE NAVBAR */}
      <nav className="mobile-navbar">

        {visibleItems.map((item) => (
          <NavigationLink
            key={item.id}
            item={item}
            mobile
            label={
              item.id === "admin"
                ? "Admin"
                : t(`navigation.${item.id}`)
            }
          />
        ))}

      </nav>
    </>
  );
}


function NavigationLink({
  item,
  label,
  mobile = false,
}) {
  return (
    <NavLink
      to={item.path}
      end={item.path === "/"}
      className={({ isActive }) => {
        if (mobile) {
          return isActive
            ? "mobile-navbar-link mobile-navbar-link-active"
            : "mobile-navbar-link";
        }

        return isActive
          ? "navbar-link navbar-link-active"
          : "navbar-link";
      }}
    >
      <span
        className={
          mobile
            ? "mobile-navbar-icon"
            : "navbar-link-icon"
        }
        aria-hidden="true"
      >
        <img
          src={item.iconPath}
          alt=""
        />
      </span>

      <span>{label}</span>
    </NavLink>
  );
}


export default Navbar;