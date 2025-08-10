import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from "react";
import { TokenService } from "../api/tokenManager"; // memory + localStorage
import { api, getMe, loginApi, logoutApi, User } from "../api";
import { AxiosError } from "axios";

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const init = useCallback(async () => {
    try {
      let token = TokenService.getAccessToken();

      if (!token) {
        try {
          const refreshRes = await api.post(
            "/refresh",
            {},
            { withCredentials: true }
          );
          const newToken = refreshRes.data.accessToken;
          TokenService.setAccessToken(newToken);
          token = newToken;
        } catch (refreshErr) {
          TokenService.clear();
          setUser(null);
          setLoading(false);
          return;
        }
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
      const res = await loginApi({ email, password }, true);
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

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
