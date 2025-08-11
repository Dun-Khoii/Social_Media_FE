import { DefaultUserSettings } from "./types";

/**
 * Giá trị mặc định cho cài đặt người dùng
 */
export const DEFAULT_USER_SETTINGS: DefaultUserSettings = {
  "profile.email": {
    value: "",
    privacy_level: "private"
  },
  "profile.phone": {
    value: "",
    privacy_level: "private"
  },
  "profile.bio": {
    value: "",
    privacy_level: "public"
  },
  "profile.location": {
    value: "",
    privacy_level: "public"
  },
  "profile.birthday": {
    value: "",
    privacy_level: "friends"
  },
  "notifications.email": {
    value: true,
    privacy_level: "private"
  },
  "notifications.push": {
    value: true,
    privacy_level: "private"
  },
  "ui.theme": {
    value: "light",
    privacy_level: "public"
  },
  "ui.language": {
    value: "vi",
    privacy_level: "public"
  },
  "privacy.profile_visibility": {
    value: "public",
    privacy_level: "private"
  }
};

/**
 * Lấy giá trị mặc định cho một cài đặt cụ thể
 * @param key Khóa cài đặt
 * @returns Cài đặt mặc định hoặc null nếu không tìm thấy
 */
export const getDefaultSetting = (key: keyof DefaultUserSettings) => {
  return DEFAULT_USER_SETTINGS[key] || null;
};

/**
 * Tạo các cài đặt mặc định cho một người dùng mới
 * @param userId ID người dùng
 * @returns Mảng các cài đặt mặc định đã được cấu hình với ID người dùng
 */
export const createDefaultSettingsForUser = (userId: string) => {
  const settings = [];
  for (const [key, setting] of Object.entries(DEFAULT_USER_SETTINGS)) {
    settings.push({
      user_id: userId,
      key,
      value: String(setting.value),
      privacy_level: setting.privacy_level
    });
  }
  return settings;
};
