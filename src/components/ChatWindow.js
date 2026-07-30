// // src/components/ChatWindow.js
// import React, { useEffect, useState, useRef, useContext } from 'react';
// import { db } from '../firebase';
// import {
//   collection,
//   query,
//   orderBy,
//   onSnapshot,
//   addDoc,
//   serverTimestamp,
// } from 'firebase/firestore';
// import { getAuth, signOut } from 'firebase/auth';
// import { ThemeContext } from '../context/ThemeContext';
// import { FaSun, FaMoon, FaSmile, FaImage } from 'react-icons/fa';
// import EmojiPicker from 'emoji-picker-react';

// const ChatWindow = ({ currentUser, selectedUser }) => {
//   const [messages, setMessages] = useState([]);
//   const [newMessage, setNewMessage] = useState('');
//   const [showEmojiPicker, setShowEmojiPicker] = useState(false);
//   const [isUploading, setIsUploading] = useState(false);
//   const messagesEndRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const { darkMode, setDarkMode } = useContext(ThemeContext);
//   const auth = getAuth();

//   // Compute chatId helper
//   const getChatId = () => {
//     if (!currentUser || !selectedUser) return null;
//     return currentUser.uid > selectedUser.uid
//       ? `${currentUser.uid}_${selectedUser.uid}`
//       : `${selectedUser.uid}_${currentUser.uid}`;
//   };

//   // Listen for messages
//   useEffect(() => {
//     if (!selectedUser) return;
//     const chatId = getChatId();
//     const q = query(collection(db, 'chats', chatId, 'messages'), orderBy('createdAt'));
//     const unsubscribe = onSnapshot(q, (snapshot) => {
//       const msgs = [];
//       snapshot.forEach((doc) => msgs.push(doc.data()));
//       setMessages(msgs);
//     });
//     return () => unsubscribe();
//   }, [selectedUser?.uid]);

//   // Auto-scroll
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   // Send text message
//   const handleSendMessage = async () => {
//     if (!newMessage.trim() || !selectedUser) return;
//     const chatId = getChatId();

//     await addDoc(collection(db, 'chats', chatId, 'messages'), {
//       text: newMessage,
//       imageUrl: null,
//       sender: currentUser.uid,
//       receiver: selectedUser.uid,
//       createdAt: serverTimestamp(),
//     });

//     setNewMessage('');
//   };

//   // Upload image -> Cloudinary
//   const handleImageUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     setIsUploading(true);

//     try {
//       // 1. get signature from API
//       const sigRes = await fetch('http://localhost:4000/api/cloudinary-sign');
//       const { cloudName, apiKey, timestamp, signature, upload_preset, folder } =
//         await sigRes.json();

//       // 2. upload to cloudinary
//       const formData = new FormData();
//       formData.append('file', file);
//       formData.append('api_key', apiKey);
//       formData.append('timestamp', timestamp);
//       formData.append('signature', signature);
//       if (upload_preset) formData.append('upload_preset', upload_preset);
//       if (folder) formData.append('folder', folder);

//       const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`;
//       const uploadRes = await fetch(endpoint, { method: 'POST', body: formData });
//       const data = await uploadRes.json();

//       if (!uploadRes.ok) throw new Error(data.error?.message || 'Upload failed');

//       // 3. save message with imageUrl
//       const chatId = getChatId();
//       await addDoc(collection(db, 'chats', chatId, 'messages'), {
//         text: null,
//         imageUrl: data.secure_url,
//         sender: currentUser.uid,
//         receiver: selectedUser.uid,
//         createdAt: serverTimestamp(),
//       });
//     } catch (err) {
//       console.error('Image upload error:', err);
//       alert('Image upload failed');
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   const handleEmojiClick = (emojiData) => {
//     setNewMessage((prev) => prev + emojiData.emoji);
//   };

//   const handleSignOut = async () => {
//     try {
//       await signOut(auth);
//       window.location.href = '/login';
//     } catch (error) {
//       console.error('Sign out error:', error);
//     }
//   };

//   if (!selectedUser) {
//     return (
//       <div className="flex-1 p-4 text-gray-500 dark:text-gray-300 bg-white dark:bg-gray-900">
//         Select a user to start chatting
//       </div>
//     );
//   }

//   return (
//     <div className="flex-1 flex flex-col h-screen bg-[#e5ddd5] dark:bg-gray-900 text-black dark:text-white">
//       {/* Header */}
//       <div className="flex items-center justify-between p-4 bg-green-600 text-white shadow-md">
//         <h2 className="text-lg font-semibold">
//           Chat with {selectedUser.username || selectedUser.uid}
//         </h2>
//         <div className="flex items-center gap-4">
//           <button
//             onClick={() => setDarkMode(!darkMode)}
//             className="text-xl p-2 rounded-full bg-white text-green-600 hover:scale-105 transition dark:bg-gray-700 dark:text-yellow-400"
//           >
//             {darkMode ? <FaSun /> : <FaMoon />}
//           </button>
//           <button
//             onClick={handleSignOut}
//             className="bg-white text-green-600 px-3 py-1 rounded hover:bg-red-100 hover:text-red-600 transition dark:bg-gray-700 dark:text-white"
//           >
//             Sign Out
//           </button>
//         </div>
//       </div>

//       {/* Messages */}
//       <div className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
//         {messages.map((msg, idx) => {
//           const mine = msg.sender === currentUser.uid;
//           return (
//             <div key={idx} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
//               <div
//                 className={`rounded-xl px-4 py-2 text-sm max-w-[70%] break-words shadow ${
//                   mine
//                     ? 'bg-[#dcf8c6] text-black'
//                     : 'bg-white text-black dark:bg-gray-700 dark:text-white'
//                 }`}
//               >
//                 {msg.text && <p>{msg.text}</p>}
//                 {msg.imageUrl && (
//                   <img
//                     src={msg.imageUrl}
//                     alt="uploaded"
//                     className="rounded-lg max-w-[220px] mt-2"
//                   />
//                 )}
//               </div>
//             </div>
//           );
//         })}
//         <div ref={messagesEndRef} />
//       </div>

//       {/* Input row */}
//       <div className="p-3 flex gap-2 items-center border-t bg-white dark:bg-gray-800 relative">
//         {/* Emoji */}
//         <button
//           onClick={() => setShowEmojiPicker((s) => !s)}
//           className="text-xl text-gray-600 dark:text-white"
//           title="Emoji"
//         >
//           <FaSmile />
//         </button>
//         {showEmojiPicker && (
//           <div className="absolute bottom-16 left-4 z-10">
//             <EmojiPicker onEmojiClick={handleEmojiClick} />
//           </div>
//         )}

//         {/* Image */}
//         <button
//           onClick={() => fileInputRef.current?.click()}
//           className="text-xl text-gray-600 dark:text-white disabled:opacity-50"
//           disabled={isUploading}
//           title="Send image"
//         >
//           <FaImage />
//         </button>
//         <input
//           type="file"
//           ref={fileInputRef}
//           className="hidden"
//           accept="image/*"
//           onChange={handleImageUpload}
//         />

//         {/* Text input */}
//         <input
//           className="flex-1 p-2 border rounded-full outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-700 dark:text-white"
//           type="text"
//           value={newMessage}
//           placeholder={isUploading ? 'Uploading image…' : 'Type your message…'}
//           onChange={(e) => setNewMessage(e.target.value)}
//           onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
//           disabled={isUploading}
//         />
//         <button
//           className="bg-green-500 text-white px-5 py-2 rounded-full hover:bg-green-600 disabled:opacity-50"
//           onClick={handleSendMessage}
//           disabled={!newMessage.trim() || isUploading}
//         >
//           Send
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ChatWindow;
