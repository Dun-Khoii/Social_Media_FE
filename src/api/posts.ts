import axios from "axios";
import api from "./axios";
import { uploadMultipleToMinio } from "./upload";

export interface CreatePostData {
  content: string;
  privacy?: string;
  media?: File[];
}

export interface UpdatePostData {
  content?: string;
  type?: string;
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
  let uploaded;
  if (data.media && data.media.length > 0) {
    const urls = await uploadMultipleToMinio(data.media, "posts");
    uploaded = urls.map((url, i) => ({
      url,
      media_type: data.media[i].type.startsWith("video") ? "video" : "image",
    }));
  }
  return api.post("/post", {
    content: data.content,
    type: data.privacy,
    media: uploaded,
  });
}
export async function getClientIP(): Promise<string> {
  try {
    const res = await axios.get("https://api.ipify.org?format=json", {
      timeout: 5000, // Timeout sau 5s
    });
    return res.data.ip;
  } catch (error) {
    console.error("Failed to get client IP:", error);
    throw new Error("Unable to retrieve client IP");
  }
}

interface LocationParams {
  lat?: number;
  lng?: number;
  page: number;
  limit: number;
}

async function fetchPosts(params: LocationParams, clientIP?: string) {
  const config: any = { params };

  if (clientIP) {
    config.headers = { "X-Client-IP": clientIP };
  }

  return await api.get("/post/recommend", config);
}

export async function getAllPosts(page: number, limit: number) {
  // Thử lấy vị trí GPS trước
  const location = await getGeolocation();

  if (location) {
    return fetchPosts({
      lat: location.lat,
      lng: location.lng,
      page,
      limit,
    });
  }

  // Fallback: dùng IP
  try {
    const ip = await getClientIP();
    return fetchPosts({ page, limit }, ip);
  } catch (error) {
    // Fallback cuối: không có location info
    console.warn("Using default location (no geo/IP available)");
    return fetchPosts({ page, limit });
  }
}

// Helper function để xử lý geolocation
function getGeolocation(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.warn("Geolocation failed:", error.message);
        resolve(null); // Không reject, trả về null để fallback
      },
      {
        timeout: 10000, // 10s timeout
        maximumAge: 300000, // Cache 5 phút
        enableHighAccuracy: false, // Nhanh hơn, ít chính xác hơn
      }
    );
  });
}

export async function getUserPosts() {
  return api.get(`/post`);
}

export async function getPostsByUserId(
  userId: string,
  page: number,
  limit: number
) {
  return api.get(`/post/user/${userId}`, { params: { page, limit } });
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

export async function getPostReactions(postId: string) {
  return api.get(`/post/reactions/${postId}`);
}

export async function getUserReactionsForPosts(postId: string) {
  return api.post("/post/user-reactions", { post_id: postId });
}

export async function increasePostViewCount(postId: string) {
  return api.patch(`/post/${postId}/view`);
}
