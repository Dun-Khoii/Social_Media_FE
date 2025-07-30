import api from "./axios";

export interface createChatChannel {
  userAId: string;
  userBId: string;
}

export interface createGroupChannel {
  name: string;
  avatar?: string;
  memberIds: string[];
}

export interface updateGroupName {
  name: string;
}

export interface updateGroupAvatar {
  avatar: string;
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
    const res = await api.post("/channels/group", data);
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

// Get Messages in a channel
export async function getChannelMessages(channelId: string) {
  try {
    const response = await api.get(`/channels/${channelId}/messages`);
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
export async function updateGroupChannelAvatar(
  channelId: string,
  data: updateGroupAvatar
) {
  try {
    const response = await api.put(`/channels/${channelId}/avatar`, data);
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
    return response.data;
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
