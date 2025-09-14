import api from "./axios";

export interface CreatePostData {
  content: string;
  privacy?: string;
  media?: File[];
}

export interface UpdatePostData {
  content?: string;
  privacy?: string;
}

export interface PostReactionData {
  post_id: string;
  type: "like" | "love" | "haha" | "wow" | "sad" | "angry";
}

export interface SharePostData {
  original_post_id: string;
  content?: string;
  type?: string;
}

// Post CRUD operations
export async function createPost(data: CreatePostData) {
  const formData = new FormData();
  formData.append("content", data.content);
  if (data.privacy) formData.append("privacy", data.privacy);
  if (data.media) {
    data.media.forEach((file) => formData.append("media", file));
  }
  return api.post("/post", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}

export async function getAllPosts() {
  return api.get("/post/recommend");
}

export async function getUserPosts() {
  return api.get(`/post`);
}

export async function getPostsByUserId(userId: string) {
  return api.get(`/post/user/${userId}`);
}

export async function searchPostQuery(query: string) {
  return api.get(`/post/search?query=${query}`);
}

export async function getPostById(id: string) {
  return api.get(`/post/${id}`);
}

export async function updatePost(id: string, data: UpdatePostData) {
  return api.put(`/post/${id}`, data);
}

export async function deletePost(id: string) {
  return api.delete(`/post/${id}`);
}

export async function restorePost(id: string) {
  return api.patch(`/post/${id}/restore`);
}

export async function getTrashedPosts() {
  return api.get("/post/trash");
}

export async function sharePost(data: SharePostData) {
  return api.post("/post/share", data);
}

// Post reactions
export async function reactToPost(data: PostReactionData) {
  return api.post("/post/reaction", data);
}

export async function removePostReaction(postId: string) {
  return api.delete("/post/reaction", { data: { post_id: postId } });
}

export async function getPostReactions(postId: string) {
  return api.get(`/post/reactions/${postId}`);
}

export async function getUserReactionsForPosts(postId: string) {
  return api.post("/post/user-reactions", { post_id: postId });
}

export async function increasePostViewCount(postId: string) {
  return api.patch(`/post/${postId}/view`);
}
