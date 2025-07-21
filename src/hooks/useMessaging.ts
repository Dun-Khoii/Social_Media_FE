import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../contexts/AuthContext";

interface Message {
  _id: string;
  from: string;
  to: string;
  content: string;
  createdAt: string;
}

export function useMessaging() {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [newMessages, setNewMessages] = useState<Message[]>([]);
  const { user } = useAuth();
  useEffect(() => {
    if (!user?._id) return;
    console.log("Connecting to messaging socket for user:", user._id);
    const socket = io("http://localhost:9999", {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Messaging socket connected");
      setIsConnected(true);
      // Register user với socket
      socket.emit("register", { userId: user._id });
    });

    socket.on("disconnect", () => {
      console.log("Messaging socket disconnected");
      setIsConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error("Messaging socket connection error:", err);
      setIsConnected(false);
    });

    // Lắng nghe tin nhắn mới
    socket.on("receive_message", (message: Message) => {
      console.log("Received new message:", message);
      setNewMessages((prev) => [...prev, message]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const sendMessage = useCallback((to: string, content: string) => {
    if (socketRef.current?.connected && user?._id) {
      console.log("Sending message via socket:", {
        from: user._id,
        to,
        content,
      });
      socketRef.current.emit("send-message", {
        from: user._id,
        to,
        content,
        media: [],
      });
      return true;
    }
    return false;
  }, []);

  const clearNewMessages = useCallback(() => {
    setNewMessages([]);
  }, []);

  return {
    isConnected,
    sendMessage,
    newMessages,
    clearNewMessages,
  };
}
