import api from "./axios";
import { uploadMultipleToMinio } from "./upload";

export interface CreateCommentData {
  post_id: string;
  content: string;
  parent_comment_id?: string;
  media?: File[];
}

export interface CreateGroupPostCommentData {
  postgr_id: string;
  content: string;
  parent_comment_id?: string;
  media?: File[];
}

export interface UpdateCommentData {
  content: string;
}

export interface CommentReactionData {
  comment_id: string;
  type: "like" | "love" | "haha" | "wow" | "sad" | "angry";
}

// Comment CRUD operations
export async function createComment(data: CreateCommentData) {
  let uploaded;
  if (data.media && data.media.length > 0) {
    const urls = await uploadMultipleToMinio(data.media, "posts");
    uploaded = urls.map((url, i) => ({
      url,
      media_type: data.media[i].type.startsWith("video") ? "video" : "image",
    }));
  }
  return api.post("/comment", {
    post_id: data.post_id,
    content: data.content,
    parent_comment_id: data.parent_comment_id,
    media: uploaded,
  });
}

export async function getCommentsOfPost(postId: string) {
  return api.get(`/comment/${postId}`);
}

export async function countCommentsOfPost(postId: string) {
  return api.get(`/comment/count/${postId}`);
}

export async function updateComment(
  commentId: string,
  data: UpdateCommentData
) {
  return api.put(`/comment/${commentId}`, data);
}

export async function deleteComment(commentId: string) {
  return api.delete(`/comment/${commentId}`);
}

export async function restoreComment(commentId: string) {
  return api.put(`/comment/restore/${commentId}`);
}

// Comment reactions
export async function reactToComment(data: CommentReactionData) {
  return api.post("/comment/reaction", data);
}

export async function removeCommentReaction(commentId: string) {
  return api.delete("/comment/reaction", { data: { comment_id: commentId } });
}

export async function getCommentReactions(commentId: string) {
  return api.get(`/comment/reactions/${commentId}`);
}

export async function getUserReactionsForComments(commentIds: string[]) {
  return api.post("/comment/user-reactions", { comment_ids: commentIds });
}

// Group post comments
export async function getCommentsOfGroupPost(postgrId: string) {
  return api.get(`/comment/group-post/${postgrId}`);
}

export async function createGroupPostComment(data: CreateGroupPostCommentData) {
  let uploaded;
  if (data.media && data.media.length > 0) {
    const urls = await uploadMultipleToMinio(data.media, "posts");
    uploaded = urls.map((url, i) => ({
      url,
      media_type: data.media[i].type.startsWith("video") ? "video" : "image",
    }));
  }
  
  return api.post("/comment", {
    postgr_id: data.postgr_id,
    content: data.content,
    parent_comment_id: data.parent_comment_id,
    media: uploaded,
  });
}

export async function getGroupPostCommentCount(postgrId: string) {
  return api.get(`/comment/countgr/${postgrId}`);
}
