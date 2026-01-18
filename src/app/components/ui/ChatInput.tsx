"use client";
import { useState } from "react";
import {  Send, X } from "lucide-react";

interface ChatInputProps {
  onSend: (message: string) => void;
  onOpenSettings: () => void;
}

export default function ChatInput({ onSend, onOpenSettings }: ChatInputProps) {
  const [message, setMessage] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
  };

  const handleSend = () => {
    if (message.trim()) {
      onSend(message.trim());
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const handleClear = () => {
    setMessage("");
  };

  return (
    <div className="fixed bottom-15 left-0 right-0 flex flex-col max-w-4xl mx-auto w-full">
      {/* Input container with Material Design-inspired elevation */}
      <div
        className={`flex items-center border border-black/10 p-3 mx-4 rounded-t-3xl
          bg-white dark:bg-gray-800
          shadow-md transition-all duration-200`}
      >
        {/* Input wrapper */}
        <div className="relative flex-1 mx-2">
          <textarea
            className="w-full px-3 py-2 bg-transparent border-none focus:outline-none text-gray-800 dark:text-gray-200"
            placeholder="Type a message..."
            value={message}
            onChange={handleChange}
            onKeyDown={handleKeyPress}
          />

          {/* Clear button - only show when text is present */}
          {message && (
            <button
              className="absolute right-0 top-1/2 transform -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600"
              onClick={handleClear}
              aria-label="Clear input"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Action buttons container */}
        <div className="flex items-center">
          {/* Settings button */}
          <button
            className="p-2 text-gray-500 hover:text-purple-600 rounded-full hover:bg-gray-100 dark:text-gray-300 dark:hover:text-purple-400 dark:hover:bg-gray-700"
            onClick={onOpenSettings}
            aria-label="Open settings"
          >
            {/* <Settings size={20} /> */}
          </button>

          {/* Send button - changes appearance based on whether there's a message */}
          <button
            className={`p-2 rounded-full transition-all
              ${message.trim()
                ? "bg-primary text-white hover:bg-blue-700"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"}
              dark:bg-gray-600 dark:hover:bg-gray-500 dark:text-gray-200`}
            onClick={handleSend}
            disabled={!message.trim()}
            aria-label="Send message"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
