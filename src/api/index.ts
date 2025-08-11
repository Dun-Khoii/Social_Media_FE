
// Re-export all API functions for easy importing
export * from "./auth";
export * from "./posts";
export * from "./comments";
export * from "./friends";
export * from "./groups";
export * from "./groupPosts";
export * from "./notifications";
export * from "./room";
export * from "./media";
export * from "./defaultSettings";
export * from "./userSettings";

// Export types
export * from "./types";

// Export the axios instance
export { default as api } from "./axios";