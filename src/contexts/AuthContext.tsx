import { createContext, useContext, useState, useEffect } from "react";
import { TokenService } from "../api/tokenManager";
import { api, getMe, loginApi, logoutAllApi, logoutApi } from "../api";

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

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth phải được dùng bên trong <AuthProvider>");
  }
  return context;
};
