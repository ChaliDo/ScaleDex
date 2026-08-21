import {
  PACKAGE_TYPES,
} from "./packageService";


/* =========================================================
   NORMALIZERS
========================================================= */

export function normalizeSetNumber(
  value
) {
  const numericPart =
    String(
      value || ""
    ).replace(
      /\D/g,
      ""
    );

  if (!numericPart) {
    return "";
  }

  return numericPart.padStart(
    3,
    "0"
  );
}


export function normalizePackageNumber(
  value
) {
  const numericPart =
    String(
      value || ""
    ).replace(
      /\D/g,
      ""
    );

  if (!numericPart) {
    return "";
  }

  return numericPart.padStart(
    2,
    "0"
  );
}


export function normalizeFigureId(
  value
) {
  return String(
    value || ""
  )
    .trim()
    .toUpperCase();
}


export function normalizeRegionId(
  value
) {
  return String(
    value || ""
  )
    .trim()
    .toLowerCase();
}


export function getSetNumberFromFigureId(
  figureId
) {
  return normalizeSetNumber(
    String(
      figureId || ""
    ).split("-")[0]
  );
}


/* =========================================================
   PACKAGE OWNERSHIP IDS
========================================================= */

export function createFixedPackageOwnershipId(
  setNumber,
  packageNumber
) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );

  const normalizedPackageNumber =
    normalizePackageNumber(
      packageNumber
    );

  if (
    !normalizedSetNumber ||
    !normalizedPackageNumber
  ) {
    return "";
  }

  return (
    `${normalizedSetNumber}-${normalizedPackageNumber}`
  );
}


export function createVariantPackageOwnershipId(
  setNumber,
  packageNumber,
  variantId
) {
  const baseId =
    createFixedPackageOwnershipId(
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

  return (
    `${baseId}-${normalizedVariantId}`
  );
}


/* =========================================================
   BASIC OWNERSHIP SETS
========================================================= */

export function createOwnedSetIdSet(
  ownedSetIds = []
) {
  return new Set(
    (
      ownedSetIds || []
    )
      .map(
        normalizeSetNumber
      )
      .filter(
        Boolean
      )
  );
}


export function createOwnedPackageIdSet(
  ownedPackageIds = []
) {
  return new Set(
    (
      ownedPackageIds || []
    )
      .map(
        (value) =>
          String(
            value || ""
          )
            .trim()
            .toUpperCase()
      )
      .filter(
        Boolean
      )
  );
}


export function createDirectOwnedFigureIdSet(
  ownedFigureIds = [],
  ownedFigures = {}
) {
  const result =
    new Set(
      (
        ownedFigureIds || []
      )
        .map(
          normalizeFigureId
        )
        .filter(
          Boolean
        )
    );


  Object.entries(
    ownedFigures ||
    {}
  ).forEach(
    ([
      figureId,
      owned,
    ]) => {
      if (
        owned === true
      ) {
        result.add(
          normalizeFigureId(
            figureId
          )
        );
      }
    }
  );


  return result;
}


/* =========================================================
   PACKAGE -> FIGURE OWNERSHIP
========================================================= */

export function getPackageOwnedFigureIds({
  packagesBySet = {},
  ownedPackageIds = [],
}) {
  const result =
    new Set();

  const ownedPackageIdSet =
    createOwnedPackageIdSet(
      ownedPackageIds
    );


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

      if (!setNumber) {
        return;
      }


      (
        packages ||
        []
      ).forEach(
        (packageData) => {
          const packageNumber =
            normalizePackageNumber(
              packageData
                ?.packageNumber ||
              packageData
                ?.id
            );

          if (!packageNumber) {
            return;
          }


          /*
           * VARIANT PACKAGE
           */

          if (
            packageData
              ?.packageType ===
            PACKAGE_TYPES
              .VARIANT
          ) {
            const variants =
              Array.isArray(
                packageData
                  ?.variants
              )
                ? packageData
                    .variants
                : [];


            variants.forEach(
              (variant) => {
                const variantId =
                  String(
                    variant?.id ||
                    ""
                  )
                    .trim()
                    .toUpperCase();

                const ownershipId =
                  createVariantPackageOwnershipId(
                    setNumber,
                    packageNumber,
                    variantId
                  );

                if (
                  !ownershipId ||
                  !ownedPackageIdSet.has(
                    ownershipId
                  )
                ) {
                  return;
                }


                const figureIds =
                  Array.isArray(
                    variant
                      ?.figureIds
                  )
                    ? variant
                        .figureIds
                    : [];


                figureIds.forEach(
                  (figureId) => {
                    const normalizedFigureId =
                      normalizeFigureId(
                        figureId
                      );

                    if (
                      normalizedFigureId
                    ) {
                      result.add(
                        normalizedFigureId
                      );
                    }
                  }
                );
              }
            );

            return;
          }


          /*
           * FIXED PACKAGE
           */

          const ownershipId =
            createFixedPackageOwnershipId(
              setNumber,
              packageNumber
            );

          if (
            !ownershipId ||
            !ownedPackageIdSet.has(
              ownershipId
            )
          ) {
            return;
          }


          const figureIds =
            Array.isArray(
              packageData
                ?.figureIds
            )
              ? packageData
                  .figureIds
              : [];


          figureIds.forEach(
            (figureId) => {
              const normalizedFigureId =
                normalizeFigureId(
                  figureId
                );

              if (
                normalizedFigureId
              ) {
                result.add(
                  normalizedFigureId
                );
              }
            }
          );
        }
      );
    }
  );


  return result;
}


/* =========================================================
   EFFECTIVE FIGURE OWNERSHIP
========================================================= */

export function getEffectiveOwnedFigureIds({
  figures = [],
  ownedFigureIds = [],
  ownedFigures = {},
  ownedSetIds = [],
  ownedPackageIds = [],
  packagesBySet = {},
}) {
  const result =
    createDirectOwnedFigureIdSet(
      ownedFigureIds,
      ownedFigures
    );


  const ownedSetIdSet =
    createOwnedSetIdSet(
      ownedSetIds
    );


  const packageOwnedFigureIds =
    getPackageOwnedFigureIds({
      packagesBySet,
      ownedPackageIds,
    });


  /*
   * COMPLETE PRODUCT / SET OWNERSHIP
   */

  (
    figures ||
    []
  ).forEach(
    (figure) => {
      const figureId =
        normalizeFigureId(
          figure?.id
        );

      const setNumber =
        normalizeSetNumber(
          figure
            ?.setNumber ||
          getSetNumberFromFigureId(
            figure?.id
          )
        );

      if (
        figureId &&
        setNumber &&
        ownedSetIdSet.has(
          setNumber
        )
      ) {
        result.add(
          figureId
        );
      }
    }
  );


  /*
   * PACKAGE / VARIANT OWNERSHIP
   */

  packageOwnedFigureIds.forEach(
    (figureId) => {
      result.add(
        normalizeFigureId(
          figureId
        )
      );
    }
  );


  return result;
}


/* =========================================================
   OVERALL PROGRESS
========================================================= */

export function calculateOverallProgress({
  figures = [],
  effectiveOwnedFigureIds,
}) {
  const ownedSet =
    effectiveOwnedFigureIds ||
    new Set();

  const total =
    figures.length;


  const owned =
    figures.filter(
      (figure) =>
        ownedSet.has(
          normalizeFigureId(
            figure?.id
          )
        )
    ).length;


  const missing =
    Math.max(
      total - owned,
      0
    );


  const progress =
    total > 0
      ? Math.round(
          (
            owned /
            total
          ) * 100
        )
      : 0;


  return {
    total,
    owned,
    missing,
    progress,
  };
}


/* =========================================================
   REGION PROGRESS
========================================================= */

export function calculateRegionProgress({
  regions = [],
  figures = [],
  effectiveOwnedFigureIds,
}) {
  const ownedSet =
    effectiveOwnedFigureIds ||
    new Set();


  return (
    regions ||
    []
  ).map(
    (region) => {
      /*
       * IMPORTANT:
       *
       * originRegion is preferred.
       * regionId is fallback for older /
       * incomplete catalogue records.
       */

      const regionFigures =
        (
          figures ||
          []
        ).filter(
          (figure) =>
            normalizeRegionId(
              figure
                ?.originRegion ||
              figure
                ?.regionId
            ) ===
            normalizeRegionId(
              region?.id
            )
        );


      const total =
        regionFigures.length;


      const owned =
        regionFigures.filter(
          (figure) =>
            ownedSet.has(
              normalizeFigureId(
                figure?.id
              )
            )
        ).length;


      const progress =
        total > 0
          ? Math.round(
              (
                owned /
                total
              ) * 100
            )
          : 0;


      return {
        ...region,

        total,

        owned,

        missing:
          Math.max(
            total - owned,
            0
          ),

        progress,
      };
    }
  );
}


/* =========================================================
   SET PROGRESS
========================================================= */

export function calculateSetProgress({
  sets = [],
  figures = [],
  effectiveOwnedFigureIds,
  ownedSetIds = [],
}) {
  const ownedFigureSet =
    effectiveOwnedFigureIds ||
    new Set();


  const ownedSetIdSet =
    createOwnedSetIdSet(
      ownedSetIds
    );


  return (
    sets ||
    []
  ).map(
    (set) => {
      const setNumber =
        normalizeSetNumber(
          set?.setNumber ||
          set?.id
        );


      const setFigures =
        (
          figures ||
          []
        ).filter(
          (figure) =>
            normalizeSetNumber(
              figure
                ?.setNumber ||
              getSetNumberFromFigureId(
                figure?.id
              )
            ) ===
            setNumber
        );


      const total =
        setFigures.length;


      const collected =
        setFigures.filter(
          (figure) =>
            ownedFigureSet.has(
              normalizeFigureId(
                figure?.id
              )
            )
        ).length;


      const progress =
        total > 0
          ? Math.round(
              (
                collected /
                total
              ) * 100
            )
          : 0;


      return {
        set,

        setNumber,

        total,

        collected,

        missing:
          Math.max(
            total -
              collected,
            0
          ),

        progress,

        productOwned:
          ownedSetIdSet.has(
            setNumber
          ),

        contentsCompleted:
          total > 0 &&
          collected ===
            total,
      };
    }
  );
}


/* =========================================================
   COMPLETED SET COUNT
========================================================= */

export function countCompletedSets(
  setProgressDetails = []
) {
  return (
    setProgressDetails ||
    []
  ).filter(
    (detail) =>
      detail
        ?.contentsCompleted ===
      true
  ).length;
}


/* =========================================================
   ONE-SHOT PROGRESS ENGINE
========================================================= */

export function calculateCollectionProgress({
  regions = [],
  sets = [],
  figures = [],
  packagesBySet = {},

  ownedFigureIds = [],
  ownedFigures = {},
  ownedSetIds = [],
  ownedPackageIds = [],
}) {
  const effectiveOwnedFigureIds =
    getEffectiveOwnedFigureIds({
      figures,
      ownedFigureIds,
      ownedFigures,
      ownedSetIds,
      ownedPackageIds,
      packagesBySet,
    });


  const overall =
    calculateOverallProgress({
      figures,
      effectiveOwnedFigureIds,
    });


  const regionsProgress =
    calculateRegionProgress({
      regions,
      figures,
      effectiveOwnedFigureIds,
    });


  const setsProgress =
    calculateSetProgress({
      sets,
      figures,
      effectiveOwnedFigureIds,
      ownedSetIds,
    });


  const completedSetCount =
    countCompletedSets(
      setsProgress
    );


  return {
    effectiveOwnedFigureIds,

    overall,

    regions:
      regionsProgress,

    sets:
      setsProgress,

    completedSetCount,
  };
}