import api from "./axios";
import { uploadMultipleToMinio } from "./upload";

export interface CreateGroupPostData {
  group_id: string;
  content: string;
  media?: File[];
}

export interface UpdateGroupPostData {
  content?: string;
}

export interface GroupPostReactionData {
  postgr_id: string;
  type: "like" | "love" | "haha" | "wow" | "sad" | "angry";
}

export interface ShareGroupPostData {
  postgr_id: string;
  content?: string;
}

export interface GroupPost {
  _id: string;
  group_id: string;
  user_id: {
    _id: string;
    username: string;
    fullName: string;
    avatar_url: string;
  };
  content: string;
  viewCount: number;
  status: "pending" | "approved" | "rejected";
  approved_by: string | null;
  approved_at: string | null;
  is_deleted: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  __v: number;
  media: Array<{
    url: string;
    type: string;
  }>;
}

export interface ReportGroupPostData {
  reason:
    | "spam"
    | "harassment"
    | "inappropriate_content"
    | "violence"
    | "hate_speech"
    | "misinformation"
    | "other";
  description?: string;
}

// Group Post CRUD operations
export async function createGroupPost(data: CreateGroupPostData) {
  let uploaded;
  if (data.media && data.media.length > 0) {
    const urls = await uploadMultipleToMinio(data.media, "posts");
    uploaded = urls.map((url, i) => ({
      url,
      media_type: data.media[i].type.startsWith("video") ? "video" : "image",
    }));
  }
  return api.post("/group-post", {
    group_id: data.group_id,
    content: data.content,
    media: uploaded,
  });
}

export async function getAllPostsInGroup(groupId: string) {
  return api.get(`/group-post/${groupId}`);
}

export async function getGroupPostById(groupId: string, postId: string) {
  return api.get(`/group-post/${groupId}/${postId}`);
}

export async function updateGroupPost(
  postId: string,
  data: UpdateGroupPostData
) {
  return api.put(`/group-post/${postId}`, data);
}

export async function deleteGroupPost(postId: string) {
  return api.patch(`/group-post/${postId}/soft-delete`);
}

export async function restoreGroupPost(postId: string) {
  return api.patch(`/group-post/${postId}/restore`);
}

export async function shareGroupPostToWall(data: ShareGroupPostData) {
  return api.post("/group-post/share", data);
}

export async function getGroupFeed(page: number = 1, limit: number = 10) {
  return api.get(`/group-post/feed?page=${page}&limit=${limit}`);
}

// Group Post reactions
export async function reactToGroupPost(data: GroupPostReactionData) {
  return api.post("/group-post/reaction", data);
}

export async function removeGroupPostReaction(postgrId: string) {
  return api.delete("/group-post/reaction", { data: { postgr_id: postgrId } });
}

export async function getGroupPostReactions(postgrId: string) {
  return api.get(`/group-post/reactions/${postgrId}`);
}

export async function getUserReactionsForGroupPosts(postgrIds: string[]) {
  return api.post("/group-post/user-reactions", { postgr_ids: postgrIds });
}

// Admin operations
export async function getPendingPostsInGroup(
  groupId: string
): Promise<GroupPost[]> {
  const response = await api.get(`/group-post/${groupId}/pending`);
  return response.data;
}

export async function approvePost(groupId: string, postId: string) {
  return api.post(`/group-post/${postId}/approve`, { action: "approve" });
}

export async function rejectPost(
  groupId: string,
  postId: string,
  violation: boolean = false
) {
  return api.post(`/group-post/${postId}/approve`, {
    action: "reject",
    violation: violation.toString(),
  });
}

export async function banUser(
  groupId: string,
  userId: string,
  type: "permanent" | "3days"
) {
  // This endpoint might need to be implemented in backend
  return api.post(`/groups/${groupId}/ban-user`, { userId, type });
}

export async function reportGroupPost(
  postId: string,
  data: ReportGroupPostData
) {
  return api.post(`/group-post/report/${postId}`, data);
}

export async function getReportedPostsInGroup(
  groupId: string,
  page: number = 1,
  limit: number = 10
) {
  return api.get(
    `/group-post/${groupId}/reported-posts?page=${page}&limit=${limit}`
  );
}

export async function getReportsForPost(
  postId: string,
  page: number = 1,
  limit: number = 10
) {
  return api.get(`/group-post/${postId}/reports?page=${page}&limit=${limit}`);
}

export async function handleGroupPostReport(
  postId: string,
  action: "dismiss_reports" | "delete_post"
) {
  return api.patch(`/group-post/${postId}/reported-handler`, { action });
}

export async function increasePostGroupViewCount(postgrId: string) {
  return api.patch(`/group-post/${postgrId}/views`);
}
