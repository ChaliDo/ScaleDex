import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AppLayout from "./components/AppLayout";

import Admin, {
  ADMIN_UID,
} from "./pages/Admin";

import Collection from "./pages/Collection";
import EditFigures from "./pages/EditFigures";
import EditSets from "./pages/EditSets";
import FriendCollection from "./pages/FriendCollection";
import Friends from "./pages/Friends";
import Home from "./pages/Home";
import Login from "./pages/Login";
import PackageManager from "./pages/PackageManager";
import RegionDetails from "./pages/RegionDetails";
import Regions from "./pages/Regions";
import SetDetails from "./pages/SetDetails";
import Settings from "./pages/Settings";

import {
  useAuth,
} from "./context/AuthContext";

import {
  useLanguage,
} from "./context/LanguageContext";


function App() {
  const {
    user,
    authLoading,
    authError,
  } = useAuth();


  const {
    t,
  } = useLanguage();


  if (authLoading) {
    return (
      <main className="status-page">

        <section className="status-card">

          <h1>
            {t(
              "common.appName"
            )}
          </h1>


          <p>
            {t(
              "common.loading"
            )}
          </p>

        </section>

      </main>
    );
  }


  if (authError) {
    return (
      <main className="status-page">

        <section className="status-card">

          <h1>
            {t(
              "common.connectionFailed"
            )}
          </h1>


          <p>
            {authError}
          </p>

        </section>

      </main>
    );
  }


  if (!user) {
    return <Login />;
  }


  const isAdmin =
    user.uid ===
    ADMIN_UID;


  return (
    <Routes>

      <Route
        element={
          <AppLayout />
        }
      >

        <Route
          path="/"
          element={
            <Home />
          }
        />


        <Route
          path="/regions"
          element={
            <Regions />
          }
        />


        <Route
          path="/regions/:regionId"
          element={
            <RegionDetails />
          }
        />


        <Route
          path="/sets/:setNumber"
          element={
            <SetDetails />
          }
        />


        <Route
          path="/collection"
          element={
            <Collection />
          }
        />


        <Route
          path="/friends"
          element={
            <Friends />
          }
        />


        <Route
          path="/friends/:trainerCode"
          element={
            <FriendCollection />
          }
        />


        <Route
          path="/settings"
          element={
            <Settings />
          }
        />


        <Route
          path="/admin"
          element={
            isAdmin
              ? <Admin />
              : (
                  <Navigate
                    to="/"
                    replace
                  />
                )
          }
        />


        <Route
          path="/admin/sets/edit"
          element={
            isAdmin
              ? <EditSets />
              : (
                  <Navigate
                    to="/"
                    replace
                  />
                )
          }
        />


        <Route
          path="/admin/figures/edit"
          element={
            isAdmin
              ? <EditFigures />
              : (
                  <Navigate
                    to="/"
                    replace
                  />
                )
          }
        />


        <Route
          path="/admin/packages"
          element={
            isAdmin
              ? <PackageManager />
              : (
                  <Navigate
                    to="/"
                    replace
                  />
                )
          }
        />


        <Route
          path="*"
          element={
            <Navigate
              to="/"
              replace
            />
          }
        />

      </Route>

    </Routes>
  );
}


export default App;