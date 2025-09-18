import api from "./axios";
import axios from "axios";

export interface SendFriendRequestData {
  user_id: string;
}

export interface RespondFriendRequestData {
  action: "accept" | "decline";
}

export interface FollowUserData {
  user_id: string;
}

export interface UnfollowUserData {
  user_id: string;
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

export async function getUnfriendedUsers() {
  return await api.get("/unfriended-users");
}

export async function getIncomingFriendRequests() {
  return api.get("/friend-requests/incoming");
}

// Follow/Unfollow
export async function followUser(data: FollowUserData) {
  return api.post("/follow", data);
}

export async function unfollowUser(data: UnfollowUserData) {
  return api.delete("/unfollow", { data });
}

export async function getFollowers() {
  return api.get("/followers");
}

export async function getFollowings() {
  return api.get("/followings");
}
export async function searchFriends(query: string) {
  try {
    const response = await api.get(`/friends/search?query=${query}`);
    return response;
  } catch (error) {
    console.error("Error searching friends:", error);
    throw error;
  }
};
export async function getFriendshipStatus(profileUserId: string) {
  return api.get(`/friendship/status/${profileUserId}`);
}
