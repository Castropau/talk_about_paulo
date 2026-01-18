"use client";

import { useRef, useEffect } from "react";
import { User } from "lucide-react";
import { ChatHistory } from "@/app/types";
import { FaRobot } from "react-icons/fa";

interface MessageWindowProps {
  history: ChatHistory;
  isTyping: boolean;
}

export default function MessageWindow({ history, isTyping }: MessageWindowProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  return (
    <div className="flex-1 p-3 overflow-y-auto bg-white dark:bg-gray-900">
      <div className="max-w-3xl mx-auto">
        {history.map((msg, index) => {
          const isUser = msg.role === "user";
          const isLastMessage = index === history.length - 1;

          return (
            <div
              key={index}
              className={`flex ${isUser ? "justify-end" : "justify-start"} mb-4`}
            >
              {!isUser && (
                <div className="mr-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600">
                    <FaRobot  size={16} className="text-gray-700 dark:text-gray-300" />
                  </div>
                </div>
              )}
              <div
                className={`px-4 py-2 shadow-sm rounded-lg
                  ${isUser
                    ? "bg-gray-500 dark:bg-primary text-white rounded-br-none"
                    : "bg-white text-gray-800 dark:bg-gray-700 dark:text-gray-200 rounded-bl-none"
                  }
                  max-w-xs sm:max-w-md
                  ${isLastMessage ? "mb-8" : ""}  // Adding extra margin at the bottom of the last message
                `}
              >
                <div className="whitespace-pre-wrap break-words">
                  {msg.parts.map((part, idx) => (
                    <span key={idx}>{part.text}</span>
                  ))}
                </div>
              </div>

              {isUser && (
                <div className="ml-2">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-700 dark:bg-primary">
                    <User size={16} className="text-white" />
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex justify-start mt-2 mb-8">
            <div className="mr-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600">
                <FaRobot  size={16} className="text-gray-700 dark:text-gray-300" />
              </div>
            </div>
            <div className="px-4 py-2 shadow-sm rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300 max-w-xs sm:max-w-md">
               Assistant of paulo is typing...
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
