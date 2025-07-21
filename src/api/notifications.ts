import api from "./axios";

export interface NotificationData {
  id: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  data?: any;
}

// Notification operations
export async function getNotifications() {
  return api.get("/notifications");
}

export async function getUnreadNotificationsCount() {
  return api.get("/notifications/unread-count");
}

export async function markAsRead(notificationId: string) {
  return api.patch(`/notifications/${notificationId}/read`);
}

export async function markAllAsRead() {
  return api.patch("/notifications/read-all");
}

export async function deleteNotification(notificationId: string) {
  return api.delete(`/notifications/${notificationId}`);
}
