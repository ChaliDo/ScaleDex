import {
  Outlet,
} from "react-router-dom";

import Footer from "./Footer";
import Navbar from "./Navbar";
import ScrollToTop from "./ScrollToTop";


function AppLayout() {
  return (
    <main className="scaledex-app">

      <ScrollToTop />


      <Navbar />


      <div className="app-content">
        <Outlet />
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