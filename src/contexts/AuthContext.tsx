import { createContext, useContext, useState, useEffect } from "react";
import { TokenService } from "../api/tokenManager";
import { 
  api, 
  getMe, 
  loginApi, 
  logoutAllApi, 
  logoutApi,
  updateProfile,
  updateAvatar,
  getUserSettings,
  updateUserSetting,
  convertNotificationSettingsToBE,
  convertBESettingsToFE,
  UpdateProfileData,
  UpdateAvatarData,
  UserSetting,
  UpdateUserSettingData,
  deleteAccount
} from "../api";

interface User {
  _id: string;
  email: string;
  fullName: string;
  avatar_url: string;
  username?: string;
  bio?: string;
  location?: string;
  phone?: string;
  website?: string;
}

interface User {
  _id: string;
  email: string;
  fullName: string;
  avatar_url: string;
}
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
  updateUser: (userData: Partial<User>) => void;
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  updateAvatar: (data: UpdateAvatarData) => Promise<void>;
  getUserSettings: (userId: string) => Promise<UserSetting[]>;
  updateUserSetting: (userId: string, data: UpdateUserSettingData) => Promise<void>;
  updateNotificationSettings: (userId: string, settings: any) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
}
const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const init = async () => {
      let token = TokenService.getAccessToken();

      try {
        // Nếu chưa có access token → thử refresh từ cookie
        if (!token) {
          const res = await api.post("/refresh", {}, { withCredentials: true });
          const newToken = res.data.accessToken;

          TokenService.setAccessToken(newToken);
        }

        // Dù là token cũ hay mới thì cũng gọi getMe()
        const meRes = await getMe();
        setUser(meRes.data);
      } catch (err) {
        console.error("Auth init error", err);
        TokenService.clear();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  // Hàm login (FE gọi BE login, lưu token, load user)
  const login = async (email: string, password: string) => {
    const res = await loginApi({ email, password }, true); // true để withCredentials
    TokenService.setAccessToken(res.data.accessToken);

    const userRes = await getMe();
    setUser(userRes.data);
  };

  // Hàm logout (xóa token, reset user)
  const logout = async () => {
    await logoutApi();
    TokenService.clear();
    setUser(null);
  };

  // Hàm cập nhật user data trong context
  const updateUser = (userData: Partial<User>) => {
    setUser(prev => prev ? { ...prev, ...userData } : null);
  };

  // Hàm cập nhật profile
  const handleUpdateProfile = async (data: UpdateProfileData) => {
    const response = await updateProfile(data);
    if (response.status === 200) {
      updateUser(response.data);
    }
    return response;
  };

  // Hàm cập nhật avatar
  const handleUpdateAvatar = async (data: UpdateAvatarData) => {
    const response = await updateAvatar(data);
    if (response.status === 200) {
      updateUser({ avatar_url: response.data.avatar_url });
    }
    return response;
  };

  // Hàm lấy user settings
  const handleGetUserSettings = async (userId: string) => {
    return await getUserSettings(userId);
  };

  // Hàm cập nhật user setting
  const handleUpdateUserSetting = async (userId: string, data: UpdateUserSettingData) => {
    return await updateUserSetting(userId, data);
  };

  // Hàm cập nhật notification settings
  const handleUpdateNotificationSettings = async (userId: string, settings: any) => {
    const beSettings = convertNotificationSettingsToBE(settings);
    
    // Update từng setting một
    const promises = beSettings.map(setting => 
      updateUserSetting(userId, setting)
    );
    
    return await Promise.all(promises);
  };

  // Hàm xóa account
  const handleDeleteAccount = async (password: string) => {
    await deleteAccount(password);
    TokenService.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      login, 
      logout, 
      loading,
      updateUser,
      updateProfile: handleUpdateProfile,
      updateAvatar: handleUpdateAvatar,
      getUserSettings: handleGetUserSettings,
      updateUserSetting: handleUpdateUserSetting,
      updateNotificationSettings: handleUpdateNotificationSettings,
      deleteAccount: handleDeleteAccount
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
