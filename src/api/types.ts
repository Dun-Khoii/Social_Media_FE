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

// Error types
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
}
