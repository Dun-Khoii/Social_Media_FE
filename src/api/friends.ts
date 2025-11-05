import api from "./axios";

export interface SendFriendRequestData {
  user_id: string;
}

export interface RespondFriendRequestData {
  action: "accept" | "decline";
}

// Friend requests
export async function sendFriendRequest(data: SendFriendRequestData) {
  return api.post("/friend-request", data);
}

export async function cancelFriendRequest(data: SendFriendRequestData) {
  return api.post(`/unfriend`, data);
}
export async function withdrawFriendRequest(friendId: string) {
  return api.delete("/friend-request/withdraw", {
    data: { friendId },
  });
}
export async function respondFriendRequest(
  friendshipId: string,
  data: RespondFriendRequestData
) {
  return api.patch(`/friend-request/${friendshipId}`, data);
}

export async function getFriendsList(userId: string) {
  return api.get(`/friends/${userId}`);
}

export async function getCountFriends(userId: string) {
  return api.get(`/friends/count/${userId}`);
}

export async function getUnfriendedUsers() {
  return await api.get("/unfriended-users");
}

export async function getIncomingFriendRequests() {
  return api.get("/friend-requests/incoming");
}

export async function searchFriends(query: string, page: number, limit: number) {
  try {
    const response = await api.get(
      `/friends/search?query=${encodeURIComponent(query.trim())}&page=${page}&limit=${limit}`
    );
    return response;
  } catch (error) {
    console.error("Error searching friends:", error);
    throw error;
  }
}
export async function searchMyFriends(query: string) {
  try {
    const response = await api.get(`/friends/search/my-friends?query=${query}`);
    return response;
  } catch (error) {
    console.error("Error searching friends:", error);
    throw error;
  }
}
export async function getFriendshipStatus(profileUserId: string) {
  return api.get(`/friendship/status/${profileUserId}`);
}
