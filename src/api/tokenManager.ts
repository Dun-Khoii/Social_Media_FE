const ACCESS_TOKEN_KEY = "accessToken";
const ADMIN_ACCESS_TOKEN_KEY = "adminAccessToken";
export const TokenService = {
  getAccessToken() {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  setAccessToken(token) {
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  },

  getAdminAccessToken() {
    return localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY);
  },

  setAdminAccessToken(token) {
    localStorage.setItem(ADMIN_ACCESS_TOKEN_KEY, token);
  },

  clearAdmin() {
    localStorage.removeItem(ADMIN_ACCESS_TOKEN_KEY);
  },
};
