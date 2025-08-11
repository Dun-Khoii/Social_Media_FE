import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../contexts/AuthContext";

interface Notification {
  _id: string;
  type: string;
  content: string;
  user_id: string;
  from_user?: {
    _id: string;
    fullName: string;
    avatar_url: string;
  };
  is_read: boolean;
  related_id?: string;
  createdAt: string;
  updatedAt: string;
}
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL;
export function useNotification() {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [newNotifications, setNewNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();

  useEffect(() => {
    if (!user?._id) return;

    console.log("Connecting to notification socket for user:", user._id);

    const socket = io(`${API_BASE_URL}/notifications`, {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Notification socket connected");
      setIsConnected(true);
      // Register user với notification socket
      socket.emit("register_notifications", { userId: user._id });
    });

    socket.on("disconnect", () => {
      console.log("Notification socket disconnected");
      setIsConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error("Notification socket connection error:", err);
      setIsConnected(false);
    });

    // Lắng nghe notification mới
    socket.on("new_notification", (notification: Notification) => {
      console.log("Received new notification:", notification);
      setNewNotifications((prev) => [notification, ...prev]);
      if (!notification.is_read) {
        setUnreadCount((prev) => prev + 1);
      }
    });

    // Lắng nghe cập nhật unread count
    socket.on("unread_count_update", (count: number) => {
      console.log("Unread count updated:", count);
      setUnreadCount(count);
    });

    // Lắng nghe danh sách thông báo từ server
    socket.on("notifications_list", (notifications: Notification[]) => {
      console.log("Received notifications list:", notifications);
      setNewNotifications(notifications);
    });

    // Lắng nghe yêu cầu refresh notifications
    socket.on("notifications_refresh_needed", () => {
      console.log("Notifications refresh needed");
      // Tự động refresh danh sách thông báo
      socket.emit("get_notifications", { limit: 20, skip: 0 });
    });

    return () => {
      socket.disconnect();
    };
  }, [user?._id]);

  const markNotificationAsRead = useCallback((notificationId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("mark_notification_read", { notificationId });

      // Optimistic update
      setNewNotifications((prev) =>
        prev.map((notif) =>
          notif._id === notificationId ? { ...notif, is_read: true } : notif
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    }
  }, []);

  const markAllAsRead = useCallback(() => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("mark_all_notifications_read");

      // Optimistic update
      setNewNotifications((prev) =>
        prev.map((notif) => ({ ...notif, is_read: true }))
      );
      setUnreadCount(0);
    }
  }, []);

  const clearNotifications = useCallback(() => {
    setNewNotifications([]);
  }, []);

  const refreshNotifications = useCallback((limit = 20, skip = 0) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("get_notifications", { limit, skip });
    }
  }, []);

  return {
    isConnected,
    newNotifications,
    unreadCount,
    markNotificationAsRead,
    markAllAsRead,
    clearNotifications,
    refreshNotifications,
  };
}
