import api from "./axios";
import { uploadOneToMinio } from "./upload";

export interface createChatChannel {
  userAId: string;
  userBId: string;
}

export interface createGroupChannel {
  name: string;
  avatar?: File;
  memberIds: string[];
}

export interface updateGroupName {
  name: string;
}

export interface updateGroupAvatar {
  avatar: File | string; // File for image upload, string for URL
}

export interface addMemberToGroup {
  memberIds: string[];
}

export interface changeMemberRole {
  role: "admin" | "member";
}

// Get all channels for current user
export async function getChatChannels() {
  try {
    const response = await api.get("/channels/all");
    return response.data;
  } catch (error) {
    console.error("Error fetching chat channels:", error);
    throw error;
  }
}

// Create private channel
export async function creatChannelPrivate(data: createChatChannel) {
  try {
    const res = await api.post("/channels/private", data);
    return res.data;
  } catch (error) {
    throw error;
  }
}

// Create group channel
export async function createGroupChannel(data: createGroupChannel) {
  try {
    const payload: Record<string, any> = {};
    payload.name = data.name;
    payload.memberIds = data.memberIds;
    if (data.avatar) {
      const resImg = await uploadOneToMinio(data.avatar, "channels");
      payload.url = resImg;
    }
    const res = await api.post("/channels/group", payload);
    return res.data;
  } catch (error) {
    console.error("Error creating group channel:", error);
    throw error;
  }
}

// Get user channels
export async function getUserChannels() {
  try {
    const response = await api.get("/channels");
    return response.data;
  } catch (error) {
    console.error("Error fetching user channels:", error);
    throw error;
  }
}

// Get channel details
export async function getChannelDetails(channelId: string) {
  try {
    const response = await api.get(`/channels/${channelId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching channel details:", error);
    throw error;
  }
}

// Get Messages in a channel with pagination
export async function getChannelMessages(
  channelId: string,
  options?: { page?: number; limit?: number }
) {
  try {
    const params = new URLSearchParams();
    if (options?.page) params.append("page", options.page.toString());
    if (options?.limit) params.append("limit", options.limit.toString());

    const url = `/channels/${channelId}/messages${
      params.toString() ? `?${params.toString()}` : ""
    }`;
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching channel messages:", error);
    throw error;
  }
}

// Update group name
export async function updateGroupChannelName(
  channelId: string,
  data: updateGroupName
) {
  try {
    const response = await api.put(`/channels/${channelId}/name`, data);
    return response.data;
  } catch (error) {
    console.error("Error updating group name:", error);
    throw error;
  }
}

// Update group avatar
export async function updateGroupChannelAvatar(channelId: string, file: File) {
  try {
    // If data is a File, use FormData to send it
    const resUrl = await uploadOneToMinio(file, "channels");
    const response = await api.put(`/channels/${channelId}/avatar`, { url: resUrl });
    return response.data;
  } catch (error) {
    console.error("Error updating group avatar:", error);
    throw error;
  }
}

// Add member to group
export async function addMemberToGroupChannel(
  channelId: string,
  data: addMemberToGroup
) {
  try {
    const response = await api.post(`/channels/${channelId}/members`, data);
    return response.data;
  } catch (error) {
    console.error("Error adding member to group:", error);
    throw error;
  }
}

// Remove member from group
export async function removeMemberFromGroup(
  channelId: string,
  memberId: string
) {
  try {
    const response = await api.delete(
      `/channels/${channelId}/members/${memberId}`
    );
    return response.data;
  } catch (error) {
    console.error("Error removing member from group:", error);
    throw error;
  }
}

// Leave group channel
export async function leaveGroupChannel(channelId: string) {
  try {
    const response = await api.post(`/channels/${channelId}/leave`);
    return response;
  } catch (error) {
    console.error("Error leaving group channel:", error);
    throw error;
  }
}

// Change member role
export async function changeMemberRoleInGroup(
  channelId: string,
  memberId: string,
  data: changeMemberRole
) {
  try {
    const response = await api.put(
      `/channels/${channelId}/members/${memberId}/role`,
      data
    );
    return response.data;
  } catch (error) {
    console.error("Error changing member role:", error);
    throw error;
  }
}

// Delete group channel
export async function deleteGroupChannel(channelId: string) {
  try {
    const response = await api.delete(`/channels/${channelId}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting group channel:", error);
    throw error;
  }
}

export async function getUserOnlineStatus() {
  try {
    const response = await api.get("/channels/online-status");
    return response.data;
  } catch (error) {
    console.error("Error fetching user online status:", error);
    throw error;
  }
}

export async function muteGroupChat(channelId: string, state: boolean) {
  try {
    const response = await api.put(`/channels/${channelId}/mute`, { state });
    return response.data;
  } catch (error) {
    console.error("Error muting group chat:", error);
    throw error;
  }
}

export async function deleteChat(channelId: string) {
  try {
    const response = await api.put(`/channels/${channelId}/delete`);
    return response.data;
  } catch (error) {
    console.error("Error deleting chat:", error);
    throw error;
  }
}

export async function restoreChat(channelId: string) {
  try {
    const response = await api.put(`/channels/${channelId}/restore`);
    return response.data;
  } catch (error) {
    console.error("Error restoring chat:", error);
    throw error;
  }
}

export async function getChannelByUserId(userId: string) {
  try {
    const response = await api.get(`/channels/get-channel/${userId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching channel by user ID:", error);
    throw error;
  }
}
