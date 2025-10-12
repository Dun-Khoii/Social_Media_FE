import axios from "axios";
import api from "./axios";

// Lấy presigned URL từ BE
const getPresignedUrl = async (folder: string) => {
  const res = await api.post("/upload", { folder });
  return res.data; // { url, publicUrl }
};

// Upload 1 file lên MinIO
export async function uploadToMinio(file: File, folder: string) {
  try {
    const presignedData = await getPresignedUrl(folder);

    await axios.put(presignedData.url, file, {
      headers: { "Content-Type": file.type },
    });

    // Trả về URL public để lưu vào DB
    return presignedData.publicUrl;
  } catch (error) {
    console.error("Error uploading to MinIO:", error);
    throw error;
  }
}

// Upload nhiều file
export async function uploadMultipleToMinio(files: File[], folder: string) {
  const promises = files.map((file) => uploadToMinio(file, folder));
  return Promise.all(promises);
}

// Upload 1 file
export async function uploadOneToMinio(file: File, folder: string) {
  return uploadToMinio(file, folder);
}
