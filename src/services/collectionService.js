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
  SET: "set",
  PACKAGE: "package",
  FIGURE: "figure",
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


  /*
   * Firestore cevap vermeden önce cihazdaki son ScaleDex
   * snapshot'ını göster.
   */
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


        /*
         * Sadece server kaynaklı snapshot geldiğinde
         * "son senkronizasyon" zamanını yeniliyoruz.
         *
         * Cache snapshot geldiyse mevcut savedAt bilgisini
         * korumaya çalışıyoruz.
         */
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
            // Firestore cache verisi yine de kullanılabilir.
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


        /*
         * Firestore subscription hata verirse son ScaleDex
         * snapshot'ına geri düş.
         */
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
          normalizeId(
            data.itemId
          );


        pushItem(
          result,
          type,
          id
        );


        return;
      }


      /* ===================================================
         LEGACY FORMATS
      =================================================== */

      if (
        data.figureId
      ) {
        result
          .ownedFigureIds
          .push(
            normalizeId(
              data.figureId
            )
          );
      }


      if (
        data.setId
      ) {
        result
          .ownedSetIds
          .push(
            normalizeSet(
              data.setId
            )
          );
      }


      if (
        data.setNumber
      ) {
        result
          .ownedSetIds
          .push(
            normalizeSet(
              data.setNumber
            )
          );
      }


      if (
        data.packageId
      ) {
        result
          .ownedPackageIds
          .push(
            normalizeId(
              data.packageId
            )
          );
      }


      if (
        Array.isArray(
          data.figureIds
        )
      ) {
        result
          .ownedFigureIds
          .push(
            ...data.figureIds.map(
              normalizeId
            )
          );
      }


      if (
        Array.isArray(
          data.setIds
        )
      ) {
        result
          .ownedSetIds
          .push(
            ...data.setIds.map(
              normalizeSet
            )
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
    normalizeId(
      itemId
    );


  if (
    !uid ||
    !type ||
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


  /*
   * Firestore offline persistence açıksa bu write internet
   * olmadığında local queue'ya alınır ve bağlantı geldiğinde
   * otomatik senkronize edilir.
   */
  await setDoc(
    reference,

    {
      itemType:
        type,

      itemId:
        id,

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


  return id;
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
    normalizeId(
      itemId
    );


  if (
    !uid ||
    !type ||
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


  return id;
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
    });
  }


  return removeCollectionItem({
    userId,
    itemType,
    itemId,
  });
}


export async function setFigureOwned(
  userOrOptions,
  figureIdArg,
  ownedArg
) {
  const options =
    typeof userOrOptions ===
      "object" &&
    userOrOptions !==
      null
      ? userOrOptions
      : {
          userId:
            userOrOptions,

          figureId:
            figureIdArg,

          owned:
            ownedArg,
        };


  return setCollectionItemOwned({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES
        .FIGURE,

    itemId:
      options.figureId,

    owned:
      options.owned,
  });
}


export async function setSetOwned(
  userOrOptions,
  setIdArg,
  ownedArg
) {
  const options =
    typeof userOrOptions ===
      "object" &&
    userOrOptions !==
      null
      ? userOrOptions
      : {
          userId:
            userOrOptions,

          setId:
            setIdArg,

          owned:
            ownedArg,
        };


  const rawSetId =
    options.setId ??
    options.setNumber;


  return setCollectionItemOwned({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES
        .SET,

    itemId:
      normalizeSet(
        rawSetId
      ),

    owned:
      options.owned,
  });
}


export async function setPackageOwned(
  userOrOptions,
  packageIdArg,
  ownedArg
) {
  const options =
    typeof userOrOptions ===
      "object" &&
    userOrOptions !==
      null
      ? userOrOptions
      : {
          userId:
            userOrOptions,

          packageId:
            packageIdArg,

          owned:
            ownedArg,
        };


  return setCollectionItemOwned({
    userId:
      options.userId,

    itemType:
      COLLECTION_ITEM_TYPES
        .PACKAGE,

    itemId:
      options.packageId,

    owned:
      options.owned,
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
  return {
    ownedFigureIds:
      unique(
        Array.isArray(
          data?.ownedFigureIds
        )
          ? data
              .ownedFigureIds
              .map(
                normalizeId
              )
          : []
      ),

    ownedSetIds:
      unique(
        Array.isArray(
          data?.ownedSetIds
        )
          ? data
              .ownedSetIds
              .map(
                normalizeSet
              )
          : []
      ),

    ownedPackageIds:
      unique(
        Array.isArray(
          data?.ownedPackageIds
        )
          ? data
              .ownedPackageIds
              .map(
                normalizeId
              )
          : []
      ),
  };
}


/* =========================================================
   HELPERS
========================================================= */

function pushItem(
  result,
  type,
  id
) {
  if (
    type ===
    COLLECTION_ITEM_TYPES
      .FIGURE
  ) {
    result
      .ownedFigureIds
      .push(
        id
      );
  }


  if (
    type ===
    COLLECTION_ITEM_TYPES
      .SET
  ) {
    result
      .ownedSetIds
      .push(
        normalizeSet(
          id
        )
      );
  }


  if (
    type ===
    COLLECTION_ITEM_TYPES
      .PACKAGE
  ) {
    result
      .ownedPackageIds
      .push(
        id
      );
  }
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


function unique(
  values
) {
  return [
    ...new Set(
      (
        values ||
        []
      ).filter(
        Boolean
      )
    ),
  ];
}