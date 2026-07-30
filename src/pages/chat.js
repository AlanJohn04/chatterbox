// // src/pages/chat.js
// import React, { useEffect, useState, useContext } from 'react';
// import { getAuth, onAuthStateChanged } from 'firebase/auth';
// import ChatList from '../components/ChatList';
// import ChatWindow from '../components/ChatWindow';
// import { ThemeContext } from '../context/ThemeContext';
// import { FaSun, FaMoon } from 'react-icons/fa';


// const Chat = () => {
//   const [currentUser, setCurrentUser] = useState(null);
//   const [selectedUser, setSelectedUser] = useState(null);
//   const auth = getAuth();

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (user) => {
//       if (user) {
//         setCurrentUser(user);
//       } else {
//         setCurrentUser(null); // logout fallback
//       }
//     });

//     return () => unsubscribe();
//   }, []);

//   const handleSelectUser = (user) => {
//     setSelectedUser(user);
//   };

//   return (
//     <div className="flex h-screen relative dark:bg-gray-900">
//       {/* <ThemeToggle /> */}
//       {currentUser ? (
//         <>
//           <ChatList currentUser={currentUser} onSelectUser={handleSelectUser} />
//           <ChatWindow currentUser={currentUser} selectedUser={selectedUser} />
//         </>
//       ) : (
//         <p className="text-white m-auto">Loading user...</p>
//       )}
//     </div>
//   );
// };

// export default Chat;

































// src/pages/chat.js
import React, { useEffect, useMemo, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import ChatBox from "../components/ChatBox";

const Chat = () => {
  const [me, setMe] = useState(null);                // current user doc
  const [allUsers, setAllUsers] = useState([]);      // list of all user docs
  const [selectedUser, setSelectedUser] = useState(null);

  // Load my profile live (so requests/friends update instantly)
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (u) => {
      console.log(u)
      if (!u) return;
      const meRef = doc(db, "users", u.uid);
      const snap = await getDoc(meRef);
      if (snap.exists()) {
        onSnapshot(meRef, (s) => setMe({ id: s.id, ...s.data() }));
      }
    });

    return () => unsub && unsub();
  }, []);

  // Load all users
  useEffect(() => {
    const fetchUsers = async () => {
      const usersSnapshot = await getDocs(collection(db, "users"));
      const list = usersSnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      setAllUsers(list);
      console.log(allUsers)

    };
    fetchUsers();
  }, []);

  const myId = me?.id;
        console.log(myId)

  const myFriends   = useMemo(() => new Set(me?.friends || []), [me]);
  const myRequests  = useMemo(() => new Set(me?.requests || []), [me]);

  // Helper: does user have my request already? (outgoing)
  const hasMyOutgoingRequest = (other) => {
    return (other?.requests || []).includes(myId);
  };

  // Actions
  const sendFriendRequest = async (targetId) => {
    if (!myId || targetId === myId) return;
    const targetRef = doc(db, "users", targetId);
    await updateDoc(targetRef, { requests: arrayUnion(myId) });
    alert("Friend request sent ✅");
  };

  const acceptFriendRequest = async (requesterId) => {
    if (!myId) return;
    const meRef = doc(db, "users", myId);
    const requesterRef = doc(db, "users", requesterId);
    await updateDoc(meRef, {
      friends: arrayUnion(requesterId),
      requests: arrayRemove(requesterId)
    });
    await updateDoc(requesterRef, {
      friends: arrayUnion(myId)
    });
  };

  const declineFriendRequest = async (requesterId) => {
    if (!myId) return;
    const meRef = doc(db, "users", myId);
    await updateDoc(meRef, { requests: arrayRemove(requesterId) });
  };

  // Render a single user row
  const renderUserRow = (u) => {
    if (!u || u.id === myId) return null;

    const isFriend = myFriends.has(u.id);
    const incoming = myRequests.has(u.id);
    const outgoing = hasMyOutgoingRequest(u);

    return (
      <div
        key={u.id}
        className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-900"
      >
        <div className="flex flex-col">
          <span className="font-medium">{ u.username ||u.email}</span>
        </div>

        <div className="flex items-center gap-2">
          {isFriend && (
            <button
              onClick={() => setSelectedUser(u)}
              className="px-3 py-1 rounded bg-blue-600 text-white hover:bg-blue-700"
            >
              Chat
            </button>
          )}

          {!isFriend && incoming && (
            <>
              <button
                onClick={() => acceptFriendRequest(u.id)}
                className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
              >
                Accept
              </button>
              <button
                onClick={() => declineFriendRequest(u.id)}
                className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 hover:opacity-90"
              >
                Decline
              </button>
            </>
          )}

          {!isFriend && !incoming && !outgoing && (
            <button
              onClick={() => sendFriendRequest(u.id)}
              className="px-3 py-1 rounded bg-emerald-600 text-white hover:bg-emerald-700"
            >
              Add Friend
            </button>
          )}

          {!isFriend && !incoming && outgoing && (
            <span className="text-sm text-gray-500">Requested ✓</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-screen dark:bg-gray-500 dark:text-white">
      {/* Left: Users + Requests */}
      <div className="w-full md:w-1/3 border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
        <div className="p-4">
          <h2 className="text-lg font-bold mb-2">People</h2>
          <div className="rounded-lg bg-white dark:bg-gray-750 shadow divide-y divide-gray-100 dark:divide-gray-700">
            {allUsers.map(renderUserRow)}
          </div>

          {/* Incoming requests quick list */}
          <div className="mt-10">
            <h3 className="font-semibold mb-2">Incoming Requests</h3>
            <div className="rounded-lg bg-white dark:bg-gray-800 shadow divide-y divide-gray-100 dark:divide-gray-700">
              {(me?.requests || []).length === 0 && (
                <div className="p-3 text-sm text-gray-500">No requests</div>
              )}
              {(me?.requests || []).map((uid) => {
                const u = allUsers.find(x => x.id === uid);
                return (
                  <div key={u.id} className="flex items-center justify-between p-3">
                    <span>{u?.username || uid}</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => acceptFriendRequest(u.id)}
                        className="px-3 py-1 rounded bg-green-600 text-white hover:bg-green-700"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => declineFriendRequest(u.id)}
                        className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700 hover:opacity-90"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Chat */}
      <div className="hidden md:flex w-2/3">
        <div className="flex-1 p-4">
          {selectedUser ? (
            <ChatBox selectedUser={selectedUser} />
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">
              Select a friend to start chatting
            </div>
          )}
        </div>
      </div>

      {/* On mobile, full screen ChatBox */}
      {selectedUser && (
        <div className="md:hidden fixed inset-0 bg-white dark:bg-gray-900 z-10">
          <div className="p-2 border-b dark:border-gray-800 flex items-center justify-between">
            
            <button
              onClick={() => setSelectedUser(null)}
              className="px-3 py-1 rounded bg-gray-200 dark:bg-gray-700"
            >
              Close
            </button>
          </div>
          <div className="p-2">
            <ChatBox selectedUser={selectedUser} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
