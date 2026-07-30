import { db } from "../firebase";
import { collection, addDoc, query, where, getDocs, orderBy } from "firebase/firestore";

// Create or get chat between two friends
export async function getChatId(user1, user2) {
  const chatsRef = collection(db, "chats");
  const q = query(chatsRef, where("members", "array-contains", user1));
  const snap = await getDocs(q);

  let chat = snap.docs.find(d => d.data().members.includes(user2));
  if (chat) return chat.id;

  // If not found, create
  const newChat = await addDoc(chatsRef, {
    members: [user1, user2],
    createdAt: new Date()
  });
  return newChat.id;
}

// Send message
export async function sendMessage(chatId, senderId, text) {
  const messagesRef = collection(db, "chats", chatId, "messages");
  await addDoc(messagesRef, {
    sender: senderId,
    text,
    createdAt: new Date()
  });
}
