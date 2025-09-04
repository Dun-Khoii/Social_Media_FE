import api from "./axios";

export interface CreateAdData {
  post_id: string;
  campaign_name: string;
  target_location: string;
  target_age: string;
  target_gender: "male" | "female" | "other";
  start_date: string; // ISO date string
  end_date: string; // ISO date string
}

export interface UpdateAdData {
  campaign_name?: string;
  target_location?: string;
  target_age?: string;
  target_gender?: "male" | "female" | "other";
}

export interface UpdateAdStatusData {
  status: "active" | "paused" | "completed" | "pending_review";
}

export interface Ad {
  _id: string;
  user_id: string;
  post_id: string;
  campaign_name: string;
  target_location: string;
  target_age: string;
  target_gender: "male" | "female" | "other";
  start_date: string;
  end_date: string;
  status:
    | "active"
    | "paused"
    | "completed"
    | "waiting_payment"
    | "pending_review";
  created_at: string;
  updated_at: string;
  user?: {
    _id: string;
    username: string;
    email: string;
    fullName: string;
    avatar_url: string;
  };
  post?: {
    _id: string;
    content: string;
    type: string;
    createdAt: string;
  };
  media_files?: Array<{
    url: string;
    media_type: "image" | "video";
  }>;
}

export interface AdsPaginationResponse {
  success: boolean;
  message: string;
  data: {
    docs: Ad[];
    totalDocs: number;
    limit: number;
    totalPages: number;
    page: number;
    pagingCounter: number;
    hasPrevPage: boolean;
    hasNextPage: boolean;
    prevPage: number | null;
    nextPage: number | null;
  };
}

export interface PostAvailableForAds {
  _id: string;
  content: string;
  type: string;
  createdAt: string;
  updatedAt: string;
  author: {
    _id: string;
    username: string;
    fullName: string;
    avatar_url: string;
  };
  media: Array<{
    url: string;
    type: "image" | "video";
  }>;
}

// Create new ad
export async function createAd(data: CreateAdData) {
  return api.post("/ads", data);
}

// Get all ads for current user with pagination and filters
export async function getAllAds(params?: {
  page?: number;
  limit?: number;
  status?: string;
  target_gender?: string;
}) {
  const queryParams = new URLSearchParams();

  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());
  if (params?.status) queryParams.append("status", params.status);
  if (params?.target_gender)
    queryParams.append("target_gender", params.target_gender);

  const queryString = queryParams.toString();
  const url = `/ads${queryString ? `?${queryString}` : ""}`;

  return api.get<AdsPaginationResponse>(url);
}

// Get specific ad by ID
export async function getAdById(id: string) {
  return api.get<{ success: boolean; message: string; data: Ad }>(`/ads/${id}`);
}

// Update ad (only allowed fields)
export async function updateAd(id: string, data: UpdateAdData) {
  return api.put<{ success: boolean; message: string; data: Ad }>(
    `/ads/${id}`,
    data
  );
}

// Delete ad (only if status is waiting_payment)
export async function deleteAd(id: string) {
  return api.delete<{ success: boolean; message: string }>(`/ads/${id}`);
}

// Get ads by status with pagination
export async function getAdsByStatus(
  status:
    | "active"
    | "paused"
    | "completed"
    | "waiting_payment"
    | "pending_review",
  params?: { page?: number; limit?: number }
) {
  const queryParams = new URLSearchParams();

  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());

  const queryString = queryParams.toString();
  const url = `/ads/status/${status}${queryString ? `?${queryString}` : ""}`;

  return api.get<AdsPaginationResponse>(url);
}

// Update ad status
export async function updateAdStatus(id: string, data: UpdateAdStatusData) {
  return api.put<{ success: boolean; message: string; data: Ad }>(
    `/ads/${id}/status`,
    data
  );
}

// Get posts available for creating ads (posts with media that don't have active ads)
export async function getPostsAvailableForAds() {
  return api.get<{
    success: boolean;
    message: string;
    data: PostAvailableForAds[];
  }>("/ads/available-posts");
}
