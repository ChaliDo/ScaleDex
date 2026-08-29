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

import PackagePreview from "../components/PackagePreview";
import QuantityControl from "../components/QuantityControl";

import useCollection from "../hooks/useCollection";
import useFigures from "../hooks/useFigures";
import useRegions from "../hooks/useRegions";
import useSets from "../hooks/useSets";

import {
  getPackagesBySet,
  PACKAGE_TYPES,
} from "../services/packageService";

import {
  setFigureQuantity,
} from "../services/collectionService";

import {
  getNextDirectQuantity,
  normalizeCollectionQuantity,
  resolveCollectionQuantity,
} from "../services/quantityService";


import {
  calculateCollectionProgress,
  normalizeFigureId,
  normalizeSetNumber,
} from "../services/progressService";

import {
  COLLECTION_FILTER_STATUS,
  COLLECTION_FILTER_TYPE,
  COLLECTION_ITEM_STATUS,
  createCollectionFilterItems,
  filterCollectionItems,
  getCollectionFilterCounts,
  sortCollectionFilterItems,
} from "../services/collectionFilterService";


function Collection() {
  const {
    user,
  } = useAuth();


  const {
    language,
  } = useLanguage();


  const {
    ownedSetIds,
    ownedPackageIds,
    ownedFigureIds,
    ownedFigures,
    figureQuantities,
    setQuantities,
    packageQuantities,
    collectionLoading,
    collectionError,
    collectionOffline,
    collectionLastSyncedAt,
  } = useCollection(
    user?.uid
  );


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
    savingFigureQuantityId,
    setSavingFigureQuantityId,
  ] = useState("");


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


  const isTurkish =
    language === "tr";


  /* =======================================================
     LOAD ALL PACKAGE DATA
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
          "Packages could not be loaded:",
          loadError
        );


        if (!cancelled) {
          setPackagesError(
            loadError?.message ||
            (
              isTurkish
                ? "Paket bilgileri yüklenemedi."
                : "Package information could not be loaded."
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

          figureQuantities:
            figureQuantities ||
            {},

          setQuantities:
            setQuantities ||
            {},

          packageQuantities:
            packageQuantities ||
            {},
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
        figureQuantities,
        setQuantities,
        packageQuantities,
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


  const effectiveFigureQuantities =
    useMemo(() => {
      const result =
        {
          ...(figureQuantities || {}),
        };


      const figuresBySet =
        {};


      (figures || []).forEach(
        (figure) => {
          const setNumber =
            normalizeSetNumber(
              figure.setNumber ||
              getSetNumberFromFigureId(
                figure.id
              )
            );


          if (!setNumber) {
            return;
          }


          if (!figuresBySet[setNumber]) {
            figuresBySet[setNumber] =
              [];
          }


          figuresBySet[setNumber].push(
            normalizeFigureId(
              figure.id
            )
          );
        }
      );


      Object.entries(
        setQuantities || {}
      ).forEach(
        ([
          rawSetNumber,
          rawQuantity,
        ]) => {
          const setNumber =
            normalizeSetNumber(
              rawSetNumber
            );

          const quantity =
            normalizeCollectionQuantity(
              rawQuantity,
              0
            );


          if (
            !setNumber ||
            quantity <= 0
          ) {
            return;
          }


          (
            figuresBySet[
              setNumber
            ] || []
          ).forEach(
            (figureId) => {
              result[
                figureId
              ] =
                Number(
                  result[
                    figureId
                  ] || 0
                ) +
                quantity;
            }
          );
        }
      );


      Object.entries(
        packagesBySet || {}
      ).forEach(
        ([
          rawSetNumber,
          setPackages,
        ]) => {
          const setNumber =
            normalizeSetNumber(
              rawSetNumber
            );


          (
            Array.isArray(
              setPackages
            )
              ? setPackages
              : []
          ).forEach(
            (packageData) => {
              const packageNumber =
                normalizeCollectionPackageNumber(
                  packageData.packageNumber ||
                  packageData.id
                );


              if (
                !setNumber ||
                !packageNumber
              ) {
                return;
              }


              if (
                packageData.packageType ===
                PACKAGE_TYPES.VARIANT
              ) {
                (
                  Array.isArray(
                    packageData.variants
                  )
                    ? packageData.variants
                    : []
                ).forEach(
                  (variant) => {
                    const variantId =
                      String(
                        variant.id || ""
                      )
                        .trim()
                        .toUpperCase();


                    const ownershipId =
                      createCollectionVariantPackageOwnershipId(
                        setNumber,
                        packageNumber,
                        variantId
                      );


                    const quantity =
                      normalizeCollectionQuantity(
                        packageQuantities?.[
                          ownershipId
                        ],
                        0
                      );


                    if (
                      quantity <= 0
                    ) {
                      return;
                    }


                    (
                      Array.isArray(
                        variant.figureIds
                      )
                        ? variant.figureIds
                        : []
                    ).forEach(
                      (figureId) => {
                        const normalizedFigureId =
                          normalizeFigureId(
                            figureId
                          );


                        result[
                          normalizedFigureId
                        ] =
                          Number(
                            result[
                              normalizedFigureId
                            ] || 0
                          ) +
                          quantity;
                      }
                    );
                  }
                );


                return;
              }


              const ownershipId =
                createCollectionFixedPackageOwnershipId(
                  setNumber,
                  packageNumber
                );


              const quantity =
                normalizeCollectionQuantity(
                  packageQuantities?.[
                    ownershipId
                  ],
                  0
                );


              if (
                quantity <= 0
              ) {
                return;
              }


              (
                Array.isArray(
                  packageData.figureIds
                )
                  ? packageData.figureIds
                  : []
              ).forEach(
                (figureId) => {
                  const normalizedFigureId =
                    normalizeFigureId(
                      figureId
                    );


                  result[
                    normalizedFigureId
                  ] =
                    Number(
                      result[
                        normalizedFigureId
                      ] || 0
                    ) +
                    quantity;
                }
              );
            }
          );
        }
      );


      return result;
    }, [
      figures,
      packagesBySet,
      figureQuantities,
      setQuantities,
      packageQuantities,
    ]);


  /* =======================================================
     FILTER CATALOGUE
  ======================================================= */

  const filterItems =
    useMemo(
      () => {
        const baseItems =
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
          });


        return baseItems.map(
          (item) => {
            let quantity =
              0;


            if (
              item.type ===
              COLLECTION_FILTER_TYPE.SET
            ) {
              quantity =
                normalizeCollectionQuantity(
                  setQuantities?.[
                    normalizeSetNumber(
                      item.setNumber ||
                      item.id
                    )
                  ],
                  0
                );
            } else if (
              item.type ===
              COLLECTION_FILTER_TYPE.PACKAGE
            ) {
              quantity =
                normalizeCollectionQuantity(
                  packageQuantities?.[
                    String(
                      item.id ||
                      ""
                    )
                      .trim()
                      .toUpperCase()
                  ],
                  0
                );
            } else if (
              item.type ===
              COLLECTION_FILTER_TYPE.FIGURE
            ) {
              quantity =
                normalizeCollectionQuantity(
                  effectiveFigureQuantities?.[
                    normalizeFigureId(
                      item.id
                    )
                  ],
                  0
                );
            }


            return {
              ...item,

              quantity,
            };
          }
        );
      },
      [
        setProgressDetails,
        packagesBySet,
        figures,
        effectiveOwnedFigureIds,
        ownedPackageIds,
        effectiveFigureQuantities,
        setQuantities,
        packageQuantities,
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


  const duplicateCount =
    useMemo(
      () =>
        filterItems.filter(
          (item) =>
            Number(
              item.quantity ||
              0
            ) > 1
        ).length,
      [
        filterItems,
      ]
    );


  const displayedFilteredItems =
    useMemo(
      () => {
        if (
          statusFilter !==
          "duplicates"
        ) {
          return filteredItems;
        }

        return sortCollectionFilterItems(
          filterItems.filter(
            (item) => {
              const matchesType =
                typeFilter ===
                  COLLECTION_FILTER_TYPE.ALL ||
                item.type ===
                  typeFilter;

              const normalizedQuery =
                searchQuery
                  .trim()
                  .toLocaleLowerCase();

              const matchesQuery =
                !normalizedQuery ||
                String(
                  item.searchText ||
                  ""
                )
                  .toLocaleLowerCase()
                  .includes(
                    normalizedQuery
                  );

              return (
                matchesType &&
                matchesQuery &&
                Number(
                  item.quantity ||
                  0
                ) > 1
              );
            }
          )
        );
      },
      [
        filteredItems,
        filterItems,
        searchQuery,
        statusFilter,
        typeFilter,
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
     PHYSICAL SET OWNERSHIP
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


  async function handleDirectFigureQuantityChange(
    figure,
    nextQuantity
  ) {
    if (
      !user?.uid ||
      !figure?.id ||
      savingFigureQuantityId
    ) {
      return;
    }


    const normalizedFigureId =
      normalizeFigureId(
        figure.id
      );


    if (!normalizedFigureId) {
      return;
    }


    setSavingFigureQuantityId(
      normalizedFigureId
    );


    try {
      await setFigureQuantity({
        userId:
          user.uid,

        figureId:
          normalizedFigureId,

        quantity:
          Math.max(
            0,
            nextQuantity
          ),
      });
    } catch (
      saveError
    ) {
      console.error(
        "Figure quantity could not be saved:",
        saveError
      );


      window.alert(
        isTurkish
          ? "Figür adedi kaydedilemedi."
          : "Figure quantity could not be saved."
      );
    } finally {
      setSavingFigureQuantityId(
        ""
      );
    }
  }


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
     LOADING / ERROR
  ======================================================= */

  const loading =
    collectionLoading ||
    figuresLoading ||
    setsLoading ||
    regionsLoading ||
    packagesLoading;


  const error =
    collectionError ||
    figuresError ||
    setsError ||
    regionsError ||
    packagesError;


  if (!user) {
    return (
      <section className="placeholder-page">

        <p className="section-eyebrow">
          {isTurkish
            ? "KOLEKSİYON"
            : "COLLECTION"}
        </p>


        <h1>
          {isTurkish
            ? "Koleksiyonunu görmek için giriş yap"
            : "Sign in to view your collection"}
        </h1>

      </section>
    );
  }


  if (loading) {
    return (
      <section className="catalogue-status-card">
        {isTurkish
          ? "Koleksiyon yükleniyor..."
          : "Loading collection..."}
      </section>
    );
  }


  if (error) {
    return (
      <section className="catalogue-status-card catalogue-error-card">
        {error}
      </section>
    );
  }


  return (
    <section className="collection-page">

      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="page-heading">

        <p className="section-eyebrow">
          {isTurkish
            ? "SCALEDEX KOLEKSİYONU"
            : "SCALEDEX COLLECTION"}
        </p>


        <h1>
          {isTurkish
            ? "Koleksiyonum"
            : "My Collection"}
        </h1>


        <p>
          {isTurkish
            ? "Topladığın setleri, paketleri ve figürleri tek merkezden takip et."
            : "Track your collected sets, packages and figures from one place."}
        </p>

      </header>


      {/* ===================================================
          SYNC STATUS
      =================================================== */}

      <CollectionSyncStatus
        offline={
          collectionOffline
        }
        lastSyncedAt={
          collectionLastSyncedAt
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
          COLLECTION SEARCH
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
                ? "Set, Paket veya Figür Kontrol Et"
                : "Check Sets, Packages or Figures"}
            </h2>


            <p>
              {isTurkish
                ? "Bir Pokémon, paket numarası veya set adı ara. Katalogdaki öğelerin sende tamamı var mı, kısmen var mı veya eksik mi anında gör."
                : "Search for a Pokémon, package number or set name. See whether catalogue items are complete, partial or missing from your collection."}
            </p>

          </div>

        </div>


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
                COLLECTION_FILTER_STATUS.PARTIAL
              }
              onClick={
                () =>
                  setStatusFilter(
                    COLLECTION_FILTER_STATUS.PARTIAL
                  )
              }
            >
              {isTurkish
                ? `Kısmi (${filterCounts.partial})`
                : `Partial (${filterCounts.partial})`}
            </FilterButton>


            <FilterButton
              active={
                statusFilter ===
                "duplicates"
              }
              onClick={
                () =>
                  setStatusFilter(
                    "duplicates"
                  )
              }
            >
              {isTurkish
                ? `Fazla (${duplicateCount})`
                : `Duplicates (${duplicateCount})`}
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


        <div className="collection-filter-result-heading">

          <strong>
            {isTurkish
              ? `${displayedFilteredItems.length} sonuç`
              : `${displayedFilteredItems.length} results`}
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


        {displayedFilteredItems.length ===
        0 ? (

          <div className="catalogue-status-card">

            {isTurkish
              ? "Bu aramayla eşleşen katalog öğesi bulunamadı."
              : "No catalogue items matched this search."}

          </div>

        ) : (

          <div className="collection-filter-results">

            {displayedFilteredItems.map(
              (
                item
              ) => (

                <CollectionFilterResult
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
          REGION PROGRESS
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

              <Link
                key={
                  region.id
                }
                to={
                  `/regions/${region.id}`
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

              </Link>

            )
          )}

        </div>

      </section>


      {/* ===================================================
          OWNED PHYSICAL SETS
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
                ? "Koleksiyonumdaki Setler"
                : "Sets in My Collection"}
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
              ? "Henüz koleksiyonuna set eklemedin."
              : "You have not added any sets to your collection yet."}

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
                  <Link
                    key={
                      setNumber
                    }
                    to={
                      `/sets/${setNumber}`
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


                    {normalizeCollectionQuantity(
                      setQuantities?.[
                        setNumber
                      ],
                      0
                    ) > 1 && (
                      <strong className="collection-quantity-badge">
                        ×{normalizeCollectionQuantity(
                          setQuantities?.[
                            setNumber
                          ],
                          0
                        )}
                      </strong>
                    )}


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

                  </Link>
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
                ? "Tamamlanmaya Yakın Setler"
                : "Sets Closest to Completion"}
            </h2>


            <p>
              {isTurkish
                ? "Fiziksel sete sahip olmadan paket veya tekil öğelerle ilerlettiğin setler."
                : "Sets you are progressing through packages or individual items without owning the complete physical set."}
            </p>

          </div>


          <span>
            {activeSetProgressDetails.length}
          </span>

        </div>


        {activeSetProgressDetails.length ===
        0 ? (

          <div className="catalogue-status-card">

            {isTurkish
              ? "Henüz kısmi ilerleme gösteren set yok."
              : "No partially collected sets yet."}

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
                  <Link
                    key={
                      setNumber
                    }
                    to={
                      `/sets/${setNumber}`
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

                      {missing > 0
                        ? (
                            isTurkish
                              ? `${missing} eksik öğe`
                              : `${missing} missing items`
                          )
                        : (
                            isTurkish
                              ? "✓ İçerik tamamlandı"
                              : "✓ Contents complete"
                          )}

                    </small>

                  </Link>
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
                ? "Doğrudan Eklediğim Figürler"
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
              ? "Henüz tekil figür eklemedin."
              : "You have not added any individual figures yet."}

          </div>

        ) : (

          <div className="collection-figure-grid">

            {directOwnedFigures.map(
              (
                figure
              ) => {
                const normalizedFigureId =
                  normalizeFigureId(
                    figure.id
                  );


                const {
                  directQuantity:
                    quantity,
                } = resolveCollectionQuantity({
                  quantity:
                    figureQuantities?.[
                      normalizedFigureId
                    ],

                  owned:
                    ownedFigures?.[
                      normalizedFigureId
                    ] === true,
                });


                const saving =
                  savingFigureQuantityId ===
                  normalizedFigureId;


                return (
                  <article
                    key={
                      figure.id
                    }
                    className="collection-figure-card"
                  >

                    <Link
                      to={
                        `/sets/${normalizeSetNumber(
                          figure.setNumber ||
                          getSetNumberFromFigureId(
                            figure.id
                          )
                        )}`
                      }
                      className="collection-figure-card-link"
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

                    </Link>


                    <QuantityControl
                      quantity={
                        quantity
                      }
                      saving={
                        saving
                      }
                      isTurkish={
                        isTurkish
                      }
                      onDecrease={() =>
                        handleDirectFigureQuantityChange(
                          figure,
                          getNextDirectQuantity({
                            directQuantity:
                              quantity,
                            delta: -1,
                          })
                        )
                      }
                      onIncrease={() =>
                        handleDirectFigureQuantityChange(
                          figure,
                          getNextDirectQuantity({
                            directQuantity:
                              quantity,
                            delta: 1,
                          })
                        )
                      }
                    />

                  </article>
                );
              }
            )}

          </div>

        )}

      </section>

    </section>
  );
}


function createCollectionFixedPackageOwnershipId(
  setNumber,
  packageNumber
) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );

  const normalizedPackageNumber =
    normalizeCollectionPackageNumber(
      packageNumber
    );


  if (
    !normalizedSetNumber ||
    !normalizedPackageNumber
  ) {
    return "";
  }


  return `${normalizedSetNumber}-${normalizedPackageNumber}`;
}


function createCollectionVariantPackageOwnershipId(
  setNumber,
  packageNumber,
  variantId
) {
  const baseId =
    createCollectionFixedPackageOwnershipId(
      setNumber,
      packageNumber
    );

  const normalizedVariantId =
    String(
      variantId || ""
    )
      .trim()
      .toUpperCase();


  if (
    !baseId ||
    !normalizedVariantId
  ) {
    return "";
  }


  return `${baseId}-${normalizedVariantId}`;
}


function normalizeCollectionPackageNumber(
  value
) {
  const digits =
    String(
      value || ""
    ).replace(
      /\D/g,
      ""
    );


  if (!digits) {
    return "";
  }


  return digits.padStart(
    2,
    "0"
  );
}



/* =========================================================
   FILTER RESULT
========================================================= */

function CollectionFilterResult({
  item,
  isTurkish,
}) {
  const typeLabel =
    getTypeLabel(
      item.type,
      isTurkish
    );


  const itemStatus =
    item.status ||
    (
      item.owned
        ? COLLECTION_ITEM_STATUS.OWNED
        : COLLECTION_ITEM_STATUS.MISSING
    );


  const isOwned =
    itemStatus ===
    COLLECTION_ITEM_STATUS.OWNED;


  const isPartial =
    itemStatus ===
    COLLECTION_ITEM_STATUS.PARTIAL;


  let statusLabel =
    isTurkish
      ? "YOK"
      : "MISSING";


  if (isOwned) {
    statusLabel =
      isTurkish
        ? "VAR"
        : "OWNED";
  } else if (isPartial) {
    statusLabel =
      isTurkish
        ? "KISMİ"
        : "PARTIAL";
  }


  const destination =
    item.setNumber
      ? `/sets/${item.setNumber}`
      : "#";


  let resultCardClass =
    "collection-filter-result-card collection-filter-result-missing";


  if (isOwned) {
    resultCardClass =
      "collection-filter-result-card collection-filter-result-owned";
  } else if (isPartial) {
    resultCardClass =
      "collection-filter-result-card collection-filter-result-partial";
  }


  let statusClass =
    "collection-filter-status collection-filter-status-missing";


  if (isOwned) {
    statusClass =
      "collection-filter-status collection-filter-status-owned";
  } else if (isPartial) {
    statusClass =
      "collection-filter-status collection-filter-status-partial";
  }


  return (
    <Link
      to={
        destination
      }
      className={
        resultCardClass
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


      <div className="collection-filter-result-status-area">
        {Number(
          item.quantity ||
          0
        ) > 1 && (
          <span className="collection-quantity-badge">
            ×{item.quantity}
          </span>
        )}

        <strong
          className={
            statusClass
          }
        >
          {statusLabel}
        </strong>
      </div>

    </Link>
  );
}


/* =========================================================
   FILTER RESULT IMAGE
========================================================= */

function FilterResultImage({
  item,
}) {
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
        className="collection-filter-result-image"
      />
    );
  }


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
        className="collection-filter-result-image"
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
   SYNC STATUS
========================================================= */

function CollectionSyncStatus({
  offline,
  lastSyncedAt,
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
                  ? "Çevrimdışı"
                  : "Offline"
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
                        ? `Son kayıt: ${formattedDate}`
                        : `Last saved: ${formattedDate}`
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
   HELPERS
========================================================= */

function getSetNumberFromFigureId(
  figureId
) {
  return (
    String(
      figureId ||
      ""
    ).split(
      "-"
    )[0] ||
    ""
  );
}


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


export default Collection;