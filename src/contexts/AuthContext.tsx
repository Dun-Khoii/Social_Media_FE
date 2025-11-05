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
  deleteAccount,
  verifyTwoFALogin,
  UpdateProfileData,
  UpdateAvatarData,
  UpdateCoverPhotoData,
  changePassword,
} from "../api";
import { UserSetting, UpdateUserSettingData } from "../api/types";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<any>;
  logout: () => Promise<void>;
  loading: boolean;
  updateUser: (userData: Partial<User>) => void;
  updateProfile: (data: UpdateProfileData) => Promise<any>;
  updateAvatar: (data: UpdateAvatarData) => Promise<any>;
  updateCoverPhoto: (data: UpdateCoverPhotoData) => Promise<any>;
  getUserSettings: (userId: string) => Promise<UserSetting[]>;
  changePassword: (oldPassword: string, newPassword: string) => Promise<void>;
  updateUserSetting: (
    userId: string,
    data: UpdateUserSettingData
  ) => Promise<any>;
  updateNotificationSettings: (userId: string, settings: any) => Promise<any>;
  deleteAccount: (password: string) => Promise<void>;
  show2FAModal: boolean;
  setShow2FAModal: (show: boolean) => void;
  input2FACode: string;
  setInput2FACode: (code: string) => void;
  handleVerifyOtpLogin: (userId: string, code: string) => Promise<void>;
  pendingUser: { userId: string } | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [input2FACode, setInput2FACode] = useState<string>("");
  const [show2FAModal, setShow2FAModal] = useState<boolean>(false);
  const [pendingUser, setPendingUser] = useState<{ userId: string } | null>(
    null
  );
  const init = useCallback(async () => {
    try {
      let token = TokenService.getAccessToken();

      if (!token) {
        // Thử refresh token
        try {
          const res = await api.post("/refresh");
          token = res.data.accessToken;
          TokenService.setAccessToken(token);
        } catch (refreshErr) {
          console.error("Refresh token failed", refreshErr);
          setUser(null);
          TokenService.clear();
          return;
        }
      }

      if (token) {
        const meRes = await getMe();
        setUser(meRes.data);
        return;
      }
    } catch (err) {
      console.error("Auth initialization error", err);
      setUser(null);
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
          init();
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

      if (res.data.EmailVerified === false) {
        return res.data;
      }

      if (res.data.require2FA) {
        setPendingUser({ userId: res.data.userId });
        setShow2FAModal(true);
        return;
      }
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
    setUser((prev) => (prev ? { ...prev, ...userData } : null));
  };

  // Hàm cập nhật profile
  const handleUpdateProfile = async (data: UpdateProfileData) => {
    const response = await updateProfile(data);
    if (response.status === 200) {
      updateUser(response.data.data);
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

  // Hàm xóa account
  const handleDeleteAccount = async (password: string) => {
    await deleteAccount(password);
    TokenService.clear();
    setUser(null);
  };

  const handleVerifyOtpLogin = async (userId: string, code: string) => {
    try {
      const response = await verifyTwoFALogin(userId, code);
      if (response.status === 200) {
        TokenService.setAccessToken(response.data.accessToken);
        const userRes = await getMe();
        setUser(userRes.data);
        setShow2FAModal(false);
        setInput2FACode("");
      }
    } catch (error) {
      console.error("2FA verification failed", error);
      throw error;
    }
  };
  const handleChangePassword = async (
    oldPassword: string,
    newPassword: string
  ) => {
    try {
      const response = await changePassword({
        oldPassword,
        newPassword,
      });
      if (response.data.success) {
        localStorage.setItem("toastMsg", response.data.message);
        TokenService.clear();
        setUser(null);
        return;
      }
    } catch (error) {
      console.error("Change password error", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loading,
        pendingUser,
        updateUser,
        updateProfile: handleUpdateProfile,
        updateAvatar: handleUpdateAvatar,
        updateCoverPhoto: handleUpdateCoverPhoto,
        deleteAccount: handleDeleteAccount,
        changePassword: handleChangePassword,
        show2FAModal,
        setShow2FAModal,
        input2FACode,
        setInput2FACode,
        handleVerifyOtpLogin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
