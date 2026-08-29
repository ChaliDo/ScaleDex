import {
  collection,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";

import {
  db,
} from "../firebase/firestore";


const MAX_MESSAGE_LENGTH =
  1000;


function clean(
  value
) {
  return String(
    value || ""
  ).trim();
}


export function getConversationId(
  firstUserId,
  secondUserId
) {
  const firstUid =
    clean(
      firstUserId
    );

  const secondUid =
    clean(
      secondUserId
    );

  if (
    !firstUid ||
    !secondUid ||
    firstUid === secondUid
  ) {
    return "";
  }

  return [
    firstUid,
    secondUid,
  ]
    .sort()
    .join("__");
}


function getParticipants(
  firstUserId,
  secondUserId
) {
  return [
    clean(
      firstUserId
    ),
    clean(
      secondUserId
    ),
  ]
    .filter(
      Boolean
    )
    .sort();
}


async function friendshipExists(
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
    return false;
  }

  const snapshot =
    await getDoc(
      doc(
        db,
        "users",
        currentUid,
        "friends",
        friendUid
      )
    );

  return snapshot.exists();
}


export async function ensureConversation({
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

  const conversationId =
    getConversationId(
      currentUid,
      friendUid
    );

  if (!conversationId) {
    throw new Error(
      "INVALID_CONVERSATION"
    );
  }

  const friends =
    await friendshipExists(
      currentUid,
      friendUid
    );

  if (!friends) {
    throw new Error(
      "MESSAGING_REQUIRES_FRIENDSHIP"
    );
  }

  await setDoc(
    doc(
      db,
      "conversations",
      conversationId
    ),
    {
      participants:
        getParticipants(
          currentUid,
          friendUid
        ),
    },
    {
      merge: true,
    }
  );

  return conversationId;
}


export function subscribeToMessages({
  currentUserId,
  friendUserId,
  onChange,
  onError,
}) {
  const conversationId =
    getConversationId(
      currentUserId,
      friendUserId
    );

  if (!conversationId) {
    onChange?.(
      []
    );

    return () => {};
  }

  const messagesQuery =
    query(
      collection(
        db,
        "conversations",
        conversationId,
        "messages"
      ),

      orderBy(
        "createdAt",
        "desc"
      ),

      limit(
        100
      )
    );

  return onSnapshot(
    messagesQuery,

    (snapshot) => {
      const messages =
        snapshot.docs
          .map(
            (item) => ({
              id:
                item.id,

              ...item.data(),
            })
          )
          .reverse();

      onChange?.(
        messages
      );
    },

    onError
  );
}


export async function sendMessage({
  currentUserId,
  friendUserId,
  text,
}) {
  const currentUid =
    clean(
      currentUserId
    );

  const friendUid =
    clean(
      friendUserId
    );

  const normalizedText =
    clean(
      text
    );

  const conversationId =
    getConversationId(
      currentUid,
      friendUid
    );

  if (!conversationId) {
    throw new Error(
      "INVALID_CONVERSATION"
    );
  }

  if (!normalizedText) {
    throw new Error(
      "MESSAGE_EMPTY"
    );
  }

  if (
    normalizedText.length >
    MAX_MESSAGE_LENGTH
  ) {
    throw new Error(
      "MESSAGE_TOO_LONG"
    );
  }

  const friends =
    await friendshipExists(
      currentUid,
      friendUid
    );

  if (!friends) {
    throw new Error(
      "MESSAGING_REQUIRES_FRIENDSHIP"
    );
  }

  const participants =
    getParticipants(
      currentUid,
      friendUid
    );

  const conversationRef =
    doc(
      db,
      "conversations",
      conversationId
    );

  const messageRef =
    doc(
      collection(
        conversationRef,
        "messages"
      )
    );

  const myThreadRef =
    doc(
      db,
      "users",
      currentUid,
      "messageThreads",
      friendUid
    );

  const friendThreadRef =
    doc(
      db,
      "users",
      friendUid,
      "messageThreads",
      currentUid
    );

  const batch =
    writeBatch(
      db
    );

  batch.set(
    conversationRef,
    {
      participants,

      lastMessage:
        normalizedText,

      lastMessageSenderId:
        currentUid,

      lastMessageAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },
    {
      merge: true,
    }
  );

  batch.set(
    messageRef,
    {
      senderId:
        currentUid,

      recipientId:
        friendUid,

      text:
        normalizedText,

      createdAt:
        serverTimestamp(),
    }
  );

  batch.set(
    myThreadRef,
    {
      friendUid,
      conversationId,

      unreadCount:
        0,

      lastMessage:
        normalizedText,

      lastMessageSenderId:
        currentUid,

      lastMessageAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },
    {
      merge: true,
    }
  );

  batch.set(
    friendThreadRef,
    {
      friendUid:
        currentUid,

      conversationId,

      unreadCount:
        increment(
          1
        ),

      lastMessage:
        normalizedText,

      lastMessageSenderId:
        currentUid,

      lastMessageAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },
    {
      merge: true,
    }
  );

  await batch.commit();

  return true;
}


export async function markConversationRead({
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

  const conversationId =
    getConversationId(
      currentUid,
      friendUid
    );

  if (!conversationId) {
    return false;
  }

  await setDoc(
    doc(
      db,
      "users",
      currentUid,
      "messageThreads",
      friendUid
    ),
    {
      friendUid,
      conversationId,

      unreadCount:
        0,
    },
    {
      merge: true,
    }
  );

  return true;
}


export function subscribeToUserConversations(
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
      "messageThreads"
    ),

    (snapshot) => {
      const threads =
        snapshot.docs
          .map(
            (item) => ({
              id:
                item.id,

              ...item.data(),
            })
          )
          .sort(
            (first, second) => {
              const firstTime =
                first.lastMessageAt
                  ?.toMillis?.() ||
                0;

              const secondTime =
                second.lastMessageAt
                  ?.toMillis?.() ||
                0;

              return (
                secondTime -
                firstTime
              );
            }
          );

      onChange?.(
        threads
      );
    },

    onError
  );
}


export function getUnreadCountForFriend({
  conversations,
  friendUserId,
}) {
  const friendUid =
    clean(
      friendUserId
    );

  if (
    !friendUid ||
    !Array.isArray(
      conversations
    )
  ) {
    return 0;
  }

  const thread =
    conversations.find(
      (item) =>
        item.id ===
        friendUid
    );

  const value =
    Number(
      thread?.unreadCount ||
      0
    );

  if (
    !Number.isFinite(
      value
    )
  ) {
    return 0;
  }

  return Math.max(
    Math.floor(
      value
    ),
    0
  );
}
