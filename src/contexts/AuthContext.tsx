import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { TokenService } from "../api/tokenManager";
import { 
  api, 
  getMe, 
  loginApi, 
  logoutApi, 
  User,
  updateProfile,
  updateAvatar,
  updateCoverPhoto,
  getUserSettings,
  updateUserSetting,
  deleteAccount,
  convertNotificationSettingsToBE
} from "../api";
import { 
  UpdateProfileData, 
  UpdateAvatarData, 
  UpdateCoverPhotoData,
  UserSetting,
  UpdateUserSettingData 
} from "../api/types";
import { AxiosError } from "axios";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
  updateUser: (userData: Partial<User>) => void;
  updateProfile: (data: UpdateProfileData) => Promise<any>;
  updateAvatar: (data: UpdateAvatarData) => Promise<any>;
  updateCoverPhoto: (data: UpdateCoverPhotoData) => Promise<any>;
  getUserSettings: (userId: string) => Promise<UserSetting[]>;
  updateUserSetting: (userId: string, data: UpdateUserSettingData) => Promise<any>;
  updateNotificationSettings: (userId: string, settings: any) => Promise<any>;
  deleteAccount: (password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const init = useCallback(async () => {
    try {
      let token = TokenService.getAccessToken();

      if (!token) {
        const refreshRes = await api.post("/refresh", {});
        const newToken = refreshRes.data.accessToken;
        TokenService.setAccessToken(newToken);
      }

      if (token) {
        const meRes = await getMe();
        setUser(meRes.data);
      }
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 401) {
        TokenService.clear();
        setUser(null);
      } else {
        console.error("Auth init error", err);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    init();

    // Đồng bộ token & user giữa các tab
    const syncAuth = (e: StorageEvent) => {
      if (e.key === "accessToken") {
        if (e.newValue) {
          TokenService.setAccessToken(e.newValue);
          init(); // load lại user
        } else {
          setUser(null);
        }
      }
    };
    window.addEventListener("storage", syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
    };
  }, [init]);

  const login = async (email: string, password: string) => {
    try {
      const res = await loginApi({ email, password });
      TokenService.setAccessToken(res.data.accessToken);

      const userRes = await getMe();
      setUser(userRes.data);
    } catch (err) {
      console.error("Login failed", err);
      throw err;
    }
  };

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
    try {
      const response = await updateAvatar(data);
      
      if (response.status === 200 || response.status === 201) {
        // Sử dụng avatar_url từ response như API mới trả về
        if (response.data.avatar_url) {
          updateUser({ avatar_url: response.data.avatar_url });
        }
      }
      return response;
    } catch (error) {
      console.error("Error in handleUpdateAvatar:", error);
      throw error;
    }
  };

  // Hàm cập nhật cover photo
  const handleUpdateCoverPhoto = async (data: UpdateCoverPhotoData) => {
    const response = await updateCoverPhoto(data);
    if (response.status === 200) {
      updateUser({ cover_photo_url: response.data.cover_photo_url });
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
      updateCoverPhoto: handleUpdateCoverPhoto,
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
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
