import {
  useEffect,
  useRef,
  useState,
} from "react";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import {
  useAuth,
} from "../context/AuthContext";

import {
  useLanguage,
} from "../context/LanguageContext";

import {
  areUsersFriends,
  findPublicProfileByUid,
} from "../services/friendService";

import {
  ensureConversation,
  markConversationRead,
  sendMessage,
  subscribeToMessages,
} from "../services/messageService";

import "../messaging.css";


const MAX_MESSAGE_LENGTH =
  1000;


function Chat() {
  const {
    friendUid = "",
  } = useParams();

  const navigate =
    useNavigate();

  const {
    user,
  } = useAuth();

  const {
    language,
  } = useLanguage();

  const isTurkish =
    language === "tr";

  const [
    friend,
    setFriend,
  ] = useState(null);

  const [
    messages,
    setMessages,
  ] = useState([]);

  const [
    text,
    setText,
  ] = useState("");

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    sending,
    setSending,
  ] = useState(false);

  const [
    friendshipActive,
    setFriendshipActive,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  const messagesEndRef =
    useRef(null);


  useEffect(() => {
    let cancelled =
      false;

    let unsubscribeMessages =
      null;


    async function prepareChat() {
      if (
        !user?.uid ||
        !friendUid ||
        friendUid === user.uid
      ) {
        setLoading(
          false
        );

        return;
      }

      setLoading(
        true
      );

      setError(
        ""
      );


      try {
        const [
          profile,
          friends,
        ] =
          await Promise.all([
            findPublicProfileByUid(
              friendUid
            ),

            areUsersFriends(
              user.uid,
              friendUid
            ),
          ]);

        if (cancelled) {
          return;
        }

        setFriend(
          profile
        );

        setFriendshipActive(
          friends
        );

        if (!friends) {
          setLoading(
            false
          );

          return;
        }

        await ensureConversation({
          currentUserId:
            user.uid,

          friendUserId:
            friendUid,
        });

        if (cancelled) {
          return;
        }

        await markConversationRead({
          currentUserId:
            user.uid,

          friendUserId:
            friendUid,
        });

        unsubscribeMessages =
          subscribeToMessages({
            currentUserId:
              user.uid,

            friendUserId:
              friendUid,

            onChange:
              (nextMessages) => {
                if (cancelled) {
                  return;
                }

                setMessages(
                  nextMessages
                );

                const latestMessage =
                  nextMessages[
                    nextMessages.length - 1
                  ];

                if (
                  latestMessage?.senderId ===
                  friendUid
                ) {
                  markConversationRead({
                    currentUserId:
                      user.uid,

                    friendUserId:
                      friendUid,
                  }).catch(
                    (readError) => {
                      console.warn(
                        "Conversation could not be marked as read:",
                        readError
                      );
                    }
                  );
                }
              },

            onError:
              (subscriptionError) => {
                console.error(
                  subscriptionError
                );

                if (!cancelled) {
                  setError(
                    isTurkish
                      ? "Mesajlar yüklenemedi."
                      : "Messages could not be loaded."
                  );
                }
              },
          });

      } catch (
        loadError
      ) {
        console.error(
          "Chat could not be prepared:",
          loadError
        );

        if (!cancelled) {
          setError(
            isTurkish
              ? "Sohbet açılamadı."
              : "Chat could not be opened."
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(
            false
          );
        }
      }
    }


    prepareChat();


    return () => {
      cancelled =
        true;

      unsubscribeMessages?.();
    };

  }, [
    friendUid,
    user?.uid,
    isTurkish,
  ]);


  useEffect(() => {
    messagesEndRef.current
      ?.scrollIntoView({
        behavior:
          "smooth",

        block:
          "end",
      });
  }, [
    messages,
  ]);


  async function handleSubmit(
    event
  ) {
    event.preventDefault();

    const normalizedText =
      text.trim();

    if (
      sending ||
      !friendshipActive ||
      !normalizedText
    ) {
      return;
    }

    if (
      normalizedText.length >
      MAX_MESSAGE_LENGTH
    ) {
      setError(
        isTurkish
          ? `Mesaj en fazla ${MAX_MESSAGE_LENGTH} karakter olabilir.`
          : `Messages can be up to ${MAX_MESSAGE_LENGTH} characters.`
      );

      return;
    }


    try {
      setSending(
        true
      );

      setError(
        ""
      );

      await sendMessage({
        currentUserId:
          user.uid,

        friendUserId:
          friendUid,

        text:
          normalizedText,
      });

      setText(
        ""
      );

    } catch (
      sendError
    ) {
      console.error(
        "Message could not be sent:",
        sendError
      );

      if (
        sendError?.message ===
        "MESSAGING_REQUIRES_FRIENDSHIP"
      ) {
        setFriendshipActive(
          false
        );

        setError(
          isTurkish
            ? "Mesaj göndermek için arkadaş olmanız gerekiyor."
            : "You need to be friends to send messages."
        );

      } else {
        setError(
          isTurkish
            ? "Mesaj gönderilemedi."
            : "Message could not be sent."
        );
      }

    } finally {
      setSending(
        false
      );
    }
  }


  if (loading) {
    return (
      <section className="chat-page">
        <div className="chat-state-card">
          {isTurkish
            ? "Sohbet yükleniyor..."
            : "Loading chat..."}
        </div>
      </section>
    );
  }


  if (
    !friendUid ||
    friendUid === user?.uid
  ) {
    return (
      <section className="chat-page">
        <div className="chat-state-card">
          <p>
            {isTurkish
              ? "Geçersiz sohbet."
              : "Invalid chat."}
          </p>

          <button
            type="button"
            onClick={
              () =>
                navigate(
                  "/friends"
                )
            }
          >
            {isTurkish
              ? "Arkadaşlara Dön"
              : "Back to Friends"}
          </button>
        </div>
      </section>
    );
  }


  return (
    <section className="chat-page">

      <header className="chat-header">
        <div className="chat-header-main">
          <Link
            to="/friends"
            className="chat-back-link"
          >
            ←
          </Link>

          <ChatAvatar
            profile={
              friend
            }
          />

          <div>
            <p className="section-eyebrow">
              {isTurkish
                ? "MESAJLAR"
                : "MESSAGES"}
            </p>

            <h1>
              {friend?.displayName ||
                "Trainer"}
            </h1>

            {friend?.trainerCode && (
              <small>
                {friend.trainerCode}
              </small>
            )}
          </div>
        </div>

        {friend?.trainerCode && (
          <Link
            to={
              `/friends/${friend.trainerCode}`
            }
            className="chat-collection-link"
          >
            {isTurkish
              ? "Koleksiyonu Gör"
              : "View Collection"}
          </Link>
        )}
      </header>


      {!friendshipActive ? (
        <div className="chat-state-card">
          <strong>
            {isTurkish
              ? "Bu sohbet kullanılamıyor."
              : "This chat is unavailable."}
          </strong>

          <p>
            {isTurkish
              ? "Yalnızca arkadaş olduğun kullanıcılarla mesajlaşabilirsin."
              : "You can only message users who are your friends."}
          </p>

          <Link
            to="/friends"
            className="chat-primary-link"
          >
            {isTurkish
              ? "Arkadaşlara Dön"
              : "Back to Friends"}
          </Link>
        </div>
      ) : (
        <>
          <div className="chat-thread">
            {messages.length === 0 ? (
              <div className="chat-empty">
                <strong>
                  {isTurkish
                    ? "İlk mesajı sen gönder."
                    : "Send the first message."}
                </strong>

                <p>
                  {isTurkish
                    ? "ScaleDex sohbeti yalnızca karşılıklı arkadaşlar arasında çalışır."
                    : "ScaleDex chat is available only between mutual friends."}
                </p>
              </div>
            ) : (
              messages.map(
                (item) => {
                  const mine =
                    item.senderId ===
                    user.uid;

                  return (
                    <article
                      key={
                        item.id
                      }
                      className={
                        mine
                          ? "chat-message chat-message-mine"
                          : "chat-message chat-message-theirs"
                      }
                    >
                      <p>
                        {item.text}
                      </p>

                      <time>
                        {formatMessageTime(
                          item.createdAt,
                          language
                        )}
                      </time>
                    </article>
                  );
                }
              )
            )}

            <div
              ref={
                messagesEndRef
              }
            />
          </div>


          <form
            className="chat-composer"
            onSubmit={
              handleSubmit
            }
          >
            <textarea
              value={
                text
              }
              onChange={
                (event) =>
                  setText(
                    event.target.value
                  )
              }
              placeholder={
                isTurkish
                  ? "Mesajını yaz..."
                  : "Write a message..."
              }
              maxLength={
                MAX_MESSAGE_LENGTH
              }
              rows={
                2
              }
              disabled={
                sending
              }
            />

            <div className="chat-composer-footer">
              <small>
                {text.length}/
                {MAX_MESSAGE_LENGTH}
              </small>

              <button
                type="submit"
                disabled={
                  sending ||
                  !text.trim()
                }
              >
                {sending
                  ? (
                      isTurkish
                        ? "Gönderiliyor..."
                        : "Sending..."
                    )
                  : (
                      isTurkish
                        ? "Gönder"
                        : "Send"
                    )}
              </button>
            </div>
          </form>
        </>
      )}


      {error && (
        <p className="chat-error">
          {error}
        </p>
      )}

    </section>
  );
}


function ChatAvatar({
  profile,
}) {
  return (
    <div className="chat-avatar">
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


function formatMessageTime(
  timestamp,
  language
) {
  const date =
    timestamp?.toDate?.();

  if (!date) {
    return "";
  }

  return new Intl.DateTimeFormat(
    language === "tr"
      ? "tr-TR"
      : "en-US",
    {
      day:
        "2-digit",

      month:
        "short",

      hour:
        "2-digit",

      minute:
        "2-digit",
    }
  ).format(
    date
  );
}


export default Chat;
