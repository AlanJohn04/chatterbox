// import React, { useState } from 'react';
// import { db, auth, storage } from '../firebase';
// import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
// import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
// import { v4 as uuidv4 } from 'uuid';
// import Picker from 'emoji-picker-react';

// const ChatInput = ({ selectedUser }) => {
//   const [text, setText] = useState('');
//   const [showEmojiPicker, setShowEmojiPicker] = useState(false);
//   const [imageFile, setImageFile] = useState(null);

//   const sendMessage = async () => {
//     if (!text.trim() && !imageFile) return;

//     let imageUrl = null;
//     if (imageFile) {
//       const imgRef = ref(storage, `images/${uuidv4()}`);
//       const snap = await uploadBytes(imgRef, imageFile);
//       imageUrl = await getDownloadURL(snap.ref);
//     }

//     await addDoc(collection(db, 'messages'), {
//       text,
//       image: imageUrl,
//       sender: auth.currentUser.uid,
//       receiver: selectedUser.uid,
//       createdAt: serverTimestamp(),
//       username: auth.currentUser.email,
//     });

//     setText('');
//     setImageFile(null);
//     setShowEmojiPicker(false);
//   };

//   const onEmojiClick = (e, emojiObject) => {
//     setText((prev) => prev + emojiObject.emoji);
//   };

//   return (
//     <div className="flex items-center p-2 border-t bg-white">
//       <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="mr-2">😊</button>
//       {showEmojiPicker && (
//         <div className="absolute bottom-16 z-10">
//           <Picker onEmojiClick={onEmojiClick} />
//         </div>
//       )}
//       <input
//         type="file"
//         accept="image/*"
//         onChange={(e) => setImageFile(e.target.files[0])}
//         className="mr-2"
//       />
//       <input
//         type="text"
//         placeholder="Type your message..."
//         className="flex-1 border rounded-full px-4 py-2 mr-2"
//         value={text}
//         onChange={(e) => setText(e.target.value)}
//       />
//       <button
//         onClick={sendMessage}
//         className="bg-green-500 text-white px-4 py-2 rounded-full"
//       >
//         Send
//       </button>
//     </div>
//   );
// };

// export default ChatInput;
