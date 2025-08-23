const ACCESS_TOKEN_KEY = "accessToken";

export const TokenService = {
  _accessToken: null,

  getAccessToken() {
    if (!this._accessToken) {
      // Nếu chưa có token ở memory thì lấy từ localStorage
      this._accessToken = localStorage.getItem(ACCESS_TOKEN_KEY);
    }
    return this._accessToken;
  },

  setAccessToken(token) {
    this._accessToken = token;
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
  },

  clear() {
    this._accessToken = null;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  },
};
