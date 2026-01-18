"use client";

import { useState, useEffect } from "react";
import { ChatHistory, ChatSettings, Message, MessageRole } from "./types";
import MessageWindow from "./components/ui/MessageWindow";
import SettingsModal from "./components/ui/SettingsModal";
import ChatInput from "./components/ui/ChatInput";
import AppHeader from "./components/NavigationHeader/AppHeader";

export default function Home() {
  const [history, setHistory] = useState<ChatHistory>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<ChatSettings>({
    temperature: 1,
    model: "gemini-2.5-flash",
    systemInstruction: "you are a helpful assistant",
  });
  const [isTyping, setIsTyping] = useState(false);  // Typing indicator state

  // 👇 Add greeting ONLY to UI, not sent to Gemini
  useEffect(() => {
    if (history.length === 0) {
      setHistory([
        {
          role: "model" as MessageRole,
          parts: [{ text: "Good day! 👋 Ask a question about Paulo Castro." }],
        },
      ]);
    }
  }, [history]);

  const handleSend = async (message: string) => {
    const newUserMessage: Message = {
      role: "user" as MessageRole,
      parts: [{ text: message }],
    };

    // Keep UI history (including greeting)
    const updatedHistory = [...history, newUserMessage];
    setHistory(updatedHistory);

    try {
      // Show typing indicator before sending the message
      setIsTyping(true);

      // 👇 Send only "real" messages to API (exclude greeting)
      const filteredHistory = updatedHistory
        .filter((msg) => msg.role === "user" || msg.role === "model")
        .filter(
          (_, idx) => !(idx === 0 && history[0]?.role === "model") // drop greeting
        );

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userMessage: message,
          history: filteredHistory,
          settings: settings,
        }),
      });

      const data = await response.json();

      if (data.error) {
        console.error("AI Error:", data.error);
        return;
      }

      const aiMessage: Message = {
        role: "model" as MessageRole,
        parts: [{ text: data.response }],
      };

      // Add the AI message to the history
      setHistory([...updatedHistory, aiMessage]);

      // Hide typing indicator after receiving the response
      setIsTyping(false);
    } catch (error) {
      console.error("Request Failed:", error);
      setIsTyping(false);  // Hide typing indicator on error
    }
  };

  return (
    <><AppHeader /><div className="flex flex-col py-32 dark:bg-gray-900 h-screen">
      {/* Pass isTyping state to MessageWindow */}
      <MessageWindow history={history} isTyping={isTyping} />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onSave={(newSettings) => setSettings(newSettings)}
        currentSettings={settings} />
      <ChatInput onSend={handleSend} onOpenSettings={() => setIsSettingsOpen(true)} />
    </div></>
  );
}
