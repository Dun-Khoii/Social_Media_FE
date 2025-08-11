import api from "./axios";
import { UpdateUserSettingData, UserSetting } from "./types";

/**
 * Lấy tất cả cài đặt của người dùng
 * @param userId ID của người dùng
 * @returns Danh sách các cài đặt
 */
export async function getUserSettings(userId: string) {
  const response = await api.get(`/users-settings/${userId}`);
  return response.data; // Trả về trực tiếp data array
}

/**
 * Lấy một cài đặt cụ thể của người dùng
 * @param userId ID của người dùng
 * @param key Khóa cài đặt cần lấy
 * @returns Cài đặt tương ứng với khóa
 */
export async function getUserSettingByKey(userId: string, key: string) {
  const response = await api.get(`/users-settings/${userId}/${key}`);
  return response.data;
}

/**
 * Cập nhật một cài đặt của người dùng
 * @param userId ID của người dùng
 * @param data Dữ liệu cài đặt cần cập nhật
 * @returns Kết quả từ API
 */
export async function updateUserSetting(userId: string, data: UpdateUserSettingData) {
  const response = await api.put(`/users-settings/${userId}`, data);
  return response.data;
}

/**
 * Khởi tạo các cài đặt mặc định cho người dùng
 * @param userId ID của người dùng cần khởi tạo cài đặt
 * @returns Kết quả từ API
 */
export async function initializeUserSettings(userId: string) {
  const response = await api.post(`/users-settings/initialize/${userId}`);
  return response.data;
}

/**
 * Cập nhật hàng loạt các cài đặt của người dùng
 * @param userId ID của người dùng
 * @param settings Mảng các cài đặt cần cập nhật
 * @returns Kết quả từ API
 */
export async function updateMultipleSettings(userId: string, settings: UpdateUserSettingData[]) {
  const promises = settings.map(setting => updateUserSetting(userId, setting));
  return Promise.all(promises);
}

/**
 * Chuyển đổi từ định dạng Frontend sang Backend
 * @param settings Cài đặt theo định dạng Frontend
 * @returns Mảng các cài đặt theo định dạng Backend
 */
export const convertNotificationSettingsToBE = (settings: any): UpdateUserSettingData[] => {
  const beSettings: UpdateUserSettingData[] = [];
  
  // Map FE settings to BE keys
  if (settings.emailNotifications !== undefined) {
    beSettings.push({
      key: "notifications.email",
      value: settings.emailNotifications.toString(),
      privacy_level: "private"
    });
  }
  
  if (settings.pushNotifications !== undefined) {
    beSettings.push({
      key: "notifications.push", 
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

/**
 * Chuyển đổi từ định dạng Backend sang Frontend
 * @param beSettings Mảng các cài đặt theo định dạng Backend
 * @returns Đối tượng cài đặt theo định dạng Frontend
 */
export const convertBESettingsToFE = (beSettings: UserSetting[]) => {
  const feSettings: any = {};
  
  beSettings.forEach(setting => {
    switch (setting.key) {
      case "notifications.email":
        feSettings.emailNotifications = setting.value === "true";
        break;
      case "notifications.push":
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
      case "ui.language":
        feSettings.language = setting.value;
        break;
      case "privacy.profile_visibility":
        feSettings.profileVisibility = setting.value;
        break;
    }
  });
  
  return feSettings;
};
