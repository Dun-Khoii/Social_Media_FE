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

export async function getStories(): Promise<StoryType[]> {
  const response = await api.get("/stories");
  return response.data;
}
