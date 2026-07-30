import React, { useEffect } from "react";
import { getAuth, signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import ThemeToggle from "../components/ThemeToggle";

const SignOut = () => {
  const auth = getAuth();
  const navigate = useNavigate();

  useEffect(() => {
    signOut(auth)
      .then(() => {
        navigate("/login");
      })
      .catch((error) => {
        console.error("Error signing out:", error);
      });
  }, [auth, navigate]);

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100 dark:bg-gray-900 text-black dark:text-white">
      <ThemeToggle />
      <div className="text-center">
        <h1 className="text-2xl font-semibold mb-2">Signing you out...</h1>
        <p className="text-sm text-gray-600 dark:text-gray-300">Please wait</p>
      </div>
    </div>
  );
};

export default SignOut;
