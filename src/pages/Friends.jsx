import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  Link,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  acceptFriendRequest,
  areUsersFriends,
  declineFriendRequest,
  findPublicProfileByTrainerCode,
  findPublicProfileByUid,
  hasSentFriendRequest,
  removeFriend,
  sendFriendRequest,
  subscribeToFriendRequests,
  subscribeToFriends,
} from "../services/friendService";

import {
  getUnreadCountForFriend,
  subscribeToUserConversations,
} from "../services/messageService";

import "../messaging.css";


function Friends() {
  const {
    user,
  } = useAuth();


  const {
    language,
  } = useLanguage();


  const isTurkish =
    language === "tr";


  const [
    myProfile,
    setMyProfile,
  ] = useState(null);


  const [
    trainerCode,
    setTrainerCode,
  ] = useState("");


  const [
    searchResult,
    setSearchResult,
  ] = useState(null);


  const [
    searchResultStatus,
    setSearchResultStatus,
  ] = useState("idle");


  const [
    rawFriends,
    setRawFriends,
  ] = useState([]);


  const [
    friends,
    setFriends,
  ] = useState([]);


  const [
    requests,
    setRequests,
  ] = useState([]);


  const [
    conversations,
    setConversations,
  ] = useState([]);


  const [
    loading,
    setLoading,
  ] = useState(false);


  const [
    removingFriendId,
    setRemovingFriendId,
  ] = useState("");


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
     CURRENT PUBLIC PROFILE
  ======================================================= */

  useEffect(() => {
    let cancelled =
      false;


    async function loadMyProfile() {
      if (!user?.uid) {
        setMyProfile(
          null
        );

        return;
      }


      try {
        const profile =
          await findPublicProfileByUid(
            user.uid
          );


        if (!cancelled) {
          setMyProfile(
            profile
          );
        }

      } catch (
        loadError
      ) {
        console.error(
          "Current public profile could not be loaded:",
          loadError
        );
      }
    }


    loadMyProfile();


    return () => {
      cancelled =
        true;
    };

  }, [
    user?.uid,
  ]);


  /* =======================================================
     FRIEND + REQUEST SUBSCRIPTIONS
  ======================================================= */

  useEffect(() => {
    if (!user?.uid) {
      setRawFriends(
        []
      );

      setRequests(
        []
      );

      return;
    }


    const unsubscribeFriends =
      subscribeToFriends(
        user.uid,

        setRawFriends,

        (subscriptionError) => {
          console.error(
            subscriptionError
          );


          setError(
            isTurkish
              ? "Arkadaş listesi yüklenemedi."
              : "Friends could not be loaded."
          );
        }
      );


    const unsubscribeRequests =
      subscribeToFriendRequests(
        user.uid,

        setRequests,

        (subscriptionError) => {
          console.error(
            subscriptionError
          );


          setError(
            isTurkish
              ? "Arkadaşlık istekleri yüklenemedi."
              : "Friend requests could not be loaded."
          );
        }
      );


    return () => {
      unsubscribeFriends?.();
      unsubscribeRequests?.();
    };

  }, [
    user?.uid,
    isTurkish,
  ]);


  /* =======================================================
     MESSAGE CONVERSATIONS
  ======================================================= */

  useEffect(() => {
    if (!user?.uid) {
      setConversations(
        []
      );

      return;
    }

    return subscribeToUserConversations(
      user.uid,

      setConversations,

      (subscriptionError) => {
        console.error(
          subscriptionError
        );
      }
    );

  }, [
    user?.uid,
  ]);


  /* =======================================================
     REFRESH FRIEND PUBLIC PROFILES
  ======================================================= */

  useEffect(() => {
    let cancelled =
      false;


    async function hydrateFriends() {
      if (
        !Array.isArray(
          rawFriends
        ) ||
        rawFriends.length ===
          0
      ) {
        setFriends(
          []
        );

        return;
      }


      try {
        const hydrated =
          await Promise.all(
            rawFriends.map(
              async (
                friend
              ) => {
                const friendUid =
                  String(
                    friend.friendUid ||
                    friend.id ||
                    ""
                  ).trim();


                if (!friendUid) {
                  return friend;
                }


                try {
                  const publicProfile =
                    await findPublicProfileByUid(
                      friendUid
                    );


                  if (
                    publicProfile
                  ) {
                    return {
                      ...friend,
                      ...publicProfile,

                      friendUid,
                    };
                  }

                } catch (
                  profileError
                ) {
                  console.warn(
                    "Friend public profile could not be refreshed:",
                    profileError
                  );
                }


                return {
                  ...friend,
                  friendUid,
                };
              }
            )
          );


        if (!cancelled) {
          setFriends(
            hydrated
          );
        }

      } catch (
        hydrateError
      ) {
        console.error(
          "Friend profiles could not be refreshed:",
          hydrateError
        );


        if (!cancelled) {
          setFriends(
            rawFriends
          );
        }
      }
    }


    hydrateFriends();


    return () => {
      cancelled =
        true;
    };

  }, [
    rawFriends,
  ]);


  /* =======================================================
     NORMALIZED TRAINER CODE
  ======================================================= */

  const normalizedCode =
    useMemo(
      () =>
        String(
          trainerCode ||
          ""
        )
          .trim()
          .toUpperCase(),
      [
        trainerCode,
      ]
    );


  const unreadMessageCount =
    (friendUserId) =>
      getUnreadCountForFriend({
        conversations,
        friendUserId,
      });


  /* =======================================================
     SEARCH TRAINER
  ======================================================= */

  async function handleSearch(
    event
  ) {
    event.preventDefault();


    if (loading) {
      return;
    }


    setError(
      ""
    );

    setMessage(
      ""
    );

    setSearchResult(
      null
    );

    setSearchResultStatus(
      "idle"
    );


    if (!normalizedCode) {
      setError(
        isTurkish
          ? "Trainer Code gir."
          : "Enter a Trainer Code."
      );

      return;
    }


    try {
      setLoading(
        true
      );


      const profile =
        await findPublicProfileByTrainerCode(
          normalizedCode
        );


      if (!profile) {
        setError(
          isTurkish
            ? "Bu Trainer Code ile eşleşen kullanıcı bulunamadı."
            : "No trainer was found with this Trainer Code."
        );

        return;
      }


      if (
        profile.uid ===
        user?.uid
      ) {
        setError(
          isTurkish
            ? "Bu senin kendi Trainer Code'un."
            : "That's your own Trainer Code."
        );

        return;
      }


      const [
        alreadyFriends,
        requestAlreadySent,
      ] =
        await Promise.all([
          areUsersFriends(
            user.uid,
            profile.uid
          ),

          hasSentFriendRequest({
            fromUserId:
              user.uid,

            toUserId:
              profile.uid,
          }),
        ]);


      setSearchResult(
        profile
      );


      if (
        alreadyFriends
      ) {
        setSearchResultStatus(
          "friend"
        );

      } else if (
        requestAlreadySent
      ) {
        setSearchResultStatus(
          "pending"
        );

      } else {
        setSearchResultStatus(
          "available"
        );
      }

    } catch (
      searchError
    ) {
      console.error(
        "Trainer search failed:",
        searchError
      );


      setError(
        searchError.message ||
        (
          isTurkish
            ? "Trainer araması başarısız oldu."
            : "Trainer search failed."
        )
      );

    } finally {
      setLoading(
        false
      );
    }
  }


  /* =======================================================
     SEND REQUEST
  ======================================================= */

  async function handleSendRequest() {
    if (
      loading ||
      !searchResult
    ) {
      return;
    }


    try {
      setLoading(
        true
      );

      setError(
        ""
      );

      setMessage(
        ""
      );


      await sendFriendRequest({
        fromUser:
          user,

        toProfile:
          searchResult,
      });


      setSearchResultStatus(
        "pending"
      );


      setMessage(
        isTurkish
          ? "Arkadaşlık isteği gönderildi."
          : "Friend request sent."
      );

    } catch (
      requestError
    ) {
      console.error(
        "Friend request could not be sent:",
        requestError
      );


      setError(
        requestError.message ||
        (
          isTurkish
            ? "Arkadaşlık isteği gönderilemedi."
            : "Friend request could not be sent."
        )
      );

    } finally {
      setLoading(
        false
      );
    }
  }


  /* =======================================================
     ACCEPT REQUEST
  ======================================================= */

  async function handleAccept(
    request
  ) {
    try {
      setError(
        ""
      );

      setMessage(
        ""
      );


      await acceptFriendRequest({
        currentUser:
          user,

        request,
      });


      setMessage(
        isTurkish
          ? "Arkadaşlık isteği kabul edildi."
          : "Friend request accepted."
      );

    } catch (
      acceptError
    ) {
      console.error(
        acceptError
      );


      setError(
        acceptError.message ||
        (
          isTurkish
            ? "Arkadaşlık isteği kabul edilemedi."
            : "Friend request could not be accepted."
        )
      );
    }
  }


  /* =======================================================
     DECLINE REQUEST
  ======================================================= */

  async function handleDecline(
    request
  ) {
    try {
      setError(
        ""
      );

      setMessage(
        ""
      );


      await declineFriendRequest({
        currentUserId:
          user.uid,

        requestId:
          request.id,
      });


      setMessage(
        isTurkish
          ? "Arkadaşlık isteği reddedildi."
          : "Friend request declined."
      );

    } catch (
      declineError
    ) {
      console.error(
        declineError
      );


      setError(
        declineError.message ||
        (
          isTurkish
            ? "Arkadaşlık isteği reddedilemedi."
            : "Friend request could not be declined."
        )
      );
    }
  }


  /* =======================================================
     REMOVE FRIEND
  ======================================================= */

  async function handleRemoveFriend(
    friend
  ) {
    const friendUid =
      String(
        friend?.friendUid ||
        friend?.uid ||
        friend?.id ||
        ""
      ).trim();


    if (!friendUid) {
      return;
    }


    const confirmed =
      window.confirm(
        isTurkish
          ? `${friend.displayName || "Trainer"} adlı kullanıcıyı arkadaşlarından çıkarmak istiyor musun?`
          : `Remove ${friend.displayName || "Trainer"} from your friends?`
      );


    if (!confirmed) {
      return;
    }


    try {
      setRemovingFriendId(
        friendUid
      );

      setError(
        ""
      );

      setMessage(
        ""
      );


      await removeFriend({
        currentUserId:
          user.uid,

        friendUserId:
          friendUid,
      });


      if (
        searchResult?.uid ===
        friendUid
      ) {
        setSearchResultStatus(
          "available"
        );
      }


      setMessage(
        isTurkish
          ? "Arkadaşlıktan çıkarıldı."
          : "Friend removed."
      );

    } catch (
      removeError
    ) {
      console.error(
        removeError
      );


      setError(
        removeError.message ||
        (
          isTurkish
            ? "Arkadaş silinemedi."
            : "Friend could not be removed."
        )
      );

    } finally {
      setRemovingFriendId(
        ""
      );
    }
  }


  /* =======================================================
     COPY OWN TRAINER CODE
  ======================================================= */

  async function handleCopyMyCode() {
    if (
      !myProfile?.trainerCode
    ) {
      return;
    }


    try {
      await navigator
        .clipboard
        .writeText(
          myProfile.trainerCode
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


  return (
    <section className="friends-page">

      {/* ===================================================
          HEADER
      =================================================== */}

      <header className="page-heading">

        <p className="section-eyebrow">
          {isTurkish
            ? "SOSYAL"
            : "SOCIAL"}
        </p>


        <h1>
          {isTurkish
            ? "Arkadaşlar"
            : "Friends"}
        </h1>


        <p>
          {isTurkish
            ? "Trainer Code ile koleksiyoncuları bul, arkadaş ekle ve koleksiyonlarını keşfet."
            : "Find collectors by Trainer Code, add friends and explore their collections."}
        </p>

      </header>


      {/* ===================================================
          OWN TRAINER CARD
      =================================================== */}

      {myProfile && (

        <section
          className={
            `trainer-card trainer-card-${myProfile.trainerCardTheme || "red"}`
          }
        >

          <div className="trainer-card-top">

            <TrainerAvatar
              profile={
                myProfile
              }
            />


            <div className="trainer-card-identity">

              <span className="trainer-card-label">
                {isTurkish
                  ? "SENİN TRAINER CARD'IN"
                  : "YOUR TRAINER CARD"}
              </span>


              <strong>
                {myProfile.displayName ||
                  "Trainer"}
              </strong>


              <small>
                {myProfile.trainerCode}
              </small>

            </div>

          </div>


          <div className="trainer-card-bottom">

            <span>
              ScaleDex
            </span>


            <button
              type="button"
              className="trainer-code-copy-button"
              onClick={
                handleCopyMyCode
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
                      ? "Trainer Code'u Kopyala"
                      : "Copy Trainer Code"
                  )}
            </button>

          </div>

        </section>

      )}


      {/* ===================================================
          SEARCH
      =================================================== */}

      <section className="friends-panel">

        <p className="section-eyebrow">
          {isTurkish
            ? "TRAINER BUL"
            : "FIND TRAINER"}
        </p>


        <h2>
          {isTurkish
            ? "Arkadaş Ekle"
            : "Add a Friend"}
        </h2>


        <form
          className="friends-search"
          onSubmit={
            handleSearch
          }
        >

          <input
            value={
              trainerCode
            }
            onChange={
              (event) =>
                setTrainerCode(
                  event.target.value
                )
            }
            placeholder="SDX-XXXXXX"
            autoComplete="off"
          />


          <button
            type="submit"
            disabled={
              loading ||
              !normalizedCode
            }
          >
            {loading
              ? (
                  isTurkish
                    ? "Aranıyor..."
                    : "Searching..."
                )
              : (
                  isTurkish
                    ? "Ara"
                    : "Search"
                )}
          </button>

        </form>


        {searchResult && (

          <div className="friends-search-result">

            <MiniTrainerCard
              profile={
                searchResult
              }
              isTurkish={
                isTurkish
              }
            />


            <div className="friend-card-actions">

              {searchResultStatus ===
                "available" && (

                <button
                  type="button"
                  onClick={
                    handleSendRequest
                  }
                  disabled={
                    loading
                  }
                >
                  {isTurkish
                    ? "Arkadaş Ekle"
                    : "Add Friend"}
                </button>

              )}


              {searchResultStatus ===
                "pending" && (

                <button
                  type="button"
                  disabled
                >
                  {isTurkish
                    ? "İstek Gönderildi"
                    : "Request Sent"}
                </button>

              )}


              {searchResultStatus ===
                "friend" && (

                <>
                  <Link
                    to={
                      `/messages/${searchResult.uid}`
                    }
                    className="friend-message-link"
                  >
                    {isTurkish
                      ? "Mesaj Gönder"
                      : "Message"}

                    {unreadMessageCount(
                      searchResult.uid
                    ) > 0 && (
                      <span className="friend-message-badge">
                        {unreadMessageCount(
                          searchResult.uid
                        )}
                      </span>
                    )}
                  </Link>


                  <Link
                    to={
                      `/friends/${searchResult.trainerCode}`
                    }
                    className="trainer-profile-save"
                  >
                    {isTurkish
                      ? "Koleksiyonu Gör"
                      : "View Collection"}
                  </Link>


                  <button
                    type="button"
                    disabled
                  >
                    {isTurkish
                      ? "Zaten Arkadaşsınız"
                      : "Already Friends"}
                  </button>
                </>

              )}

            </div>

          </div>

        )}

      </section>


      {/* ===================================================
          REQUESTS
      =================================================== */}

      <section className="friends-panel">

        <div className="friends-heading">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "İSTEKLER"
                : "REQUESTS"}
            </p>


            <h2>
              {isTurkish
                ? "Gelen Arkadaşlık İstekleri"
                : "Incoming Requests"}
            </h2>

          </div>


          <span className="section-count">
            {requests.length}
          </span>

        </div>


        {requests.length ===
        0 ? (

          <p className="friends-empty">
            {isTurkish
              ? "Bekleyen arkadaşlık isteği yok."
              : "No pending friend requests."}
          </p>

        ) : (

          <div className="friends-list">

            {requests.map(
              (request) => (

                <article
                  key={
                    request.id
                  }
                  className="friends-request-card"
                >

                  <MiniTrainerCard
                    profile={
                      createRequestProfile(
                        request
                      )
                    }
                    isTurkish={
                      isTurkish
                    }
                  />


                  <div className="friend-card-actions">

                    <button
                      type="button"
                      onClick={
                        () =>
                          handleAccept(
                            request
                          )
                      }
                    >
                      {isTurkish
                        ? "Kabul Et"
                        : "Accept"}
                    </button>


                    <button
                      type="button"
                      className="friend-secondary"
                      onClick={
                        () =>
                          handleDecline(
                            request
                          )
                      }
                    >
                      {isTurkish
                        ? "Reddet"
                        : "Decline"}
                    </button>

                  </div>

                </article>

              )
            )}

          </div>

        )}

      </section>


      {/* ===================================================
          FRIEND LIST
      =================================================== */}

      <section className="friends-panel">

        <div className="friends-heading">

          <div>

            <p className="section-eyebrow">
              {isTurkish
                ? "AĞIN"
                : "YOUR NETWORK"}
            </p>


            <h2>
              {isTurkish
                ? "Arkadaş Listesi"
                : "Friend List"}
            </h2>

          </div>


          <span className="section-count">
            {friends.length}
          </span>

        </div>


        {friends.length ===
        0 ? (

          <p className="friends-empty">
            {isTurkish
              ? "Henüz arkadaş eklemedin."
              : "You have not added any friends yet."}
          </p>

        ) : (

          <div className="friends-list">

            {friends.map(
              (friend) => {
                const friendUid =
                  friend.friendUid ||
                  friend.uid ||
                  friend.id;


                const removing =
                  removingFriendId ===
                  friendUid;


                return (

                  <article
                    key={
                      friendUid
                    }
                    className="friends-network-card"
                  >

                    <MiniTrainerCard
                      profile={
                        friend
                      }
                      isTurkish={
                        isTurkish
                      }
                    />


                    <div className="friend-card-actions">

                      <Link
                        to={
                          `/messages/${friendUid}`
                        }
                        className="friend-message-link"
                      >
                        {isTurkish
                          ? "Mesaj"
                          : "Message"}

                        {unreadMessageCount(
                          friendUid
                        ) > 0 && (
                          <span className="friend-message-badge">
                            {unreadMessageCount(
                              friendUid
                            )}
                          </span>
                        )}
                      </Link>


                      <Link
                        to={
                          `/friends/${friend.trainerCode}`
                        }
                        className="trainer-profile-save"
                      >
                        {isTurkish
                          ? "Koleksiyonu Gör"
                          : "View Collection"}
                      </Link>


                      <button
                        type="button"
                        className="friend-secondary"
                        onClick={
                          () =>
                            handleRemoveFriend(
                              friend
                            )
                        }
                        disabled={
                          removing
                        }
                      >
                        {removing
                          ? (
                              isTurkish
                                ? "Siliniyor..."
                                : "Removing..."
                            )
                          : (
                              isTurkish
                                ? "Arkadaşlıktan Çıkar"
                                : "Remove Friend"
                            )}
                      </button>

                    </div>

                  </article>

                );
              }
            )}

          </div>

        )}

      </section>


      {/* ===================================================
          STATUS
      =================================================== */}

      {message && (
        <p className="friends-message">
          {message}
        </p>
      )}


      {error && (
        <p className="friends-error">
          {error}
        </p>
      )}

    </section>
  );
}


/* =========================================================
   TRAINER AVATAR
========================================================= */

function TrainerAvatar({
  profile,
}) {
  return (
    <div className="trainer-card-avatar">

      {profile?.avatarURL ? (

        <img
          src={
            profile.avatarURL
          }
          alt={
            profile.displayName ||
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
  );
}


/* =========================================================
   MINI TRAINER CARD
========================================================= */

function MiniTrainerCard({
  profile,
  isTurkish,
}) {
  const theme =
    profile?.trainerCardTheme ||
    "red";


  return (
    <div
      className={
        `trainer-card trainer-card-${theme}`
      }
    >

      <div className="trainer-card-top">

        <TrainerAvatar
          profile={
            profile
          }
        />


        <div className="trainer-card-identity">

          <span className="trainer-card-label">
            TRAINER
          </span>


          <strong>
            {profile?.displayName ||
              "Trainer"}
          </strong>


          <small>
            {profile?.trainerCode ||
              ""}
          </small>

        </div>

      </div>


      <div className="trainer-card-bottom">

        <span>
          ScaleDex
        </span>


        <strong>
          {formatFavoritePokemon(
            profile?.favoritePokemon,
            isTurkish
          )}
        </strong>

      </div>

    </div>
  );
}


/* =========================================================
   REQUEST PROFILE
========================================================= */

function createRequestProfile(
  request
) {
  return {
    uid:
      request.fromUid,

    trainerCode:
      request.fromTrainerCode,

    displayName:
      request.fromDisplayName ||
      "Trainer",

    avatarURL:
      request.fromAvatarURL ||
      request.fromPhotoURL ||
      "",

    avatarType:
      request.fromAvatarType ||
      "google",

    avatarId:
      request.fromAvatarId ||
      "",

    favoritePokemon:
      request.fromFavoritePokemon ||
      null,

    trainerCardTheme:
      request.fromTrainerCardTheme ||
      "red",
  };
}


/* =========================================================
   FAVORITE LABEL
========================================================= */

function formatFavoritePokemon(
  pokemon,
  isTurkish
) {
  if (!pokemon) {
    return (
      isTurkish
        ? "Favori Pokémon seçilmedi"
        : "No favorite Pokémon selected"
    );
  }


  const dex =
    String(
      pokemon.nationalDexNumber ||
      ""
    ).padStart(
      4,
      "0"
    );


  const form =
    pokemon.formName
      ? ` · ${pokemon.formName}`
      : "";


  return (
    `#${dex} ${pokemon.englishName}${form}`
  );
}


export default Friends;