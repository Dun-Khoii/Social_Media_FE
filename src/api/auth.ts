import api from "./axios";
import { convertNotificationSettingsToBE, updateUserSetting } from "./userSettings";

export interface RegisterData {
  email: string;
  fullName: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface ChangePasswordData {
  oldPassword: string;
  newPassword: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  newPassword: string;
}

// Profile update interface
export interface UpdateProfileData {
  username?: string;
  fullName?: string;
  bio?: string;
  location?: string;
  phone?: string;

}

export interface UpdateAvatarData {
  file: File;
}

export interface UpdateCoverPhotoData {
  file: File;
}

// Notification settings - mapped to BE keys
export interface NotificationSettings {
  "profile.email": boolean;
  "profile.phone": boolean;
  "profile.friend": boolean;
  "profile.group": boolean;
  "ui.theme": string;
}

// Privacy settings
export interface PrivacySettings {
  profileVisibility: "public" | "private" | "friends";
  messagePrivacy: "public" | "friends" | "none";
  onlineStatus: boolean;
  readReceipts: boolean;
}

// Authentication endpoints
export async function register(data: RegisterData) {
  return api.post("/user/register", data);
}

export const loginApi = (credentials: LoginData) => {
  return api.post("/user/login", credentials);
};

export async function logoutApi() {
  return api.post("/user/logout", {});
}

export async function logoutAllApi() {
  return api.post("/user/logout-all", {});
}

export async function verifyEmail(token: string) {
  return api.get(`/user/verify-email?token=${token}`);
}

export async function changePassword(data: ChangePasswordData) {
  return api.post("/user/change-password", data);
}

export async function forgotPassword(data: ForgotPasswordData) {
  return api.post("/user/forgot-password", data);
}

export async function resetPassword(data: ResetPasswordData) {
  return api.post("/user/reset-password", data);
}

export const getMe = () => {
  return api.get("/user");
};

export const getUserById = (userId: string) => {
  return api.get(`/user/${userId}`);
};

// Profile update endpoints
export async function updateProfile(data: UpdateProfileData) {
  return api.put("/user/profile", data);
}

export async function updateAvatar(data: UpdateAvatarData) {
  const formData = new FormData();
  formData.append("file", data.file); // Đổi từ "avatar" thành "file" theo API mới

  // Sử dụng endpoint đã xác nhận từ BE
  return api.post("/user/avatar", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export async function updateCoverPhoto(data: UpdateCoverPhotoData) {
  const formData = new FormData();
  formData.append("file", data.file);  // Đổi tên field để phù hợp với BE

  return api.post("/user/background", formData, {  // Đổi method và đường dẫn
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

// Notification settings update using userSettings API
export async function updateNotificationSettings(userId: string, settings: any) {
  const beSettings = convertNotificationSettingsToBE(settings);
  const promises = beSettings.map(setting => updateUserSetting(userId, setting));
  return Promise.all(promises);
}

export async function deleteAccount(password: string) {
  return api.delete("/user/account", { data: { password } });
}
