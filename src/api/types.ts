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
  twoFAEnabled: boolean;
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
  isReshared?: boolean;
  is_deleted: boolean;
  viewCount: number;
  isAd: boolean;
  type: "Public" | "Friends" | "Private";
  shared_post_id: any | null;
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


// UserSetting types
export interface UserSetting {
  _id: string;
  user_id: string;
  key:
  | "profile"
  | "profile.email"
  | "profile.post"
  | "profile.photo"
  | "profile.video"
  | "profile.phone"
  | "profile.bio"
  | "profile.location"
  | "profile.birthday"
  | "profile.friend"
  | "profile.group"
  | "profile.privacy"
  value: string;
  privacy_level: "public" | "friends" | "private";
  created_at: string;
  updated_at: string;
}

export interface UpdateUserSettingData {
  key:
  | "profile"
  | "profile.email"
  | "profile.phone"
  | "profile.post"
  | "profile.photo"
  | "profile.video"
  | "profile.bio"
  | "profile.location"
  | "profile.birthday"
  | "profile.friend"
  | "profile.group"
  | "ui.theme"
  | "ui.language"
  | "privacy.profilevisibility";
  value: string;
  privacy_level?: "public" | "friends" | "private";
}

// Cấu trúc cài đặt mặc định
export interface DefaultUserSettings {
  "profile": {
    value: string;
    privacy_level: "public";
  };
  "profile.email": {
    value: string;
    privacy_level: "public";
  };
  "profile.post": {
    value: string;
    privacy_level: "public";
  };
  "profile.photo": {
    value: string;
    privacy_level: "public";
  };
  "profile.video": {
    value: string;
    privacy_level: "public";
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
  "ui.theme": {
    value: "light" | "dark";
    privacy_level: "public";
  };
  "ui.language": {
    value: "vi" | "en";
    privacy_level: "public";
  };
}

// Error types
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}
export interface privacySettings {
  key: string;
  privacy_level: "public" | "friends" | "private";
  custom_group?: string; // Optional for custom groups
}
