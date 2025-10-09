import { api } from "../api";

// Generate token from backend server
export const generateTempToken = async (
  channelName: string,
  uid: string | number = 0
) => {
  try {
    const response = await api.post(
      `/agora/token`,
      {
        channelName,
        uid,
        role: "publisher",
      },
      { withCredentials: true }
    );

    if (!response.status || response.status !== 200) {
      throw new Error(`Token request failed: ${response.status}`);
    }

    const data = await response.data;

    if (!data.success) {
      throw new Error(`Token generation failed: ${data.message}`);
    }

    return data.data.token;
  } catch (error) {
    console.error("❌ Error generating token:", error);

    // Fallback to null token for development (if App Certificate is disabled)
    console.warn(
      "Falling back to null token - this only works if App Certificate is disabled"
    );
    return null;
  }
};

// Generate channel name for calls
export const generateChannelName = (chatId: string) => {
  return `call-${chatId}-${Date.now()}`;
};

// Validate App ID format
export const validateAppId = (appId: string) => {
  // Agora App ID is typically 32 characters long
  return appId && appId.length >= 20 && appId !== "your-agora-app-id";
};
