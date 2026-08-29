import {
  signInWithPopup,
  signOut,
} from "firebase/auth";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";

import {
  auth,
} from "../firebase/auth";

import {
  db,
} from "../firebase/firestore";

import {
  googleProvider,
} from "../firebase/googleProvider";


const TRAINER_CODE_PREFIX =
  "SDX";

const TRAINER_CODE_LENGTH =
  6;

const TRAINER_CODE_CHARS =
  "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";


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


function createTrainerCode() {
  let suffix =
    "";


  for (
    let index = 0;
    index < TRAINER_CODE_LENGTH;
    index += 1
  ) {
    const randomIndex =
      Math.floor(
        Math.random() *
        TRAINER_CODE_CHARS.length
      );


    suffix +=
      TRAINER_CODE_CHARS[
        randomIndex
      ];
  }


  return (
    `${TRAINER_CODE_PREFIX}-${suffix}`
  );
}


/* =========================================================
   GOOGLE PHOTO
========================================================= */

function getGooglePhotoURL(
  user
) {
  const directPhoto =
    clean(
      user?.photoURL
    );


  if (directPhoto) {
    return directPhoto;
  }


  const providerPhoto =
    Array.isArray(
      user?.providerData
    )
      ? user.providerData
          .map(
            (provider) =>
              clean(
                provider?.photoURL
              )
          )
          .find(
            Boolean
          )
      : "";


  return (
    providerPhoto ||
    ""
  );
}


/* =========================================================
   FIND EXISTING PUBLIC PROFILE
========================================================= */

async function findExistingPublicProfile(
  userId
) {
  const uid =
    clean(
      userId
    );


  if (!uid) {
    return null;
  }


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
    snapshot.empty
  ) {
    return null;
  }


  const profileDoc =
    snapshot.docs[
      0
    ];


  return {
    trainerCode:
      profileDoc.id,

    ...profileDoc.data(),
  };
}


/* =========================================================
   SYNC EXISTING PROFILE
========================================================= */

async function syncExistingProfile({
  user,
  trainerCode,
  existingUserData = {},
  existingPublicData = {},
}) {
  const uid =
    clean(
      user?.uid
    );


  const normalizedCode =
    normalizeTrainerCode(
      trainerCode
    );


  if (
    !uid ||
    !normalizedCode
  ) {
    return "";
  }


  const googlePhotoURL =
    getGooglePhotoURL(
      user
    ) ||
    clean(
      existingUserData
        .googlePhotoURL
    );


  /*
   * CUSTOM DISPLAY NAME
   *
   * Google adı yalnızca profil
   * henüz özelleştirilmemişse kullanılır.
   */

  const displayName =
    clean(
      existingUserData
        .displayName ||
      existingPublicData
        .displayName ||
      user?.displayName ||
      user?.email ||
      "Trainer"
    );


  /*
   * AVATAR TYPE
   */

  const avatarType =
    clean(
      existingUserData
        .avatarType ||
      existingPublicData
        .avatarType
    ) ||
    "google";


  const avatarId =
    clean(
      existingUserData
        .avatarId ||
      existingPublicData
        .avatarId
    );


  /*
   * Eğer kullanıcı Google avatar
   * kullanıyorsa güncel Google
   * fotoğrafını kullan.
   *
   * Pokémon / preset seçmişse
   * custom avatarı koru.
   */

  let avatarURL =
    "";


  if (
    avatarType ===
    "google"
  ) {
    avatarURL =
      googlePhotoURL ||
      clean(
        existingUserData
          .avatarURL ||
        existingPublicData
          .avatarURL ||
        existingUserData
          .photoURL ||
        existingPublicData
          .photoURL
      );

  } else {
    avatarURL =
      clean(
        existingUserData
          .avatarURL ||
        existingPublicData
          .avatarURL
      );
  }


  const favoritePokemon =
    existingUserData
      .favoritePokemon ||
    existingPublicData
      .favoritePokemon ||
    null;


  const trainerCardTheme =
    clean(
      existingUserData
        .trainerCardTheme ||
      existingPublicData
        .trainerCardTheme
    ) ||
    "red";


  /* =======================================================
     PRIVATE PROFILE
  ======================================================= */

  await setDoc(
    doc(
      db,
      "users",
      uid
    ),

    {
      uid,

      trainerCode:
        normalizedCode,

      displayName,

      email:
        clean(
          user?.email
        ),

      avatarURL,

      avatarType,

      avatarId,

      googlePhotoURL,

      favoritePokemon,

      trainerCardTheme,

      updatedAt:
        serverTimestamp(),
    },

    {
      merge: true,
    }
  );


  /* =======================================================
     PUBLIC PROFILE
  ======================================================= */

  await setDoc(
    doc(
      db,
      "publicProfiles",
      normalizedCode
    ),

    {
      uid,

      trainerCode:
        normalizedCode,

      displayName,

      avatarURL,

      avatarType,

      avatarId,

      favoritePokemon,

      trainerCardTheme,

      updatedAt:
        serverTimestamp(),
    },

    {
      merge: true,
    }
  );


  return normalizedCode;
}


/* =========================================================
   ENSURE TRAINER PROFILE
========================================================= */

export async function ensureTrainerProfile(
  user
) {
  const uid =
    clean(
      user?.uid
    );


  if (!uid) {
    throw new Error(
      "INVALID_AUTH_USER"
    );
  }


  const userRef =
    doc(
      db,
      "users",
      uid
    );


  const userSnapshot =
    await getDoc(
      userRef
    );


  const existingUserData =
    userSnapshot.exists()
      ? userSnapshot.data()
      : {};


  const savedTrainerCode =
    normalizeTrainerCode(
      existingUserData
        .trainerCode
    );


  /* =======================================================
     EXISTING USER
  ======================================================= */

  if (
    savedTrainerCode
  ) {
    const publicSnapshot =
      await getDoc(
        doc(
          db,
          "publicProfiles",
          savedTrainerCode
        )
      );


    const existingPublicData =
      publicSnapshot.exists()
        ? publicSnapshot.data()
        : {};


    return syncExistingProfile({
      user,

      trainerCode:
        savedTrainerCode,

      existingUserData,

      existingPublicData,
    });
  }


  /* =======================================================
     OLD PUBLIC PROFILE MIGRATION
  ======================================================= */

  const existingProfile =
    await findExistingPublicProfile(
      uid
    );


  if (
    existingProfile
      ?.trainerCode
  ) {
    return syncExistingProfile({
      user,

      trainerCode:
        existingProfile
          .trainerCode,

      existingUserData,

      existingPublicData:
        existingProfile,
    });
  }


  /* =======================================================
     FIRST LOGIN
  ======================================================= */

  for (
    let attempt = 0;
    attempt < 12;
    attempt += 1
  ) {
    const trainerCode =
      createTrainerCode();


    const profileRef =
      doc(
        db,
        "publicProfiles",
        trainerCode
      );


    try {
      await runTransaction(
        db,

        async (
          transaction
        ) => {
          const profileSnapshot =
            await transaction.get(
              profileRef
            );


          if (
            profileSnapshot.exists()
          ) {
            throw new Error(
              "TRAINER_CODE_COLLISION"
            );
          }


          const displayName =
            clean(
              user?.displayName ||
              user?.email ||
              "Trainer"
            );


          const googlePhotoURL =
            getGooglePhotoURL(
              user
            );


          const avatarURL =
            googlePhotoURL;


          /* ===============================================
             PUBLIC PROFILE
          =============================================== */

          transaction.set(
            profileRef,

            {
              uid,

              trainerCode,

              displayName,

              avatarURL,

              avatarType:
                "google",

              avatarId:
                "",

              favoritePokemon:
                null,

              trainerCardTheme:
                "red",

              createdAt:
                serverTimestamp(),

              updatedAt:
                serverTimestamp(),
            }
          );


          /* ===============================================
             PRIVATE PROFILE
          =============================================== */

          transaction.set(
            userRef,

            {
              uid,

              trainerCode,

              displayName,

              email:
                clean(
                  user?.email
                ),

              avatarURL,

              avatarType:
                "google",

              avatarId:
                "",

              googlePhotoURL,

              favoritePokemon:
                null,

              trainerCardTheme:
                "red",

              createdAt:
                serverTimestamp(),

              updatedAt:
                serverTimestamp(),
            },

            {
              merge: true,
            }
          );
        }
      );


      return trainerCode;

    } catch (
      error
    ) {
      if (
        error?.message ===
        "TRAINER_CODE_COLLISION"
      ) {
        continue;
      }


      throw error;
    }
  }


  throw new Error(
    "TRAINER_CODE_GENERATION_FAILED"
  );
}


/* =========================================================
   GOOGLE SIGN IN
========================================================= */

export async function signInWithGoogle() {
  const result =
    await signInWithPopup(
      auth,
      googleProvider
    );


  await ensureTrainerProfile(
    result.user
  );


  return result.user;
}


/* =========================================================
   SIGN OUT
========================================================= */

export async function signOutUser() {
  await signOut(
    auth
  );
}