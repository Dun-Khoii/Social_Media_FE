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

    // Sử dụng namespace riêng cho messaging
    const socket = io("http://localhost:9999/messages", {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Messaging socket connected");
      setIsConnected(true);
      // Register user với messaging socket
      socket.emit("register_messaging", { userId: user._id });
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
      console.log("Disconnecting messaging socket");
      socket.disconnect();
    };
  }, [user?._id]); // Thêm user._id vào dependencies

  const sendMessage = useCallback(
    (payload: { to: string; content: string; media: File[] }) => {
      if (socketRef.current?.connected && user?._id) {
        console.log("Sending message via socket:", payload);
        socketRef.current.emit("send_message", {
          from: user._id,
          ...payload,
        });
        return true;
      }
      console.warn(
        "Cannot send message: socket not connected or user not authenticated"
      );
      return false;
    },
    [user?._id] // Thêm user._id vào dependencies
  );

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
