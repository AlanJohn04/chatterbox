// import { doc, updateDoc, arrayUnion, getDoc } from "firebase/firestore";
// import { db, auth } from "../firebase";

// export const sendFriendRequest = async (toUserId) => {
//   try {
//     const fromUser = auth.currentUser;
//     if (!fromUser) throw new Error("User not authenticated");

//     const fromUserRef = doc(db, "users", fromUser.uid);
//     const toUserRef = doc(db, "users", toUserId);

//     // Ensure target user exists
//     const toUserSnap = await getDoc(toUserRef);
//     if (!toUserSnap.exists()) {
//       throw new Error("Target user does not exist");
//     }

//     // Add request to target user’s `requests` array
//     await updateDoc(toUserRef, {
//       requests: arrayUnion(fromUser.uid),
//     });

//     // Optionally also track sent requests
//     await updateDoc(fromUserRef, {
//       sentRequests: arrayUnion(toUserId),
//     });

//     console.log("Friend request sent!");
//   } catch (err) {
//     console.error("Error sending friend request:", err.message);
//   }
// };
