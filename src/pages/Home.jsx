import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useLanguage,
} from "../context/LanguageContext";

import useCollection from "../hooks/useCollection";
import useFigures from "../hooks/useFigures";
import usePackages from "../hooks/usePackages";
import useRegions from "../hooks/useRegions";
import useSets from "../hooks/useSets";

import {
  getUserProfile,
} from "../services/profileService";

import {
  calculateCollectionProgress,
  normalizeSetNumber,
} from "../services/progressService";


function Home() {
  const {
    user,
  } = useAuth();


  const {
    t,
    language,
  } = useLanguage();


  const [
    profile,
    setProfile,
  ] = useState(null);


  const [
    profileLoading,
    setProfileLoading,
  ] = useState(true);


  /* =======================================================
     LOAD USER PROFILE
  ======================================================= */

  useEffect(() => {
    let cancelled =
      false;


    async function loadProfile() {
      if (!user?.uid) {
        setProfile(
          null
        );

        setProfileLoading(
          false
        );

        return;
      }


      try {
        setProfileLoading(
          true
        );


        const loadedProfile =
          await getUserProfile(
            user.uid
          );


        if (!cancelled) {
          setProfile(
            loadedProfile
          );
        }

      } catch (
        error
      ) {
        console.error(
          "Home profile could not be loaded:",
          error
        );


        if (!cancelled) {
          setProfile(
            null
          );
        }

      } finally {
        if (!cancelled) {
          setProfileLoading(
            false
          );
        }
      }
    }


    loadProfile();


    return () => {
      cancelled =
        true;
    };

  }, [
    user?.uid,
  ]);


  const {
    regions,
    regionsLoading,
    regionsError,
  } = useRegions();


  const {
    figures,
    figuresLoading,
    figuresError,
  } = useFigures();


  const {
    sets,
    setsLoading,
    setsError,
  } = useSets();


  const {
    ownedFigures,
    ownedFigureIds,
    ownedSetIds,
    ownedPackageIds,
    collectionLoading,
    collectionError,
  } = useCollection(
    user?.uid
  );


  const isTurkish =
    language === "tr";


  /* =======================================================
     DISPLAY NAME

     Öncelik:
     1. ScaleDex profili
     2. Google adı
     3. Email
     4. Collector
  ======================================================= */

  const collectorName =
    profile?.displayName ||
    user?.displayName ||
    user?.email ||
    t(
      "common.collector"
    );


  /* =======================================================
     ONLY LOAD PACKAGE DATA FOR OWNED PACKAGES
  ======================================================= */

  const packageSetNumbers =
    useMemo(
      () =>
        [
          ...new Set(
            (
              ownedPackageIds ||
              []
            )
              .map(
                (packageId) =>
                  normalizeSetNumber(
                    String(
                      packageId ||
                      ""
                    ).split("-")[0]
                  )
              )
              .filter(
                Boolean
              )
          ),
        ],
      [
        ownedPackageIds,
      ]
    );


  const {
    packages,
    packagesLoading,
    packagesError,
  } = usePackages(
    packageSetNumbers
  );


  /* =======================================================
     PACKAGES BY SET
  ======================================================= */

  const packagesBySet =
    useMemo(
      () => {
        const result =
          {};


        (
          packages ||
          []
        ).forEach(
          (packageData) => {
            const setNumber =
              normalizeSetNumber(
                packageData?.setNumber ||
                getSetNumberFromPackageId(
                  packageData?.id
                )
              );


            if (!setNumber) {
              return;
            }


            if (
              !result[
                setNumber
              ]
            ) {
              result[
                setNumber
              ] =
                [];
            }


            result[
              setNumber
            ].push(
              packageData
            );
          }
        );


        return result;
      },
      [
        packages,
      ]
    );


  /* =======================================================
     SINGLE PROGRESS ENGINE
  ======================================================= */

  const progressData =
    useMemo(
      () =>
        calculateCollectionProgress({
          regions:
            regions ||
            [],

          sets:
            sets ||
            [],

          figures:
            figures ||
            [],

          packagesBySet,

          ownedFigureIds:
            ownedFigureIds ||
            [],

          ownedFigures:
            ownedFigures ||
            {},

          ownedSetIds:
            ownedSetIds ||
            [],

          ownedPackageIds:
            ownedPackageIds ||
            [],
        }),
      [
        regions,
        sets,
        figures,
        packagesBySet,
        ownedFigureIds,
        ownedFigures,
        ownedSetIds,
        ownedPackageIds,
      ]
    );


  const overall =
    progressData.overall;


  const regionProgress =
    progressData.regions;


  const completedSetCount =
    progressData
      .completedSetCount;


  const totalSets =
    sets.length;


  /* =======================================================
     LOADING / ERROR
  ======================================================= */

  const loading =
    profileLoading ||
    regionsLoading ||
    figuresLoading ||
    setsLoading ||
    collectionLoading ||
    packagesLoading;


  const error =
    regionsError ||
    figuresError ||
    setsError ||
    collectionError ||
    packagesError;


  return (
    <>

      {/* ===================================================
          HERO
      =================================================== */}

      <section className="home-hero">

        <div className="home-hero-copy">

          <p className="section-eyebrow">
            {t(
              "home.eyebrow"
            )}
          </p>


          <h1>
            {t(
              "home.welcome",
              {
                name:
                  collectorName,
              }
            )}
          </h1>


          <p>
            {t(
              "home.description"
            )}
          </p>

        </div>


        <div className="home-summary-card">

          <span>
            {isTurkish
              ? "Toplam İlerleme"
              : "Total Progress"}
          </span>


          <strong>
            {loading
              ? "..."
              : `${overall.progress}%`}
          </strong>


          <small>
            {loading
              ? "..."
              : `${overall.owned} / ${overall.total}`}{" "}
            {isTurkish
              ? "figür"
              : "figures"}
          </small>

        </div>

      </section>


      {/* ===================================================
          ERROR
      =================================================== */}

      {error && (
        <div className="catalogue-status-card catalogue-error-card">
          {error}
        </div>
      )}


      {/* ===================================================
          OVERVIEW
      =================================================== */}

      <section className="home-overview-grid">

        <OverviewCard
          icon="/images/stats/total-sets.png"
          value={
            loading
              ? "..."
              : totalSets
          }
          label={
            isTurkish
              ? "Toplam Set"
              : "Total Sets"
          }
        />


        <OverviewCard
          icon="/images/stats/owned-figures.png"
          value={
            loading
              ? "..."
              : overall.owned
          }
          label={
            isTurkish
              ? "Sahip Olunan Figür"
              : "Owned Figures"
          }
        />


        <OverviewCard
          icon="/images/stats/missing-figures.png"
          value={
            loading
              ? "..."
              : overall.missing
          }
          label={
            isTurkish
              ? "Eksik Figür"
              : "Missing Figures"
          }
        />


        <OverviewCard
          icon="/images/stats/completed-sets.png"
          value={
            loading
              ? "..."
              : completedSetCount
          }
          label={
            isTurkish
              ? "Tamamlanan Set"
              : "Completed Sets"
          }
        />

      </section>


      {/* ===================================================
          REGIONS
      =================================================== */}

      <section className="home-regions-section">

        <div className="section-heading-row">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "DÜNYAYI KEŞFET"
                : "EXPLORE THE WORLD"}
            </p>


            <h2>
              {isTurkish
                ? "Bölgelere Göre Koleksiyon"
                : "Collection by Region"}
            </h2>


            <p>
              {isTurkish
                ? "Setlerini Pokémon bölgelerine göre keşfet."
                : "Explore your sets across every Pokémon region."}
            </p>

          </div>


          <span className="section-count">
            {regions.length}
          </span>

        </div>


        {loading ? (

          <div className="catalogue-status-card">

            {isTurkish
              ? "Koleksiyon verileri yükleniyor..."
              : "Loading collection data..."}

          </div>

        ) : error ? (

          <div className="catalogue-status-card catalogue-error-card">

            {error}

          </div>

        ) : (

          <div className="region-preview-grid">

            {regionProgress.map(
              (region) => {

                const regionIconPath =
                  `/images/regions/${region.id}.png`;


                return (

                  <Link
                    key={
                      region.id
                    }
                    to={
                      `/regions/${region.id}`
                    }
                    className="region-preview-card region-preview-link"
                  >

                    <div className="region-preview-icon">

                      <img
                        src={
                          regionIconPath
                        }
                        alt={
                          `${region.name} region`
                        }
                      />

                    </div>


                    <div className="region-preview-copy">

                      <h3>
                        {region.name}
                      </h3>


                      <p>
                        {region.setCount ||
                          0}{" "}
                        {isTurkish
                          ? "set"
                          : "sets"}
                      </p>

                    </div>


                    <div className="region-preview-progress">

                      <div>

                        <span>
                          {region.owned}
                          {" / "}
                          {region.total}
                        </span>


                        <strong>
                          {region.progress}%
                        </strong>

                      </div>


                      <div className="region-progress-track">

                        <div
                          style={{
                            width:
                              `${region.progress}%`,
                          }}
                        />

                      </div>

                    </div>

                  </Link>

                );
              }
            )}

          </div>

        )}

      </section>

    </>
  );
}


/* =========================================================
   OVERVIEW CARD
========================================================= */

function OverviewCard({
  icon,
  value,
  label,
}) {
  return (

    <article className="overview-card">

      <span className="overview-card-icon">

        <img
          src={
            icon
          }
          alt=""
        />

      </span>


      <div>

        <strong>
          {value}
        </strong>


        <span>
          {label}
        </span>

      </div>

    </article>

  );
}


/* =========================================================
   PACKAGE HELPER
========================================================= */

function getSetNumberFromPackageId(
  packageId
) {
  const raw =
    String(
      packageId ||
      ""
    ).trim();


  if (!raw) {
    return "";
  }


  return raw.split(
    "-"
  )[0];
}


export default Home;