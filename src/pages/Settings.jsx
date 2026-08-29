import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useLanguage,
} from "../context/LanguageContext";

import useFigures from "../hooks/useFigures";

import {
  signOutUser,
} from "../services/authService";

import {
  FIGURE_KINDS,
} from "../services/figureService";

import {
  createGoogleAvatarSelection,
  getUserProfile,
  TRAINER_CARD_THEMES,
  updateUserProfile,
} from "../services/profileService";

import {
  POKEMON_LIST,
  formatPokemonLabel,
} from "../data/pokemon";

import {
  getMissingFavoriteFigureMessage,
} from "../data/pokemon/profileMessages";


function Settings() {
  const {
    user,
  } = useAuth();


  const {
    language,
  } = useLanguage();


  const {
    figures,
    figuresLoading,
    figuresError,
  } = useFigures();


  const isTurkish =
    language === "tr";


  const userId =
    user?.uid ||
    "";


  const userDisplayName =
    user?.displayName ||
    "";


  const googlePhotoURL =
    getGooglePhotoURL(
      user
    );


  const [
    profileLoading,
    setProfileLoading,
  ] = useState(true);


  const [
    saving,
    setSaving,
  ] = useState(false);


  const [
    signingOut,
    setSigningOut,
  ] = useState(false);


  const [
    displayName,
    setDisplayName,
  ] = useState("");


  const [
    trainerCode,
    setTrainerCode,
  ] = useState("");


  const [
    avatarURL,
    setAvatarURL,
  ] = useState("");


  const [
    avatarType,
    setAvatarType,
  ] = useState(
    "google"
  );


  const [
    avatarId,
    setAvatarId,
  ] = useState("");


  const [
    favoritePokemon,
    setFavoritePokemon,
  ] = useState(null);


  const [
    pokemonSearch,
    setPokemonSearch,
  ] = useState("");


  const [
    trainerCardTheme,
    setTrainerCardTheme,
  ] = useState(
    "red"
  );


  const [
    copied,
    setCopied,
  ] = useState(false);


  const [
    message,
    setMessage,
  ] = useState("");


  const [
    error,
    setError,
  ] = useState("");


  /* =======================================================
     LOAD PROFILE
  ======================================================= */

  useEffect(() => {
    let cancelled =
      false;


    async function loadProfile() {
      if (!userId) {
        setProfileLoading(
          false
        );

        return;
      }


      try {
        setProfileLoading(
          true
        );

        setError(
          ""
        );


        const profile =
          await getUserProfile(
            userId
          );


        if (cancelled) {
          return;
        }


        setDisplayName(
          profile.displayName ||
          userDisplayName ||
          ""
        );


        setTrainerCode(
          profile.trainerCode ||
          ""
        );


        setAvatarURL(
          profile.avatarURL ||
          googlePhotoURL ||
          ""
        );


        setAvatarType(
          profile.avatarType ||
          "google"
        );


        setAvatarId(
          profile.avatarId ||
          ""
        );


        setFavoritePokemon(
          profile.favoritePokemon ||
          null
        );


        setTrainerCardTheme(
          profile.trainerCardTheme ||
          "red"
        );

      } catch (
        loadError
      ) {
        console.error(
          "Profile could not be loaded:",
          loadError
        );


        if (!cancelled) {
          setError(
            isTurkish
              ? "Profil bilgileri yüklenemedi."
              : "Profile information could not be loaded."
          );
        }

      } finally {
        if (!cancelled) {
          setProfileLoading(
            false
          );
        }
      }
    }


    loadProfile();


    return () => {
      cancelled =
        true;
    };

  }, [
    userId,
    userDisplayName,
    googlePhotoURL,
    isTurkish,
  ]);


  /* =======================================================
     SEARCHABLE POKEMON LIST
  ======================================================= */

  const filteredPokemon =
    useMemo(
      () => {
        const search =
          pokemonSearch
            .trim()
            .toLowerCase();


        if (!search) {
          return POKEMON_LIST;
        }


        return POKEMON_LIST.filter(
          (pokemon) => {
            const label =
              formatPokemonLabel(
                pokemon
              )
                .toLowerCase();


            return (
              label.includes(
                search
              ) ||
              pokemon.id.includes(
                search
              ) ||
              String(
                pokemon.nationalDexNumber
              ).includes(
                search
              )
            );
          }
        );
      },
      [
        pokemonSearch,
      ]
    );


  /* =======================================================
     FIND SCALE WORLD FIGURE
  ======================================================= */

  const favoriteFigure =
    useMemo(
      () => {
        if (
          !favoritePokemon
        ) {
          return null;
        }


        return (
          (
            figures ||
            []
          ).find(
            (figure) => {
              const isPokemon =
                !figure.figureKind ||
                figure.figureKind ===
                  FIGURE_KINDS.POKEMON;


              if (!isPokemon) {
                return false;
              }


              const sameDex =
                Number(
                  figure.nationalDexNumber
                ) ===
                Number(
                  favoritePokemon
                    .nationalDexNumber
                );


              if (!sameDex) {
                return false;
              }


              const wantedForm =
                String(
                  favoritePokemon
                    .regionalForm ||
                  ""
                )
                  .trim()
                  .toLowerCase();


              const figureForm =
                String(
                  figure.regionalForm ||
                  figure.pokemonForm ||
                  ""
                )
                  .trim()
                  .toLowerCase();


              if (!wantedForm) {
                return !figureForm;
              }


              return (
                figureForm ===
                wantedForm
              );
            }
          ) ||
          null
        );
      },
      [
        favoritePokemon,
        figures,
      ]
    );


  const missingFigureMessage =
    useMemo(
      () =>
        getMissingFavoriteFigureMessage(
          language,
          favoritePokemon?.id
        ),
      [
        language,
        favoritePokemon?.id,
      ]
    );


  /* =======================================================
     FAVORITE POKEMON
  ======================================================= */

  function handleFavoritePokemonChange(
    event
  ) {
    const selectedId =
      String(
        event.target.value ||
        ""
      );


    if (!selectedId) {
      setFavoritePokemon(
        null
      );

      return;
    }


    const selected =
      POKEMON_LIST.find(
        (pokemon) =>
          pokemon.id ===
          selectedId
      );


    if (!selected) {
      return;
    }


    setFavoritePokemon(
      selected
    );
  }


  /* =======================================================
     GOOGLE AVATAR
  ======================================================= */

  function handleUseGoogleAvatar() {
    const selection =
      createGoogleAvatarSelection(
        user
      );


    setAvatarType(
      selection.avatarType
    );


    setAvatarId(
      selection.avatarId
    );


    setAvatarURL(
      selection.avatarURL
    );
  }


  /* =======================================================
     FAVORITE FIGURE AVATAR
  ======================================================= */

  function handleUseFavoriteFigureAvatar() {
    if (
      !favoriteFigure
        ?.imagePath
    ) {
      return;
    }


    setAvatarType(
      "pokemon"
    );


    setAvatarId(
      favoritePokemon.id
    );


    setAvatarURL(
      favoriteFigure.imagePath
    );
  }


  /* =======================================================
     COPY TRAINER CODE
  ======================================================= */

  async function handleCopyTrainerCode() {
    if (!trainerCode) {
      return;
    }


    try {
      await navigator
        .clipboard
        .writeText(
          trainerCode
        );


      setCopied(
        true
      );


      window.setTimeout(
        () =>
          setCopied(
            false
          ),
        1600
      );

    } catch (
      copyError
    ) {
      console.error(
        copyError
      );
    }
  }


  /* =======================================================
     SAVE
  ======================================================= */

  async function handleSave() {
    if (
      saving ||
      !user?.uid
    ) {
      return;
    }


    try {
      setSaving(
        true
      );

      setMessage(
        ""
      );

      setError(
        ""
      );


      await updateUserProfile({
        userId:
          user.uid,

        trainerCode,

        displayName,

        email:
          user.email ||
          "",

        avatarURL,

        avatarType,

        avatarId,

        favoritePokemon,

        trainerCardTheme,
      });


      setMessage(
        isTurkish
          ? "Profil kaydedildi."
          : "Profile saved."
      );

    } catch (
      saveError
    ) {
      console.error(
        saveError
      );


      setError(
        saveError.message ||
        (
          isTurkish
            ? "Profil kaydedilemedi."
            : "Profile could not be saved."
        )
      );

    } finally {
      setSaving(
        false
      );
    }
  }


  /* =======================================================
     SIGN OUT
  ======================================================= */

  async function handleSignOut() {
    if (signingOut) {
      return;
    }


    try {
      setSigningOut(
        true
      );

      await signOutUser();

    } catch (
      signOutError
    ) {
      console.error(
        signOutError
      );


      setError(
        isTurkish
          ? "Çıkış yapılamadı."
          : "Could not sign out."
      );


      setSigningOut(
        false
      );
    }
  }


  if (
    profileLoading ||
    figuresLoading
  ) {
    return (
      <section className="catalogue-status-card">
        {isTurkish
          ? "Profil yükleniyor..."
          : "Loading profile..."}
      </section>
    );
  }


  return (
    <section className="trainer-profile-page">

      <header className="page-heading">

        <p className="section-eyebrow">
          {isTurkish
            ? "TRAINER PROFİLİ"
            : "TRAINER PROFILE"}
        </p>


        <h1>
          {isTurkish
            ? "Profil ve Ayarlar"
            : "Profile & Settings"}
        </h1>


        <p>
          {isTurkish
            ? "Trainer kartını, favori Pokémon'unu ve profil görünümünü özelleştir."
            : "Customize your Trainer Card, favorite Pokémon and profile appearance."}
        </p>

      </header>


      {figuresError && (
        <div className="catalogue-status-card catalogue-error-card">
          {figuresError}
        </div>
      )}


      {/* ===================================================
          TRAINER CARD
      =================================================== */}

      <section
        className={
          `trainer-card trainer-card-${trainerCardTheme}`
        }
      >

        <div className="trainer-card-top">

          <div className="trainer-card-avatar">

            {avatarURL ? (

              <img
                src={
                  avatarURL
                }
                alt={
                  displayName ||
                  "Trainer"
                }
                referrerPolicy="no-referrer"
              />

            ) : (

              <span>
                👤
              </span>

            )}

          </div>


          <div className="trainer-card-identity">

            <span className="trainer-card-label">
              TRAINER
            </span>


            <strong>
              {displayName ||
                (
                  isTurkish
                    ? "Koleksiyoncu"
                    : "Collector"
                )}
            </strong>


            <small>
              {trainerCode}
            </small>

          </div>


          {favoriteFigure
            ?.imagePath && (

            <div className="trainer-card-favorite">

              <img
                src={
                  favoriteFigure
                    .imagePath
                }
                alt={
                  favoritePokemon
                    ?.englishName
                }
              />

            </div>

          )}

        </div>


        <div className="trainer-card-bottom">

          <span>
            ScaleDex
          </span>


          <strong>
            {favoritePokemon
              ? formatPokemonLabel(
                  favoritePokemon
                )
              : (
                  isTurkish
                    ? "Favori Pokémon seçilmedi"
                    : "No favorite Pokémon selected"
                )}
          </strong>

        </div>

      </section>


      {/* ===================================================
          ACCOUNT
      =================================================== */}

      <section className="trainer-profile-section">

        <p className="section-eyebrow">
          {isTurkish
            ? "HESAP"
            : "ACCOUNT"}
        </p>


        <h2>
          {isTurkish
            ? "Trainer Bilgileri"
            : "Trainer Details"}
        </h2>


        <label className="trainer-profile-field">

          <span>
            {isTurkish
              ? "Görünen İsim"
              : "Display Name"}
          </span>


          <input
            type="text"
            value={
              displayName
            }
            onChange={
              (event) =>
                setDisplayName(
                  event.target.value
                )
            }
            maxLength={
              40
            }
          />

        </label>


        <div className="trainer-profile-field">

          <span>
            Trainer Code
          </span>


          <div className="trainer-code-row">

            <strong>
              {trainerCode}
            </strong>


            <button
              type="button"
              onClick={
                handleCopyTrainerCode
              }
            >
              {copied
                ? (
                    isTurkish
                      ? "Kopyalandı ✓"
                      : "Copied ✓"
                  )
                : (
                    isTurkish
                      ? "Kopyala"
                      : "Copy"
                  )}
            </button>

          </div>

        </div>


        <div className="trainer-profile-email">

          <span>
            Google Account
          </span>

          <strong>
            {user?.email}
          </strong>
        </div>

      </section>


      {/* ===================================================
          FAVORITE POKEMON
      =================================================== */}

      <section className="trainer-profile-section">

        <p className="section-eyebrow">
          FAVORITE POKÉMON
        </p>


        <h2>
          {isTurkish
            ? "Favori Pokémon"
            : "Favorite Pokémon"}
        </h2>


        <label className="trainer-profile-field">

          <span>
            {isTurkish
              ? "Pokémon ara"
              : "Search Pokémon"}
          </span>


          <input
            type="search"
            value={
              pokemonSearch
            }
            onChange={
              (event) =>
                setPokemonSearch(
                  event.target.value
                )
            }
            placeholder={
              isTurkish
                ? "Örn. Raichu, Alolan, 26..."
                : "e.g. Raichu, Alolan, 26..."
            }
          />

        </label>


        <label className="trainer-profile-field">

          <span>
            {isTurkish
              ? "Pokémon seç"
              : "Choose Pokémon"}
          </span>


          <select
            value={
              favoritePokemon?.id ||
              ""
            }
            onChange={
              handleFavoritePokemonChange
            }
          >

            <option value="">
              {isTurkish
                ? "Favori Pokémon seç"
                : "Choose a favorite Pokémon"}
            </option>


            {filteredPokemon.map(
              (pokemon) => (

                <option
                  key={
                    pokemon.id
                  }
                  value={
                    pokemon.id
                  }
                >
                  {formatPokemonLabel(
                    pokemon
                  )}
                </option>

              )
            )}

          </select>

        </label>


        {favoritePokemon && (

          <div className="favorite-pokemon-preview">

            {favoriteFigure
              ?.imagePath ? (

              <>
                <div className="favorite-pokemon-image">

                  <img
                    src={
                      favoriteFigure
                        .imagePath
                    }
                    alt={
                      favoritePokemon
                        .englishName
                    }
                  />

                </div>


                <div>

                  <strong>
                    {formatPokemonLabel(
                      favoritePokemon
                    )}
                  </strong>


                  <p>
                    {isTurkish
                      ? "Şanslısın. Favorinin Scale World figürü katalogda var."
                      : "Lucky you. Your favorite already has a Scale World figure."}
                  </p>

                </div>
              </>

            ) : (

              <>
                <div className="favorite-pokemon-image favorite-pokemon-missing-image">

                  <img
                    src="/images/stats/missing-figures.png"
                    alt=""
                  />

                </div>


                <div>

                  <strong>
                    {
                      missingFigureMessage
                        .title
                    }
                  </strong>


                  <p>
                    {
                      missingFigureMessage
                        .description
                    }
                  </p>

                </div>
              </>

            )}

          </div>

        )}

      </section>


      {/* ===================================================
          AVATAR
      =================================================== */}

      <section className="trainer-profile-section">

        <p className="section-eyebrow">
          AVATAR
        </p>


        <h2>
          {isTurkish
            ? "Profil Görseli"
            : "Profile Image"}
        </h2>


        <div className="trainer-avatar-options">

          <button
            type="button"
            className={
              avatarType ===
              "google"
                ? "trainer-avatar-option trainer-avatar-option-active"
                : "trainer-avatar-option"
            }
            onClick={
              handleUseGoogleAvatar
            }
          >

            <div className="trainer-avatar-option-image">

              {getGooglePhotoURL(
                user
              ) ? (

                <img
                  src={
                    getGooglePhotoURL(
                      user
                    )
                  }
                  alt="Google"
                  referrerPolicy="no-referrer"
                />

              ) : (

                <span>
                  G
                </span>

              )}

            </div>


            <span>
              Google
            </span>

          </button>


          <button
            type="button"
            className={
              avatarType ===
              "pokemon"
                ? "trainer-avatar-option trainer-avatar-option-active"
                : "trainer-avatar-option"
            }
            onClick={
              handleUseFavoriteFigureAvatar
            }
            disabled={
              !favoriteFigure
                ?.imagePath
            }
          >

            <div className="trainer-avatar-option-image">

              {favoriteFigure
                ?.imagePath ? (

                <img
                  src={
                    favoriteFigure
                      .imagePath
                  }
                  alt=""
                />

              ) : (

                <span>
                  ?
                </span>

              )}

            </div>


            <span>
              {isTurkish
                ? "Favori Pokémon"
                : "Favorite Pokémon"}
            </span>

          </button>

        </div>

      </section>


      {/* ===================================================
          THEMES
      =================================================== */}

      <section className="trainer-profile-section">

        <p className="section-eyebrow">
          TRAINER CARD
        </p>


        <h2>
          {isTurkish
            ? "Kart Teması"
            : "Card Theme"}
        </h2>


        <div className="trainer-theme-grid">

          {TRAINER_CARD_THEMES.map(
            (theme) => (

              <button
                key={
                  theme
                }
                type="button"
                className={
                  trainerCardTheme ===
                  theme
                    ? `trainer-theme-option trainer-theme-option-${theme} trainer-theme-option-active`
                    : `trainer-theme-option trainer-theme-option-${theme}`
                }
                onClick={
                  () =>
                    setTrainerCardTheme(
                      theme
                    )
                }
              >

                <span className="trainer-theme-swatch" />


                <strong>
                  {formatThemeName(
                    theme
                  )}
                </strong>

              </button>

            )
          )}

        </div>

      </section>


      {/* ===================================================
          ACTIONS
      =================================================== */}

      <section className="trainer-profile-actions">

        <button
          type="button"
          className="trainer-profile-save"
          onClick={
            handleSave
          }
          disabled={
            saving ||
            !displayName.trim()
          }
        >
          {saving
            ? (
                isTurkish
                  ? "Kaydediliyor..."
                  : "Saving..."
              )
            : (
                isTurkish
                  ? "Profili Kaydet"
                  : "Save Profile"
              )}
        </button>


        <button
          type="button"
          className="trainer-profile-signout"
          onClick={
            handleSignOut
          }
          disabled={
            signingOut
          }
        >
          {signingOut
            ? (
                isTurkish
                  ? "Çıkış yapılıyor..."
                  : "Signing out..."
              )
            : (
                isTurkish
                  ? "Çıkış Yap"
                  : "Sign Out"
              )}
        </button>

      </section>


      {message && (
        <p className="trainer-profile-success">
          {message}
        </p>
      )}


      {error && (
        <p className="trainer-profile-error">
          {error}
        </p>
      )}

    </section>
  );
}


/* =========================================================
   GOOGLE PHOTO HELPER
========================================================= */

function getGooglePhotoURL(
  user
) {
  const direct =
    String(
      user?.photoURL ||
      ""
    ).trim();


  if (direct) {
    return direct;
  }


  if (
    Array.isArray(
      user?.providerData
    )
  ) {
    const providerPhoto =
      user.providerData
        .map(
          (provider) =>
            String(
              provider?.photoURL ||
              ""
            ).trim()
        )
        .find(
          Boolean
        );


    if (
      providerPhoto
    ) {
      return providerPhoto;
    }
  }


  return "";
}


/* =========================================================
   THEME NAME
========================================================= */

function formatThemeName(
  theme
) {
  if (!theme) {
    return "";
  }


  return (
    theme.charAt(
      0
    ).toUpperCase() +
    theme.slice(
      1
    )
  );
}


export default Settings;