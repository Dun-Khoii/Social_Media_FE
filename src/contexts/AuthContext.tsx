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

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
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
