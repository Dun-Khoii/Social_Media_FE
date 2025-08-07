import api from "./axios";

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


export interface UserSetting {
  _id: string;
  user_id: string;
  key: string;
  value: string;
  privacy_level: "public" | "friends" | "private" | "custom";
  custom_group?: any;
  created_at: string;
  updated_at: string;
}

export interface UpdateUserSettingData {
  key: string;
  value: string;
  privacy_level?: "public" | "friends" | "private" | "custom";
  custom_group?: any;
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
  avatar: File;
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

export const loginApi = (credentials: LoginData, withCookie = false) => {
  return api.post("/user/login", credentials, {
    withCredentials: withCookie,
  });
};
export async function logoutApi() {
  return api.post("/user/logout", {}, { withCredentials: true });
}

export async function logoutAllApi() {
  return api.post("/user/logout-all", {}, { withCredentials: true });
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
// User Settings endpoints - phù hợp với BE routes
export async function getUserSettings(userId: string) {
  const response = await api.get(`/user-settings/${userId}`);
  return response.data; // Trả về trực tiếp data array
}

export async function getUserSettingByKey(userId: string, key: string) {
  const response = await api.get(`/user-settings/${userId}/${key}`);
  return response.data;
}

export async function updateUserSetting(userId: string, data: UpdateUserSettingData) {
  const response = await api.put(`/user-settings/${userId}`, data);
  return response.data;
}

// Profile update endpoints
export async function updateProfile(data: UpdateProfileData) {
  return api.put("/user/profile", data);
}

export async function updateAvatar(data: UpdateAvatarData) {
  const formData = new FormData();
  formData.append("avatar", data.avatar);
  
  return api.put("/user/avatar", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

// Helper functions để convert giữa FE format và BE format
export const convertNotificationSettingsToBE = (settings: any): UpdateUserSettingData[] => {
  const beSettings: UpdateUserSettingData[] = [];
  
  // Map FE settings to BE keys
  if (settings.emailNotifications !== undefined) {
    beSettings.push({
      key: "profile.email",
      value: settings.emailNotifications.toString(),
      privacy_level: "private"
    });
  }
  
  if (settings.pushNotifications !== undefined) {
    beSettings.push({
      key: "profile.phone", 
      value: settings.pushNotifications.toString(),
      privacy_level: "private"
    });
  }
  
  if (settings.messageNotifications !== undefined) {
    beSettings.push({
      key: "profile.friend",
      value: settings.messageNotifications.toString(),
      privacy_level: "friends"
    });
  }
  
  if (settings.groupNotifications !== undefined) {
    beSettings.push({
      key: "profile.group",
      value: settings.groupNotifications.toString(),
      privacy_level: "friends"
    });
  }
  
  return beSettings;
};

export const convertBESettingsToFE = (beSettings: UserSetting[]) => {
  const feSettings: any = {};
  
  beSettings.forEach(setting => {
    switch (setting.key) {
      case "profile.email":
        feSettings.emailNotifications = setting.value === "true";
        break;
      case "profile.phone":
        feSettings.pushNotifications = setting.value === "true";
        break;
      case "profile.friend":
        feSettings.messageNotifications = setting.value === "true";
        break;
      case "profile.group":
        feSettings.groupNotifications = setting.value === "true";
        break;
      case "ui.theme":
        feSettings.theme = setting.value;
        break;
    }
  });
  
  return feSettings;
};

export async function deleteAccount(password: string) {
  return api.delete("/user/account", { data: { password } });
}
