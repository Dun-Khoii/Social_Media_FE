import api from "./axios";

// Get unread message count for a channel
export async function getChannelUnreadCount(channelId: string) {
  try {
    const response = await api.get(`/channels/${channelId}/unread`);
    return response.data;
  } catch (error) {
    console.error("Error fetching channel unread count:", error);
    throw error;
  }
}

// Get unread counts for all user channels
export async function getAllChannelsUnreadCount() {
  try {
    const response = await api.get("/channels/unread/all");
    return response.data;
  } catch (error) {
    console.error("Error fetching all channels unread count:", error);
    throw error;
  }
}

// Mark channel messages as read
export async function markChannelAsRead(channelId: string) {
  try {
    const response = await api.post(`/channels/${channelId}/mark-read`);
    return response.data;
  } catch (error) {
    console.error("Error marking channel as read:", error);
    throw error;
  }
}
