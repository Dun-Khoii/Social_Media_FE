import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Type,
  Save,
  Upload,
  X,
  Eye,
  User2,
  Globe,
  Users2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../contexts/AuthContext";
import { createStory } from "../api/story";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

const CreateStoryPage: React.FC = () => {
  const navigate = useNavigate();
  const [storyText, setStoryText] = useState("");
  const [media, setMedia] = useState<{
    file: File | null;
    preview: string | null;
    type: "image" | "video" | null;
  }>({
    file: null,
    preview: null,
    type: null,
  });
  const [backgroundColor, setBackgroundColor] = useState("#6366f1");
  const [textColor, setTextColor] = useState("#ffffff");
  const [isLoading, setIsLoading] = useState(false);
  const [privacy, setPrivacy] = useState<"private" | "friends" | "public">(
    "public"
  );
  const { user } = useAuth();
  const backgroundColors = [
    "#6366f1",
    "#8b5cf6",
    "#ec4899",
    "#ef4444",
    "#f59e0b",
    "#10b981",
    "#06b6d4",
    "#3b82f6",
    "#4b5563",
    "#1f2937",
    "#111827",
    "#000000",
  ];

  const textColors = [
    "#ffffff",
    "#000000",
    "#374151",
    "#6b7280",
    "#f3f4f6",
    "#8b5cf6",
  ];

  // NOTE: Dữ liệu cứng, cần merge BE nếu lấy từ server
  const privacyOptions = [
    { value: "private", label: "Only Me" },
    { value: "friends", label: "Friends Only" },
    { value: "public", label: "Public" },
  ];

  const handleMediaUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const preview = URL.createObjectURL(file);
      const type = file.type.startsWith("image/")
        ? "image"
        : file.type.startsWith("video/")
        ? "video"
        : null;

      setMedia({ file, preview, type });
    },
    []
  );

  useEffect(() => {
    return () => {
      if (media.preview) URL.revokeObjectURL(media.preview);
    };
  }, [media.preview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!storyText.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Content Required",
        text: "Please enter some content for your story.",
        showConfirmButton: true,
      });
      return;
    }

    setIsLoading(true);

    try {
      await createStory({
        storyText,
        backgroundColor,
        textColor,
        privacy,
        imageUrl: media?.type === "image" ? media.file : null,
        videoUrl: media?.type === "video" ? media.file : null,
      });
      setStoryText("");
      setBackgroundColor("#6366f1");
      setTextColor("#ffffff");
      setPrivacy("public");
      setMedia({
        file: null,
        preview: null,
        type: null,
      });
      toast.success("Story created successfully!");
      navigate("/");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Creation Failed",
        text: "Failed to create story. Please try again.",
        showConfirmButton: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38]via-gray-900 flex`}
    >
      {/* Sidebar */}
      <div className="w-72 h-screen bg-white dark:bg-gray-800 text-black dark:text-white flex flex-col p-4 shadow-lg sticky top-0 overflow-hidden">
        {/* Header: Avatar + điều hướng + cài đặt */}
        <div className="flex items-center gap-2 mb-6 flex-shrink-0">
          {/* Nút quay lại */}
          <ArrowLeft
            onClick={() => navigate(-1)}
            className="w-5 h-5 text-gray-600 dark:text-gray-300 cursor-pointer"
          />
        </div>
        <div className="flex items-center space-x-3 mb-4 flex-shrink-0">
          {/* Avatar cá nhân */}
          <img
            onClick={() => navigate(`/profile/${user?._id}`)}
            src={user?.avatar_url || "./asset/image.png"}
            alt="User Avatar"
            loading="lazy"
            className="w-10 h-10 rounded-full object-cover cursor-pointer"
          />
          <p>{user?.fullName || "Unknown User"}</p>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent space-x-2">
          {/* Tiêu đề danh sách stories của tôi */}
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-purple-600">
              My Stories
            </h3>
          </div>
          <div className="mb-6">
            <span>Who can see your story?</span>
            <div className="mt-2">
              {privacyOptions.map((option) => (
                <label
                  key={option.value}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="privacy"
                    value={option.value}
                    checked={privacy === option.value}
                    onChange={(e) =>
                      setPrivacy(
                        e.target.value as "private" | "friends" | "public"
                      )
                    }
                  />
                  <span className="flex items-center gap-1">
                    {option.value === "private" && (
                      <User2 className="w-4 h-4" />
                    )}
                    {option.value === "friends" && (
                      <Users2 className="w-4 h-4" />
                    )}
                    {option.value === "public" && <Globe className="w-4 h-4" />}
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </div>
          {/* Background Color */}
          <div className="mb-6">
            <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Background Color
            </p>
            <div className="flex flex-wrap gap-2">
              {backgroundColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setBackgroundColor(color)}
                  className={`w-8 h-8 rounded-lg transition-all duration-200 hover:scale-110 ${
                    backgroundColor === color
                      ? "ring-2 ring-purple-500 ring-offset-2 dark:ring-offset-gray-800"
                      : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Text Color */}
          <div className="mb-6">
            <p className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Text Color
            </p>
            <div className="flex flex-wrap gap-2">
              {textColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setTextColor(color)}
                  className={`w-8 h-8 rounded-lg border-2 border-gray-300 dark:border-gray-600 transition-all duration-200 hover:scale-110 ${
                    textColor === color
                      ? "ring-2 ring-purple-500 ring-offset-2 dark:ring-offset-gray-800"
                      : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl mx-auto p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Story Creator Form */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            >
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-6 font-poppins flex items-center space-x-2">
                <Type className="w-5 h-5 text-purple-500" />
                <span>Story Content</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Story Text */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    What's on your mind?
                  </label>
                  <textarea
                    value={storyText}
                    onChange={(e) => setStoryText(e.target.value)}
                    placeholder="Share your thoughts, experiences, or moments..."
                    className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 scrollbar-thin"
                    rows={6}
                    maxLength={500}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {storyText.length}/500 characters
                    </span>
                  </div>
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Story Image Or Video (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-purple-500 dark:hover:border-purple-400 transition-colors">
                    {media.type === "image" ? (
                      <div className="relative">
                        <img
                          src={media.preview}
                          alt="Story preview"
                          loading="lazy"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setMedia({ file: null, preview: null, type: null })
                          }
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : media.type === "video" ? (
                      <div className="relative">
                        <video
                          src={media.preview}
                          alt="Story preview"
                          className="w-full h-48 object-cover rounded-lg"
                          controls
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setMedia({ file: null, preview: null, type: null })
                          }
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div>
                        <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-gray-400 mb-2">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Supported formats: JPG, PNG, MP4. Max size: 10MB
                        </p>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          onChange={handleMediaUpload}
                          className="hidden"
                          id="media-upload"
                        />
                        <label
                          htmlFor="media-upload"
                          className="mt-4 inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
                        >
                          Choose Media
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
                    disabled={isLoading}
                    onClick={handleSubmit}
                  >
                    {isLoading ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v16a8 8 0 01-8-8z"
                          />
                        </svg>
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-5 h-5" />
                        <span>Save Story</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>

          {/* Story Preview */}
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 h-full"
            >
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-6 font-poppins flex items-center space-x-2">
                <Eye className="w-5 h-5 text-purple-500" />
                <span>Preview</span>
              </h2>

              {/* Story Preview Card */}
              <div className="relative h-96">
                <div
                  className="w-full h-full rounded-2xl overflow-hidden relative"
                  style={{ backgroundColor: backgroundColor }}
                >
                  {media.type === "image" && (
                    <img
                      src={media.preview}
                      alt="Story background"
                      loading="lazy"
                      className="w-full h-full object-contain"
                    />
                  )}
                  {media.type === "video" && (
                    <video
                      src={media.preview}
                      className="w-full h-full object-contain"
                      muted
                      controls
                    />
                  )}

                  {/* Story Content Overlay */}
                  <div className="absolute inset-0 flex flex-col justify-between p-6">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                      <img
                        src={user?.avatar_url || "./asset/image.png"}
                        alt="User Avatar"
                        loading="lazy"
                        className="w-10 h-10 rounded-full object-cover border-2 border-white dark:border-gray-800"
                      />
                      <div>
                        <h3 className="text-white font-semibold text-sm">
                          {user?.fullName || "Your Name"}
                        </h3>
                        <p className="text-white/80 text-xs">Just now</p>
                      </div>
                    </div>

                    {/* Story Text */}
                    {storyText && (
                      <div className="flex-1 flex items-center justify-center">
                        <p
                          className="text-center font-medium leading-relaxed px-4"
                          style={{
                            color: textColor,
                            fontSize:
                              storyText.length > 100
                                ? "16px"
                                : storyText.length > 50
                                ? "18px"
                                : "20px",
                            textShadow:
                              media.type === "image" || media.type === "video"
                                ? "0 2px 4px rgba(0,0,0,0.5)"
                                : "none",
                          }}
                        >
                          {storyText}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Video Controls Overlay */}
                  {media.type === "video" && (
                    <div className="absolute bottom-6 right-6">
                      <div className="bg-black/30 backdrop-blur-sm rounded-full p-2 flex space-x-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            const video = e.currentTarget
                              .closest(".relative")
                              ?.querySelector("video");
                            if (video) {
                              video.paused ? video.play() : video.pause();
                            }
                          }}
                          className="text-white/80 hover:text-white transition-colors"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M8 5v10l8-5-8-5z" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            const video = e.currentTarget
                              .closest(".relative")
                              ?.querySelector("video") as HTMLVideoElement;
                            if (video) {
                              video.muted = !video.muted;
                            }
                          }}
                          className="text-white/80 hover:text-white transition-colors"
                        >
                          <svg
                            className="w-4 h-4"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.793L4.5 13.5H2a1 1 0 01-1-1v-5a1 1 0 011-1h2.5l3.883-3.293z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile Frame */}
                <div className="absolute -inset-2 border-4 border-gray-300 dark:border-gray-600 rounded-3xl pointer-events-none opacity-50"></div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateStoryPage;
