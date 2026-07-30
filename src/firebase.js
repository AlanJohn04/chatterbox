
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDATDzP7mRTVfCYPIstAaD5q_iCCMudMbk",
  authDomain: "chatterbox-7fbd4.firebaseapp.com",
  projectId: "chatterbox-7fbd4",
  storageBucket: "chatterbox-7fbd4.appspot.com", // ✅ FIXED
  messagingSenderId: "548951022176",
  appId: "1:548951022176:web:47bc7041fd965ad16c0105",
  measurementId: "G-81HGTM59HQ"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
const analytics = getAnalytics(app);
