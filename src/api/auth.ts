import api from "./axios";

export interface RegisterData {
  email: string;
  fullName: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface ChangePasswordData {
  oldPassword: string;
  newPassword: string;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  token: string;
  newPassword: string;
}

// Authentication endpoints
export async function register(data: RegisterData) {
  return api.post("/user/register", data);
}

export const loginApi = (credentials: LoginData, withCookie = false) => {
  return api.post("/user/login", credentials, {
    withCredentials: withCookie,
  });
};
export async function logoutApi() {
  return api.post("/user/logout", {}, { withCredentials: true });
}

export async function logoutAllApi() {
  return api.post("/user/logout-all", {}, { withCredentials: true });
}

export async function verifyEmail(token: string) {
  return api.get(`/user/verify-email?token=${token}`);
}

export async function changePassword(data: ChangePasswordData) {
  return api.post("/user/change-password", data);
}

export async function forgotPassword(data: ForgotPasswordData) {
  return api.post("/user/forgot-password", data);
}

export async function resetPassword(data: ResetPasswordData) {
  return api.post("/user/reset-password", data);
}

export const getMe = () => {
  return api.get("/user");
};

export const getUserById = (userId: string) => {
  return api.get(`/user/${userId}`);
};