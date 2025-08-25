import axios from "axios";
import api from "./axios";

export async function getSettingPrivacy() {
  return api.get("/user/privacy");
}

// export async function updateSettingPrivacy(data: { key: string; privacy_level: string }) {
//   return api.put("/user/updateprivacy", data);
// }

// export async function updateSettingPrivacy(data: { key: string; privacy_level: string }) {
//   return api.put("/user/privacy", data);
// }
export async function updateMultiPrivacySettings(settings: any[]) {
  return api.put(
    "/user/privacy-multi",
    { settings },
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );
};