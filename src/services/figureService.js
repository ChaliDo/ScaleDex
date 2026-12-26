import { resolveCatalogImage } from "./catalogImageService";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";

export const FIGURE_KINDS = {
  POKEMON: "pokemon",
  TRAINER: "trainer",
  ACCESSORY: "accessory",
};

export const POKEMON_TYPES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
];

export const FIGURE_ERROR_CODES = {
  SET_REQUIRED:
    "SET_REQUIRED",

  FIGURE_NUMBER_REQUIRED:
    "FIGURE_NUMBER_REQUIRED",

  INVALID_FIGURE_NUMBER:
    "INVALID_FIGURE_NUMBER",

  ENGLISH_NAME_REQUIRED:
    "ENGLISH_NAME_REQUIRED",

  JAPANESE_NAME_REQUIRED:
    "JAPANESE_NAME_REQUIRED",

  IMAGE_FILE_NAME_REQUIRED:
    "IMAGE_FILE_NAME_REQUIRED",

  FIGURE_ALREADY_EXISTS:
    "FIGURE_ALREADY_EXISTS",

  FIGURE_NOT_FOUND:
    "FIGURE_NOT_FOUND",

  SET_NOT_FOUND:
    "SET_NOT_FOUND",

  REGION_NOT_FOUND:
    "REGION_NOT_FOUND",

  INVALID_FIGURE_KIND:
    "INVALID_FIGURE_KIND",

  ORIGIN_REGION_REQUIRED:
    "ORIGIN_REGION_REQUIRED",

  INVALID_ORIGIN_REGION:
    "INVALID_ORIGIN_REGION",

  INVALID_DEX_NUMBER:
    "INVALID_DEX_NUMBER",

  INVALID_HEIGHT:
    "INVALID_HEIGHT",

  INVALID_WEIGHT:
    "INVALID_WEIGHT",
};

/* =========================================================
   CREATE FIGURE
========================================================= */

export async function createFigure({
  setNumber,
  figureNumber,
  englishName,
  japaneseProductName,
  imageFileName,
  imagePath,
  imageFile,
}) {
  const normalizedSetNumber =
    normalizeNumber(
      setNumber,
      3
    );

  const normalizedFigureNumber =
    normalizeFigureNumber(
      figureNumber
    );

  const normalizedEnglishName =
    normalizeRequiredText(
      englishName
    );

  const normalizedJapaneseName =
    normalizeRequiredText(
      japaneseProductName
    );

  const normalizedImageFileName =
    normalizeRequiredText(
      imageFileName
    );

  validateNewFigure({
    setNumber:
      normalizedSetNumber,

    figureNumber:
      normalizedFigureNumber,

    englishName:
      normalizedEnglishName,

    japaneseProductName:
      normalizedJapaneseName,

    imageFileName:
      normalizedImageFileName,
  });

  const figureId =
    `${normalizedSetNumber}-${normalizedFigureNumber}`;

  const figureReference =
    doc(
      db,
      "figures",
      figureId
    );

  const setReference =
    doc(
      db,
      "sets",
      normalizedSetNumber
    );

  const resolvedImagePath = await resolveCatalogImage("figures", normalizedImageFileName, imagePath, imageFile);

  await runTransaction(
    db,
    async (transaction) => {
      const figureSnapshot =
        await transaction.get(
          figureReference
        );

      if (
        figureSnapshot.exists()
      ) {
        throw createFigureError(
          FIGURE_ERROR_CODES
            .FIGURE_ALREADY_EXISTS
        );
      }

      const setSnapshot =
        await transaction.get(
          setReference
        );

      if (
        !setSnapshot.exists()
      ) {
        throw createFigureError(
          FIGURE_ERROR_CODES
            .SET_NOT_FOUND
        );
      }

      const setData =
        setSnapshot.data();

      const regionId =
        setData.regionId;

      const regionReference =
        doc(
          db,
          "regions",
          regionId
        );

      const regionSnapshot =
        await transaction.get(
          regionReference
        );

      if (
        !regionSnapshot.exists()
      ) {
        throw createFigureError(
          FIGURE_ERROR_CODES
            .REGION_NOT_FOUND
        );
      }

      const currentSetFigureCount =
        Number(
          setData.figureCount || 0
        );

      const regionData =
        regionSnapshot.data();

      const currentRegionFigureCount =
        Number(
          regionData.figureCount || 0
        );

      transaction.set(
        figureReference,
        {
          id:
            figureId,

          figureNumber:
            normalizedFigureNumber,

          setNumber:
            normalizedSetNumber,

          regionId,

          figureKind:
            FIGURE_KINDS.POKEMON,

          originRegion:
            null,

          englishName:
            normalizedEnglishName,

          japaneseProductName:
            normalizedJapaneseName,

          imageFileName:
            normalizedImageFileName,

          imagePath:
            resolvedImagePath,

          imagePositionX:
            50,

          imagePositionY:
            50,

          imageScale:
            1,

          nationalDexNumber:
            null,

          types: [],

          heightM:
            null,

          weightKg:
            null,

          detailsCompleted:
            false,

          createdAt:
            serverTimestamp(),

          updatedAt:
            serverTimestamp(),
        }
      );

      transaction.update(
        setReference,
        {
          figureCount:
            currentSetFigureCount + 1,

          updatedAt:
            serverTimestamp(),
        }
      );

      transaction.update(
        regionReference,
        {
          figureCount:
            currentRegionFigureCount + 1,

          updatedAt:
            serverTimestamp(),
        }
      );
    }
  );

  return figureId;
}

/* =========================================================
   CHANGE FIGURE NUMBER / DOCUMENT ID
========================================================= */

export async function changeFigureNumber({
  figureId,
  figureNumber,
}) {
  const normalizedOldFigureId =
    String(
      figureId || ""
    ).trim();

  if (!normalizedOldFigureId) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .FIGURE_NOT_FOUND
    );
  }

  const normalizedFigureNumber =
    normalizeFigureNumber(
      figureNumber
    );

  if (!normalizedFigureNumber) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .FIGURE_NUMBER_REQUIRED
    );
  }

  const oldFigureReference =
    doc(
      db,
      "figures",
      normalizedOldFigureId
    );

  const oldFigureSnapshot =
    await getDoc(
      oldFigureReference
    );

  if (
    !oldFigureSnapshot.exists()
  ) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .FIGURE_NOT_FOUND
    );
  }

  const oldFigureData =
    oldFigureSnapshot.data();

  const normalizedSetNumber =
    normalizeNumber(
      oldFigureData.setNumber ||
        normalizedOldFigureId
          .split("-")[0],
      3
    );

  if (!normalizedSetNumber) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .SET_REQUIRED
    );
  }

  const newFigureId =
    `${normalizedSetNumber}-${normalizedFigureNumber}`;

  if (
    newFigureId ===
    normalizedOldFigureId
  ) {
    return newFigureId;
  }

  const newFigureReference =
    doc(
      db,
      "figures",
      newFigureId
    );

  const newFigureSnapshot =
    await getDoc(
      newFigureReference
    );

  if (
    newFigureSnapshot.exists()
  ) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .FIGURE_ALREADY_EXISTS
    );
  }

  const packagesReference =
    collection(
      db,
      "sets",
      normalizedSetNumber,
      "packages"
    );

  const packageSnapshot =
    await getDocs(
      packagesReference
    );

  const batch =
    writeBatch(db);

  /*
   * Yeni figure document oluşturulur.
   * createdAt korunur.
   */
  batch.set(
    newFigureReference,
    {
      ...oldFigureData,

      id:
        newFigureId,

      setNumber:
        normalizedSetNumber,

      figureNumber:
        normalizedFigureNumber,

      updatedAt:
        serverTimestamp(),
    }
  );

  /*
   * Set içindeki bütün paketlerde eski figure ID aranır.
   * Hem fixed paket figureIds,
   * hem variant figureIds güncellenir.
   */
  packageSnapshot.docs.forEach(
    (packageDocument) => {
      const packageData =
        packageDocument.data();

      const currentFigureIds =
        Array.isArray(
          packageData.figureIds
        )
          ? packageData.figureIds
          : [];

      const currentVariants =
        Array.isArray(
          packageData.variants
        )
          ? packageData.variants
          : [];

      const fixedReplacement =
        replaceFigureIdInArray(
          currentFigureIds,
          normalizedOldFigureId,
          newFigureId
        );

      const variantReplacement =
        replaceFigureIdInVariants(
          currentVariants,
          normalizedOldFigureId,
          newFigureId
        );

      if (
        !fixedReplacement.changed &&
        !variantReplacement.changed
      ) {
        return;
      }

      batch.update(
        packageDocument.ref,
        {
          figureIds:
            fixedReplacement.values,

          variants:
            variantReplacement.variants,

          updatedAt:
            serverTimestamp(),
        }
      );
    }
  );

  /*
   * Her şey aynı batch içinde.
   * Yeni document + paket referansları başarılı olursa
   * eski figure silinir.
   */
  batch.delete(
    oldFigureReference
  );

  await batch.commit();

  return newFigureId;
}

/* =========================================================
   UPDATE FIGURE DETAILS
========================================================= */

export async function updateFigureDetails({
  figureId,
  englishName,
  japaneseProductName,
  imageFileName,
  imagePath,
  imageFile,
  figureKind,
  originRegion,
  imagePositionX,
  imagePositionY,
  imageScale,
  nationalDexNumber,
  primaryType,
  secondaryType,
  heightM,
  weightKg,
}) {
  const normalizedFigureId =
    String(
      figureId || ""
    ).trim();

  if (!normalizedFigureId) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .FIGURE_NOT_FOUND
    );
  }

  const normalizedEnglishName =
    normalizeRequiredText(
      englishName
    );

  const normalizedJapaneseName =
    normalizeRequiredText(
      japaneseProductName
    );

  const normalizedImageFileName =
    normalizeRequiredText(
      imageFileName
    );

  if (!normalizedEnglishName) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .ENGLISH_NAME_REQUIRED
    );
  }

  if (!normalizedJapaneseName) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .JAPANESE_NAME_REQUIRED
    );
  }

  if (!normalizedImageFileName) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .IMAGE_FILE_NAME_REQUIRED
    );
  }

  const normalizedFigureKind =
    normalizeFigureKind(
      figureKind
    );

  const usesOriginRegion =
    normalizedFigureKind ===
      FIGURE_KINDS.POKEMON ||
    normalizedFigureKind ===
      FIGURE_KINDS.TRAINER;

  const normalizedOriginRegion =
    usesOriginRegion
      ? normalizeOriginRegion(
          originRegion
        )
      : null;

  if (
    usesOriginRegion &&
    !normalizedOriginRegion
  ) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .ORIGIN_REGION_REQUIRED
    );
  }

  if (
    usesOriginRegion
  ) {
    const originRegionReference =
      doc(
        db,
        "regions",
        normalizedOriginRegion
      );

    const originRegionSnapshot =
      await getDoc(
        originRegionReference
      );

    if (
      !originRegionSnapshot.exists()
    ) {
      throw createFigureError(
        FIGURE_ERROR_CODES
          .INVALID_ORIGIN_REGION
      );
    }
  }

  const normalizedImagePositionX =
    normalizeImagePosition(
      imagePositionX
    );

  const normalizedImagePositionY =
    normalizeImagePosition(
      imagePositionY
    );

  const normalizedImageScale =
    normalizeImageScale(
      imageScale
    );

  const figureReference =
    doc(
      db,
      "figures",
      normalizedFigureId
    );

  const figureSnapshot =
    await getDoc(
      figureReference
    );

  if (
    !figureSnapshot.exists()
  ) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .FIGURE_NOT_FOUND
    );
  }

  const resolvedImagePath = await resolveCatalogImage("figures", normalizedImageFileName, imagePath, imageFile);

  const baseUpdate = {
    englishName:
      normalizedEnglishName,

    japaneseProductName:
      normalizedJapaneseName,

    imageFileName:
      normalizedImageFileName,

    imagePath:
      resolvedImagePath,

    imagePositionX:
      normalizedImagePositionX,

    imagePositionY:
      normalizedImagePositionY,

    imageScale:
      normalizedImageScale,

    figureKind:
      normalizedFigureKind,

    originRegion:
      normalizedOriginRegion,

    updatedAt:
      serverTimestamp(),
  };

  if (
    normalizedFigureKind ===
    FIGURE_KINDS.POKEMON
  ) {
    const normalizedDexNumber =
      normalizeOptionalNumber(
        nationalDexNumber
      );

    const normalizedHeight =
      normalizeOptionalDecimal(
        heightM,
        FIGURE_ERROR_CODES
          .INVALID_HEIGHT
      );

    const normalizedWeight =
      normalizeOptionalDecimal(
        weightKg,
        FIGURE_ERROR_CODES
          .INVALID_WEIGHT
      );

    if (
      normalizedDexNumber !== null &&
      (
        normalizedDexNumber < 1 ||
        !Number.isInteger(
          normalizedDexNumber
        )
      )
    ) {
      throw createFigureError(
        FIGURE_ERROR_CODES
          .INVALID_DEX_NUMBER
      );
    }

    const types =
      normalizeTypes({
        primaryType,
        secondaryType,
      });

    const detailsCompleted =
      Boolean(
        normalizedOriginRegion &&
        normalizedDexNumber !==
          null &&
        types.length > 0 &&
        normalizedHeight !==
          null &&
        normalizedWeight !==
          null
      );

    await updateDoc(
      figureReference,
      {
        ...baseUpdate,

        nationalDexNumber:
          normalizedDexNumber,

        types,

        heightM:
          normalizedHeight,

        weightKg:
          normalizedWeight,

        detailsCompleted,
      }
    );

    return;
  }

  if (
    normalizedFigureKind ===
    FIGURE_KINDS.TRAINER
  ) {
    await updateDoc(
      figureReference,
      {
        ...baseUpdate,

        nationalDexNumber:
          null,

        types: [],

        heightM:
          null,

        weightKg:
          null,

        detailsCompleted:
          Boolean(
            normalizedOriginRegion
          ),
      }
    );

    return;
  }

  await updateDoc(
    figureReference,
    {
      ...baseUpdate,

      originRegion:
        null,

      nationalDexNumber:
        null,

      types: [],

      heightM:
        null,

      weightKg:
        null,

      detailsCompleted:
        true,
    }
  );
}

/* =========================================================
   GET SINGLE FIGURE
========================================================= */

export async function getFigureById(
  figureId
) {
  const normalizedFigureId =
    String(
      figureId || ""
    ).trim();

  if (!normalizedFigureId) {
    return null;
  }

  const figureReference =
    doc(
      db,
      "figures",
      normalizedFigureId
    );

  const snapshot =
    await getDoc(
      figureReference
    );

  if (!snapshot.exists()) {
    return null;
  }

  return normalizeFigure({
    id:
      snapshot.id,

    ...snapshot.data(),
  });
}

/* =========================================================
   GET ALL FIGURES
========================================================= */

export async function getFigures() {
  const figuresReference =
    collection(
      db,
      "figures"
    );

  const figuresQuery =
    query(
      figuresReference,
      orderBy(
        "id",
        "asc"
      )
    );

  const snapshot =
    await getDocs(
      figuresQuery
    );

  return snapshot.docs.map(
    (figureDocument) =>
      normalizeFigure({
        id:
          figureDocument.id,

        ...figureDocument.data(),
      })
  );
}

/* =========================================================
   GET FIGURES BY SET
========================================================= */

export async function getFiguresBySet(
  setNumber
) {
  const normalizedSetNumber =
    normalizeNumber(
      setNumber,
      3
    );

  if (!normalizedSetNumber) {
    return [];
  }

  const figuresReference =
    collection(
      db,
      "figures"
    );

  const snapshot =
    await getDocs(
      figuresReference
    );

  const figures =
    snapshot.docs
      .map(
        (figureDocument) =>
          normalizeFigure({
            id:
              figureDocument.id,

            ...figureDocument.data(),
          })
      )
      .filter(
        (figure) => {
          const storedSetNumber =
            normalizeNumber(
              figure.setNumber,
              3
            );

          const idParts =
            String(
              figure.id || ""
            ).split("-");

          const idSetNumber =
            normalizeNumber(
              idParts[0],
              3
            );

          return (
            storedSetNumber ===
              normalizedSetNumber ||
            idSetNumber ===
              normalizedSetNumber
          );
        }
      );

  return figures.sort(
    (
      figureA,
      figureB
    ) => {
      const figureANumber =
        getFigureSortNumber(
          figureA
        );

      const figureBNumber =
        getFigureSortNumber(
          figureB
        );

      if (
        figureANumber !==
        figureBNumber
      ) {
        return (
          figureANumber -
          figureBNumber
        );
      }

      return String(
        figureA.id || ""
      ).localeCompare(
        String(
          figureB.id || ""
        )
      );
    }
  );
}

/* =========================================================
   PACKAGE REFERENCE HELPERS
========================================================= */

function replaceFigureIdInArray(
  values,
  oldFigureId,
  newFigureId
) {
  if (!Array.isArray(values)) {
    return {
      values: [],
      changed: false,
    };
  }

  let changed =
    false;

  const replacedValues =
    values.map(
      (value) => {
        const normalizedValue =
          String(
            value || ""
          ).trim();

        if (
          normalizedValue ===
          oldFigureId
        ) {
          changed =
            true;

          return newFigureId;
        }

        return normalizedValue;
      }
    );

  return {
    values: [
      ...new Set(
        replacedValues.filter(
          Boolean
        )
      ),
    ],

    changed,
  };
}

function replaceFigureIdInVariants(
  variants,
  oldFigureId,
  newFigureId
) {
  if (!Array.isArray(variants)) {
    return {
      variants: [],
      changed: false,
    };
  }

  let changed =
    false;

  const nextVariants =
    variants.map(
      (
        variant,
        index
      ) => {
        const replacement =
          replaceFigureIdInArray(
            variant?.figureIds,
            oldFigureId,
            newFigureId
          );

        if (
          replacement.changed
        ) {
          changed =
            true;
        }

        return {
          ...variant,

          id:
            String(
              variant?.id ||
              String.fromCharCode(
                65 + index
              )
            )
              .trim()
              .toUpperCase(),

          englishName:
            String(
              variant?.englishName ||
              ""
            ).trim(),

          japaneseName:
            String(
              variant?.japaneseName ||
              ""
            ).trim(),

          figureIds:
            replacement.values,
        };
      }
    );

  return {
    variants:
      nextVariants,

    changed,
  };
}

/* =========================================================
   SORTING
========================================================= */

function getFigureSortNumber(
  figure
) {
  const directNumber =
    Number(
      figure.figureNumber
    );

  if (
    Number.isFinite(
      directNumber
    )
  ) {
    return directNumber;
  }

  const idParts =
    String(
      figure.id || ""
    ).split("-");

  const idNumber =
    Number(
      idParts[1]
    );

  if (
    Number.isFinite(
      idNumber
    )
  ) {
    return idNumber;
  }

  return 0;
}

/* =========================================================
   NORMALIZE FIGURE
========================================================= */

function normalizeFigure(
  figure
) {
  return {
    ...figure,

    englishName:
      String(
        figure.englishName ||
        ""
      ).trim(),

    japaneseProductName:
      String(
        figure.japaneseProductName ||
        ""
      ).trim(),

    imageFileName:
      String(
        figure.imageFileName ||
        ""
      ).trim(),

    imagePath:
      figure.imagePath ||
      (
        figure.imageFileName
          ? `/images/figures/${figure.imageFileName}`
          : ""
      ),

    imagePositionX:
      normalizeImagePosition(
        figure.imagePositionX
      ),

    imagePositionY:
      normalizeImagePosition(
        figure.imagePositionY
      ),

    imageScale:
      normalizeImageScale(
        figure.imageScale
      ),

    figureKind:
      figure.figureKind ||
      FIGURE_KINDS.POKEMON,

    originRegion:
      figure.originRegion ||
      null,

    nationalDexNumber:
      figure.nationalDexNumber ??
      null,

    types:
      Array.isArray(
        figure.types
      )
        ? figure.types
        : [],

    heightM:
      figure.heightM ??
      null,

    weightKg:
      figure.weightKg ??
      null,

    detailsCompleted:
      figure.detailsCompleted ===
      true,
  };
}

/* =========================================================
   NORMALIZERS
========================================================= */

function normalizeFigureKind(
  value
) {
  const normalizedValue =
    String(
      value || ""
    )
      .trim()
      .toLowerCase();

  if (
    !Object.values(
      FIGURE_KINDS
    ).includes(
      normalizedValue
    )
  ) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .INVALID_FIGURE_KIND
    );
  }

  return normalizedValue;
}

function normalizeOriginRegion(
  value
) {
  return String(
    value || ""
  )
    .trim()
    .toLowerCase();
}

function normalizeTypes({
  primaryType,
  secondaryType,
}) {
  const types = [
    String(
      primaryType || ""
    )
      .trim()
      .toLowerCase(),

    String(
      secondaryType || ""
    )
      .trim()
      .toLowerCase(),
  ].filter(Boolean);

  const uniqueTypes = [
    ...new Set(types),
  ];

  return uniqueTypes.filter(
    (type) =>
      POKEMON_TYPES.includes(
        type
      )
  );
}

function normalizeOptionalNumber(
  value
) {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return null;
  }

  const numberValue =
    Number(value);

  if (
    Number.isNaN(
      numberValue
    )
  ) {
    return null;
  }

  return numberValue;
}

function normalizeOptionalDecimal(
  value,
  errorCode
) {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return null;
  }

  const normalizedValue =
    String(value)
      .replace(",", ".")
      .trim();

  const numberValue =
    Number(
      normalizedValue
    );

  if (
    Number.isNaN(
      numberValue
    ) ||
    numberValue < 0
  ) {
    throw createFigureError(
      errorCode
    );
  }

  return numberValue;
}

function normalizeImagePosition(
  value
) {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return 50;
  }

  const numberValue =
    Number(value);

  if (
    Number.isNaN(
      numberValue
    )
  ) {
    return 50;
  }

  return Math.min(
    100,
    Math.max(
      0,
      numberValue
    )
  );
}

function normalizeImageScale(
  value
) {
  if (
    value === "" ||
    value === null ||
    value === undefined
  ) {
    return 1;
  }

  const numberValue =
    Number(value);

  if (
    Number.isNaN(
      numberValue
    )
  ) {
    return 1;
  }

  return Math.min(
    2,
    Math.max(
      0.5,
      numberValue
    )
  );
}

function normalizeRequiredText(
  value
) {
  return String(
    value || ""
  ).trim();
}

function normalizeFigureNumber(
  value
) {
  const numericPart =
    String(
      value || ""
    )
      .replace(/\D/g, "")
      .trim();

  if (!numericPart) {
    return "";
  }

  const numberValue =
    Number(
      numericPart
    );

  if (
    !Number.isInteger(
      numberValue
    ) ||
    numberValue < 1 ||
    numberValue > 99
  ) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .INVALID_FIGURE_NUMBER
    );
  }

  return String(
    numberValue
  ).padStart(
    2,
    "0"
  );
}

function normalizeNumber(
  value,
  length
) {
  const numericPart =
    String(value || "")
      .replace(/\D/g, "");

  if (!numericPart) {
    return "";
  }

  return numericPart.padStart(
    length,
    "0"
  );
}

/* =========================================================
   VALIDATION
========================================================= */

function validateNewFigure({
  setNumber,
  figureNumber,
  englishName,
  japaneseProductName,
  imageFileName,
}) {
  if (!setNumber) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .SET_REQUIRED
    );
  }

  if (!figureNumber) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .FIGURE_NUMBER_REQUIRED
    );
  }

  if (!englishName) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .ENGLISH_NAME_REQUIRED
    );
  }

  if (!japaneseProductName) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .JAPANESE_NAME_REQUIRED
    );
  }

  if (!imageFileName) {
    throw createFigureError(
      FIGURE_ERROR_CODES
        .IMAGE_FILE_NAME_REQUIRED
    );
  }
}

function createFigureError(
  code
) {
  const error =
    new Error(code);

  error.code = code;

  return error;
}
