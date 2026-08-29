import {
  lazy,
  Suspense,
} from "react";

import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AppLayout from "./components/AppLayout";

import {
  ADMIN_UID,
} from "./config/admin";

const Admin =
  lazy(
    () =>
      import("./pages/Admin")
  );

const Collection =
  lazy(
    () =>
      import("./pages/Collection")
  );

const Chat =
  lazy(
    () =>
      import("./pages/Chat")
  );

const EditFigures =
  lazy(
    () =>
      import("./pages/EditFigures")
  );

const EditSets =
  lazy(
    () =>
      import("./pages/EditSets")
  );

const FriendCollection =
  lazy(
    () =>
      import("./pages/FriendCollection")
  );

const Friends =
  lazy(
    () =>
      import("./pages/Friends")
  );

const Home =
  lazy(
    () =>
      import("./pages/Home")
  );

const Login =
  lazy(
    () =>
      import("./pages/Login")
  );

const PackageManager =
  lazy(
    () =>
      import("./pages/PackageManager")
  );

const RegionDetails =
  lazy(
    () =>
      import("./pages/RegionDetails")
  );

const Regions =
  lazy(
    () =>
      import("./pages/Regions")
  );

const SetDetails =
  lazy(
    () =>
      import("./pages/SetDetails")
  );

const Settings =
  lazy(
    () =>
      import("./pages/Settings")
  );

import {
  useAuth,
} from "./context/AuthContext";

import {
  useLanguage,
} from "./context/LanguageContext";


function LoadingScreen({
  t,
}) {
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
      <LoadingScreen
        t={t}
      />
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
    return (
      <Suspense
        fallback={
          <LoadingScreen
            t={t}
          />
        }
      >
        <Login />
      </Suspense>
    );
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
          path="/messages/:friendUid"
          element={
            <Chat />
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