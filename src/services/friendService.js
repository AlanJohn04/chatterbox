import { db } from "../firebase";
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";

// Send Friend Request
export async function sendFriendRequest(currentUserId, targetUserId) {
  const targetRef = doc(db, "users", targetUserId);
  const targetSnap = await getDoc(targetRef);

  if (!targetSnap.exists()) throw new Error("User not found");

  await updateDoc(targetRef, {
    requests: arrayUnion(currentUserId)
  });
}

// Accept Friend Request
export async function acceptFriendRequest(currentUserId, requesterId) {
  const currentRef = doc(db, "users", currentUserId);
  const requesterRef = doc(db, "users", requesterId);

  await updateDoc(currentRef, {
    friends: arrayUnion(requesterId),
    requests: arrayRemove(requesterId)
  });

  await updateDoc(requesterRef, {
    friends: arrayUnion(currentUserId)
  });
}
