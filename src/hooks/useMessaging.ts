import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../contexts/AuthContext";
import { uploadMultipleToMinio } from "../api/upload";

// Cập nhật interface Message để phù hợp với model từ backend
interface Message {
  _id: string;
  from: {
    _id: string;
    fullName: string;
    avatar_url?: string;
  };
  channelId: string;
  content?: string;
  media?: {
    url: string;
    type: "image" | "video";
  }[];
  createdAt: string;
  readBy?: {
    userId: string;
    readAt: string;
  }[];
  // Thông tin thêm từ backend
  channelType?: "private" | "group";
  channelName?: string;
}

interface MessageError {
  message: string;
}
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function useMessaging() {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [newMessages, setNewMessages] = useState<Message[]>([]);
  const [sentMessages, setSentMessages] = useState<Message[]>([]);
  const [errors, setErrors] = useState<MessageError[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?._id) return;

    // Sử dụng namespace riêng cho messaging
    const socket = io(`${API_BASE_URL}/messages`, {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      // Register user với messaging socket
      socket.emit("register_messaging", { userId: user._id });
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error("Messaging socket connection error:", err);
      setIsConnected(false);
    });

    // Lắng nghe tin nhắn mới
    socket.on("receive_message", (message: Message) => {
      setNewMessages((prev) => [...prev, message]);
    });

    // Lắng nghe xác nhận tin nhắn đã gửi
    socket.on("message_sent", (message: Message) => {
      setSentMessages((prev) => [...prev, message]);
    });

    // Lắng nghe thông báo lỗi
    socket.on("error_message", (error: string) => {
      console.error("Message error:", error);
      setErrors((prev) => [...prev, { message: error }]);
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id]);

  // Cập nhật sendMessage để sử dụng channelId thay vì to
  const sendMessage = useCallback(
    async (payload: {
      channelId: string;
      content?: string;
      media?: File[];
    }) => {
      if (socketRef.current?.connected && user?._id) {
        let uploaded;
        if (payload.media && payload.media.length > 0) {
          const urls = await uploadMultipleToMinio(payload.media, "messages");
          uploaded = urls.map((url, i) => ({
            url,
            media_type: payload.media[i].type.startsWith("video")
              ? "video"
              : "image",
          }));
        }
        socketRef.current.emit("send_message", {
          from: user._id,
          ...payload,
          media: uploaded || [], // Đảm bảo media luôn là array
        });
        return true;
      }
      console.warn(
        "Cannot send message: socket not connected or user not authenticated"
      );
      return false;
    },
    [user?._id]
  );

  // Thêm function để đánh dấu tin nhắn đã đọc
  const markMessageAsRead = useCallback(
    (messageId: string) => {
      if (socketRef.current?.connected && user?._id) {
        socketRef.current.emit("mark_message_read", {
          messageId,
          userId: user._id,
        });
        return true;
      }
      return false;
    },
    [user?._id]
  );

  const clearNewMessages = useCallback(() => {
    setNewMessages([]);
  }, []);

  const clearErrors = useCallback(() => {
    setErrors([]);
  }, []);

  return {
    isConnected,
    sendMessage,
    newMessages,
    sentMessages,
    errors,
    clearNewMessages,
    clearErrors,
    markMessageAsRead,
  };
}
