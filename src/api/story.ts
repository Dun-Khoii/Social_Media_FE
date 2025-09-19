import api from "./axios";

export interface StoryType {
  storyText: string;
  backgroundColor: string;
  textColor: string;
  privacy: "private" | "friends" | "public";
  imageUrl: File | null;
  videoUrl: File | null;
}

export async function createStory(data: StoryType): Promise<StoryType> {
  const formData = new FormData();
  formData.append("storyText", data.storyText);
  formData.append("backgroundColor", data.backgroundColor);
  formData.append("textColor", data.textColor);
  formData.append("privacy", data.privacy);
  if (data.imageUrl) {
    formData.append("image", data.imageUrl);
  }
  if (data.videoUrl) {
    formData.append("video", data.videoUrl);
  }
  const response = await api.post("/stories", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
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
  console.log("Reacting to story:", storyId, type);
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