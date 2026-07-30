// import React, { useEffect, useState } from "react";
// import { db } from "../firebase";
// import { collection, getDocs, doc, updateDoc, arrayUnion } from "firebase/firestore";

// export default function FriendList({ currentUserId, onSelectFriend }) {
//   const [users, setUsers] = useState([]);

//   useEffect(() => {
//     async function loadUsers() {
//       const snap = await getDocs(collection(db, "users"));
//       setUsers(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
//     }
//     loadUsers();
//   }, []);

//   const handleAddFriend = async (friendId) => {
//     const userRef = doc(db, "users", friendId);
//     await updateDoc(userRef, {
//       requests: arrayUnion(currentUserId)
//     });
//     alert("Friend request sent!");
//   };

//   return (
//     <div>
//       <h2 className="text-lg font-bold mb-2">Users</h2>
//       {users.map((u) => (
//         u.id !== currentUserId && (
//           <div key={u.id} className="flex justify-between items-center p-2 border-b">
//             <span>{u.name}</span>
//             <div className="space-x-2">
//               <button
//                 onClick={() => onSelectFriend(u.id)}
//                 className="px-2 py-1 bg-blue-500 text-white rounded"
//               >
//                 Chat
//               </button>
//               <button
//                 onClick={() => handleAddFriend(u.id)}
//                 className="px-2 py-1 bg-green-500 text-white rounded"
//               >
//                 Add
//               </button>
//             </div>
//           </div>
//         )
//       ))}
//     </div>
//   );
// }
