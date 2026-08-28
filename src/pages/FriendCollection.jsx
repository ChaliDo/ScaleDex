import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
  Navigate,
  useParams,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useLanguage,
} from "../context/LanguageContext";

import PackagePreview from "../components/PackagePreview";

import useCollection from "../hooks/useCollection";
import useFigures from "../hooks/useFigures";
import useRegions from "../hooks/useRegions";
import useSets from "../hooks/useSets";

import {
  areUsersFriends,
  findPublicProfileByTrainerCode,
} from "../services/friendService";

import {
  getPackagesBySet,
} from "../services/packageService";

import {
  calculateCollectionProgress,
  normalizeFigureId,
  normalizeSetNumber,
} from "../services/progressService";

import {
  COLLECTION_FILTER_STATUS,
  COLLECTION_FILTER_TYPE,
  createCollectionFilterItems,
  filterCollectionItems,
  getCollectionFilterCounts,
  sortCollectionFilterItems,
} from "../services/collectionFilterService";


function FriendCollection() {
  const {
    trainerCode,
  } = useParams();


  const {
    user,
  } = useAuth();


  const {
    language,
  } = useLanguage();


  const isTurkish =
    language === "tr";


  /* =======================================================
     FRIEND PROFILE
  ======================================================= */

  const [
    friendProfile,
    setFriendProfile,
  ] = useState(null);


  const [
    profileLoading,
    setProfileLoading,
  ] = useState(true);


  const [
    accessAllowed,
    setAccessAllowed,
  ] = useState(false);


  const [
    accessChecked,
    setAccessChecked,
  ] = useState(false);


  const [
    pageError,
    setPageError,
  ] = useState("");


  /* =======================================================
     PACKAGE CATALOGUE
  ======================================================= */

  const [
    packagesBySet,
    setPackagesBySet,
  ] = useState({});


  const [
    packagesLoading,
    setPackagesLoading,
  ] = useState(true);


  const [
    packagesError,
    setPackagesError,
  ] = useState("");


  /* =======================================================
     FILTER STATE
  ======================================================= */

  const [
    searchQuery,
    setSearchQuery,
  ] = useState("");


  const [
    statusFilter,
    setStatusFilter,
  ] = useState(
    COLLECTION_FILTER_STATUS.ALL
  );


  const [
    typeFilter,
    setTypeFilter,
  ] = useState(
    COLLECTION_FILTER_TYPE.ALL
  );


  /* =======================================================
     LOAD FRIEND + VERIFY FRIENDSHIP
  ======================================================= */

  useEffect(() => {
    let cancelled =
      false;


    async function loadFriend() {
      if (
        !user?.uid ||
        !trainerCode
      ) {
        setProfileLoading(
          false
        );

        setAccessChecked(
          true
        );

        return;
      }


      try {
        setProfileLoading(
          true
        );

        setPageError(
          ""
        );


        const profile =
          await findPublicProfileByTrainerCode(
            trainerCode
          );


        if (!profile) {
          throw new Error(
            "FRIEND_PROFILE_NOT_FOUND"
          );
        }


        /*
         * KENDİ PROFİLİ
         */

        if (
          profile.uid ===
          user.uid
        ) {
          if (!cancelled) {
            setFriendProfile(
              profile
            );

            setAccessAllowed(
              false
            );

            setAccessChecked(
              true
            );
          }

          return;
        }


        /*
         * ARKADAŞLIK KONTROLÜ
         */

        const friends =
          await areUsersFriends(
            user.uid,
            profile.uid
          );


        if (!cancelled) {
          setFriendProfile(
            profile
          );

          setAccessAllowed(
            friends
          );

          setAccessChecked(
            true
          );
        }

      } catch (
        error
      ) {
        console.error(
          "Friend collection profile failed:",
          error
        );


        if (!cancelled) {
          setPageError(
            error.message ||
            "FRIEND_PROFILE_LOAD_FAILED"
          );

          setAccessChecked(
            true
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


    loadFriend();


    return () => {
      cancelled =
        true;
    };

  }, [
    user?.uid,
    trainerCode,
  ]);


  const friendUid =
    friendProfile?.uid ||
    "";


  /* =======================================================
     FRIEND COLLECTION
  ======================================================= */

  const {
    ownedSetIds,
    ownedPackageIds,
    ownedFigureIds,
    ownedFigures,
    collectionLoading,
    collectionError,
    collectionOffline,
    collectionLastSyncedAt,
  } = useCollection(
    accessAllowed
      ? friendUid
      : ""
  );


  /* =======================================================
     CATALOGUE
  ======================================================= */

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
    regions,
    regionsLoading,
    regionsError,
  } = useRegions();


  /* =======================================================
     LOAD ALL PACKAGES

     Eksik paketleri de gösterebilmek için arkadaşın yalnız
     sahip olduğu paketleri değil, tüm paket kataloğunu
     yüklüyoruz.
  ======================================================= */

  useEffect(() => {
    let cancelled =
      false;


    async function loadPackages() {
      if (
        !Array.isArray(
          sets
        ) ||
        sets.length ===
          0
      ) {
        setPackagesBySet(
          {}
        );

        setPackagesLoading(
          false
        );

        return;
      }


      setPackagesLoading(
        true
      );

      setPackagesError(
        ""
      );


      try {
        const results =
          await Promise.all(
            sets.map(
              async (
                set
              ) => {
                const setNumber =
                  normalizeSetNumber(
                    set.setNumber ||
                    set.id
                  );


                if (!setNumber) {
                  return [
                    "",
                    [],
                  ];
                }


                const packages =
                  await getPackagesBySet(
                    setNumber
                  );


                const normalizedPackages =
                  (
                    Array.isArray(
                      packages
                    )
                      ? packages
                      : []
                  ).map(
                    (
                      packageData
                    ) => ({
                      ...packageData,

                      setNumber,
                    })
                  );


                return [
                  setNumber,
                  normalizedPackages,
                ];
              }
            )
          );


        if (cancelled) {
          return;
        }


        const nextPackagesBySet =
          {};


        results.forEach(
          ([
            setNumber,
            packages,
          ]) => {
            if (!setNumber) {
              return;
            }


            nextPackagesBySet[
              setNumber
            ] =
              packages;
          }
        );


        setPackagesBySet(
          nextPackagesBySet
        );

      } catch (
        loadError
      ) {
        console.error(
          "Friend package catalogue could not be loaded:",
          loadError
        );


        if (!cancelled) {
          setPackagesError(
            loadError?.message ||
            (
              isTurkish
                ? "Paket kataloğu yüklenemedi."
                : "Package catalogue could not be loaded."
            )
          );
        }

      } finally {
        if (!cancelled) {
          setPackagesLoading(
            false
          );
        }
      }
    }


    loadPackages();


    return () => {
      cancelled =
        true;
    };

  }, [
    sets,
    isTurkish,
  ]);


  /* =======================================================
     PROGRESS ENGINE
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


  const effectiveOwnedFigureIds =
    progressData
      .effectiveOwnedFigureIds;


  const overall =
    progressData
      .overall;


  const regionProgress =
    progressData
      .regions;


  const setProgressDetails =
    progressData
      .sets;


  /* =======================================================
     FILTER CATALOGUE
  ======================================================= */

  const filterItems =
    useMemo(
      () =>
        createCollectionFilterItems({
          setProgressDetails,

          packagesBySet,

          figures:
            figures ||
            [],

          effectiveOwnedFigureIds,

          ownedPackageIds:
            ownedPackageIds ||
            [],
        }),
      [
        setProgressDetails,
        packagesBySet,
        figures,
        effectiveOwnedFigureIds,
        ownedPackageIds,
      ]
    );


  const filteredItems =
    useMemo(
      () =>
        sortCollectionFilterItems(
          filterCollectionItems({
            items:
              filterItems,

            query:
              searchQuery,

            status:
              statusFilter,

            type:
              typeFilter,
          })
        ),
      [
        filterItems,
        searchQuery,
        statusFilter,
        typeFilter,
      ]
    );


  const filterCounts =
    useMemo(
      () =>
        getCollectionFilterCounts(
          filterItems
        ),
      [
        filterItems,
      ]
    );


  const filterActive =
    Boolean(
      searchQuery.trim()
    ) ||
    statusFilter !==
      COLLECTION_FILTER_STATUS.ALL ||
    typeFilter !==
      COLLECTION_FILTER_TYPE.ALL;


  /* =======================================================
     OWNED PHYSICAL SETS
  ======================================================= */

  const ownedSetProgressDetails =
    useMemo(
      () =>
        (
          setProgressDetails ||
          []
        ).filter(
          (detail) =>
            detail.productOwned
        ),
      [
        setProgressDetails,
      ]
    );


  /* =======================================================
     SETS IN PROGRESS
  ======================================================= */

  const activeSetProgressDetails =
    useMemo(
      () =>
        (
          setProgressDetails ||
          []
        )
          .filter(
            (detail) =>
              !detail.productOwned &&
              detail.collected > 0
          )
          .sort(
            (
              a,
              b
            ) => {
              if (
                b.progress !==
                a.progress
              ) {
                return (
                  b.progress -
                  a.progress
                );
              }


              return (
                b.collected -
                a.collected
              );
            }
          ),
      [
        setProgressDetails,
      ]
    );


  /* =======================================================
     DIRECTLY OWNED FIGURES
  ======================================================= */

  const directOwnedFigureIdSet =
    useMemo(
      () =>
        new Set(
          (
            ownedFigureIds ||
            []
          )
            .map(
              normalizeFigureId
            )
            .filter(
              Boolean
            )
        ),
      [
        ownedFigureIds,
      ]
    );


  const directOwnedFigures =
    useMemo(
      () =>
        (
          figures ||
          []
        ).filter(
          (figure) =>
            directOwnedFigureIdSet.has(
              normalizeFigureId(
                figure.id
              )
            )
        ),
      [
        figures,
        directOwnedFigureIdSet,
      ]
    );


  /* =======================================================
     RESET FILTERS
  ======================================================= */

  function resetFilters() {
    setSearchQuery(
      ""
    );

    setStatusFilter(
      COLLECTION_FILTER_STATUS.ALL
    );

    setTypeFilter(
      COLLECTION_FILTER_TYPE.ALL
    );
  }


  /* =======================================================
     STATUS
  ======================================================= */

  const loading =
    profileLoading ||
    collectionLoading ||
    figuresLoading ||
    setsLoading ||
    regionsLoading ||
    packagesLoading;


  const error =
    pageError ||
    collectionError ||
    figuresError ||
    setsError ||
    regionsError ||
    packagesError;


  /* =======================================================
     OWN PROFILE REDIRECT
  ======================================================= */

  if (
    accessChecked &&
    friendProfile?.uid ===
      user?.uid
  ) {
    return (
      <Navigate
        to="/collection"
        replace
      />
    );
  }


  /* =======================================================
     LOADING
  ======================================================= */

  if (
    !accessChecked ||
    loading
  ) {
    return (
      <section className="catalogue-status-card">

        {isTurkish
          ? "Arkadaş koleksiyonu yükleniyor..."
          : "Loading friend collection..."}

      </section>
    );
  }


  /* =======================================================
     ERROR
  ======================================================= */

  if (error) {
    return (
      <section className="catalogue-status-card catalogue-error-card">

        {error}

      </section>
    );
  }


  /* =======================================================
     ACCESS DENIED
  ======================================================= */

  if (
    !accessAllowed
  ) {
    return (
      <section className="placeholder-page">

        <p className="section-eyebrow">
          {isTurkish
            ? "ÖZEL KOLEKSİYON"
            : "PRIVATE COLLECTION"}
        </p>


        <h1>
          {isTurkish
            ? "Bu koleksiyona erişimin yok"
            : "You cannot access this collection"}
        </h1>


        <p>
          {isTurkish
            ? "Bir Trainer'ın koleksiyonunu görebilmek için önce arkadaş olmanız gerekiyor."
            : "You need to be friends with a Trainer before viewing their collection."}
        </p>


        <Link
          to="/friends"
          className="trainer-profile-save"
        >
          {isTurkish
            ? "Arkadaşlara Dön"
            : "Back to Friends"}
        </Link>

      </section>
    );
  }


  return (
    <section className="collection-page">

      {/* ===================================================
          FRIEND TRAINER CARD
      =================================================== */}

      <section
        className={
          `trainer-card trainer-card-${friendProfile?.trainerCardTheme || "red"}`
        }
      >

        <div className="trainer-card-top">

          <div className="trainer-card-avatar">

            {friendProfile?.avatarURL ? (

              <img
                src={
                  friendProfile.avatarURL
                }
                alt={
                  friendProfile.displayName ||
                  "Trainer"
                }
                referrerPolicy="no-referrer"
              />

            ) : (

              <span>
                👤
              </span>

            )}

          </div>


          <div className="trainer-card-identity">

            <span className="trainer-card-label">
              TRAINER COLLECTION
            </span>


            <strong>
              {friendProfile?.displayName ||
                "Trainer"}
            </strong>


            <small>
              {friendProfile?.trainerCode}
            </small>

          </div>

        </div>


        <div className="trainer-card-bottom">

          <span>
            ScaleDex
          </span>


          <strong>
            {formatFavoritePokemon(
              friendProfile?.favoritePokemon,
              isTurkish
            )}
          </strong>

        </div>

      </section>


      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="page-heading">

        <p className="section-eyebrow">
          {isTurkish
            ? "ARKADAŞ KOLEKSİYONU"
            : "FRIEND COLLECTION"}
        </p>


        <h1>
          {isTurkish
            ? `${friendProfile?.displayName || "Trainer"} Koleksiyonu`
            : `${friendProfile?.displayName || "Trainer"}'s Collection`}
        </h1>


        <p>
          {isTurkish
            ? "Arkadaşının set, paket ve figürlerini incele. Bu ekran salt okunurdur."
            : "Browse your friend's sets, packages and figures. This collection is read-only."}
        </p>

      </header>


      {/* ===================================================
          OFFLINE / SYNC STATUS
      =================================================== */}

      <FriendCollectionSyncStatus
        offline={
          collectionOffline
        }
        lastSyncedAt={
          collectionLastSyncedAt
        }
        friendName={
          friendProfile?.displayName ||
          "Trainer"
        }
        isTurkish={
          isTurkish
        }
      />


      {/* ===================================================
          SUMMARY
      =================================================== */}

      <section className="collection-summary-grid">

        <CollectionSummaryCard
          label={
            isTurkish
              ? "Toplanan Öğe"
              : "Collected Items"
          }
          value={
            `${overall.owned} / ${overall.total}`
          }
        />


        <CollectionSummaryCard
          label={
            isTurkish
              ? "Koleksiyondaki Set"
              : "Sets in Collection"
          }
          value={
            ownedSetProgressDetails.length
          }
        />


        <CollectionSummaryCard
          label={
            isTurkish
              ? "Koleksiyondaki Paket"
              : "Packages in Collection"
          }
          value={
            (
              ownedPackageIds ||
              []
            ).length
          }
        />


        <CollectionSummaryCard
          label={
            isTurkish
              ? "Genel İlerleme"
              : "Overall Progress"
          }
          value={
            `${overall.progress}%`
          }
        />

      </section>


      {/* ===================================================
          OVERALL PROGRESS
      =================================================== */}

      <section className="collection-overall-progress">

        <div>

          <span>
            {isTurkish
              ? "Genel Koleksiyon İlerlemesi"
              : "Overall Collection Progress"}
          </span>


          <strong>
            {overall.progress}%
          </strong>

        </div>


        <div className="region-progress-track">

          <div
            style={{
              width:
                `${overall.progress}%`,
            }}
          />

        </div>

      </section>


      {/* ===================================================
          SEARCH + FILTER
      =================================================== */}

      <section className="collection-section">

        <div className="collection-section-heading">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "KOLEKSİYON ARAMA"
                : "COLLECTION SEARCH"}
            </p>


            <h2>
              {isTurkish
                ? "Arkadaşının Koleksiyonunu Kontrol Et"
                : "Check Your Friend's Collection"}
            </h2>


            <p>
              {isTurkish
                ? "Pokémon, paket veya set ara. Katalogdaki eşleşme her durumda görünür ve arkadaşında VAR mı YOK mu belirtilir."
                : "Search Pokémon, packages or sets. Catalogue matches are always shown with your friend's OWNED or MISSING status."}
            </p>

          </div>

        </div>


        {/* SEARCH */}

        <div className="collection-filter-search">

          <input
            type="search"
            value={
              searchQuery
            }
            onChange={
              (
                event
              ) =>
                setSearchQuery(
                  event.target.value
                )
            }
            placeholder={
              isTurkish
                ? "Riolu, Pikachu, 046-02, Sinnoh..."
                : "Riolu, Pikachu, 046-02, Sinnoh..."
            }
          />

        </div>


        {/* STATUS */}

        <div className="collection-filter-group">

          <span>
            {isTurkish
              ? "Durum"
              : "Status"}
          </span>


          <div className="collection-filter-buttons">

            <FilterButton
              active={
                statusFilter ===
                COLLECTION_FILTER_STATUS.ALL
              }
              onClick={
                () =>
                  setStatusFilter(
                    COLLECTION_FILTER_STATUS.ALL
                  )
              }
            >
              {isTurkish
                ? `Tümü (${filterCounts.total})`
                : `All (${filterCounts.total})`}
            </FilterButton>


            <FilterButton
              active={
                statusFilter ===
                COLLECTION_FILTER_STATUS.OWNED
              }
              onClick={
                () =>
                  setStatusFilter(
                    COLLECTION_FILTER_STATUS.OWNED
                  )
              }
            >
              {isTurkish
                ? `Var (${filterCounts.owned})`
                : `Owned (${filterCounts.owned})`}
            </FilterButton>


            <FilterButton
              active={
                statusFilter ===
                COLLECTION_FILTER_STATUS.MISSING
              }
              onClick={
                () =>
                  setStatusFilter(
                    COLLECTION_FILTER_STATUS.MISSING
                  )
              }
            >
              {isTurkish
                ? `Eksik (${filterCounts.missing})`
                : `Missing (${filterCounts.missing})`}
            </FilterButton>

          </div>

        </div>


        {/* TYPE */}

        <div className="collection-filter-group">

          <span>
            {isTurkish
              ? "Tür"
              : "Type"}
          </span>


          <div className="collection-filter-buttons">

            <FilterButton
              active={
                typeFilter ===
                COLLECTION_FILTER_TYPE.ALL
              }
              onClick={
                () =>
                  setTypeFilter(
                    COLLECTION_FILTER_TYPE.ALL
                  )
              }
            >
              {isTurkish
                ? "Tümü"
                : "All"}
            </FilterButton>


            <FilterButton
              active={
                typeFilter ===
                COLLECTION_FILTER_TYPE.SET
              }
              onClick={
                () =>
                  setTypeFilter(
                    COLLECTION_FILTER_TYPE.SET
                  )
              }
            >
              {isTurkish
                ? `Set (${filterCounts.sets})`
                : `Sets (${filterCounts.sets})`}
            </FilterButton>


            <FilterButton
              active={
                typeFilter ===
                COLLECTION_FILTER_TYPE.PACKAGE
              }
              onClick={
                () =>
                  setTypeFilter(
                    COLLECTION_FILTER_TYPE.PACKAGE
                  )
              }
            >
              {isTurkish
                ? `Paket (${filterCounts.packages})`
                : `Packages (${filterCounts.packages})`}
            </FilterButton>


            <FilterButton
              active={
                typeFilter ===
                COLLECTION_FILTER_TYPE.FIGURE
              }
              onClick={
                () =>
                  setTypeFilter(
                    COLLECTION_FILTER_TYPE.FIGURE
                  )
              }
            >
              {isTurkish
                ? `Figür (${filterCounts.figures})`
                : `Figures (${filterCounts.figures})`}
            </FilterButton>

          </div>

        </div>


        {/* RESULT HEADER */}

        <div className="collection-filter-result-heading">

          <strong>
            {isTurkish
              ? `${filteredItems.length} sonuç`
              : `${filteredItems.length} results`}
          </strong>


          {filterActive && (

            <button
              type="button"
              className="friend-secondary"
              onClick={
                resetFilters
              }
            >
              {isTurkish
                ? "Filtreleri Temizle"
                : "Clear Filters"}
            </button>

          )}

        </div>


        {/* RESULTS */}

        {filteredItems.length ===
        0 ? (

          <div className="catalogue-status-card">

            {isTurkish
              ? "Bu aramayla eşleşen katalog öğesi bulunamadı."
              : "No catalogue items matched this search."}

          </div>

        ) : (

          <div className="collection-filter-results">

            {filteredItems.map(
              (
                item
              ) => (

                <FriendFilterResult
                  key={
                    item.key
                  }
                  item={
                    item
                  }
                  isTurkish={
                    isTurkish
                  }
                />

              )
            )}

          </div>

        )}

      </section>


      {/* ===================================================
          REGIONS
      =================================================== */}

      <section className="collection-section">

        <div className="collection-section-heading">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "BÖLGELER"
                : "REGIONS"}
            </p>


            <h2>
              {isTurkish
                ? "Bölgelere Göre İlerleme"
                : "Progress by Region"}
            </h2>

          </div>

        </div>


        <div className="collection-region-grid">

          {regionProgress.map(
            (
              region
            ) => (

              <article
                key={
                  region.id
                }
                className="collection-region-card"
              >

                <div className="collection-region-card-top">

                  <div className="collection-region-icon">

                    <img
                      src={
                        `/images/regions/${region.id}.png`
                      }
                      alt=""
                    />

                  </div>


                  <div>

                    <h3>
                      {region.name}
                    </h3>


                    <span>
                      {region.owned}
                      {" / "}
                      {region.total}
                    </span>

                  </div>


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

              </article>

            )
          )}

        </div>

      </section>


      {/* ===================================================
          OWNED SETS
      =================================================== */}

      <section className="collection-section">

        <div className="collection-section-heading">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "SETLER"
                : "SETS"}
            </p>


            <h2>
              {isTurkish
                ? "Koleksiyonundaki Setler"
                : "Sets in Collection"}
            </h2>

          </div>


          <span>
            {ownedSetProgressDetails.length}
          </span>

        </div>


        {ownedSetProgressDetails.length ===
        0 ? (

          <div className="catalogue-status-card">

            {isTurkish
              ? "Bu Trainer henüz tam set eklememiş."
              : "This Trainer has not added a complete set yet."}

          </div>

        ) : (

          <div className="collection-set-grid">

            {ownedSetProgressDetails.map(
              (
                detail
              ) => {
                const {
                  set,
                  setNumber,
                  total,
                  collected,
                  progress,
                } =
                  detail;


                return (
                  <article
                    key={
                      setNumber
                    }
                    className="collection-set-card"
                  >

                    <div className="collection-set-image">

                      {set.boxImagePath ? (

                        <AdminAlignedSetImage
                          set={
                            set
                          }
                        />

                      ) : null}

                    </div>


                    <span>
                      #{setNumber}
                    </span>


                    <h3>
                      {set.englishName}
                    </h3>


                    <small>
                      {collected}
                      {" / "}
                      {total}{" "}
                      {isTurkish
                        ? "öğe"
                        : "items"}
                    </small>


                    <div className="region-progress-track">

                      <div
                        style={{
                          width:
                            `${progress}%`,
                        }}
                      />

                    </div>


                    <strong>
                      {progress}%
                    </strong>

                  </article>
                );
              }
            )}

          </div>

        )}

      </section>


      {/* ===================================================
          SETS IN PROGRESS
      =================================================== */}

      <section className="collection-section">

        <div className="collection-section-heading">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "DEVAM EDEN SETLER"
                : "SETS IN PROGRESS"}
            </p>


            <h2>
              {isTurkish
                ? "Kısmen Toplanan Setler"
                : "Partially Collected Sets"}
            </h2>

          </div>


          <span>
            {activeSetProgressDetails.length}
          </span>

        </div>


        {activeSetProgressDetails.length ===
        0 ? (

          <div className="catalogue-status-card">

            {isTurkish
              ? "Kısmi ilerleme gösteren set yok."
              : "No partially collected sets."}

          </div>

        ) : (

          <div className="collection-set-grid">

            {activeSetProgressDetails.map(
              (
                detail
              ) => {
                const {
                  set,
                  setNumber,
                  total,
                  collected,
                  missing,
                  progress,
                } =
                  detail;


                return (
                  <article
                    key={
                      setNumber
                    }
                    className="collection-set-card"
                  >

                    <div className="collection-set-image">

                      {set.boxImagePath ? (

                        <AdminAlignedSetImage
                          set={
                            set
                          }
                        />

                      ) : null}

                    </div>


                    <span>
                      #{setNumber}
                    </span>


                    <h3>
                      {set.englishName}
                    </h3>


                    <small>
                      {collected}
                      {" / "}
                      {total}{" "}
                      {isTurkish
                        ? "öğe"
                        : "items"}
                    </small>


                    <div className="region-progress-track">

                      <div
                        style={{
                          width:
                            `${progress}%`,
                        }}
                      />

                    </div>


                    <strong>
                      {progress}%
                    </strong>


                    <small>
                      {isTurkish
                        ? `${missing} eksik öğe`
                        : `${missing} missing items`}
                    </small>

                  </article>
                );
              }
            )}

          </div>

        )}

      </section>


      {/* ===================================================
          DIRECT FIGURES
      =================================================== */}

      <section className="collection-section">

        <div className="collection-section-heading">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "TEKİL FİGÜRLER"
                : "INDIVIDUAL FIGURES"}
            </p>


            <h2>
              {isTurkish
                ? "Doğrudan Eklediği Figürler"
                : "Individually Added Figures"}
            </h2>

          </div>


          <span>
            {directOwnedFigures.length}
          </span>

        </div>


        {directOwnedFigures.length ===
        0 ? (

          <div className="catalogue-status-card">

            {isTurkish
              ? "Bu Trainer henüz tekil figür eklememiş."
              : "This Trainer has not added individual figures yet."}

          </div>

        ) : (

          <div className="collection-figure-grid">

            {directOwnedFigures.map(
              (
                figure
              ) => (

                <article
                  key={
                    figure.id
                  }
                  className="collection-figure-card"
                >

                  <div className="collection-figure-image">

                    {figure.imagePath ? (

                      <img
                        src={
                          figure.imagePath
                        }
                        alt={
                          figure.englishName
                        }
                        style={{
                          transform:
                            getImageTransform(
                              figure
                            ),
                        }}
                      />

                    ) : null}

                  </div>


                  <span className="collection-figure-id">
                    {figure.id}
                  </span>


                  <h3>
                    {figure.englishName}
                  </h3>


                  <p>
                    {figure.japaneseProductName}
                  </p>

                </article>

              )
            )}

          </div>

        )}

      </section>


      <Link
        to="/friends"
        className="trainer-profile-signout"
      >
        {isTurkish
          ? "← Arkadaşlara Dön"
          : "← Back to Friends"}
      </Link>

    </section>
  );
}


/* =========================================================
   FRIEND FILTER RESULT
========================================================= */

function FriendFilterResult({
  item,
  isTurkish,
}) {
  const typeLabel =
    getTypeLabel(
      item.type,
      isTurkish
    );


  const statusLabel =
    item.owned
      ? (
          isTurkish
            ? "VAR"
            : "OWNED"
        )
      : (
          isTurkish
            ? "YOK"
            : "MISSING"
        );


  /*
   * Arkadaş ekranı read-only.
   * Bu yüzden kartı Link yapmak yerine article tutuyoruz.
   */

  return (
    <article
      className={
        `collection-filter-result-card ${
          item.owned
            ? "collection-filter-result-owned"
            : "collection-filter-result-missing"
        }`
      }
    >

      <div className="collection-filter-result-visual">

        <FilterResultImage
          item={
            item
          }
        />

      </div>


      <div className="collection-filter-result-copy">

        <div className="collection-filter-result-meta">

          <span>
            {typeLabel}
          </span>


          <small>
            {item.id}
          </small>

        </div>


        <h3>
          {item.name}
        </h3>


        {item.type ===
          COLLECTION_FILTER_TYPE.SET && (

          <p>
            {item.collected}
            {" / "}
            {item.total}{" "}
            {isTurkish
              ? "öğe"
              : "items"}
            {" · "}
            {item.progress}%
          </p>

        )}


        {item.type ===
          COLLECTION_FILTER_TYPE.PACKAGE && (

          <p>
            {isTurkish
              ? `Set #${item.setNumber} · Paket #${item.packageNumber}`
              : `Set #${item.setNumber} · Package #${item.packageNumber}`}
          </p>

        )}


        {item.type ===
          COLLECTION_FILTER_TYPE.FIGURE && (

          <p>
            {`Set #${item.setNumber}`}
          </p>

        )}

      </div>


      <strong
        className={
          item.owned
            ? "collection-filter-status collection-filter-status-owned"
            : "collection-filter-status collection-filter-status-missing"
        }
      >
        {statusLabel}
      </strong>

    </article>
  );
}


/* =========================================================
   RESULT IMAGE
========================================================= */

function FilterResultImage({
  item,
}) {
  /* =======================================================
     SET
  ======================================================= */

  if (
    item.type ===
    COLLECTION_FILTER_TYPE.SET
  ) {
    const set =
      item.source?.set;


    if (
      !set?.boxImagePath
    ) {
      return (
        <span>
          SET
        </span>
      );
    }


    return (
      <img
        src={
          set.boxImagePath
        }
        alt={
          item.name
        }
        style={{
          transform:
            getImageTransform(
              set
            ),
        }}
      />
    );
  }


  /* =======================================================
     PACKAGE
  ======================================================= */

  if (
    item.type ===
    COLLECTION_FILTER_TYPE.PACKAGE
  ) {
    return (
      <PackagePreview
        packageData={
          item.source
        }
        variant={
          item.variant
        }
        alt={
          item.name
        }
      />
    );
  }


  /* =======================================================
     FIGURE
  ======================================================= */

  if (
    item.type ===
    COLLECTION_FILTER_TYPE.FIGURE
  ) {
    const figure =
      item.source;


    if (
      !figure?.imagePath
    ) {
      return (
        <span>
          FIG
        </span>
      );
    }


    return (
      <img
        src={
          figure.imagePath
        }
        alt={
          item.name
        }
        style={{
          transform:
            getImageTransform(
              figure
            ),
        }}
      />
    );
  }


  return null;
}


/* =========================================================
   FILTER BUTTON
========================================================= */

function FilterButton({
  active,
  onClick,
  children,
}) {
  return (
    <button
      type="button"
      className={
        active
          ? "collection-filter-button collection-filter-button-active"
          : "collection-filter-button"
      }
      onClick={
        onClick
      }
    >
      {children}
    </button>
  );
}


/* =========================================================
   TYPE LABEL
========================================================= */

function getTypeLabel(
  type,
  isTurkish
) {
  switch (
    type
  ) {
    case COLLECTION_FILTER_TYPE.SET:
      return "SET";

    case COLLECTION_FILTER_TYPE.PACKAGE:
      return isTurkish
        ? "PAKET"
        : "PACKAGE";

    case COLLECTION_FILTER_TYPE.FIGURE:
      return isTurkish
        ? "FİGÜR"
        : "FIGURE";

    default:
      return "";
  }
}


/* =========================================================
   FRIEND COLLECTION SYNC STATUS
========================================================= */

function FriendCollectionSyncStatus({
  offline,
  lastSyncedAt,
  friendName,
  isTurkish,
}) {
  const formattedDate =
    lastSyncedAt
      ? new Intl.DateTimeFormat(
          isTurkish
            ? "tr-TR"
            : "en-US",
          {
            dateStyle:
              "medium",

            timeStyle:
              "short",
          }
        ).format(
          new Date(
            lastSyncedAt
          )
        )
      : null;


  return (
    <section
      className={
        offline
          ? "collection-sync-status collection-sync-status-offline"
          : "collection-sync-status collection-sync-status-online"
      }
    >

      <div className="collection-sync-status-indicator" />


      <div>

        <strong>
          {offline
            ? (
                isTurkish
                  ? "Çevrimdışı görünüm"
                  : "Offline view"
              )
            : (
                isTurkish
                  ? "Güncel"
                  : "Up to date"
              )}
        </strong>


        <span>
          {formattedDate
            ? (
                offline
                  ? (
                      isTurkish
                        ? `${friendName} koleksiyonunun son kaydı: ${formattedDate}`
                        : `Last saved copy of ${friendName}'s collection: ${formattedDate}`
                    )
                  : (
                      isTurkish
                        ? `Son senkronizasyon: ${formattedDate}`
                        : `Last synced: ${formattedDate}`
                    )
              )
            : (
                isTurkish
                  ? "Henüz senkronizasyon bilgisi yok"
                  : "No synchronization information yet"
              )}
        </span>

      </div>

    </section>
  );
}


/* =========================================================
   SUMMARY
========================================================= */

function CollectionSummaryCard({
  label,
  value,
}) {
  return (
    <article className="collection-summary-card">

      <span>
        {label}
      </span>


      <strong>
        {value}
      </strong>

    </article>
  );
}


/* =========================================================
   SET IMAGE
========================================================= */

function AdminAlignedSetImage({
  set,
}) {
  return (
    <div
      style={{
        width:
          "min(100%, 201.6px)",

        height:
          "180px",

        padding:
          "8.64px",

        overflow:
          "hidden",

        display:
          "grid",

        placeItems:
          "center",

        margin:
          "0 auto",

        background:
          "#ffffff",
      }}
    >

      <img
        src={
          set.boxImagePath
        }
        alt={
          set.englishName
        }
        style={{
          width:
            "100%",

          height:
            "100%",

          display:
            "block",

          objectFit:
            "contain",

          transform:
            getImageTransform(
              set
            ),

          transformOrigin:
            "center center",
        }}
      />

    </div>
  );
}


/* =========================================================
   FAVORITE POKEMON
========================================================= */

function formatFavoritePokemon(
  pokemon,
  isTurkish
) {
  if (!pokemon) {
    return (
      isTurkish
        ? "Favori Pokémon seçilmedi"
        : "No favorite Pokémon selected"
    );
  }


  const dex =
    String(
      pokemon.nationalDexNumber ||
      ""
    ).padStart(
      4,
      "0"
    );


  const form =
    pokemon.formName
      ? ` · ${pokemon.formName}`
      : "";


  return (
    `#${dex} ${pokemon.englishName}${form}`
  );
}


/* =========================================================
   IMAGE TRANSFORM
========================================================= */

function getImageTransform(
  item
) {
  const offsetX =
    Number(
      item?.imagePositionX ??
      50
    ) - 50;


  const offsetY =
    Number(
      item?.imagePositionY ??
      50
    ) - 50;


  const scale =
    Number(
      item?.imageScale ??
      1
    ) || 1;


  return (
    `translate(${offsetX}%, ${offsetY}%) scale(${scale})`
  );
}


export default FriendCollection;