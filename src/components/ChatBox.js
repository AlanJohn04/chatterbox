// import React, { useEffect, useState } from "react";
// import { auth, db } from "../firebase";
// import ChatInput from './ChatInput'; // Add this at the top
// import {
//   collection,
//   addDoc,
//   onSnapshot,
//   serverTimestamp,
//   query,
//   orderBy
// } from "firebase/firestore";

// const ChatBox = ({ selectedUser }) => {
//   const [messages, setMessages] = useState([]);
//   const [text, setText] = useState("");
//   const currentUser = auth.currentUser;

//   const chatId =
//     currentUser.uid > selectedUser.uid
//       ? `${currentUser.uid}_${selectedUser.uid}`
//       : `${selectedUser.uid}_${currentUser.uid}`;

//   useEffect(() => {
//     const q = query(
//       collection(db, "chats", chatId, "messages"),
//       orderBy("timestamp")
//     );

//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       const msgs = snapshot.docs.map((doc) => doc.data());
//       setMessages(msgs);
//     });

//     return () => unsubscribe();
//   }, [chatId]);

//   const sendMessage = async () => {
//     if (!text.trim()) return;
//     await addDoc(collection(db, "chats", chatId, "messages"), {
//       sender: currentUser.uid,
//       text: text,
//       timestamp: serverTimestamp()
//     });
//     setText("");
//   };

//   return (
//     <div>
//       <h3>Chat with {selectedUser.email}</h3>
//       <div style={{ height: "300px", overflowY: "scroll", border: "1px solid gray", padding: "10px", marginBottom: "10px" }}>
//         {messages.map((msg, index) => (
//           <div
//             key={index}
//             style={{
//               textAlign: msg.sender === currentUser.uid ? "right" : "left",
//               marginBottom: "10px"
//             }}
//           >
//             <span
//               style={{
//                 display: "inline-block",
//                 backgroundColor: msg.sender === currentUser.uid ? "#dcf8c6" : "#fff",
//                 padding: "8px",
//                 borderRadius: "10px",
//                 maxWidth: "70%"
//               }}
//             >
//               {msg.text}
//             </span>
//           </div>
//         ))}
//       </div>
//       <ChatInput currentUser={currentUser} selectedUser={selectedUser} />
//       <input
//         type="text"
//         placeholder="Type a message..."
//         value={text}
//         onChange={(e) => setText(e.target.value)}
//       />
//       <button onClick={sendMessage}>Send</button>
//     </div>
//   );
// };

// export default ChatBox;



































































// src/components/ChatBox.js
import React, { useEffect, useState, useRef, useContext } from "react";
import { auth, db } from "../firebase";
import {
  addDoc,
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { getAuth, signOut } from "firebase/auth";
import { ThemeContext } from "../context/ThemeContext";
import { FaSun, FaMoon, FaSmile, FaImage } from "react-icons/fa";
import EmojiPicker from "emoji-picker-react";

const ChatBox = ({ selectedUser }) => {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [chatId, setChatId] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const { darkMode, setDarkMode } = useContext(ThemeContext);
  const currentUser = auth.currentUser;
  const firebaseAuth = getAuth();

  // Generate chatId and subscribe to messages
  useEffect(() => {
    if (!currentUser || !selectedUser) return;

    const myId = currentUser.uid;
    const otherId = selectedUser.uid;
    const chatIdGen = myId > otherId ? `${myId}_${otherId}` : `${otherId}_${myId}`;
    setChatId(chatIdGen);

    // Ensure chat doc exists
    const chatRef = doc(db, "chats", chatIdGen);
    setDoc(chatRef, { createdAt: serverTimestamp() }, { merge: true });

    // Subscribe to messages
    const q = query(
      collection(db, "chats", chatIdGen, "messages"),
      orderBy("createdAt", "asc")
    );
    const unsub = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMessages(msgs);
    });

    return () => unsub();
  }, [selectedUser, currentUser]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send text
  const sendMessage = async () => {
    if (!text.trim() || !chatId) return;
    await addDoc(collection(db, "chats", chatId, "messages"), {
      text,
      imageUrl: null,
      sender: currentUser.uid,
      receiver: selectedUser.uid,
      createdAt: serverTimestamp(),
    });
    setText("");
  };

  // Upload image
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !chatId) return;
    setIsUploading(true);

    try {
      const sigRes = await fetch("http://localhost:4000/api/cloudinary-sign");
      const { cloudName, apiKey, timestamp, signature, upload_preset, folder } =
        await sigRes.json();

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      if (upload_preset) formData.append("upload_preset", upload_preset);
      if (folder) formData.append("folder", folder);

      const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;
      const uploadRes = await fetch(endpoint, { method: "POST", body: formData });
      const data = await uploadRes.json();

      if (!uploadRes.ok) throw new Error(data.error?.message || "Upload failed");

      await addDoc(collection(db, "chats", chatId, "messages"), {
        text: null,
        imageUrl: data.secure_url,
        sender: currentUser.uid,
        receiver: selectedUser.uid,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error("Image upload error:", err);
      alert("Image upload failed");
    } finally {
      setIsUploading(false);
    }
  };

  const handleEmojiClick = (emojiData) => {
    setText((prev) => prev + emojiData.emoji);
  };

  const handleSignOut = async () => {
    try {
      await signOut(firebaseAuth);
      window.location.href = "/login";
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  if (!selectedUser) {
    return (
      <div className="flex-1 p-4 text-gray-500 dark:text-gray-300 bg-white dark:bg-gray-900">
        Select a user to start chatting
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen bg-[#e5ddd5] dark:bg-gray-900 text-black dark:text-white">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-green-600 text-white shadow-md">
        <h2 className="text-lg font-semibold">
          Chat with {selectedUser.username || selectedUser.uid}
        </h2>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="text-xl p-2 rounded-full bg-white text-green-600 hover:scale-105 transition dark:bg-gray-700 dark:text-yellow-400"
          >
            {darkMode ? <FaSun /> : <FaMoon />}
          </button>
          <button
            onClick={handleSignOut}
            className="bg-white text-green-600 px-3 py-1 rounded hover:bg-red-100 hover:text-red-600 transition dark:bg-gray-700 dark:text-white"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
        {messages.map((msg) => {
          const mine = msg.sender === currentUser.uid;
          return (
            <div key={msg.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`rounded-xl px-4 py-2 text-sm max-w-[70%] break-words shadow ${
                  mine
                    ? "bg-[#6bf303] text-black"
                    : "bg-white text-black dark:bg-gray-700 dark:text-white"
                }`}
              >
                {msg.text && <p>{msg.text}</p>}
                {msg.imageUrl && (
                  <img
                    src={msg.imageUrl}
                    alt="uploaded"
                    className="rounded-lg max-w-[220px] mt-2"
                  />
                )}
                <span className="text-xs text-gray-500 block mt-1">
                {new Date(msg.createdAt?.toDate()).toLocaleTimeString()}
              </span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input row */}
      <div className="p-3 flex gap-2 items-center border-t bg-white dark:bg-gray-800 relative">
        <button
          onClick={() => setShowEmojiPicker((s) => !s)}
          className="text-xl text-gray-600 dark:text-white"
          title="Emoji"
        >
          <FaSmile />
        </button>
        {showEmojiPicker && (
          <div className="absolute bottom-16 left-4 z-10">
            <EmojiPicker onEmojiClick={handleEmojiClick} />
          </div>
        )}

        <button
          onClick={() => fileInputRef.current?.click()}
          className="text-xl text-gray-600 dark:text-white disabled:opacity-50"
          disabled={isUploading}
          title="Send image"
        >
          <FaImage />
        </button>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleImageUpload}
        />

        <input
          className="flex-1 p-2 border rounded-full outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
          type="text"
          value={text}
          placeholder={isUploading ? "Uploading image…" : "Type your message…"}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          disabled={isUploading}
        />
        <button
          className="bg-green-500 text-white px-5 py-2 rounded-full hover:bg-green-600 disabled:opacity-50"
          onClick={sendMessage}
          disabled={!text.trim() || isUploading}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatBox;

// // src/components/ChatBox.js
// import React, { useEffect, useState } from "react";
// import { auth, db } from "../firebase";
// import {
//   addDoc,
//   collection,
//   doc,
//   onSnapshot,
//   orderBy,
//   query,
//   serverTimestamp,
//   setDoc
// } from "firebase/firestore";

// const ChatBox = ({ selectedUser }) => {
//   const [messages, setMessages] = useState([]);
//   const [text, setText] = useState("");
//   const [chatId, setChatId] = useState(null);
//   const currentUser = auth.currentUser;

//   // Generate a unique chat ID between two users
//   useEffect(() => {
//     if (!currentUser || !selectedUser) return;

//     const myId = currentUser.uid;
//     const otherId = selectedUser.uid;
//     const chatIdGen = myId > otherId ? `${myId}_${otherId}` : `${otherId}_${myId}`;
//     setChatId(chatIdGen);

//     // Ensure chat doc exists
//     const chatRef = doc(db, "chats", chatIdGen);
//     setDoc(chatRef, { createdAt: serverTimestamp() }, { merge: true });

//     // Subscribe to messages
//     const q = query(
//       collection(db, "chats", chatIdGen, "messages"),
//       orderBy("createdAt", "asc")
//     );
//     const unsub = onSnapshot(q, (snapshot) => {
//       const msgs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
//       setMessages(msgs);
//     });

//     return () => unsub();
//   }, [selectedUser, currentUser]);

//   const sendMessage = async (e) => {
//     e.preventDefault();
//     if (!text.trim() || !chatId) return;

//     await addDoc(collection(db, "chats", chatId, "messages"), {
//       text,
//       sender: currentUser.uid,
//       createdAt: serverTimestamp(),
//     });
//     setText("");
//   };

//   return (
//     <div className="flex flex-col h-full">
//       {/* Messages */}
//       <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-gray-50 dark:bg-gray-800 rounded">
//         {messages.map((msg) => (
//           <div
//             key={msg.id}
//             className={`p-2 rounded-lg max-w-xs ${
//               msg.sender === currentUser.uid
//                 ? "bg-blue-600 text-white ml-auto"
//                 : "bg-gray-300 dark:bg-gray-700 text-black dark:text-white"
//             }`}
//           >
//             {msg.text}
//           </div>
//         ))}
//       </div>

//       {/* Input */}
//       <form onSubmit={sendMessage} className="p-2 flex gap-2 border-t dark:border-gray-700">
//         <input
//           value={text}
//           onChange={(e) => setText(e.target.value)}
//           className="flex-1 border rounded px-3 py-2 dark:bg-gray-900 dark:text-white"
//           placeholder="Type a message..."
//         />
//         <button
//           type="submit"
//           className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
//         >
//           Send
//         </button>
//       </form>
//     </div>
//   );
// };

// export default ChatBox;
