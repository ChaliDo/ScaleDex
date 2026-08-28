/* =========================================================
   SCALEDEX OFFLINE CACHE SERVICE

   Amaç:
   - Firestore persistent cache'e ek güvenlik katmanı
   - Kendi koleksiyonunun son snapshot'ını saklamak
   - Arkadaş koleksiyonlarının son snapshot'ını saklamak
   - Arkadaş profil / erişim bilgisini offline korumak
   - Region / Set / Figure / Package kataloglarını saklamak
   - Son senkronizasyon zamanını gösterebilmek

   Storage:
   - Primary: IndexedDB
   - Fallback: localStorage
========================================================= */


const DB_NAME =
  "scaledex-offline";


const DB_VERSION =
  1;


const STORE_NAME =
  "snapshots";


const LOCAL_STORAGE_PREFIX =
  "scaledex-offline:";


/* =========================================================
   SNAPSHOT TYPES
========================================================= */

export const OFFLINE_SNAPSHOT_TYPES = {
  COLLECTION:
    "collection",

  FRIEND_PROFILE:
    "friend-profile",

  FRIENDSHIP:
    "friendship",

  FIGURES:
    "figures",

  SETS:
    "sets",

  REGIONS:
    "regions",

  PACKAGES:
    "packages",
};


/* =========================================================
   NETWORK
========================================================= */

export function isOnline() {
  if (
    typeof navigator ===
    "undefined"
  ) {
    return true;
  }


  return (
    navigator.onLine !==
    false
  );
}


export function isOffline() {
  return !isOnline();
}


/* =========================================================
   COLLECTION SNAPSHOT
========================================================= */

export async function saveCollectionSnapshot(
  userId,
  collectionData
) {
  const uid =
    clean(
      userId
    );


  if (!uid) {
    return null;
  }


  return saveSnapshot({
    key:
      getCollectionKey(
        uid
      ),

    type:
      OFFLINE_SNAPSHOT_TYPES
        .COLLECTION,

    ownerId:
      uid,

    data:
      normalizeCollection(
        collectionData
      ),
  });
}


export async function getCollectionSnapshot(
  userId
) {
  const uid =
    clean(
      userId
    );


  if (!uid) {
    return null;
  }


  return getSnapshot(
    getCollectionKey(
      uid
    )
  );
}


/* =========================================================
   FRIEND PROFILE SNAPSHOT
========================================================= */

export async function saveFriendProfileSnapshot(
  profile
) {
  const uid =
    clean(
      profile?.uid
    );


  const trainerCode =
    normalizeTrainerCode(
      profile?.trainerCode
    );


  if (
    !uid ||
    !trainerCode
  ) {
    return null;
  }


  const normalizedProfile =
    toPlainData({
      ...profile,

      uid,

      trainerCode,
    });


  /*
   * Trainer Code ile lookup.
   */

  await saveSnapshot({
    key:
      getFriendProfileTrainerKey(
        trainerCode
      ),

    type:
      OFFLINE_SNAPSHOT_TYPES
        .FRIEND_PROFILE,

    ownerId:
      uid,

    data:
      normalizedProfile,
  });


  /*
   * UID ile lookup.
   */

  await saveSnapshot({
    key:
      getFriendProfileUidKey(
        uid
      ),

    type:
      OFFLINE_SNAPSHOT_TYPES
        .FRIEND_PROFILE,

    ownerId:
      uid,

    data:
      normalizedProfile,
  });


  return normalizedProfile;
}


export async function getFriendProfileSnapshotByTrainerCode(
  trainerCode
) {
  const code =
    normalizeTrainerCode(
      trainerCode
    );


  if (!code) {
    return null;
  }


  return getSnapshot(
    getFriendProfileTrainerKey(
      code
    )
  );
}


export async function getFriendProfileSnapshotByUid(
  userId
) {
  const uid =
    clean(
      userId
    );


  if (!uid) {
    return null;
  }


  return getSnapshot(
    getFriendProfileUidKey(
      uid
    )
  );
}


/* =========================================================
   FRIENDSHIP SNAPSHOT
========================================================= */

export async function saveFriendshipSnapshot({
  currentUserId,
  friendUserId,
  areFriends,
}) {
  const currentUid =
    clean(
      currentUserId
    );


  const friendUid =
    clean(
      friendUserId
    );


  if (
    !currentUid ||
    !friendUid
  ) {
    return null;
  }


  return saveSnapshot({
    key:
      getFriendshipKey(
        currentUid,
        friendUid
      ),

    type:
      OFFLINE_SNAPSHOT_TYPES
        .FRIENDSHIP,

    ownerId:
      currentUid,

    data: {
      currentUserId:
        currentUid,

      friendUserId:
        friendUid,

      areFriends:
        Boolean(
          areFriends
        ),
    },
  });
}


export async function getFriendshipSnapshot(
  currentUserId,
  friendUserId
) {
  const currentUid =
    clean(
      currentUserId
    );


  const friendUid =
    clean(
      friendUserId
    );


  if (
    !currentUid ||
    !friendUid
  ) {
    return null;
  }


  return getSnapshot(
    getFriendshipKey(
      currentUid,
      friendUid
    )
  );
}


/* =========================================================
   FIGURE CATALOGUE
========================================================= */

export async function saveFiguresSnapshot(
  figures
) {
  return saveSnapshot({
    key:
      "catalog:figures",

    type:
      OFFLINE_SNAPSHOT_TYPES
        .FIGURES,

    data:
      Array.isArray(
        figures
      )
        ? figures
        : [],
  });
}


export async function getFiguresSnapshot() {
  return getSnapshot(
    "catalog:figures"
  );
}


/* =========================================================
   SET CATALOGUE
========================================================= */

export async function saveSetsSnapshot(
  sets
) {
  return saveSnapshot({
    key:
      "catalog:sets",

    type:
      OFFLINE_SNAPSHOT_TYPES
        .SETS,

    data:
      Array.isArray(
        sets
      )
        ? sets
        : [],
  });
}


export async function getSetsSnapshot() {
  return getSnapshot(
    "catalog:sets"
  );
}


/* =========================================================
   REGION CATALOGUE
========================================================= */

export async function saveRegionsSnapshot(
  regions
) {
  return saveSnapshot({
    key:
      "catalog:regions",

    type:
      OFFLINE_SNAPSHOT_TYPES
        .REGIONS,

    data:
      Array.isArray(
        regions
      )
        ? regions
        : [],
  });
}


export async function getRegionsSnapshot() {
  return getSnapshot(
    "catalog:regions"
  );
}


/* =========================================================
   PACKAGE CATALOGUE
========================================================= */

export async function savePackagesSnapshot(
  setNumber,
  packages
) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );


  if (!normalizedSetNumber) {
    return null;
  }


  return saveSnapshot({
    key:
      getPackagesKey(
        normalizedSetNumber
      ),

    type:
      OFFLINE_SNAPSHOT_TYPES
        .PACKAGES,

    ownerId:
      normalizedSetNumber,

    data:
      Array.isArray(
        packages
      )
        ? packages
        : [],
  });
}


export async function getPackagesSnapshot(
  setNumber
) {
  const normalizedSetNumber =
    normalizeSetNumber(
      setNumber
    );


  if (!normalizedSetNumber) {
    return null;
  }


  return getSnapshot(
    getPackagesKey(
      normalizedSetNumber
    )
  );
}


/* =========================================================
   BULK PACKAGE SNAPSHOT

   {
     "001": [...],
     "002": [...]
   }
========================================================= */

export async function savePackagesBySetSnapshot(
  packagesBySet
) {
  if (
    !packagesBySet ||
    typeof packagesBySet !==
      "object"
  ) {
    return;
  }


  await Promise.all(
    Object.entries(
      packagesBySet
    ).map(
      ([
        setNumber,
        packages,
      ]) =>
        savePackagesSnapshot(
          setNumber,
          packages
        )
    )
  );
}


export async function getPackagesBySetSnapshots(
  setNumbers = []
) {
  const normalizedSetNumbers =
    [
      ...new Set(
        (
          setNumbers ||
          []
        )
          .map(
            normalizeSetNumber
          )
          .filter(
            Boolean
          )
      ),
    ];


  const result =
    {};


  await Promise.all(
    normalizedSetNumbers.map(
      async (
        setNumber
      ) => {
        const snapshot =
          await getPackagesSnapshot(
            setNumber
          );


        if (
          snapshot &&
          Array.isArray(
            snapshot.data
          )
        ) {
          result[
            setNumber
          ] =
            snapshot.data;
        }
      }
    )
  );


  return result;
}


/* =========================================================
   GENERIC SAVE
========================================================= */

export async function saveSnapshot({
  key,
  type,
  ownerId = "",
  data,
}) {
  const normalizedKey =
    clean(
      key
    );


  if (!normalizedKey) {
    return null;
  }


  const record = {
    key:
      normalizedKey,

    type:
      clean(
        type
      ),

    ownerId:
      clean(
        ownerId
      ),

    savedAt:
      Date.now(),

    data:
      toPlainData(
        data
      ),
  };


  try {
    await writeIndexedDb(
      record
    );

    return record;

  } catch (
    error
  ) {
    console.warn(
      "IndexedDB snapshot save failed, using localStorage fallback:",
      error
    );


    writeLocalStorage(
      record
    );


    return record;
  }
}


/* =========================================================
   GENERIC GET
========================================================= */

export async function getSnapshot(
  key
) {
  const normalizedKey =
    clean(
      key
    );


  if (!normalizedKey) {
    return null;
  }


  try {
    const indexedRecord =
      await readIndexedDb(
        normalizedKey
      );


    if (indexedRecord) {
      return indexedRecord;
    }

  } catch (
    error
  ) {
    console.warn(
      "IndexedDB snapshot read failed:",
      error
    );
  }


  return readLocalStorage(
    normalizedKey
  );
}


/* =========================================================
   GENERIC DELETE
========================================================= */

export async function removeSnapshot(
  key
) {
  const normalizedKey =
    clean(
      key
    );


  if (!normalizedKey) {
    return;
  }


  try {
    await deleteIndexedDb(
      normalizedKey
    );
  } catch (
    error
  ) {
    console.warn(
      "IndexedDB snapshot delete failed:",
      error
    );
  }


  removeLocalStorage(
    normalizedKey
  );
}


/* =========================================================
   INDEXED DB
========================================================= */

function openOfflineDatabase() {
  return new Promise(
    (
      resolve,
      reject
    ) => {
      if (
        typeof indexedDB ===
        "undefined"
      ) {
        reject(
          new Error(
            "INDEXED_DB_UNAVAILABLE"
          )
        );

        return;
      }


      const request =
        indexedDB.open(
          DB_NAME,
          DB_VERSION
        );


      request.onupgradeneeded =
        () => {
          const database =
            request.result;


          if (
            !database
              .objectStoreNames
              .contains(
                STORE_NAME
              )
          ) {
            database
              .createObjectStore(
                STORE_NAME,
                {
                  keyPath:
                    "key",
                }
              );
          }
        };


      request.onsuccess =
        () => {
          resolve(
            request.result
          );
        };


      request.onerror =
        () => {
          reject(
            request.error ||
            new Error(
              "INDEXED_DB_OPEN_FAILED"
            )
          );
        };
    }
  );
}


async function writeIndexedDb(
  record
) {
  const database =
    await openOfflineDatabase();


  return new Promise(
    (
      resolve,
      reject
    ) => {
      const transaction =
        database.transaction(
          STORE_NAME,
          "readwrite"
        );


      const store =
        transaction.objectStore(
          STORE_NAME
        );


      store.put(
        record
      );


      transaction.oncomplete =
        () => {
          database.close();

          resolve();
        };


      transaction.onerror =
        () => {
          const error =
            transaction.error;


          database.close();

          reject(
            error
          );
        };
    }
  );
}


async function readIndexedDb(
  key
) {
  const database =
    await openOfflineDatabase();


  return new Promise(
    (
      resolve,
      reject
    ) => {
      const transaction =
        database.transaction(
          STORE_NAME,
          "readonly"
        );


      const store =
        transaction.objectStore(
          STORE_NAME
        );


      const request =
        store.get(
          key
        );


      request.onsuccess =
        () => {
          const result =
            request.result ||
            null;


          database.close();

          resolve(
            result
          );
        };


      request.onerror =
        () => {
          const error =
            request.error;


          database.close();

          reject(
            error
          );
        };
    }
  );
}


async function deleteIndexedDb(
  key
) {
  const database =
    await openOfflineDatabase();


  return new Promise(
    (
      resolve,
      reject
    ) => {
      const transaction =
        database.transaction(
          STORE_NAME,
          "readwrite"
        );


      transaction
        .objectStore(
          STORE_NAME
        )
        .delete(
          key
        );


      transaction.oncomplete =
        () => {
          database.close();

          resolve();
        };


      transaction.onerror =
        () => {
          const error =
            transaction.error;


          database.close();

          reject(
            error
          );
        };
    }
  );
}


/* =========================================================
   LOCAL STORAGE FALLBACK
========================================================= */

function writeLocalStorage(
  record
) {
  try {
    if (
      typeof localStorage ===
        "undefined"
    ) {
      return;
    }


    localStorage.setItem(
      `${LOCAL_STORAGE_PREFIX}${record.key}`,

      JSON.stringify(
        record
      )
    );

  } catch (
    error
  ) {
    console.warn(
      "localStorage snapshot save failed:",
      error
    );
  }
}


function readLocalStorage(
  key
) {
  try {
    if (
      typeof localStorage ===
        "undefined"
    ) {
      return null;
    }


    const rawValue =
      localStorage.getItem(
        `${LOCAL_STORAGE_PREFIX}${key}`
      );


    if (!rawValue) {
      return null;
    }


    return JSON.parse(
      rawValue
    );

  } catch (
    error
  ) {
    console.warn(
      "localStorage snapshot read failed:",
      error
    );

    return null;
  }
}


function removeLocalStorage(
  key
) {
  try {
    if (
      typeof localStorage ===
        "undefined"
    ) {
      return;
    }


    localStorage.removeItem(
      `${LOCAL_STORAGE_PREFIX}${key}`
    );

  } catch (
    error
  ) {
    console.warn(
      "localStorage snapshot delete failed:",
      error
    );
  }
}


/* =========================================================
   COLLECTION NORMALIZER
========================================================= */

function normalizeCollection(
  data
) {
  return {
    ownedFigureIds:
      uniqueStrings(
        data?.ownedFigureIds
      ),

    ownedSetIds:
      uniqueStrings(
        data?.ownedSetIds
      ),

    ownedPackageIds:
      uniqueStrings(
        data?.ownedPackageIds
      ),
  };
}


/* =========================================================
   PLAIN DATA CONVERTER

   Firestore Timestamp gibi özel nesneleri IndexedDB /
   localStorage için güvenli hale getirir.
========================================================= */

function toPlainData(
  value
) {
  if (
    value === null ||
    value === undefined
  ) {
    return value;
  }


  if (
    typeof value ===
      "string" ||
    typeof value ===
      "number" ||
    typeof value ===
      "boolean"
  ) {
    return value;
  }


  if (
    value instanceof Date
  ) {
    return value.toISOString();
  }


  if (
    Array.isArray(
      value
    )
  ) {
    return value.map(
      toPlainData
    );
  }


  if (
    typeof value ===
      "object"
  ) {
    /*
     * Firestore Timestamp
     */

    if (
      typeof value.toDate ===
        "function"
    ) {
      try {
        return value
          .toDate()
          .toISOString();
      } catch {
        // devam et
      }
    }


    const result =
      {};


    Object.entries(
      value
    ).forEach(
      ([
        key,
        nestedValue,
      ]) => {
        if (
          typeof nestedValue ===
          "function"
        ) {
          return;
        }


        result[
          key
        ] =
          toPlainData(
            nestedValue
          );
      }
    );


    return result;
  }


  return String(
    value
  );
}


/* =========================================================
   KEYS
========================================================= */

function getCollectionKey(
  uid
) {
  return (
    `collection:${uid}`
  );
}


function getFriendProfileTrainerKey(
  trainerCode
) {
  return (
    `friend-profile:trainer:${trainerCode}`
  );
}


function getFriendProfileUidKey(
  uid
) {
  return (
    `friend-profile:uid:${uid}`
  );
}


function getFriendshipKey(
  currentUid,
  friendUid
) {
  return (
    `friendship:${currentUid}:${friendUid}`
  );
}


function getPackagesKey(
  setNumber
) {
  return (
    `catalog:packages:${setNumber}`
  );
}


/* =========================================================
   NORMALIZERS
========================================================= */

function clean(
  value
) {
  return String(
    value ||
    ""
  ).trim();
}


function normalizeTrainerCode(
  value
) {
  return clean(
    value
  ).toUpperCase();
}


function normalizeSetNumber(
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


function uniqueStrings(
  values
) {
  if (
    !Array.isArray(
      values
    )
  ) {
    return [];
  }


  return [
    ...new Set(
      values
        .map(
          clean
        )
        .filter(
          Boolean
        )
    ),
  ];
}