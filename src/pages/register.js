// src/pages/register.js
import React, { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import ThemeToggle from "../components/ThemeToggle";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';
import Login from "./login";
import { useNavigate } from "react-router-dom";
import Chat from "./chat";
import { signInWithEmailAndPassword ,getAuth} from "firebase/auth";
const Register = () => {
  const [username, setUsername] = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const nav=useNavigate();
  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        username:username,
        name: user.displayName || "Anonymous",
        email: user.email,
        friends: [],
        requests: [],
        sentRequests: [],
        createdAt: new Date()
      });

      toast.success("🎉 Registration Successful! Welcome aboard!", {
        position: "top-center",
        autoClose: 3000,
        theme: "colored",
      });
      const auth1=getAuth();
      await signInWithEmailAndPassword(auth1, email, password);
      nav('/chat')
    } catch (err) {
      console.error("Registration Error:", err.code, err.message);
      toast.error(`❌ ${err.code}: ${err.message}`, {
        position: "top-center",
        autoClose: 5000,
        theme: "dark",
      });
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900 text-black dark:text-white relative">
      <ThemeToggle />
      <ToastContainer />
      <form
        onSubmit={handleRegister}
        className="bg-white dark:bg-gray-500 p-10 rounded shadow-md w-126 space-y-4"
      >
        <h2 className="text-2xl text-orange-700 font-bold mb-4">Register</h2>
        <input
          type="text"
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
          required
          className="w-full p-2 rounded border border-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        <input
          type="email"
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full p-2 rounded border border-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          required
          className="w-full p-2 rounded border border-gray-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
        />
        <button
          type="submit"
          className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded"
        >
          Sign Up
        </button>
        <p className="mt-4 text-sm text-center text-gray-600 dark:text-gray-400">
          Already have an account?{" "}
          <a href="/login" className="text-green-600 hover:underline">
            Login
          </a>
        </p>
      </form>
    </div>
  );
};

export default Register;
