import {
  useMemo,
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
  calculateCollectionProgress,
  normalizeSetNumber,
} from "../services/progressService";


function Regions() {
  const {
    user,
  } = useAuth();


  const {
    language,
  } = useLanguage();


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
     ALL SET NUMBERS

     Paket sahipliği hesaplanırken ownership ID'den tahmin
     yapmak yerine katalogdaki gerçek setleri baz alıyoruz.
  ======================================================= */

  const setNumbers =
    useMemo(
      () =>
        [
          ...new Set(
            (
              sets ||
              []
            )
              .map(
                (set) =>
                  normalizeSetNumber(
                    set.setNumber ||
                    set.id
                  )
              )
              .filter(
                Boolean
              )
          ),
        ],
      [
        sets,
      ]
    );


  /* =======================================================
     PACKAGE DATA
  ======================================================= */

  const {
    packages,
    packagesLoading,
    packagesError,
  } = usePackages(
    setNumbers
  );


  /* =======================================================
     PACKAGES BY SET

     progressService.js şu formatı bekliyor:

     {
       "080": [...],
       "081": [...],
       ...
     }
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
                packageData
                  ?.setNumber ||
                getSetNumberFromPackageId(
                  packageData
                    ?.id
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


  const regionProgress =
    progressData
      .regions ||
    [];


  /* =======================================================
     LOADING / ERROR
  ======================================================= */

  const loading =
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
    <section className="regions-page">

      <header className="page-heading">

        <p className="section-eyebrow">
          {isTurkish
            ? "SCALE WORLD KATALOĞU"
            : "SCALE WORLD CATALOGUE"}
        </p>


        <h1>
          {isTurkish
            ? "Bölgeler"
            : "Regions"}
        </h1>


        <p>
          {isTurkish
            ? "Pokémon Scale World setlerini bölgelere göre keşfet."
            : "Explore Pokémon Scale World sets by region."}
        </p>

      </header>


      {loading ? (

        <div className="catalogue-status-card">
          {isTurkish
            ? "Bölgeler yükleniyor..."
            : "Loading regions..."}
        </div>

      ) : error ? (

        <div className="catalogue-status-card catalogue-error-card">
          {error}
        </div>

      ) : (

        <div className="regions-grid">

          {regionProgress.map(
            (region) => (

              <Link
                key={
                  region.id
                }
                to={
                  `/regions/${region.id}`
                }
                className="region-card"
              >

                <div className="region-card-icon">

                  <img
                    src={
                      `/images/regions/${region.id}.png`
                    }
                    alt={
                      region.name
                    }
                  />

                </div>


                <div className="region-card-copy">

                  <h2>
                    {region.name}
                  </h2>


                  <p>
                    {region.setCount ||
                      0}{" "}
                    {isTurkish
                      ? "set"
                      : "sets"}
                  </p>

                </div>


                <div className="region-card-stats">

                  <span>
                    {region.total}
                  </span>


                  <small>
                    {isTurkish
                      ? "figür"
                      : "figures"}
                  </small>

                </div>


                <div className="region-card-progress">

                  <div>

                    <span>
                      {region.owned}
                      /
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

            )
          )}

        </div>

      )}

    </section>
  );
}


/* =========================================================
   PACKAGE HELPERS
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


  /*
   * Eğer package document ID zaten:
   *
   * 080-01
   *
   * formatındaysa ilk parçayı al.
   */

  if (
    raw.includes("-")
  ) {
    return raw.split(
      "-"
    )[0];
  }


  return "";
}


export default Regions;