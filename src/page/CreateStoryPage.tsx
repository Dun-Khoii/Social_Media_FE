import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Image,
  Type,
  Tag,
  Save,
  Upload,
  X,
  Plus,
  Eye,
  Camera,
  Palette,
  Smile,
  Settings,
} from "lucide-react";
import { motion } from "framer-motion";
import Header from "../components/Header";
import PekodaLogo from "../components/PekodaLogo";
import { useTheme } from "../contexts/ThemeContext";
import Avatar from "../components/Avatar";

const CreateStoryPage: React.FC = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [storyText, setStoryText] = useState("");
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null); // NOTE: video upload
  const [tags, setTags] = useState<string[]>([]);
  const [newTag, setNewTag] = useState("");
  const [backgroundColor, setBackgroundColor] = useState("#6366f1");
  const [textColor, setTextColor] = useState("#ffffff");
  const [isLoading, setIsLoading] = useState(false);
  const [showPrivacyPopup, setShowPrivacyPopup] = useState(false);
  const [privacy, setPrivacy] = useState("friends"); // "private", "friends", "public"
  const [showStoryViewer, setShowStoryViewer] = useState(false);

  const backgroundColors = [
    "#6366f1",
    "#8b5cf6",
    "#ec4899",
    "#ef4444",
    "#f59e0b",
    "#10b981",
    "#06b6d4",
    "#3b82f6",
    "#6366f1",
    "#8b5cf6",
  ];
  const handleStoryClick = (index: number) => {
    setSelectedUserIndex(index);
    setSelectedStoryIndex(0);
    setShowStoryViewer(true);
  };

  const textColors = ["#ffffff", "#000000", "#374151", "#6b7280", "#f3f4f6"];

  // NOTE: Dữ liệu cứng, cần merge BE nếu lấy từ server
  const privacyOptions = [
    { value: "private", label: "Chỉ mình tôi" },
    { value: "friends", label: "Bạn bè" },
    { value: "public", label: "Công khai" },
  ];

  // NOTE: Dữ liệu cứng, cần merge BE nếu lấy từ server
  const suggestedTags = [
    "lifestyle",
    "travel",
    "food",
    "work",
    "friends",
    "family",
    "inspiration",
    "motivation",
    "design",
    "photography",
    "art",
    "music",
  ];
  const handleMediaUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;

        // Check if file is image or video
        if (file.type.startsWith("image/")) {
          setSelectedImage(result);
          setSelectedVideo(null); // Clear video if image is selected
        } else if (file.type.startsWith("video/")) {
          setSelectedVideo(result);
          setSelectedImage(null); // Clear image if video is selected
        }
      };
      reader.readAsDataURL(file);
    }
  };
  const handleAddTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim()) && tags.length < 10) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleAddSuggestedTag = (tag: string) => {
    if (!tags.includes(tag) && tags.length < 10) {
      setTags([...tags, tag]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!storyText.trim()) {
      alert("Please add some text to your story");
      return;
    }

    setIsLoading(true);

    try {
      // NOTE: Dữ liệu cứng, cần merge BE tại đây
      // Gửi dữ liệu lên server:
      // {
      //   storyText,
      //   selectedImage,
      //   selectedVideo, // NOTE: video upload
      //   tags,
      //   backgroundColor,
      //   textColor,
      //   privacy
      // }
      // await api.createStory({ storyText, selectedImage, selectedVideo, tags, backgroundColor, textColor, privacy });
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Show success message
      alert("Story created successfully!");

      // Navigate back to home
      navigate("/home");
    } catch (error) {
      alert("Failed to create story. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAddTag();
    }
  };
  // NOTE: Dữ liệu cứng, cần merge BE nếu lấy từ server
  const mystories = [
    {
      id: 1,
      user: "Anatoly Pro",
      image:
        "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
  ];
  const stories = [
    {
      id: 1,
      user: "Anatoly Pro",
      image:
        "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 1,
      user: "Anatoly Pro",
      image:
        "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 1,
      user: "Anatoly Pro",
      image:
        "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
  ];

  // NOTE: demo user, cần lấy từ BE khi tích hợp
  const user = { name: "Your Name", avatar: "/default-avatar.png" };

  return (
    <div
      className={`min-h-screen  bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38]via-gray-900 flex`}
    >
      {/* Sidebar */}
      <div className="w-80 h-screen bg-white dark:bg-gray-800 text-black dark:text-white flex flex-col p-4 shadow-lg sticky top-0 overflow-hidden">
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
            onClick={() => navigate("/profile")}
            src="./asset/image.png"
            alt="User Avatar"
            className="w-10 h-10 rounded-full object-cover cursor-pointer"
          />
          <p>DAT DEV</p>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
          <div>
            {/* Tiêu đề danh sách stories của tôi */}
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-purple-600">
                Stories của tôi
              </h3>
              {/* Cài đặt */}
              <button
                onClick={() => setShowPrivacyPopup(true)}
                className="p-2 bg-purple-500 hover:bg-purple-600 rounded-full"
              >
                <Settings className="w-5 h-5 text-white" />
              </button>
            </div>

            {/* Story của tôi - chỉ 1 thẻ duy nhất */}
            <div className="flex flex-col gap-4 mt-2 mb-8">
              <div
                className="relative w-full h-24 bg-gradient-to-r from-blue-100/60 to-indigo-100/60 dark:from-blue-900/40 dark:to-indigo-900/40 rounded-2xl overflow-hidden flex items-center group cursor-pointer hover:scale-[1.03] hover:shadow-xl transition-all duration-200 border border-blue-200 dark:border-blue-800"
                title="My Story"
                onClick={() => {
                  // Chuyển đến trang xem stories của mình
                  navigate("/view-my-stories");
                  // Hoặc mở popup StoryViewer với flag isMyStory = true
                  // setShowStoryViewer(true);
                }}
              >
                <img
                  src="https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=300"
                  alt="My story preview"
                  className="h-full w-28 object-cover rounded-l-2xl border-r-2 border-blue-200 dark:border-blue-800 flex-shrink-0"
                />
                <div className="flex items-center px-4 flex-1 min-w-0">
                  <img
                    src="./asset/image.png"
                    alt="My avatar"
                    className="w-12 h-12 rounded-full border-2 border-white dark:border-blue-400 object-cover shadow-md flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 ml-4">
                    <span className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate block">
                      DAT DEV
                    </span>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      3 stories • 2h ago
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Tiêu đề danh sách stories của bạn bè */}
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-purple-600">
              Stories của bạn bè
            </h3>
          </div>

          {/* Danh sách stories của bạn bè */}
          <div className="flex flex-col gap-4 mt-2 pb-4">
            {stories.map((story, index) => (
              <div
                key={`friend-${story.id}-${index}`}
                className="relative w-full h-24 bg-gradient-to-r from-purple-100/60 to-pink-100/60 dark:from-purple-900/40 dark:to-pink-900/40 rounded-2xl overflow-hidden flex items-center group cursor-pointer hover:scale-[1.03] hover:shadow-xl transition-all duration-200 border border-purple-200 dark:border-purple-800"
                title={story.user}
                onClick={() => {
                  // Chuyển đến trang xem stories của bạn bè
                  navigate(`/stories/user/${story.id}`);
                  // Hoặc mở popup StoryViewer với user ID
                  // handleStoryClick(story.id);
                }}
              >
                <img
                  src={story.image}
                  alt={`${story.user}'s story`}
                  className="h-full w-28 object-cover rounded-l-2xl border-r-2 border-purple-200 dark:border-purple-800 flex-shrink-0"
                />
                <div className="flex items-center px-4 flex-1 min-w-0">
                  <img
                    src={story.avatar}
                    alt={story.user}
                    className="w-12 h-12 rounded-full border-2 border-white dark:border-purple-400 object-cover shadow-md flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 ml-4">
                    <span className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate block">
                      {story.user}
                    </span>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      1 story • 4h ago
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Privacy Popup */}
      {showPrivacyPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg w-full max-w-xs relative">
            <button
              className="absolute top-3 right-3 p-2 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300 dark:hover:bg-gray-600"
              onClick={() => setShowPrivacyPopup(false)}
            >
              <X className="w-4 h-4 text-gray-600 dark:text-gray-300" />
            </button>
            <h3 className="text-lg font-bold mb-4 flex items-center space-x-2 text-gray-900 dark:text-gray-100">
              <Settings className="w-5 h-5 text-purple-500" />
              <span>Chỉnh quyền riêng tư</span>
            </h3>
            <div className="space-y-3">
              {privacyOptions.map((opt) => (
                <label
                  key={opt.value}
                  className="flex items-center space-x-2 cursor-pointer"
                >
                  <input
                    type="radio"
                    name="privacy"
                    value={opt.value}
                    checked={privacy === opt.value}
                    onChange={() => setPrivacy(opt.value)}
                    className="accent-purple-500"
                  />
                  <span className="text-gray-700 dark:text-gray-300">
                    {opt.label}
                  </span>
                </label>
              ))}
            </div>
            <button
              className="mt-6 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={() => setShowPrivacyPopup(false)}
            >
              Xác nhận
            </button>
          </div>
        </div>
      )}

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
                    className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                    rows={6}
                    maxLength={500}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {storyText.length}/500 characters
                    </span>
                    <button
                      type="button"
                      className="text-purple-500 hover:text-purple-600 text-sm font-medium"
                    >
                      <Smile className="w-4 h-4 inline mr-1" />
                      Add emoji
                    </button>
                  </div>
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Add Image (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-purple-500 dark:hover:border-purple-400 transition-colors">
                    {selectedImage ? (
                      <div className="relative">
                        <img
                          src={selectedImage}
                          alt="Story preview"
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedImage(null)}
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
                          PNG, JPG, GIF up to 10MB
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

                {/* Video Upload */}
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Add Video (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center hover:border-purple-500 dark:hover:border-purple-400 transition-colors">
                    {selectedVideo ? (
                      <div className="relative">
                        <video
                          src={selectedVideo}
                          controls
                          className="w-full h-48 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => setSelectedVideo(null)}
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
                          MP4, WebM, MOV up to 50MB
                        </p>
                        <input
                          type="file"
                          accept="video/*"
                          onChange={handleVideoUpload}
                          className="hidden"
                          id="video-upload"
                        />
                        <label
                          htmlFor="video-upload"
                          className="mt-4 inline-block bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
                        >
                          Choose Video
                        </label>
                      </div>
                    )}
                  </div>
                </div> */}

                {/* Background Color */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Background Color
                  </label>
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
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Text Color
                  </label>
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

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tags (Optional)
                  </label>

                  {/* Current Tags */}
                  {tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center space-x-1 bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full text-sm"
                        >
                          <span>#{tag}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="text-purple-500 hover:text-purple-700 dark:hover:text-purple-300"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Add Tag Input */}
                  <div className="flex space-x-2 mb-3">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Add a tag"
                      className="flex-1 p-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="p-3 bg-purple-500 hover:bg-purple-600 rounded-xl transition-all duration-200"
                    >
                      <Plus className="w-5 h-5 text-white" />
                    </button>
                  </div>

                  {/* Suggested Tags */}
                  {tags.length < 10 && (
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      <span>Suggestions: </span>
                      {suggestedTags
                        .filter((tag) => !tags.includes(tag))
                        .slice(0, 5)
                        .map((tag) => (
                          <button
                            key={tag}
                            onClick={() => handleAddSuggestedTag(tag)}
                            className="text-purple-500 hover:underline"
                          >
                            #{tag}
                          </button>
                        ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div>
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 flex items-center justify-center space-x-2"
                    disabled={isLoading}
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
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
            >
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-6 font-poppins flex items-center space-x-2">
                <Eye className="w-5 h-5 text-purple-500" />
                <span>Preview</span>
              </h2>

              {/* Story Preview Card */}
              <div className="relative">
                <div
                  className="w-full h-96 rounded-2xl overflow-hidden relative"
                  style={{ backgroundColor: backgroundColor }}
                >
                  {selectedImage ? (
                    <img
                      src={selectedImage}
                      alt="Story background"
                      className="w-full h-full object-cover"
                    />
                  ) : selectedVideo ? (
                    <video
                      src={selectedVideo}
                      className="w-full h-full object-cover"
                      autoPlay
                      muted
                      loop
                      controls={false}
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-black/20 to-black/40"></div>
                  )}

                  {/* Story Content Overlay */}
                  <div className="absolute inset-0 flex flex-col justify-between p-6">
                    {/* Header */}
                    <div className="flex items-center space-x-3">
                        <Avatar name="Your Name" src="/path/to/avatar.jpg" size="sm" />
                      <div>
                        <h3 className="text-white font-semibold text-sm">
                          Your Name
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
                            color:
                              selectedImage || selectedVideo
                                ? "#ffffff"
                                : textColor,
                            fontSize:
                              storyText.length > 100
                                ? "16px"
                                : storyText.length > 50
                                ? "18px"
                                : "20px",
                            textShadow:
                              selectedImage || selectedVideo
                                ? "0 2px 4px rgba(0,0,0,0.5)"
                                : "none",
                          }}
                        >
                          {storyText}
                        </p>
                      </div>
                    )}

                    {/* Tags */}
                    {tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 justify-center">
                        {tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="bg-white/20 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs"
                          >
                            #{tag}
                          </span>
                        ))}
                        {tags.length > 3 && (
                          <span className="bg-white/20 backdrop-blur-sm text-white px-2 py-1 rounded-full text-xs">
                            +{tags.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Video Controls Overlay */}
                  {selectedVideo && (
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

              {/* Preview Info */}
              <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm mb-2">
                  Story Details
                </h4>
                <div className="space-y-1 text-xs text-gray-600 dark:text-gray-400">
                  <p>• Text: {storyText.length} characters</p>
                  <p>• Image: {selectedImage ? "Added" : "None"}</p>
                  <p>• Tags: {tags.length} tags</p>
                  <p>• Background: {backgroundColor}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateStoryPage;
