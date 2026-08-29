import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";

import {
  getFriendProfileSnapshotByTrainerCode,
  getFriendProfileSnapshotByUid,
  getFriendshipSnapshot,
  isOffline,
  saveFriendProfileSnapshot,
  saveFriendshipSnapshot,
} from "./offlineCacheService";


/* =========================================================
   HELPERS
========================================================= */

function clean(
  value
) {
  return String(
    value || ""
  ).trim();
}


function normalizeTrainerCode(
  value
) {
  return clean(
    value
  ).toUpperCase();
}


function normalizeFavoritePokemon(
  pokemon
) {
  if (
    !pokemon ||
    typeof pokemon !== "object"
  ) {
    return null;
  }

  const id =
    clean(
      pokemon.id
    ).toLowerCase();

  const englishName =
    clean(
      pokemon.englishName ||
      pokemon.name
    );

  const formName =
    clean(
      pokemon.formName
    );

  const regionalForm =
    clean(
      pokemon.regionalForm
    ).toLowerCase() ||
    null;

  const dexValue =
    Number(
      pokemon.nationalDexNumber
    );

  const nationalDexNumber =
    Number.isInteger(
      dexValue
    ) &&
    dexValue > 0
      ? dexValue
      : null;

  if (
    !id ||
    !englishName ||
    !nationalDexNumber
  ) {
    return null;
  }

  return {
    id,
    nationalDexNumber,
    englishName,
    formName,
    regionalForm,
  };
}


/* =========================================================
   PUBLIC PROFILE NORMALIZER
========================================================= */

function normalizePublicProfile(
  profile,
  fallbackTrainerCode = ""
) {
  if (
    !profile ||
    typeof profile !== "object"
  ) {
    return null;
  }

  return {
    uid:
      clean(
        profile.uid
      ),

    trainerCode:
      normalizeTrainerCode(
        profile.trainerCode ||
        fallbackTrainerCode
      ),

    displayName:
      clean(
        profile.displayName ||
        profile.name
      ) ||
      "Trainer",

    avatarURL:
      clean(
        profile.avatarURL ||
        profile.photoURL
      ),

    avatarType:
      clean(
        profile.avatarType
      ) ||
      "google",

    avatarId:
      clean(
        profile.avatarId
      ),

    favoritePokemon:
      normalizeFavoritePokemon(
        profile.favoritePokemon
      ),

    trainerCardTheme:
      clean(
        profile.trainerCardTheme
      ).toLowerCase() ||
      "red",
  };
}


/* =========================================================
   PUBLIC PROFILE LOOKUP BY TRAINER CODE
========================================================= */

export async function findPublicProfileByTrainerCode(
  code
) {
  const normalizedCode =
    normalizeTrainerCode(
      code
    );

  if (!normalizedCode) {
    return null;
  }

  try {
    const snapshot =
      await getDoc(
        doc(
          db,
          "publicProfiles",
          normalizedCode
        )
      );

    if (
      snapshot.exists()
    ) {
      const profile =
        normalizePublicProfile(
          snapshot.data(),
          snapshot.id
        );

      if (profile) {
        await saveFriendProfileSnapshot(
          profile
        );
      }

      return profile;
    }

    /*
     * Online durumdaysak ve gerçekten profil yoksa
     * null dön.
     *
     * Offline durumdaysak Firestore cache bu belgeyi
     * bilmiyor olabilir. ScaleDex'in kendi snapshot'ına
     * düşeceğiz.
     */
    if (!isOffline()) {
      return null;
    }

  } catch (
    error
  ) {
    console.warn(
      "Public profile lookup failed, trying offline snapshot:",
      error
    );
  }

  const offlineRecord =
    await getFriendProfileSnapshotByTrainerCode(
      normalizedCode
    );

  return offlineRecord?.data
    ? normalizePublicProfile(
        offlineRecord.data,
        normalizedCode
      )
    : null;
}


/* =========================================================
   PUBLIC PROFILE LOOKUP BY UID
========================================================= */

export async function findPublicProfileByUid(
  userId
) {
  const uid =
    clean(
      userId
    );

  if (!uid) {
    return null;
  }

  try {
    const profileQuery =
      query(
        collection(
          db,
          "publicProfiles"
        ),

        where(
          "uid",
          "==",
          uid
        ),

        limit(
          1
        )
      );

    const snapshot =
      await getDocs(
        profileQuery
      );

    if (
      !snapshot.empty
    ) {
      const profileDoc =
        snapshot.docs[0];

      const profile =
        normalizePublicProfile(
          profileDoc.data(),
          profileDoc.id
        );

      if (profile) {
        await saveFriendProfileSnapshot(
          profile
        );
      }

      return profile;
    }

    if (!isOffline()) {
      return null;
    }

  } catch (
    error
  ) {
    console.warn(
      "Public profile UID lookup failed, trying offline snapshot:",
      error
    );
  }

  const offlineRecord =
    await getFriendProfileSnapshotByUid(
      uid
    );

  return offlineRecord?.data
    ? normalizePublicProfile(
        offlineRecord.data
      )
    : null;
}


/* =========================================================
   CHECK FRIENDSHIP
========================================================= */

export async function areUsersFriends(
  currentUserId,
  otherUserId
) {
  const currentUid =
    clean(
      currentUserId
    );

  const otherUid =
    clean(
      otherUserId
    );

  if (
    !currentUid ||
    !otherUid
  ) {
    return false;
  }

  try {
    const snapshot =
      await getDoc(
        doc(
          db,
          "users",
          currentUid,
          "friends",
          otherUid
        )
      );

    const friends =
      snapshot.exists();

    /*
     * Online durumdayken arkadaşlık sonucunu ayrıca
     * ScaleDex offline cache'ine kaydet.
     */
    if (!isOffline()) {
      await saveFriendshipSnapshot({
        currentUserId:
          currentUid,

        friendUserId:
          otherUid,

        areFriends:
          friends,
      });
    }

    /*
     * Arkadaşlık Firestore'dan doğrulandıysa direkt dön.
     * Online durumdaysak false sonucu da kesin kabul edilir.
     */
    if (
      friends ||
      !isOffline()
    ) {
      return friends;
    }

  } catch (
    error
  ) {
    console.warn(
      "Friendship check failed, trying offline snapshot:",
      error
    );
  }

  /*
   * İnternet yoksa son doğrulanmış arkadaşlık durumuna düş.
   */
  const offlineRecord =
    await getFriendshipSnapshot(
      currentUid,
      otherUid
    );

  return (
    offlineRecord?.data
      ?.areFriends ===
    true
  );
}


/* =========================================================
   CHECK OUTGOING REQUEST
========================================================= */

export async function hasSentFriendRequest({
  fromUserId,
  toUserId,
}) {
  const fromUid =
    clean(
      fromUserId
    );

  const toUid =
    clean(
      toUserId
    );

  if (
    !fromUid ||
    !toUid
  ) {
    return false;
  }

  /*
   * Friend request karşı tarafın
   * users/{uid}/friendRequests altında saklanıyor.
   */
  const snapshot =
    await getDoc(
      doc(
        db,
        "users",
        toUid,
        "friendRequests",
        fromUid
      )
    );

  if (
    !snapshot.exists()
  ) {
    return false;
  }

  return (
    snapshot.data()
      ?.status ===
    "pending"
  );
}


/* =========================================================
   SEND FRIEND REQUEST
========================================================= */

export async function sendFriendRequest({
  fromUser,
  toProfile,
}) {
  const fromUid =
    clean(
      fromUser?.uid
    );

  const toUid =
    clean(
      toProfile?.uid
    );

  if (
    !fromUid ||
    !toUid
  ) {
    throw new Error(
      "INVALID_FRIEND_REQUEST"
    );
  }

  if (
    fromUid ===
    toUid
  ) {
    throw new Error(
      "CANNOT_ADD_YOURSELF"
    );
  }


  /* =======================================================
     ALREADY FRIENDS?
  ======================================================= */

  const existingFriend =
    await getDoc(
      doc(
        db,
        "users",
        fromUid,
        "friends",
        toUid
      )
    );

  if (
    existingFriend.exists()
  ) {
    throw new Error(
      "ALREADY_FRIENDS"
    );
  }


  /* =======================================================
     REQUEST ALREADY SENT?
  ======================================================= */

  const existingRequest =
    await getDoc(
      doc(
        db,
        "users",
        toUid,
        "friendRequests",
        fromUid
      )
    );

  if (
    existingRequest.exists() &&
    existingRequest.data()
      ?.status ===
      "pending"
  ) {
    throw new Error(
      "FRIEND_REQUEST_ALREADY_SENT"
    );
  }


  /* =======================================================
     GET CURRENT PUBLIC PROFILE
  ======================================================= */

  const senderProfile =
    await findPublicProfileByUid(
      fromUid
    );

  if (!senderProfile) {
    throw new Error(
      "SENDER_PUBLIC_PROFILE_NOT_FOUND"
    );
  }


  /* =======================================================
     CREATE REQUEST
  ======================================================= */

  const requestRef =
    doc(
      db,
      "users",
      toUid,
      "friendRequests",
      fromUid
    );

  await setDoc(
    requestRef,

    {
      fromUid,
      toUid,

      status:
        "pending",

      fromTrainerCode:
        senderProfile
          .trainerCode,

      fromDisplayName:
        senderProfile
          .displayName,

      fromAvatarURL:
        senderProfile
          .avatarURL,

      fromAvatarType:
        senderProfile
          .avatarType,

      fromAvatarId:
        senderProfile
          .avatarId,

      fromFavoritePokemon:
        senderProfile
          .favoritePokemon,

      fromTrainerCardTheme:
        senderProfile
          .trainerCardTheme,

      createdAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },

    {
      merge: true,
    }
  );

  return true;
}


/* =========================================================
   FRIEND REQUEST SUBSCRIPTION
========================================================= */

export function subscribeToFriendRequests(
  userId,
  onChange,
  onError
) {
  const uid =
    clean(
      userId
    );

  if (!uid) {
    onChange?.(
      []
    );

    return () => {};
  }

  return onSnapshot(
    collection(
      db,
      "users",
      uid,
      "friendRequests"
    ),

    (snapshot) => {
      const requests =
        snapshot.docs
          .map(
            (item) => ({
              id:
                item.id,

              ...item.data(),
            })
          )
          .filter(
            (item) =>
              item.status ===
              "pending"
          );

      onChange?.(
        requests
      );
    },

    onError
  );
}


/* =========================================================
   FRIEND LIST SUBSCRIPTION
========================================================= */

export function subscribeToFriends(
  userId,
  onChange,
  onError
) {
  const uid =
    clean(
      userId
    );

  if (!uid) {
    onChange?.(
      []
    );

    return () => {};
  }

  return onSnapshot(
    collection(
      db,
      "users",
      uid,
      "friends"
    ),

    (snapshot) => {
      const friends =
        snapshot.docs.map(
          (item) => ({
            id:
              item.id,

            ...item.data(),
          })
        );

      onChange?.(
        friends
      );
    },

    onError
  );
}


/* =========================================================
   ACCEPT FRIEND REQUEST
========================================================= */

export async function acceptFriendRequest({
  currentUser,
  request,
}) {
  const currentUid =
    clean(
      currentUser?.uid
    );

  const friendUid =
    clean(
      request?.fromUid ||
      request?.id
    );

  if (
    !currentUid ||
    !friendUid
  ) {
    throw new Error(
      "INVALID_FRIEND_REQUEST"
    );
  }

  if (
    currentUid ===
    friendUid
  ) {
    throw new Error(
      "CANNOT_ADD_YOURSELF"
    );
  }


  /* =======================================================
     GET BOTH CURRENT PUBLIC PROFILES
  ======================================================= */

  const [
    currentProfile,
    friendProfile,
  ] =
    await Promise.all([
      findPublicProfileByUid(
        currentUid
      ),

      findPublicProfileByUid(
        friendUid
      ),
    ]);

  if (!currentProfile) {
    throw new Error(
      "CURRENT_PUBLIC_PROFILE_NOT_FOUND"
    );
  }

  /*
   * Arkadaş public profile'ı bir nedenle bulunamazsa
   * request üzerindeki snapshot verisini kullan.
   */
  const normalizedFriendProfile =
    friendProfile || {
      uid:
        friendUid,

      trainerCode:
        normalizeTrainerCode(
          request
            ?.fromTrainerCode
        ),

      displayName:
        clean(
          request
            ?.fromDisplayName
        ) ||
        "Trainer",

      avatarURL:
        clean(
          request
            ?.fromAvatarURL ||
          request
            ?.fromPhotoURL
        ),

      avatarType:
        clean(
          request
            ?.fromAvatarType
        ) ||
        "google",

      avatarId:
        clean(
          request
            ?.fromAvatarId
        ),

      favoritePokemon:
        normalizeFavoritePokemon(
          request
            ?.fromFavoritePokemon
        ),

      trainerCardTheme:
        clean(
          request
            ?.fromTrainerCardTheme
        ) ||
        "red",
    };

  const batch =
    writeBatch(
      db
    );


  /* =======================================================
     MY FRIEND DOCUMENT
  ======================================================= */

  const myFriendRef =
    doc(
      db,
      "users",
      currentUid,
      "friends",
      friendUid
    );

  batch.set(
    myFriendRef,

    {
      friendUid,

      displayName:
        normalizedFriendProfile
          .displayName,

      trainerCode:
        normalizedFriendProfile
          .trainerCode,

      avatarURL:
        normalizedFriendProfile
          .avatarURL,

      avatarType:
        normalizedFriendProfile
          .avatarType,

      avatarId:
        normalizedFriendProfile
          .avatarId,

      favoritePokemon:
        normalizedFriendProfile
          .favoritePokemon,

      trainerCardTheme:
        normalizedFriendProfile
          .trainerCardTheme,

      createdAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },

    {
      merge: true,
    }
  );


  /* =======================================================
     THEIR FRIEND DOCUMENT
  ======================================================= */

  const theirFriendRef =
    doc(
      db,
      "users",
      friendUid,
      "friends",
      currentUid
    );

  batch.set(
    theirFriendRef,

    {
      friendUid:
        currentUid,

      displayName:
        currentProfile
          .displayName,

      trainerCode:
        currentProfile
          .trainerCode,

      avatarURL:
        currentProfile
          .avatarURL,

      avatarType:
        currentProfile
          .avatarType,

      avatarId:
        currentProfile
          .avatarId,

      favoritePokemon:
        currentProfile
          .favoritePokemon,

      trainerCardTheme:
        currentProfile
          .trainerCardTheme,

      createdAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },

    {
      merge: true,
    }
  );


  /* =======================================================
     DELETE REQUEST
  ======================================================= */

  const requestRef =
    doc(
      db,
      "users",
      currentUid,
      "friendRequests",
      friendUid
    );

  batch.delete(
    requestRef
  );

  await batch.commit();

  return true;
}


/* =========================================================
   DECLINE FRIEND REQUEST
========================================================= */

export async function declineFriendRequest({
  currentUserId,
  requestId,
}) {
  const uid =
    clean(
      currentUserId
    );

  const id =
    clean(
      requestId
    );

  if (
    !uid ||
    !id
  ) {
    throw new Error(
      "INVALID_FRIEND_REQUEST"
    );
  }

  await deleteDoc(
    doc(
      db,
      "users",
      uid,
      "friendRequests",
      id
    )
  );

  return true;
}


/* =========================================================
   REMOVE FRIEND
========================================================= */

export async function removeFriend({
  currentUserId,
  friendUserId,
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
    throw new Error(
      "INVALID_FRIEND"
    );
  }

  const batch =
    writeBatch(
      db
    );

  batch.delete(
    doc(
      db,
      "users",
      currentUid,
      "friends",
      friendUid
    )
  );

  batch.delete(
    doc(
      db,
      "users",
      friendUid,
      "friends",
      currentUid
    )
  );

  await batch.commit();

  return true;
}