import {
  normalizeFigureId,
  normalizeSetNumber,
} from "./progressService";


/* =========================================================
   FILTER CONSTANTS
========================================================= */

export const COLLECTION_FILTER_STATUS = {
  ALL:
    "all",

  OWNED:
    "owned",

  PARTIAL:
    "partial",

  MISSING:
    "missing",
};


export const COLLECTION_FILTER_TYPE = {
  ALL:
    "all",

  SET:
    "set",

  PACKAGE:
    "package",

  FIGURE:
    "figure",
};


/* =========================================================
   ITEM STATUS
========================================================= */

export const COLLECTION_ITEM_STATUS = {
  OWNED:
    "owned",

  PARTIAL:
    "partial",

  MISSING:
    "missing",
};


/* =========================================================
   BASIC HELPERS
========================================================= */

function clean(
  value
) {
  return String(
    value || ""
  ).trim();
}


function normalizeSearchText(
  value
) {
  return clean(
    value
  )
    .toLowerCase()
    .normalize("NFD")
    .replace(
      /[\u0300-\u036f]/g,
      ""
    );
}


function normalizePackageNumber(
  value
) {
  const numeric =
    clean(
      value
    ).replace(
      /\D/g,
      ""
    );


  if (!numeric) {
    return "";
  }


  return numeric.padStart(
    2,
    "0"
  );
}


function createPackageOwnershipId(
  setNumber,
  packageNumber
) {
  const normalizedSet =
    normalizeSetNumber(
      setNumber
    );


  const normalizedPackage =
    normalizePackageNumber(
      packageNumber
    );


  if (
    !normalizedSet ||
    !normalizedPackage
  ) {
    return "";
  }


  return (
    `${normalizedSet}-${normalizedPackage}`
  );
}


function createVariantPackageOwnershipId(
  setNumber,
  packageNumber,
  variantId
) {
  const baseId =
    createPackageOwnershipId(
      setNumber,
      packageNumber
    );


  const normalizedVariantId =
    clean(
      variantId
    ).toUpperCase();


  if (
    !baseId ||
    !normalizedVariantId
  ) {
    return "";
  }


  return (
    `${baseId}-${normalizedVariantId}`
  );
}


/* =========================================================
   FIGURE LOOKUP
========================================================= */

function createFigureLookup(
  figures = []
) {
  const map =
    new Map();


  (
    figures ||
    []
  ).forEach(
    (figure) => {
      const figureId =
        normalizeFigureId(
          figure?.id
        );


      if (!figureId) {
        return;
      }


      map.set(
        figureId,
        figure
      );
    }
  );


  return map;
}


/* =========================================================
   FIGURES BY SET
========================================================= */

function createFiguresBySet(
  figures = []
) {
  const result =
    {};


  (
    figures ||
    []
  ).forEach(
    (figure) => {
      const setNumber =
        normalizeSetNumber(
          figure?.setNumber ||
          String(
            figure?.id ||
            ""
          ).split("-")[0]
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
        figure
      );
    }
  );


  return result;
}


/* =========================================================
   FIGURE OWN SEARCH TEXT
========================================================= */

function createFigureOwnSearchText(
  figure
) {
  return normalizeSearchText(
    [
      figure?.id,

      figure?.englishName,

      figure?.japaneseName,

      figure?.japaneseProductName,

      figure?.figureKind,

      figure?.regionalForm,

      figure?.pokemonForm,

      figure?.originRegion,

      figure?.regionId,

      figure?.nationalDexNumber,

      figure?.setNumber,
    ]
      .filter(
        Boolean
      )
      .join(
        " "
      )
  );
}


/* =========================================================
   FIGURE TOKENS FOR PACKAGE / SET SEARCH
========================================================= */

function getFigureSearchTokens(
  figureIds,
  figureLookup
) {
  const tokens =
    [];


  (
    figureIds ||
    []
  ).forEach(
    (rawFigureId) => {
      const figureId =
        normalizeFigureId(
          rawFigureId
        );


      if (!figureId) {
        return;
      }


      tokens.push(
        figureId
      );


      const figure =
        figureLookup.get(
          figureId
        );


      if (!figure) {
        return;
      }


      tokens.push(
        figure.englishName,
        figure.japaneseName,
        figure.japaneseProductName,
        figure.figureKind,
        figure.regionalForm,
        figure.pokemonForm,
        figure.nationalDexNumber
      );
    }
  );


  return tokens.filter(
    Boolean
  );
}


/* =========================================================
   PACKAGE FIGURE IDS
========================================================= */

function getPackageFigureIds(
  packageData,
  variant = null
) {
  if (
    variant &&
    Array.isArray(
      variant.figureIds
    )
  ) {
    return variant.figureIds;
  }


  if (
    Array.isArray(
      packageData?.figureIds
    )
  ) {
    return packageData.figureIds;
  }


  return [];
}


/* =========================================================
   PACKAGE LABEL
========================================================= */

function getPackageDisplayName(
  packageData,
  packageNumber,
  variant = null
) {
  return (
    clean(
      variant?.englishName ||
      variant?.name ||
      packageData?.englishName ||
      packageData?.name ||
      packageData?.japaneseProductName
    ) ||
    `Package ${packageNumber}`
  );
}


/* =========================================================
   BUILD PACKAGE ITEMS
========================================================= */

export function createPackageFilterItems({
  packagesBySet = {},
  ownedPackageIds = [],
  figures = [],
}) {
  const ownedIdSet =
    new Set(
      (
        ownedPackageIds ||
        []
      ).map(
        (id) =>
          clean(
            id
          ).toUpperCase()
      )
    );


  const figureLookup =
    createFigureLookup(
      figures
    );


  const result =
    [];


  Object.entries(
    packagesBySet ||
    {}
  ).forEach(
    ([
      rawSetNumber,
      packages,
    ]) => {
      const setNumber =
        normalizeSetNumber(
          rawSetNumber
        );


      (
        packages ||
        []
      ).forEach(
        (
          packageData
        ) => {
          const packageNumber =
            normalizePackageNumber(
              packageData?.packageNumber ||
              packageData?.id
            );


          if (
            !setNumber ||
            !packageNumber
          ) {
            return;
          }


          const variants =
            Array.isArray(
              packageData?.variants
            )
              ? packageData.variants
              : [];


          if (
            variants.length >
            0
          ) {
            variants.forEach(
              (variant) => {
                const ownershipId =
                  createVariantPackageOwnershipId(
                    setNumber,
                    packageNumber,
                    variant?.id
                  );


                const figureIds =
                  getPackageFigureIds(
                    packageData,
                    variant
                  );


                const figureTokens =
                  getFigureSearchTokens(
                    figureIds,
                    figureLookup
                  );


                const owned =
                  ownedIdSet.has(
                    ownershipId
                  );


                const searchText =
                  normalizeSearchText(
                    [
                      ownershipId,

                      setNumber,

                      packageNumber,

                      packageData?.englishName,

                      packageData?.name,

                      packageData?.japaneseName,

                      packageData?.japaneseProductName,

                      packageData?.packageType,

                      variant?.id,

                      variant?.englishName,

                      variant?.name,

                      variant?.japaneseName,

                      ...figureTokens,
                    ]
                      .filter(
                        Boolean
                      )
                      .join(
                        " "
                      )
                  );


                result.push({
                  key:
                    `package-${ownershipId}`,

                  type:
                    COLLECTION_FILTER_TYPE.PACKAGE,

                  id:
                    ownershipId,

                  setNumber,

                  packageNumber,

                  variantId:
                    clean(
                      variant?.id
                    ),

                  name:
                    getPackageDisplayName(
                      packageData,
                      packageNumber,
                      variant
                    ),

                  owned,

                  status:
                    owned
                      ? COLLECTION_ITEM_STATUS.OWNED
                      : COLLECTION_ITEM_STATUS.MISSING,

                  searchText,

                  figureIds,

                  source:
                    packageData,

                  variant,
                });
              }
            );


            return;
          }


          const ownershipId =
            createPackageOwnershipId(
              setNumber,
              packageNumber
            );


          const figureIds =
            getPackageFigureIds(
              packageData
            );


          const figureTokens =
            getFigureSearchTokens(
              figureIds,
              figureLookup
            );


          const owned =
            ownedIdSet.has(
              ownershipId
            );


          const searchText =
            normalizeSearchText(
              [
                ownershipId,

                setNumber,

                packageNumber,

                packageData?.englishName,

                packageData?.name,

                packageData?.japaneseName,

                packageData?.japaneseProductName,

                packageData?.packageType,

                ...figureTokens,
              ]
                .filter(
                  Boolean
                )
                .join(
                  " "
                )
            );


          result.push({
            key:
              `package-${ownershipId}`,

            type:
              COLLECTION_FILTER_TYPE.PACKAGE,

            id:
              ownershipId,

            setNumber,

            packageNumber,

            variantId:
              "",

            name:
              getPackageDisplayName(
                packageData,
                packageNumber
              ),

            owned,

            status:
              owned
                ? COLLECTION_ITEM_STATUS.OWNED
                : COLLECTION_ITEM_STATUS.MISSING,

            searchText,

            figureIds,

            source:
              packageData,

            variant:
              null,
          });
        }
      );
    }
  );


  return result;
}


/* =========================================================
   BUILD FIGURE ITEMS
========================================================= */

export function createFigureFilterItems({
  figures = [],
  effectiveOwnedFigureIds,
}) {
  const ownedSet =
    effectiveOwnedFigureIds ||
    new Set();


  return (
    figures ||
    []
  ).map(
    (figure) => {
      const figureId =
        normalizeFigureId(
          figure?.id
        );


      const setNumber =
        normalizeSetNumber(
          figure?.setNumber ||
          String(
            figure?.id ||
            ""
          ).split("-")[0]
        );


      const owned =
        ownedSet.has(
          figureId
        );


      return {
        key:
          `figure-${figureId}`,

        type:
          COLLECTION_FILTER_TYPE.FIGURE,

        id:
          figureId,

        setNumber,

        name:
          clean(
            figure?.englishName
          ) ||
          figureId,

        owned,

        status:
          owned
            ? COLLECTION_ITEM_STATUS.OWNED
            : COLLECTION_ITEM_STATUS.MISSING,

        searchText:
          createFigureOwnSearchText(
            figure
          ),

        source:
          figure,
      };
    }
  );
}


/* =========================================================
   BUILD SET ITEMS
========================================================= */

export function createSetFilterItems({
  setProgressDetails = [],
  figures = [],
  packageItems = [],
}) {
  const figuresBySet =
    createFiguresBySet(
      figures
    );


  const packagesBySet =
    {};


  (
    packageItems ||
    []
  ).forEach(
    (packageItem) => {
      const setNumber =
        packageItem.setNumber;


      if (!setNumber) {
        return;
      }


      if (
        !packagesBySet[
          setNumber
        ]
      ) {
        packagesBySet[
          setNumber
        ] =
          [];
      }


      packagesBySet[
        setNumber
      ].push(
        packageItem
      );
    }
  );


  return (
    setProgressDetails ||
    []
  ).map(
    (detail) => {
      const set =
        detail?.set ||
        {};


      const setNumber =
        normalizeSetNumber(
          detail?.setNumber ||
          set?.setNumber ||
          set?.id
        );


      const productOwned =
        detail?.productOwned ===
        true;


      const contentsCompleted =
        detail?.contentsCompleted ===
        true;


      const collected =
        Number(
          detail?.collected ||
          0
        );


      const total =
        Number(
          detail?.total ||
          0
        );


      const missing =
        Number(
          detail?.missing ||
          0
        );


      const progress =
        Number(
          detail?.progress ||
          0
        );


      let status =
        COLLECTION_ITEM_STATUS.MISSING;


      if (
        productOwned ||
        contentsCompleted
      ) {
        status =
          COLLECTION_ITEM_STATUS.OWNED;

      } else if (
        collected > 0
      ) {
        status =
          COLLECTION_ITEM_STATUS.PARTIAL;
      }


      const owned =
        status ===
        COLLECTION_ITEM_STATUS.OWNED;


      const setFigures =
        figuresBySet[
          setNumber
        ] ||
        [];


      const setPackages =
        packagesBySet[
          setNumber
        ] ||
        [];


      const figureTokens =
        setFigures.flatMap(
          (figure) => [
            figure.id,
            figure.englishName,
            figure.japaneseName,
            figure.japaneseProductName,
            figure.figureKind,
            figure.regionalForm,
            figure.pokemonForm,
            figure.nationalDexNumber,
          ]
        );


      const packageTokens =
        setPackages.flatMap(
          (packageItem) => [
            packageItem.id,
            packageItem.packageNumber,
            packageItem.name,
            packageItem.variantId,
          ]
        );


      const searchText =
        normalizeSearchText(
          [
            setNumber,

            set?.englishName,

            set?.japaneseName,

            set?.japaneseProductName,

            set?.region,

            set?.regionId,

            set?.originRegion,

            ...figureTokens,

            ...packageTokens,
          ]
            .filter(
              Boolean
            )
            .join(
              " "
            )
        );


      return {
        key:
          `set-${setNumber}`,

        type:
          COLLECTION_FILTER_TYPE.SET,

        id:
          setNumber,

        setNumber,

        name:
          clean(
            set?.englishName
          ) ||
          `Set ${setNumber}`,

        owned,

        status,

        progress,

        collected,

        total,

        missing,

        productOwned,

        contentsCompleted,

        searchText,

        source:
          detail,
      };
    }
  );
}


/* =========================================================
   BUILD COMPLETE FILTER CATALOGUE
========================================================= */

export function createCollectionFilterItems({
  setProgressDetails = [],
  packagesBySet = {},
  figures = [],
  effectiveOwnedFigureIds,
  ownedPackageIds = [],
}) {
  const packageItems =
    createPackageFilterItems({
      packagesBySet,
      ownedPackageIds,
      figures,
    });


  const figureItems =
    createFigureFilterItems({
      figures,
      effectiveOwnedFigureIds,
    });


  const setItems =
    createSetFilterItems({
      setProgressDetails,
      figures,
      packageItems,
    });


  return [
    ...setItems,
    ...packageItems,
    ...figureItems,
  ];
}


/* =========================================================
   FILTER
========================================================= */

export function filterCollectionItems({
  items = [],

  query = "",

  status =
    COLLECTION_FILTER_STATUS.ALL,

  type =
    COLLECTION_FILTER_TYPE.ALL,
}) {
  const normalizedQuery =
    normalizeSearchText(
      query
    );


  return (
    items ||
    []
  ).filter(
    (item) => {
      if (
        type !==
          COLLECTION_FILTER_TYPE.ALL &&
        item.type !==
          type
      ) {
        return false;
      }


      if (
        status ===
          COLLECTION_FILTER_STATUS.OWNED &&
        item.status !==
          COLLECTION_ITEM_STATUS.OWNED
      ) {
        return false;
      }


      if (
        status ===
          COLLECTION_FILTER_STATUS.PARTIAL &&
        item.status !==
          COLLECTION_ITEM_STATUS.PARTIAL
      ) {
        return false;
      }


      if (
        status ===
          COLLECTION_FILTER_STATUS.MISSING &&
        item.status !==
          COLLECTION_ITEM_STATUS.MISSING
      ) {
        return false;
      }


      if (
        normalizedQuery &&
        !item.searchText.includes(
          normalizedQuery
        )
      ) {
        return false;
      }


      return true;
    }
  );
}


/* =========================================================
   COUNTS
========================================================= */

export function getCollectionFilterCounts(
  items = []
) {
  const counts = {
    total:
      0,

    owned:
      0,

    partial:
      0,

    missing:
      0,

    sets:
      0,

    packages:
      0,

    figures:
      0,
  };


  (
    items ||
    []
  ).forEach(
    (item) => {
      counts.total +=
        1;


      if (
        item.status ===
        COLLECTION_ITEM_STATUS.OWNED
      ) {
        counts.owned +=
          1;

      } else if (
        item.status ===
        COLLECTION_ITEM_STATUS.PARTIAL
      ) {
        counts.partial +=
          1;

      } else {
        counts.missing +=
          1;
      }


      switch (
        item.type
      ) {
        case COLLECTION_FILTER_TYPE.SET:
          counts.sets +=
            1;
          break;

        case COLLECTION_FILTER_TYPE.PACKAGE:
          counts.packages +=
            1;
          break;

        case COLLECTION_FILTER_TYPE.FIGURE:
          counts.figures +=
            1;
          break;

        default:
          break;
      }
    }
  );


  return counts;
}


/* =========================================================
   SORT
========================================================= */

export function sortCollectionFilterItems(
  items = []
) {
  const typeOrder = {
    [COLLECTION_FILTER_TYPE.SET]:
      0,

    [COLLECTION_FILTER_TYPE.PACKAGE]:
      1,

    [COLLECTION_FILTER_TYPE.FIGURE]:
      2,
  };


  return [
    ...(
      items ||
      []
    ),
  ].sort(
    (
      a,
      b
    ) => {
      const typeDifference =
        (
          typeOrder[
            a.type
          ] ??
          99
        ) -
        (
          typeOrder[
            b.type
          ] ??
          99
        );


      if (
        typeDifference !==
        0
      ) {
        return typeDifference;
      }


      const setDifference =
        String(
          a.setNumber ||
          ""
        ).localeCompare(
          String(
            b.setNumber ||
            ""
          ),
          undefined,
          {
            numeric:
              true,
          }
        );


      if (
        setDifference !==
        0
      ) {
        return setDifference;
      }


      return String(
        a.id ||
        a.name ||
        ""
      ).localeCompare(
        String(
          b.id ||
          b.name ||
          ""
        ),
        undefined,
        {
          numeric:
            true,
        }
      );
    }
  );
}