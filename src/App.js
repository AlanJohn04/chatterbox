// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/login';
import Register from './pages/register';
import Chat from './pages/chat';
import SignOut from './pages/SignOut';
const App = () => {
  return (
    <div className="dark:bg-gray-900 dark:text-white min-h-screen">
      <Router>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/signout" element={<SignOut />} />
          {/* <Route path="/alert" element={<AlertPage />} /> */}
        </Routes>
      </Router>
    </div>

  );
};

export default App;
