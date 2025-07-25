import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

export function useSocket(token: string, roomId: string) {
  const socketRef = useRef<Socket | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [notification, setNotification] = useState<any[]>([]);

  useEffect(() => {
    if (!token) return;

    const socket = io("http://localhost:9999", {
      query: { token },
      transports: ["websocket"], // đảm bảo dùng websocket, không bị fallback
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket.IO connected");
      socket.emit("join_room", roomId);
    });

    socket.on("disconnect", () => {
      console.log("Socket.IO disconnected");
    });

    socket.on("connect_error", (err) => {
      console.error("Socket.IO connection error:", err);
    });

    socket.on("chat_history", (data) => {
      const history = data.map((msg: any) => ({
        type: "message",
        ...msg,
      }));
      setMessages(history);
    });

    socket.on("new_message", (data) => {
      setMessages((prev) => [...prev, { type: "message", ...data }]);
    });

    socket.on("user_joined", (data) => {
      setMessages((prev) => [
        ...prev,
        { type: "notification", content: data.message },
      ]);
    });

    socket.on("new-notification", (data) => {
      setNotification((prev) => [...prev, data]);
    });

    return () => {
      socket.disconnect();
    };
  }, [token, roomId]);

  const sendMessage = (content: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("send_message", { roomId, content });
    }
  };

  return { messages, sendMessage };
}
