import {
  Outlet,
} from "react-router-dom";

import Footer from "./Footer";
import Navbar from "./Navbar";

function AppLayout() {
  return (
    <main className="scaledex-app">
      <Navbar />

      <div className="app-content">
        <Outlet />
      </div>

      <Footer />
    </main>
  );
}

export default AppLayout;