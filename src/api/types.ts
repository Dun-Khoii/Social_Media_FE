// Common API response types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// User types
export interface User {
  _id: string;
  username: string;
  email: string;
  phone?: string;
  fullName: string;
  dateOfBirth?: string;
  avatar_url?: string;
  bio?: string;
  created_at: string;
  updated_at: string;
  isActive: boolean;
  isPrivate: boolean;
  EmailVerified: boolean;
  PhoneVerified: boolean;
  isBlocked: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
  cover_photo_url: string;
}

// Avatar and media upload types
export interface CloudinaryResponse {
  public_id: string;
  version: number;
  signature: string;
  width: number;
  height: number;
  format: string;
  resource_type: string;
  created_at: string;
  tags: string[];
  bytes: number;
  type: string;
  etag: string;
  url: string;
  secure_url: string;
  original_filename: string;
}

// Post types
export interface Post {
  _id: string;
  content: string;
  author: User;
  media?: Media[];
  reactions?: Reaction[];
  comments_count: number;
  shares_count: number;
  privacy: "public" | "friends" | "private";
  createdAt: string;
  updatedAt: string;
  is_deleted: boolean;
}

// Comment types
export interface Comment {
  _id: string;
  content: string;
  author: User;
  post_id: string;
  parent_id?: string;
  media?: Media[];
  reactions?: Reaction[];
  replies?: Comment[];
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

// Media types
export interface Media {
  _id: string;
  url: string;
  type: "image" | "video" | "audio" | "document";
  filename: string;
  size: number;
  created_at: string;
}

// Reaction types
export interface Reaction {
  id: string;
  user: User;
  type: "like" | "love" | "haha" | "wow" | "sad" | "angry";
  created_at: string;
}

// Friend/Follow types
export interface Friendship {
  _id: string;
  user_id_1: User;
  user_id_2: User;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
  updated_at: string;
}

export interface Follow {
  id: string;
  follower: User;
  following: User;
  created_at: string;
}

// Group types
export interface Group {
  id: string;
  name: string;
  description?: string;
  privacy: "public" | "private";
  cover_image?: string;
  admin: User;
  members_count: number;
  posts_count: number;
  created_at: string;
  updated_at: string;
}

export interface GroupMember {
  id: string;
  user: User;
  group: Group;
  role: "admin" | "member";
  status: "pending" | "accepted" | "rejected";
  joined_at: string;
}

export interface GroupPost {
  id: string;
  content: string;
  author: User;
  group: Group;
  media?: Media[];
  reactions?: Reaction[];
  comments_count: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
  updated_at: string;
  is_deleted: boolean;
}

// Notification types
export interface Notification {
  id: string;
  user: User;
  type:
    | "friend_request"
    | "post_like"
    | "comment"
    | "group_invite"
    | "post_share";
  title: string;
  message: string;
  data?: any;
  is_read: boolean;
  createdAt: string;
}

// UserSetting types
export interface UserSetting {
  _id: string;
  user_id: string;
  key: 
    | "profile.email" 
    | "profile.phone" 
    | "profile.bio"
    | "profile.location"
    | "profile.birthday"
    | "profile.friend"
    | "profile.group"
    | "notifications.email"
    | "notifications.push"
    | "ui.theme"
    | "ui.language"
    | "privacy.profile_visibility";
  value: string;
  privacy_level: "public" | "friends" | "private" | "custom";
  custom_group?: any; // Sử dụng kiểu cụ thể nếu có
  created_at: string;
  updated_at: string;
}

export interface UpdateUserSettingData {
  key: 
    | "profile.email" 
    | "profile.phone" 
    | "profile.bio"
    | "profile.location"
    | "profile.birthday"
    | "profile.friend"
    | "profile.group"
    | "notifications.email"
    | "notifications.push"
    | "ui.theme"
    | "ui.language"
    | "privacy.profile_visibility";
  value: string;
  privacy_level?: "public" | "friends" | "private" | "custom";
  custom_group?: any;
}

// Cấu trúc cài đặt mặc định
export interface DefaultUserSettings {
  "profile.email": {
    value: string;
    privacy_level: "private";
  };
  "profile.phone": {
    value: string;
    privacy_level: "private";
  };
  "profile.bio": {
    value: string;
    privacy_level: "public";
  };
  "profile.location": {
    value: string;
    privacy_level: "public";
  };
  "profile.birthday": {
    value: string;
    privacy_level: "friends";
  };
  "notifications.email": {
    value: boolean;
    privacy_level: "private";
  };
  "notifications.push": {
    value: boolean;
    privacy_level: "private";
  };
  "ui.theme": {
    value: "light" | "dark";
    privacy_level: "public";
  };
  "ui.language": {
    value: "vi" | "en";
    privacy_level: "public";
  };
  "privacy.profile_visibility": {
    value: "public" | "friends" | "private";
    privacy_level: "private";
  };
}

// Error types
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}

