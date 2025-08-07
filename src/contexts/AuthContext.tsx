import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { TokenService } from "../api/tokenManager";
import { api, getMe, loginApi, logoutApi, User } from "../api";
import { AxiosError } from "axios";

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

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sử dụng useCallback để memoize hàm init
  const init = useCallback(async () => {
    let token = TokenService.getAccessToken();

    try {
      // 1. Tự động refresh token nếu cần
      if (!token) {
        const refreshRes = await api.post(
          "/refresh",
          {},
          { withCredentials: true }
        );
        const newToken = refreshRes.data.accessToken;
        TokenService.setAccessToken(newToken);
      }

      // 2. Lấy thông tin người dùng với token đã có
      const meRes = await getMe();
      setUser(meRes.data);
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 401) {
        // Token hết hạn hoặc không hợp lệ, xóa token và đặt user về null
        TokenService.clear();
        setUser(null);
      } else {
        console.error("Auth init error", err);
      }
    } finally {
      setLoading(false);
    }
  }, []); // Phụ thuộc rỗng vì hàm này chỉ cần chạy 1 lần khi mount

  useEffect(() => {
    init();
  }, [init]);

  // Hàm login
  const login = async (email: string, password: string) => {
    try {
      const res = await loginApi({ email, password }, true);
      TokenService.setAccessToken(res.data.accessToken);

      // Nếu API login đã trả về thông tin user, dùng nó luôn
      // Nếu không, gọi getMe() để lấy thông tin
      const userRes = await getMe();
      setUser(userRes.data);
    } catch (err) {
      console.error("Login failed", err);
      throw err; // Ném lỗi ra để component có thể xử lý
    }
  };

  // Hàm logout
  const logout = async () => {
    try {
      await logoutApi();
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      TokenService.clear();
      setUser(null);
    }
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
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
