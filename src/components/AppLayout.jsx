import {
  Suspense,
} from "react";

import {
  Outlet,
} from "react-router-dom";

import Footer from "./Footer";
import Navbar from "./Navbar";
import ScrollToTop from "./ScrollToTop";

import {
  useLanguage,
} from "../context/LanguageContext";


function AppLayout() {
  const {
    t,
  } = useLanguage();


  return (
    <main className="scaledex-app">

      <ScrollToTop />


      <Navbar />


      <div className="app-content">
        <Suspense
          fallback={
            <section className="placeholder-page">
              <p>
                {t(
                  "common.loading"
                )}
              </p>
            </section>
          }
        >
          <Outlet />
        </Suspense>
      </div>


      <Footer />


      <div
        className="mobile-bottom-safe-space"
        aria-hidden="true"
      />

    </main>
  );
}


export default AppLayout;