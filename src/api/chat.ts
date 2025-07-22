import api from "./axios";

export interface UserInfo {
  _id: string;
  fullName: string;
  avatar_url: string;
}

export interface Message {
  _id: string;
  from: string;
  to: string;
  content: string;
  media?: [
    {
      url: string;
      type: "image" | "video";
    }
  ];
  isRead: boolean;
  createdAt: string;
}

export async function getChatList() {
  return api.get("/chat/chat-list");
}

export async function getMessagesWithUser(userId: string) {
  return api.get(`/chat/messages/${userId}`);
}

export async function markMessagesAsRead(partnerId: string) {
  return api.post(`/chat/mark-as-read/${partnerId}`);
}