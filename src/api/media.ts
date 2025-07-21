import api from "./axios";

export interface MediaItem {
  _id: string;
  url: string;
  media_type: "image" | "video";
  createdAt: string;
  post: {
    _id: string;
    content: string;
    createdAt: string;
    user: {
      _id: string;
      fullName: string;
      avatar_url?: string;
    };
  };
}

export interface MediaStatsResponse {
  totalImages: number;
  totalVideos: number;
  totalMedia: number;
  recentMedia: Array<{
    _id: string;
    url: string;
    media_type: "image" | "video";
    createdAt: string;
  }>;
}

export interface PaginatedMediaResponse {
  data: MediaItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

/**
 * Lấy tất cả hình ảnh của user
 * @param userId ID của user
 * @param page Số trang (default: 1)
 * @param limit Số lượng items per page (default: 20)
 */
export async function getUserImages(
  userId: string, 
  page: number = 1, 
  limit: number = 20
) {
  return api.get<{ success: boolean; } & PaginatedMediaResponse>(
    `/media/user/${userId}/images?page=${page}&limit=${limit}`
  );
}

/**
 * Lấy tất cả video của user
 * @param userId ID của user
 * @param page Số trang (default: 1)
 * @param limit Số lượng items per page (default: 20)
 */
export async function getUserVideos(
  userId: string, 
  page: number = 1, 
  limit: number = 20
) {
  return api.get<{ success: boolean; } & PaginatedMediaResponse>(
    `/media/user/${userId}/videos?page=${page}&limit=${limit}`
  );
}

/**
 * Lấy tất cả media (images + videos) của user
 * @param userId ID của user
 * @param page Số trang (default: 1)
 * @param limit Số lượng items per page (default: 20)
 */
export async function getUserAllMedia(
  userId: string, 
  page: number = 1, 
  limit: number = 20
) {
  return api.get<{ success: boolean; } & PaginatedMediaResponse>(
    `/media/user/${userId}/all?page=${page}&limit=${limit}`
  );
}

/**
 * Lấy thống kê media của user
 * @param userId ID của user
 */
export async function getUserMediaStats(userId: string) {
  return api.get<{ 
    success: boolean; 
    data: MediaStatsResponse;
  }>(`/media/user/${userId}/stats`);
}
