import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";


/* =========================================================
   TRAINER CARD THEMES
========================================================= */

export const TRAINER_CARD_THEMES = [
  "red",
  "blue",
  "yellow",

  "gold",
  "silver",
  "crystal",

  "ruby",
  "sapphire",
  "emerald",

  "diamond",
  "pearl",
  "platinum",

  "black",
  "white",

  "x",
  "y",

  "sun",
  "moon",

  "sword",
  "shield",

  "scarlet",
  "violet",
];


export const DEFAULT_TRAINER_CARD_THEME =
  "red";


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


function normalizeTrainerCardTheme(
  value
) {
  const normalized =
    clean(
      value
    ).toLowerCase();


  if (
    TRAINER_CARD_THEMES.includes(
      normalized
    )
  ) {
    return normalized;
  }


  return DEFAULT_TRAINER_CARD_THEME;
}


/* =========================================================
   FAVORITE POKEMON
========================================================= */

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
   EMPTY PROFILE
========================================================= */

export function createEmptyProfile() {
  return {
    uid: "",

    trainerCode: "",

    displayName: "",

    email: "",

    avatarURL: "",

    avatarType:
      "google",

    avatarId: "",

    favoritePokemon:
      null,

    trainerCardTheme:
      DEFAULT_TRAINER_CARD_THEME,
  };
}


/* =========================================================
   GET PROFILE
========================================================= */

export async function getUserProfile(
  userId
) {
  const uid =
    clean(
      userId
    );


  if (!uid) {
    return createEmptyProfile();
  }


  const snapshot =
    await getDoc(
      doc(
        db,
        "users",
        uid
      )
    );


  if (
    !snapshot.exists()
  ) {
    return {
      ...createEmptyProfile(),
      uid,
    };
  }


  const data =
    snapshot.data();


  return {
    ...createEmptyProfile(),

    ...data,

    uid,

    trainerCode:
      normalizeTrainerCode(
        data.trainerCode
      ),

    displayName:
      clean(
        data.displayName
      ),

    email:
      clean(
        data.email
      ),

    avatarURL:
      clean(
        data.avatarURL ||
        data.photoURL
      ),

    avatarType:
      clean(
        data.avatarType
      ) ||
      "google",

    avatarId:
      clean(
        data.avatarId
      ),

    favoritePokemon:
      normalizeFavoritePokemon(
        data.favoritePokemon
      ),

    trainerCardTheme:
      normalizeTrainerCardTheme(
        data.trainerCardTheme
      ),
  };
}


/* =========================================================
   UPDATE PROFILE
========================================================= */

export async function updateUserProfile({
  userId,

  trainerCode,

  displayName,

  email,

  avatarURL,

  avatarType,

  avatarId,

  favoritePokemon,

  trainerCardTheme,
}) {
  const uid =
    clean(
      userId
    );


  const normalizedTrainerCode =
    normalizeTrainerCode(
      trainerCode
    );


  const normalizedDisplayName =
    clean(
      displayName
    );


  if (!uid) {
    throw new Error(
      "PROFILE_USER_REQUIRED"
    );
  }


  if (
    !normalizedTrainerCode
  ) {
    throw new Error(
      "TRAINER_CODE_REQUIRED"
    );
  }


  if (
    !normalizedDisplayName
  ) {
    throw new Error(
      "DISPLAY_NAME_REQUIRED"
    );
  }


  const normalizedFavoritePokemon =
    normalizeFavoritePokemon(
      favoritePokemon
    );


  const normalizedTheme =
    normalizeTrainerCardTheme(
      trainerCardTheme
    );


  const normalizedAvatarURL =
    clean(
      avatarURL
    );


  const normalizedAvatarType =
    clean(
      avatarType
    ) ||
    "google";


  const normalizedAvatarId =
    clean(
      avatarId
    );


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
        normalizedTrainerCode,

      displayName:
        normalizedDisplayName,

      email:
        clean(
          email
        ),

      avatarURL:
        normalizedAvatarURL,

      avatarType:
        normalizedAvatarType,

      avatarId:
        normalizedAvatarId,

      favoritePokemon:
        normalizedFavoritePokemon,

      trainerCardTheme:
        normalizedTheme,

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
      normalizedTrainerCode
    ),

    {
      uid,

      trainerCode:
        normalizedTrainerCode,

      displayName:
        normalizedDisplayName,

      avatarURL:
        normalizedAvatarURL,

      avatarType:
        normalizedAvatarType,

      avatarId:
        normalizedAvatarId,

      favoritePokemon:
        normalizedFavoritePokemon,

      trainerCardTheme:
        normalizedTheme,

      updatedAt:
        serverTimestamp(),
    },

    {
      merge: true,
    }
  );


  return {
    uid,

    trainerCode:
      normalizedTrainerCode,

    displayName:
      normalizedDisplayName,

    email:
      clean(
        email
      ),

    avatarURL:
      normalizedAvatarURL,

    avatarType:
      normalizedAvatarType,

    avatarId:
      normalizedAvatarId,

    favoritePokemon:
      normalizedFavoritePokemon,

    trainerCardTheme:
      normalizedTheme,
  };
}


/* =========================================================
   GOOGLE AVATAR
========================================================= */

export function createGoogleAvatarSelection(
  user
) {
  return {
    avatarType:
      "google",

    avatarId:
      "",

    avatarURL:
      clean(
        user?.photoURL
      ),
  };
}


/* =========================================================
   PRESET AVATAR
========================================================= */

export function createPresetAvatarSelection({
  avatarId,
  imagePath,
}) {
  const normalizedAvatarId =
    clean(
      avatarId
    );


  const normalizedImagePath =
    clean(
      imagePath
    );


  if (
    !normalizedAvatarId ||
    !normalizedImagePath
  ) {
    throw new Error(
      "INVALID_PRESET_AVATAR"
    );
  }


  return {
    avatarType:
      "preset",

    avatarId:
      normalizedAvatarId,

    avatarURL:
      normalizedImagePath,
  };
}


/* =========================================================
   POKEMON FIGURE AVATAR
========================================================= */

export function createPokemonFigureAvatarSelection({
  pokemonId,
  imagePath,
}) {
  const normalizedPokemonId =
    clean(
      pokemonId
    );


  const normalizedImagePath =
    clean(
      imagePath
    );


  if (
    !normalizedPokemonId ||
    !normalizedImagePath
  ) {
    throw new Error(
      "INVALID_POKEMON_AVATAR"
    );
  }


  return {
    avatarType:
      "pokemon",

    avatarId:
      normalizedPokemonId,

    avatarURL:
      normalizedImagePath,
  };
}