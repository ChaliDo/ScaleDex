import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firebase";

import {
  getCollectionSnapshot,
  saveCollectionSnapshot,
} from "./offlineCacheService";


export const COLLECTION_ITEM_TYPES = {
  SET:
    "set",

  PACKAGE:
    "package",

  FIGURE:
    "figure",
};


/* =========================================================
   REALTIME + OFFLINE COLLECTION
========================================================= */

export function subscribeToCollection(
  userId,
  onChange,
  onError
) {
  const uid =
    normalizeId(
      userId
    );


  if (!uid) {
    onChange?.(
      createEmptyCollectionResult()
    );

    return () => {};
  }


  let active =
    true;


  loadOfflineCollection(
    uid,
    onChange
  );


  const collectionRef =
    collection(
      db,
      "users",
      uid,
      "collection"
    );


  const unsubscribe =
    onSnapshot(
      collectionRef,

      {
        includeMetadataChanges:
          true,
      },

      async (
        snapshot
      ) => {
        if (!active) {
          return;
        }


        const collectionData =
          parseCollectionSnapshot(
            snapshot
          );


        const fromCache =
          snapshot.metadata
            .fromCache ===
          true;


        let savedAt =
          Date.now();


        if (!fromCache) {
          try {
            const savedRecord =
              await saveCollectionSnapshot(
                uid,
                collectionData
              );


            savedAt =
              savedRecord?.savedAt ||
              Date.now();

          } catch (
            error
          ) {
            console.warn(
              "Collection offline snapshot could not be saved:",
              error
            );
          }

        } else {
          try {
            const cachedRecord =
              await getCollectionSnapshot(
                uid
              );


            savedAt =
              cachedRecord?.savedAt ||
              Date.now();

          } catch {
            // Firestore cache verisi kullanılabilir.
          }
        }


        if (!active) {
          return;
        }


        onChange?.({
          ...collectionData,

          source:
            fromCache
              ? "firestore-cache"
              : "server",

          fromCache,

          lastSyncedAt:
            savedAt,
        });
      },

      async (
        error
      ) => {
        console.error(
          "Collection subscription failed:",
          error
        );


        try {
          const offlineRecord =
            await getCollectionSnapshot(
              uid
            );


          if (
            active &&
            offlineRecord?.data
          ) {
            onChange?.({
              ...normalizeCollectionData(
                offlineRecord.data
              ),

              source:
                "offline-snapshot",

              fromCache:
                true,

              lastSyncedAt:
                offlineRecord.savedAt ||
                null,
            });


            return;
          }

        } catch (
          offlineError
        ) {
          console.error(
            "Offline collection fallback failed:",
            offlineError
          );
        }


        if (active) {
          onError?.(
            error
          );
        }
      }
    );


  return () => {
    active =
      false;

    unsubscribe();
  };
}


/* =========================================================
   LOAD OFFLINE FIRST
========================================================= */

async function loadOfflineCollection(
  uid,
  onChange
) {
  try {
    const offlineRecord =
      await getCollectionSnapshot(
        uid
      );


    if (
      !offlineRecord?.data
    ) {
      return;
    }


    onChange?.({
      ...normalizeCollectionData(
        offlineRecord.data
      ),

      source:
        "offline-snapshot",

      fromCache:
        true,

      lastSyncedAt:
        offlineRecord.savedAt ||
        null,
    });

  } catch (
    error
  ) {
    console.warn(
      "Offline collection could not be loaded:",
      error
    );
  }
}


/* =========================================================
   FIRESTORE SNAPSHOT PARSER
========================================================= */

function parseCollectionSnapshot(
  snapshot
) {
  const result =
    createEmptyCollection();


  snapshot.docs.forEach(
    (
      document
    ) => {
      const data =
        document.data();


      /* ===================================================
         CURRENT FORMAT

         {
           itemType: "figure",
           itemId: "046-05",
           quantity: 3
         }
      =================================================== */

      if (
        data.itemType &&
        data.itemId
      ) {
        const type =
          normalizeType(
            data.itemType
          );


        const id =
          normalizeItemId(
            type,
            data.itemId
          );


        const quantity =
          normalizeQuantity(
            data.quantity,
            1
          );


        pushItem(
          result,
          type,
          id,
          quantity
        );


        return;
      }


      /* ===================================================
         LEGACY FORMATS

         Eski kayıtlarda quantity olmadığı için her item 1
         kabul edilir.
      =================================================== */

      if (
        data.figureId
      ) {
        pushItem(
          result,
          COLLECTION_ITEM_TYPES.FIGURE,
          data.figureId,
          1
        );
      }


      if (
        data.setId
      ) {
        pushItem(
          result,
          COLLECTION_ITEM_TYPES.SET,
          data.setId,
          1
        );
      }


      if (
        data.setNumber
      ) {
        pushItem(
          result,
          COLLECTION_ITEM_TYPES.SET,
          data.setNumber,
          1
        );
      }


      if (
        data.packageId
      ) {
        pushItem(
          result,
          COLLECTION_ITEM_TYPES.PACKAGE,
          data.packageId,
          1
        );
      }


      if (
        Array.isArray(
          data.figureIds
        )
      ) {
        data.figureIds.forEach(
          (
            figureId
          ) => {
            pushItem(
              result,
              COLLECTION_ITEM_TYPES.FIGURE,
              figureId,
              1
            );
          }
        );
      }


      if (
        Array.isArray(
          data.setIds
        )
      ) {
        data.setIds.forEach(
          (
            setId
          ) => {
            pushItem(
              result,
              COLLECTION_ITEM_TYPES.SET,
              setId,
              1
            );
          }
        );
      }
    }
  );


  return normalizeCollectionData(
    result
  );
}


/* =========================================================
   ADD
========================================================= */

export async function addCollectionItem({
  userId,
  itemType,
  itemId,
  quantity = 1,
}) {
  const uid =
    normalizeId(
      userId
    );


  const type =
    normalizeType(
      itemType
    );


  const id =
    normalizeItemId(
      type,
      itemId
    );


  const normalizedQuantity =
    normalizeQuantity(
      quantity,
      1
    );


  if (
    !uid ||
    !isValidItemType(
      type
    ) ||
    !id
  ) {
    throw new Error(
      "INVALID_COLLECTION_ITEM"
    );
  }


  const reference =
    doc(
      db,
      "users",
      uid,
      "collection",
      `${type}__${id}`
    );


  await setDoc(
    reference,

    {
      itemType:
        type,

      itemId:
        id,

      quantity:
        normalizedQuantity,

      createdAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },

    {
      merge:
        true,
    }
  );


  return {
    itemType:
      type,

    itemId:
      id,

    quantity:
      normalizedQuantity,
  };
}


/* =========================================================
   SET QUANTITY
========================================================= */

export async function setCollectionItemQuantity({
  userId,
  itemType,
  itemId,
  quantity,
}) {
  const uid =
    normalizeId(
      userId
    );


  const type =
    normalizeType(
      itemType
    );


  const id =
    normalizeItemId(
      type,
      itemId
    );


  const normalizedQuantity =
    normalizeQuantity(
      quantity,
      0
    );


  if (
    !uid ||
    !isValidItemType(
      type
    ) ||
    !id
  ) {
    throw new Error(
      "INVALID_COLLECTION_ITEM"
    );
  }


  /*
   * Quantity 0 ise item koleksiyondan tamamen kaldırılır.
   */
  if (
    normalizedQuantity <=
    0
  ) {
    await removeCollectionItem({
      userId:
        uid,

      itemType:
        type,

      itemId:
        id,
    });


    return {
      itemType:
        type,

      itemId:
        id,

      quantity:
        0,
    };
  }


  const reference =
    doc(
      db,
      "users",
      uid,
      "collection",
      `${type}__${id}`
    );


  await setDoc(
    reference,

    {
      itemType:
        type,

      itemId:
        id,

      quantity:
        normalizedQuantity,

      updatedAt:
        serverTimestamp(),
    },

    {
      merge:
        true,
    }
  );


  return {
    itemType:
      type,

    itemId:
      id,

    quantity:
      normalizedQuantity,
  };
}


/* =========================================================
   REMOVE
========================================================= */

export async function removeCollectionItem({
  userId,
  itemType,
  itemId,
}) {
  const uid =
    normalizeId(
      userId
    );


  const type =
    normalizeType(
      itemType
    );


  const id =
    normalizeItemId(
      type,
      itemId
    );


  if (
    !uid ||
    !isValidItemType(
      type
    ) ||
    !id
  ) {
    throw new Error(
      "INVALID_COLLECTION_ITEM"
    );
  }


  const reference =
    doc(
      db,
      "users",
      uid,
      "collection",
      `${type}__${id}`
    );


  await deleteDoc(
    reference
  );


  return {
    itemType:
      type,

    itemId:
      id,

    quantity:
      0,
  };
}


/* =========================================================
   OWNERSHIP
========================================================= */

export async function setCollectionItemOwned({
  userId,
  itemType,
  itemId,
  owned,
}) {
  if (owned) {
    return addCollectionItem({
      userId,
      itemType,
      itemId,

      quantity:
        1,
    });
  }


  return removeCollectionItem({
    userId,
    itemType,
    itemId,
  });
}


/* =========================================================
   FIGURE HELPERS
========================================================= */

export async function setFigureOwned(
  userOrOptions,
  figureIdArg,
  ownedArg
) {
  const options =
    normalizeOwnershipOptions(
      userOrOptions,
      {
        itemIdKey:
          "figureId",

        itemIdArg:
          figureIdArg,

        ownedArg,
      }
    );


  return setCollectionItemOwned({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.FIGURE,

    itemId:
      options.figureId,

    owned:
      options.owned,
  });
}


export async function setFigureQuantity(
  userOrOptions,
  figureIdArg,
  quantityArg
) {
  const options =
    normalizeQuantityOptions(
      userOrOptions,
      {
        itemIdKey:
          "figureId",

        itemIdArg:
          figureIdArg,

        quantityArg,
      }
    );


  return setCollectionItemQuantity({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.FIGURE,

    itemId:
      options.figureId,

    quantity:
      options.quantity,
  });
}


/* =========================================================
   SET HELPERS
========================================================= */

export async function setSetOwned(
  userOrOptions,
  setIdArg,
  ownedArg
) {
  const options =
    normalizeOwnershipOptions(
      userOrOptions,
      {
        itemIdKey:
          "setId",

        itemIdArg:
          setIdArg,

        ownedArg,
      }
    );


  const rawSetId =
    options.setId ??
    options.setNumber;


  return setCollectionItemOwned({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.SET,

    itemId:
      rawSetId,

    owned:
      options.owned,
  });
}


export async function setSetQuantity(
  userOrOptions,
  setIdArg,
  quantityArg
) {
  const options =
    normalizeQuantityOptions(
      userOrOptions,
      {
        itemIdKey:
          "setId",

        itemIdArg:
          setIdArg,

        quantityArg,
      }
    );


  const rawSetId =
    options.setId ??
    options.setNumber;


  return setCollectionItemQuantity({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.SET,

    itemId:
      rawSetId,

    quantity:
      options.quantity,
  });
}


/* =========================================================
   PACKAGE HELPERS
========================================================= */

export async function setPackageOwned(
  userOrOptions,
  packageIdArg,
  ownedArg
) {
  const options =
    normalizeOwnershipOptions(
      userOrOptions,
      {
        itemIdKey:
          "packageId",

        itemIdArg:
          packageIdArg,

        ownedArg,
      }
    );


  return setCollectionItemOwned({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.PACKAGE,

    itemId:
      options.packageId,

    owned:
      options.owned,
  });
}


export async function setPackageQuantity(
  userOrOptions,
  packageIdArg,
  quantityArg
) {
  const options =
    normalizeQuantityOptions(
      userOrOptions,
      {
        itemIdKey:
          "packageId",

        itemIdArg:
          packageIdArg,

        quantityArg,
      }
    );


  return setCollectionItemQuantity({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES.PACKAGE,

    itemId:
      options.packageId,

    quantity:
      options.quantity,
  });
}


/* =========================================================
   EMPTY COLLECTION
========================================================= */

export function createEmptyCollection() {
  return {
    ownedFigureIds:
      [],

    ownedSetIds:
      [],

    ownedPackageIds:
      [],


    figureQuantities:
      {},

    setQuantities:
      {},

    packageQuantities:
      {},
  };
}


export function createEmptyCollectionResult() {
  return {
    ...createEmptyCollection(),

    source:
      "empty",

    fromCache:
      false,

    lastSyncedAt:
      null,
  };
}


/* =========================================================
   NORMALIZE COLLECTION
========================================================= */

function normalizeCollectionData(
  data
) {
  const figureQuantities =
    normalizeQuantityMap(
      data?.figureQuantities,
      COLLECTION_ITEM_TYPES.FIGURE
    );


  const setQuantities =
    normalizeQuantityMap(
      data?.setQuantities,
      COLLECTION_ITEM_TYPES.SET
    );


  const packageQuantities =
    normalizeQuantityMap(
      data?.packageQuantities,
      COLLECTION_ITEM_TYPES.PACKAGE
    );


  /*
   * Eski offline snapshot'larda quantity map yoksa
   * owned ID listelerinden otomatik quantity: 1 üret.
   */
  (
    Array.isArray(
      data?.ownedFigureIds
    )
      ? data.ownedFigureIds
      : []
  ).forEach(
    (
      rawId
    ) => {
      const id =
        normalizeItemId(
          COLLECTION_ITEM_TYPES.FIGURE,
          rawId
        );


      if (
        id &&
        !figureQuantities[
          id
        ]
      ) {
        figureQuantities[
          id
        ] =
          1;
      }
    }
  );


  (
    Array.isArray(
      data?.ownedSetIds
    )
      ? data.ownedSetIds
      : []
  ).forEach(
    (
      rawId
    ) => {
      const id =
        normalizeItemId(
          COLLECTION_ITEM_TYPES.SET,
          rawId
        );


      if (
        id &&
        !setQuantities[
          id
        ]
      ) {
        setQuantities[
          id
        ] =
          1;
      }
    }
  );


  (
    Array.isArray(
      data?.ownedPackageIds
    )
      ? data.ownedPackageIds
      : []
  ).forEach(
    (
      rawId
    ) => {
      const id =
        normalizeItemId(
          COLLECTION_ITEM_TYPES.PACKAGE,
          rawId
        );


      if (
        id &&
        !packageQuantities[
          id
        ]
      ) {
        packageQuantities[
          id
        ] =
          1;
      }
    }
  );


  return {
    ownedFigureIds:
      Object.keys(
        figureQuantities
      ).filter(
        (
          id
        ) =>
          figureQuantities[
            id
          ] > 0
      ),

    ownedSetIds:
      Object.keys(
        setQuantities
      ).filter(
        (
          id
        ) =>
          setQuantities[
            id
          ] > 0
      ),

    ownedPackageIds:
      Object.keys(
        packageQuantities
      ).filter(
        (
          id
        ) =>
          packageQuantities[
            id
          ] > 0
      ),


    figureQuantities,

    setQuantities,

    packageQuantities,
  };
}


/* =========================================================
   PUSH ITEM
========================================================= */

function pushItem(
  result,
  type,
  rawId,
  quantity = 1
) {
  if (
    !isValidItemType(
      type
    )
  ) {
    return;
  }


  const id =
    normalizeItemId(
      type,
      rawId
    );


  if (!id) {
    return;
  }


  const normalizedQuantity =
    normalizeQuantity(
      quantity,
      1
    );


  if (
    normalizedQuantity <=
    0
  ) {
    return;
  }


  if (
    type ===
    COLLECTION_ITEM_TYPES.FIGURE
  ) {
    result
      .ownedFigureIds
      .push(
        id
      );


    result.figureQuantities[
      id
    ] =
      Math.max(
        Number(
          result.figureQuantities[
            id
          ] ||
          0
        ),
        normalizedQuantity
      );


    return;
  }


  if (
    type ===
    COLLECTION_ITEM_TYPES.SET
  ) {
    result
      .ownedSetIds
      .push(
        id
      );


    result.setQuantities[
      id
    ] =
      Math.max(
        Number(
          result.setQuantities[
            id
          ] ||
          0
        ),
        normalizedQuantity
      );


    return;
  }


  if (
    type ===
    COLLECTION_ITEM_TYPES.PACKAGE
  ) {
    result
      .ownedPackageIds
      .push(
        id
      );


    result.packageQuantities[
      id
    ] =
      Math.max(
        Number(
          result.packageQuantities[
            id
          ] ||
          0
        ),
        normalizedQuantity
      );
  }
}


/* =========================================================
   NORMALIZATION HELPERS
========================================================= */

function normalizeOwnershipOptions(
  userOrOptions,
  {
    itemIdKey,
    itemIdArg,
    ownedArg,
  }
) {
  if (
    typeof userOrOptions ===
      "object" &&
    userOrOptions !==
      null
  ) {
    return userOrOptions;
  }


  return {
    userId:
      userOrOptions,

    [
      itemIdKey
    ]:
      itemIdArg,

    owned:
      ownedArg,
  };
}


function normalizeQuantityOptions(
  userOrOptions,
  {
    itemIdKey,
    itemIdArg,
    quantityArg,
  }
) {
  if (
    typeof userOrOptions ===
      "object" &&
    userOrOptions !==
      null
  ) {
    return userOrOptions;
  }


  return {
    userId:
      userOrOptions,

    [
      itemIdKey
    ]:
      itemIdArg,

    quantity:
      quantityArg,
  };
}


function normalizeQuantityMap(
  rawMap,
  type
) {
  const result =
    {};


  if (
    !rawMap ||
    typeof rawMap !==
      "object" ||
    Array.isArray(
      rawMap
    )
  ) {
    return result;
  }


  Object.entries(
    rawMap
  ).forEach(
    ([
      rawId,
      rawQuantity,
    ]) => {
      const id =
        normalizeItemId(
          type,
          rawId
        );


      const quantity =
        normalizeQuantity(
          rawQuantity,
          0
        );


      if (
        id &&
        quantity > 0
      ) {
        result[
          id
        ] =
          quantity;
      }
    }
  );


  return result;
}


function normalizeQuantity(
  value,
  fallback = 1
) {
  const numeric =
    Number(
      value
    );


  if (
    !Number.isFinite(
      numeric
    )
  ) {
    return Math.max(
      Math.floor(
        Number(
          fallback
        ) ||
        0
      ),
      0
    );
  }


  return Math.max(
    Math.floor(
      numeric
    ),
    0
  );
}


function normalizeItemId(
  type,
  value
) {
  if (
    type ===
    COLLECTION_ITEM_TYPES.SET
  ) {
    return normalizeSet(
      value
    );
  }


  if (
    type ===
    COLLECTION_ITEM_TYPES.FIGURE ||
    type ===
    COLLECTION_ITEM_TYPES.PACKAGE
  ) {
    return normalizeId(
      value
    ).toUpperCase();
  }


  return "";
}


function isValidItemType(
  type
) {
  return (
    type ===
      COLLECTION_ITEM_TYPES.SET ||
    type ===
      COLLECTION_ITEM_TYPES.PACKAGE ||
    type ===
      COLLECTION_ITEM_TYPES.FIGURE
  );
}


function normalizeType(
  value
) {
  return String(
    value ||
    ""
  )
    .trim()
    .toLowerCase();
}


function normalizeId(
  value
) {
  return String(
    value ||
    ""
  ).trim();
}


function normalizeSet(
  value
) {
  const digits =
    String(
      value ||
      ""
    ).replace(
      /\D/g,
      ""
    );


  if (!digits) {
    return "";
  }


  return digits.padStart(
    3,
    "0"
  );
}