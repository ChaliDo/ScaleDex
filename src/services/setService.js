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
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";

export const PRODUCT_TYPES = {
  SET: "set",
  SINGLE: "single",
};

export const SET_EDITIONS = {
  STANDARD:
    "standard",

  PREMIUM_BANDAI:
    "premium_bandai",

  PREMIUM_BANDAI_POKEMON_CENTER:
    "premium_bandai_pokemon_center",
};

export const RELEASE_STATUSES = {
  UPCOMING:
    "upcoming",

  RELEASED:
    "released",

  CANCELLED:
    "cancelled",
};

export const SET_ERROR_CODES = {
  SET_NUMBER_REQUIRED:
    "SET_NUMBER_REQUIRED",

  REGION_REQUIRED:
    "REGION_REQUIRED",

  ENGLISH_NAME_REQUIRED:
    "ENGLISH_NAME_REQUIRED",

  JAPANESE_NAME_REQUIRED:
    "JAPANESE_NAME_REQUIRED",

  PRODUCT_TYPE_REQUIRED:
    "PRODUCT_TYPE_REQUIRED",

  INVALID_PRODUCT_TYPE:
    "INVALID_PRODUCT_TYPE",

  EDITION_REQUIRED:
    "EDITION_REQUIRED",

  INVALID_EDITION:
    "INVALID_EDITION",

  RELEASE_STATUS_REQUIRED:
    "RELEASE_STATUS_REQUIRED",

  INVALID_RELEASE_STATUS:
    "INVALID_RELEASE_STATUS",

  RELEASE_DATE_REQUIRED:
    "RELEASE_DATE_REQUIRED",

  BOX_IMAGE_REQUIRED:
    "BOX_IMAGE_REQUIRED",

  SET_ALREADY_EXISTS:
    "SET_ALREADY_EXISTS",

  SET_NOT_FOUND:
    "SET_NOT_FOUND",

  REGION_NOT_FOUND:
    "REGION_NOT_FOUND",
};

export async function createSet({
  setNumber,
  regionId,
  englishName,
  japaneseProductName,
  productType,
  edition,
  releaseStatus,
  releaseDate,
  rereleaseDates,
  boxImageFileName,
  boxImagePath,
  imageFile,

  imagePositionX,
  imagePositionY,
  imageScale,
}) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );

  const normalizedData =
    normalizeSetFormData({
      regionId,
      englishName,
      japaneseProductName,
      productType,
      edition,
      releaseStatus,
      releaseDate,
      rereleaseDates,
      boxImageFileName,
      imagePositionX,
      imagePositionY,
      imageScale,
    });

  validateSetData({
    setNumber:
      normalizedSetNumber,

    ...normalizedData,
  });

  const setReference =
    doc(
      db,
      "sets",
      normalizedSetNumber
    );

  const regionReference =
    doc(
      db,
      "regions",
      normalizedData.regionId
    );

  const resolvedImagePath = await resolveCatalogImage("boxes", normalizedData.boxImageFileName, boxImagePath, imageFile);

  await runTransaction(
    db,
    async (transaction) => {
      const setSnapshot =
        await transaction.get(
          setReference
        );

      if (
        setSnapshot.exists()
      ) {
        throw createSetError(
          SET_ERROR_CODES
            .SET_ALREADY_EXISTS
        );
      }

      const regionSnapshot =
        await transaction.get(
          regionReference
        );

      if (
        !regionSnapshot.exists()
      ) {
        throw createSetError(
          SET_ERROR_CODES
            .REGION_NOT_FOUND
        );
      }

      const regionData =
        regionSnapshot.data();

      const currentSetCount =
        Number(
          regionData.setCount || 0
        );

      transaction.set(
        setReference,
        {
          setNumber:
            normalizedSetNumber,

          ...normalizedData,

          boxImagePath:
            resolvedImagePath,

          figureCount: 0,

          createdAt:
            serverTimestamp(),

          updatedAt:
            serverTimestamp(),
        }
      );

      transaction.update(
        regionReference,
        {
          setCount:
            currentSetCount + 1,

          updatedAt:
            serverTimestamp(),
        }
      );
    }
  );

  return normalizedSetNumber;
}

export async function updateSet({
  setNumber,
  regionId,
  englishName,
  japaneseProductName,
  productType,
  edition,
  releaseStatus,
  releaseDate,
  rereleaseDates,
  boxImageFileName,
  boxImagePath,
  imageFile,

  imagePositionX,
  imagePositionY,
  imageScale,
}) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );

  const normalizedData =
    normalizeSetFormData({
      regionId,
      englishName,
      japaneseProductName,
      productType,
      edition,
      releaseStatus,
      releaseDate,
      rereleaseDates,
      boxImageFileName,
      imagePositionX,
      imagePositionY,
      imageScale,
    });

  validateSetData({
    setNumber:
      normalizedSetNumber,

    ...normalizedData,
  });

  const setReference =
    doc(
      db,
      "sets",
      normalizedSetNumber
    );

  const resolvedImagePath = await resolveCatalogImage("boxes", normalizedData.boxImageFileName, boxImagePath, imageFile);

  await runTransaction(
    db,
    async (transaction) => {
      const setSnapshot =
        await transaction.get(
          setReference
        );

      if (
        !setSnapshot.exists()
      ) {
        throw createSetError(
          SET_ERROR_CODES
            .SET_NOT_FOUND
        );
      }

      const currentSetData =
        setSnapshot.data();

      const previousRegionId =
        currentSetData.regionId;

      const nextRegionId =
        normalizedData.regionId;

      const nextRegionReference =
        doc(
          db,
          "regions",
          nextRegionId
        );

      const nextRegionSnapshot =
        await transaction.get(
          nextRegionReference
        );

      if (
        !nextRegionSnapshot.exists()
      ) {
        throw createSetError(
          SET_ERROR_CODES
            .REGION_NOT_FOUND
        );
      }

      if (
        previousRegionId &&
        previousRegionId !==
          nextRegionId
      ) {
        const previousRegionReference =
          doc(
            db,
            "regions",
            previousRegionId
          );

        const previousRegionSnapshot =
          await transaction.get(
            previousRegionReference
          );

        const setFigureCount =
          Number(
            currentSetData
              .figureCount || 0
          );

        if (
          previousRegionSnapshot.exists()
        ) {
          const previousRegionData =
            previousRegionSnapshot.data();

          const previousSetCount =
            Number(
              previousRegionData
                .setCount || 0
            );

          const previousFigureCount =
            Number(
              previousRegionData
                .figureCount || 0
            );

          transaction.update(
            previousRegionReference,
            {
              setCount:
                Math.max(
                  0,
                  previousSetCount - 1
                ),

              figureCount:
                Math.max(
                  0,
                  previousFigureCount -
                    setFigureCount
                ),

              updatedAt:
                serverTimestamp(),
            }
          );
        }

        const nextRegionData =
          nextRegionSnapshot.data();

        const nextSetCount =
          Number(
            nextRegionData
              .setCount || 0
          );

        const nextFigureCount =
          Number(
            nextRegionData
              .figureCount || 0
          );

        transaction.update(
          nextRegionReference,
          {
            setCount:
              nextSetCount + 1,

            figureCount:
              nextFigureCount +
              setFigureCount,

            updatedAt:
              serverTimestamp(),
          }
        );
      }

      transaction.update(
        setReference,
        {
          ...normalizedData,

          boxImagePath:
            resolvedImagePath,

          updatedAt:
            serverTimestamp(),
        }
      );
    }
  );

  return normalizedSetNumber;
}

export async function getSets() {
  const setsReference =
    collection(
      db,
      "sets"
    );

  const setsQuery =
    query(
      setsReference,
      orderBy(
        "setNumber",
        "asc"
      )
    );

  const snapshot =
    await getDocs(
      setsQuery
    );

  return snapshot.docs.map(
    (setDocument) =>
      normalizeSet({
        id:
          setDocument.id,

        ...setDocument.data(),
      })
  );
}

export async function getSetByNumber(
  setNumber
) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );

  if (!normalizedSetNumber) {
    return null;
  }

  const setReference =
    doc(
      db,
      "sets",
      normalizedSetNumber
    );

  const snapshot =
    await getDoc(
      setReference
    );

  if (!snapshot.exists()) {
    return null;
  }

  return normalizeSet({
    id:
      snapshot.id,

    ...snapshot.data(),
  });
}

function normalizeSetFormData({
  regionId,
  englishName,
  japaneseProductName,
  productType,
  edition,
  releaseStatus,
  releaseDate,
  rereleaseDates,
  boxImageFileName,

  imagePositionX,
  imagePositionY,
  imageScale,
}) {
  return {
    regionId:
      String(regionId || "")
        .trim()
        .toLowerCase(),

    englishName:
      String(
        englishName || ""
      ).trim(),

    japaneseProductName:
      String(
        japaneseProductName || ""
      ).trim(),

    productType:
      String(
        productType ||
          PRODUCT_TYPES.SET
      )
        .trim()
        .toLowerCase(),

    edition:
      String(
        edition ||
          SET_EDITIONS.STANDARD
      )
        .trim()
        .toLowerCase(),

    releaseStatus:
      String(
        releaseStatus ||
          RELEASE_STATUSES.RELEASED
      )
        .trim()
        .toLowerCase(),

    releaseDate:
      String(
        releaseDate || ""
      ).trim(),

    rereleaseDates:
      normalizeRereleaseDates(
        rereleaseDates
      ),

    boxImageFileName:
      String(
        boxImageFileName || ""
      ).trim(),

    imagePositionX:
      normalizeImagePosition(
        imagePositionX
      ),

    imagePositionY:
      normalizeImagePosition(
        imagePositionY
      ),

    imageScale:
      normalizeImageScale(
        imageScale
      ),
  };
}

function normalizeSet(
  setData
) {
  const setNumber =
    normalizeSetNumber(
      setData?.setNumber ||
      setData?.id
    );

  return {
    ...setData,

    id:
      setNumber ||
      String(
        setData?.id ||
        ""
      ).trim(),

    setNumber,

    productType:
      setData.productType ||
      PRODUCT_TYPES.SET,

    edition:
      setData.edition ||
      SET_EDITIONS.STANDARD,

    releaseStatus:
      normalizeReleaseStatus(
        setData.releaseStatus
      ),

    rereleaseDates:
      Array.isArray(
        setData.rereleaseDates
      )
        ? setData.rereleaseDates
        : [],

    imagePositionX:
      normalizeImagePosition(
        setData.imagePositionX
      ),

    imagePositionY:
      normalizeImagePosition(
        setData.imagePositionY
      ),

    imageScale:
      normalizeImageScale(
        setData.imageScale
      ),
  };
}

function normalizeReleaseStatus(
  value
) {
  const normalizedValue =
    String(
      value ||
        RELEASE_STATUSES.RELEASED
    )
      .trim()
      .toLowerCase();

  if (
    Object.values(
      RELEASE_STATUSES
    ).includes(
      normalizedValue
    )
  ) {
    return normalizedValue;
  }

  return RELEASE_STATUSES.RELEASED;
}

function normalizeSetNumber(
  value
) {
  const numericPart =
    String(value || "")
      .replace(/\D/g, "");

  if (!numericPart) {
    return "";
  }

  return numericPart.padStart(
    3,
    "0"
  );
}

function normalizeRereleaseDates(
  values
) {
  if (!Array.isArray(values)) {
    return [];
  }

  return [
    ...new Set(
      values
        .map((value) =>
          String(value || "")
            .trim()
        )
        .filter(Boolean)
    ),
  ].sort();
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

function validateSetData({
  setNumber,
  regionId,
  englishName,
  japaneseProductName,
  productType,
  edition,
  releaseStatus,
  releaseDate,
  boxImageFileName,
}) {
  if (!setNumber) {
    throw createSetError(
      SET_ERROR_CODES
        .SET_NUMBER_REQUIRED
    );
  }

  if (!regionId) {
    throw createSetError(
      SET_ERROR_CODES
        .REGION_REQUIRED
    );
  }

  if (!englishName) {
    throw createSetError(
      SET_ERROR_CODES
        .ENGLISH_NAME_REQUIRED
    );
  }

  if (!japaneseProductName) {
    throw createSetError(
      SET_ERROR_CODES
        .JAPANESE_NAME_REQUIRED
    );
  }

  if (!productType) {
    throw createSetError(
      SET_ERROR_CODES
        .PRODUCT_TYPE_REQUIRED
    );
  }

  if (
    !Object.values(
      PRODUCT_TYPES
    ).includes(
      productType
    )
  ) {
    throw createSetError(
      SET_ERROR_CODES
        .INVALID_PRODUCT_TYPE
    );
  }

  if (!edition) {
    throw createSetError(
      SET_ERROR_CODES
        .EDITION_REQUIRED
    );
  }

  if (
    !Object.values(
      SET_EDITIONS
    ).includes(
      edition
    )
  ) {
    throw createSetError(
      SET_ERROR_CODES
        .INVALID_EDITION
    );
  }

  if (!releaseStatus) {
    throw createSetError(
      SET_ERROR_CODES
        .RELEASE_STATUS_REQUIRED
    );
  }

  if (
    !Object.values(
      RELEASE_STATUSES
    ).includes(
      releaseStatus
    )
  ) {
    throw createSetError(
      SET_ERROR_CODES
        .INVALID_RELEASE_STATUS
    );
  }

  if (!releaseDate) {
    throw createSetError(
      SET_ERROR_CODES
        .RELEASE_DATE_REQUIRED
    );
  }

  if (!boxImageFileName) {
    throw createSetError(
      SET_ERROR_CODES
        .BOX_IMAGE_REQUIRED
    );
  }
}

function createSetError(
  code
) {
  const error =
    new Error(code);

  error.code = code;

  return error;
}
