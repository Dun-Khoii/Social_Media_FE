// Agora Configuration
export const AGORA_CONFIG = {
  // App ID từ Agora Console (cần thay đổi thành App ID thực tế)
  APP_ID: import.meta.env.VITE_AGORA_APP_ID || "your-agora-app-id",

  // Có thể để trống để sử dụng Agora's temporary token service cho development
  APP_CERTIFICATE: import.meta.env.VITE_AGORA_APP_CERTIFICATE || "",

  // Token expiration time (24 hours)
  TOKEN_EXPIRATION_TIME: 24 * 3600,

  // Default channel settings
  DEFAULT_SETTINGS: {
    // Video configuration
    video: {
      width: 640,
      height: 480,
      frameRate: 15,
      bitrateMin: 200,
      bitrateMax: 1000,
    },

    // Audio configuration
    audio: {
      sampleRate: 48000,
      bitrate: 48,
      stereo: true,
    },
  },

  // Client configuration để fix visibility issues
  CLIENT_CONFIG: {
    mode: "rtc" as const,
    codec: "vp8" as const,
    // Disable browser detection to prevent tab switching issues
    disableReportApiInvoke: true,
    // Enable debug logs
    enableLogUpload: false,
  },
};

// Call types
export enum CallType {
  AUDIO = "audio",
  VIDEO = "video",
}

// Call states
export enum CallState {
  IDLE = "idle",
  CALLING = "calling",
  RINGING = "ringing",
  CONNECTED = "connected",
  ENDED = "ended",
}

// User role in call
export enum UserRole {
  HOST = "host",
  AUDIENCE = "audience",
}
