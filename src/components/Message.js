import React from "react";

export default function Message({ message, currentUserId }) {
  const isMine = message.sender === currentUserId;

  return (
    <div
      className={`flex ${isMine ? "justify-end" : "justify-start"} mb-2`}
    >
      <div
        className={`px-4 py-2 rounded-lg max-w-xs ${
          isMine ? "bg-blue-500 text-white" : "bg-gray-200 text-black"
        }`}
      >
        <p>{message.text}</p>
        <span className="text-xs text-gray-500 block mt-1">
          {new Date(message.createdAt?.toDate()).toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
