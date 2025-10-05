import api from "./axios";

export interface CreateAdData {
  post_id: string;
  campaign_name: string;
  target_location: string[];
  target_age: { min: number; max: number };
  target_gender: ("male" | "female" | "other")[];
  target_views: number;
}

export interface UpdateAdData {
  campaign_name?: string;
  target_location?: string[];
  target_age?: { min: number; max: number };
  target_gender?: ("male" | "female" | "other")[];
  target_views?: number;
}

export interface UpdateAdStatusData {
  status: "active" | "paused" | "completed";
}

export interface Ad {
  _id: string;
  user_id: string;
  post_id: string;
  campaign_name: string;
  target_location: string[];
  target_age: { min: number; max: number };
  target_gender: ("male" | "female" | "other")[];
  target_views: number;
  current_views: number;
  started_at?: string;
  completed_at?: string;
  progress_percentage?: number;
  total_interactions?: number;
  status:
    | "active"
    | "paused"
    | "completed"
    | "waiting_payment"
    | "pending_review"
    | "payment_processing"
    | "payment_failed"
    | "canceled"
    | "deleted";
  created_at: string;
  updated_at: string;
  deleted_at?: string;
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
  payment?: {
    _id: string;
    method: string;
    amount: number;
    currency: string;
    status: string;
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
export interface Activity {
  _id: string;
  type: string;
  metadata: any;
  created_at: string;
  campaign?: {
    _id: string;
    campaign_name: string;
    target_views: number;
    current_views: number;
    status: string;
    created_at: string;
  };
}

export interface ActivitiesResponse {
  docs: Activity[];
  totalDocs: number;
  limit: number;
  totalPages: number;
  page: number;
  pagingCounter: number;
  hasPrevPage: boolean;
  hasNextPage: boolean;
  prevPage: number | null;
  nextPage: number | null;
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

  return api.get(url);
}

//  Get all ads for current user
export async function getAllAdsForCurrentUser() {
  return api.get("/ads/me");
}

export async function getAdAnalyticsForCurrentUser() {
  return api.get("/ads/analytics");
}

// Get specific ad by ID
export async function getAdById(id: string) {
  return api.get(`/ads/${id}`);
}

// Update ad
export async function updateAd(id: string, data: UpdateAdData) {
  return api.put(`/ads/${id}`, data);
}

// Delete ad
export async function deleteAd(id: string) {
  return api.delete(`/ads/${id}`);
}

// Get ads by status with pagination
export async function getAdsByStatus(
  status:
    | "active"
    | "paused"
    | "completed"
    | "waiting_payment"
    | "pending_review"
    | "payment_processing"
    | "payment_failed"
    | "canceled",
  params?: { page?: number; limit?: number }
) {
  const queryParams = new URLSearchParams();

  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());

  const queryString = queryParams.toString();
  const url = `/ads/status/${status}${queryString ? `?${queryString}` : ""}`;

  return api.get(url);
}

// Update ad status
export async function updateAdStatus(id: string, data: UpdateAdStatusData) {
  return api.patch(`/ads/${id}/status`, data);
}

// Get posts available for creating ads
export async function getPostsAvailableForAds() {
  return api.get("/ads/available-posts");
}

// Increment ad view count
export async function incrementAdView(id: string) {
  return api.post(`/ads/${id}/view`);
}

// Get Activities by User ID
export async function getActivitiesByUserId(params?: {
  page?: number;
  limit?: number;
  search?: string;
}) {
  const queryParams = new URLSearchParams();

  if (params?.page) queryParams.append("page", params.page.toString());
  if (params?.limit) queryParams.append("limit", params.limit.toString());
  if (params?.search) queryParams.append("search", params.search);

  const queryString = queryParams.toString();
  const url = `/ads/activities${queryString ? `?${queryString}` : ""}`;

  return api.get(url);
}
