// // src/components/ChatList.js
// import React, { useEffect, useState } from 'react';
// import { getFirestore, collection, query, getDocs } from 'firebase/firestore';

// const ChatList = ({ currentUser, onSelectUser }) => {
//   const [users, setUsers] = useState([]);
//   const db = getFirestore();

//   useEffect(() => {
//     const fetchUsers = async () => {
//       if (!currentUser) return;

//       const q = query(collection(db, 'users'));
//       const querySnapshot = await getDocs(q);
//       const userList = [];

//       querySnapshot.forEach((doc) => {
//         if (doc.id !== currentUser.uid) {
//           userList.push({ uid: doc.id, ...doc.data() });
//         }
//       });

//       setUsers(userList);
//     };

//     fetchUsers();
//   }, [currentUser]);

//   if (!currentUser) return <p className="text-gray-500 p-4">Loading user...</p>;

//   return (
//     <div className="w-[300px] h-screen bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 p-4">
//       <h2 className="text-xl font-bold text-black dark:text-white mb-4">Chats</h2>
//       <div className="space-y-2">
//         {users.map((user) => (
//           <div
//             key={user.uid}
//             onClick={() => onSelectUser(user)}
//             className="cursor-pointer p-2 rounded-lg text-black dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
//           >
//             {user.username || user.email}
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// };

// export default ChatList;
