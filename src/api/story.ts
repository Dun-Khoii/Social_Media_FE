import api from "./axios";
import { uploadOneToMinio } from "./upload";

export interface StoryType {
  storyText: string;
  backgroundColor: string;
  textColor: string;
  privacy: "private" | "friends" | "public";
  imageUrl: File | null;
  videoUrl: File | null;
}

export async function createStory(data: StoryType): Promise<StoryType> {
  const payload: Record<string, any> = {};
  if (data.storyText) payload.storyText = data.storyText;
  if (data.backgroundColor) payload.backgroundColor = data.backgroundColor;
  if (data.textColor) payload.textColor = data.textColor;
  if (data.privacy) payload.privacy = data.privacy;
  if (data.imageUrl) {
    payload.image = await uploadOneToMinio(data.imageUrl, "stories");
  }
  if (data.videoUrl) {
    payload.video = await uploadOneToMinio(data.videoUrl, "stories");
  }
  const response = await api.post("/stories", payload);
  return response.data;
}

export async function getStories() {
  const response = await api.get("/stories");
  return response.data;
}

export async function deleteStory(storyId: string) {
  const response = await api.delete(`/stories/${storyId}`);
  return response.data;
}

export async function getStoryById(storyId: string) {
  const response = await api.get(`/stories/${storyId}`);
  return response.data;
}

export async function reactToStory(storyId: string, type: string) {
  const response = await api.post(`/stories/${storyId}/reactions`, { type });
  return response.data;
}

export async function viewStory(storyId: string) {
  const response = await api.post(`/stories/${storyId}/views`);
  return response.data;
}

export async function getStoryViews(storyId: string) {
  const response = await api.get(`/stories/${storyId}/views`);
  return response.data;
}
