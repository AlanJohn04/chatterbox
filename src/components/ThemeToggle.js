// src/components/ThemeToggle.js
import React, { useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { FaSun, FaMoon } from 'react-icons/fa';

const ThemeToggle = () => {
  const { darkMode, setDarkMode } = useContext(ThemeContext);

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="absolute top-4 right-4 text-xl p-2 rounded-full bg-gray-200 dark:bg-gray-800 hover:scale-105 transition" nlight
    >
      {darkMode ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-blue-100" />}
    </button>
  );
};

export default ThemeToggle;
