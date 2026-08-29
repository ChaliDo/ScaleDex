import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";

export const REGION_ERROR_CODES = {
  REGION_ID_REQUIRED:
    "REGION_ID_REQUIRED",

  REGION_NAME_REQUIRED:
    "REGION_NAME_REQUIRED",

  REGION_ALREADY_EXISTS:
    "REGION_ALREADY_EXISTS",
};

/* =========================================================
   GET REGIONS
========================================================= */

export async function getRegions() {
  const regionsReference =
    collection(
      db,
      "regions"
    );

  const regionsQuery =
    query(
      regionsReference,
      orderBy(
        "order",
        "asc"
      )
    );

  const snapshot =
    await getDocs(
      regionsQuery
    );

  return snapshot.docs.map(
    (regionDocument) => ({
      id:
        regionDocument.id,

      ...regionDocument.data(),
    })
  );
}

/* =========================================================
   CREATE REGION
========================================================= */

export async function createRegion({
  id,
  name,
  icon,
}) {
  const normalizedId =
    normalizeRegionId(
      id
    );

  const normalizedName =
    String(
      name || ""
    ).trim();

  const normalizedIcon =
    String(
      icon || ""
    ).trim();

  if (!normalizedId) {
    throw createRegionError(
      REGION_ERROR_CODES
        .REGION_ID_REQUIRED
    );
  }

  if (!normalizedName) {
    throw createRegionError(
      REGION_ERROR_CODES
        .REGION_NAME_REQUIRED
    );
  }

  const regionReference =
    doc(
      db,
      "regions",
      normalizedId
    );

  const existingRegion =
    await getDoc(
      regionReference
    );

  if (existingRegion.exists()) {
    throw createRegionError(
      REGION_ERROR_CODES
        .REGION_ALREADY_EXISTS
    );
  }

  const regions =
    await getRegions();

  const highestOrder =
    regions.reduce(
      (
        highest,
        region
      ) => {
        const currentOrder =
          Number(
            region.order
          );

        if (
          !Number.isFinite(
            currentOrder
          )
        ) {
          return highest;
        }

        return Math.max(
          highest,
          currentOrder
        );
      },
      0
    );

  await setDoc(
    regionReference,
    {
      name:
        normalizedName,

      icon:
        normalizedIcon,

      order:
        highestOrder + 1,

      setCount: 0,

      figureCount: 0,

      createdAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    }
  );

  return normalizedId;
}

/* =========================================================
   REBUILD REGION FIGURE COUNTS
========================================================= */

export async function rebuildRegionFigureCounts() {
  const regionsReference =
    collection(
      db,
      "regions"
    );

  const figuresReference =
    collection(
      db,
      "figures"
    );

  const [
    regionsSnapshot,
    figuresSnapshot,
  ] =
    await Promise.all([
      getDocs(
        regionsReference
      ),

      getDocs(
        figuresReference
      ),
    ]);

  /*
   * Önce bütün mevcut Region'ları
   * 0 figür ile başlatıyoruz.
   */
  const counts = {};

  regionsSnapshot.docs.forEach(
    (regionDocument) => {
      counts[
        regionDocument.id
      ] = 0;
    }
  );

  let countedFigures = 0;
  let skippedFigures = 0;

  /*
   * Bütün figürleri tarıyoruz.
   *
   * Artık set.regionId değil,
   * figure.originRegion esas alınır.
   */
  figuresSnapshot.docs.forEach(
    (figureDocument) => {
      const figureData =
        figureDocument.data();

      const originRegion =
        normalizeRegionId(
          figureData.originRegion
        );

      if (!originRegion) {
        skippedFigures += 1;
        return;
      }

      /*
       * Firestore'da bulunmayan bir
       * Region yazılmışsa saymıyoruz.
       */
      if (
        !Object.prototype
          .hasOwnProperty.call(
            counts,
            originRegion
          )
      ) {
        skippedFigures += 1;
        return;
      }

      counts[
        originRegion
      ] += 1;

      countedFigures += 1;
    }
  );

  /*
   * Region sayısı çok az olduğu için
   * tek batch rahatlıkla yeterli.
   */
  const batch =
    writeBatch(db);

  regionsSnapshot.docs.forEach(
    (regionDocument) => {
      batch.update(
        regionDocument.ref,
        {
          figureCount:
            counts[
              regionDocument.id
            ] || 0,

          updatedAt:
            serverTimestamp(),
        }
      );
    }
  );

  await batch.commit();

  return {
    totalFigures:
      figuresSnapshot.size,

    countedFigures,

    skippedFigures,

    counts,
  };
}

/* =========================================================
   NORMALIZE REGION ID
========================================================= */

function normalizeRegionId(
  value
) {
  return String(
    value || ""
  )
    .trim()
    .toLowerCase()
    .replace(
      /[^a-z0-9]+/g,
      "-"
    )
    .replace(
      /^-+|-+$/g,
      ""
    );
}

/* =========================================================
   ERROR HELPER
========================================================= */

function createRegionError(
  code
) {
  const error =
    new Error(code);

  error.code = code;

  return error;
}