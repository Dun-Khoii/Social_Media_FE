import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Settings,
  Eye,
  Users,
  Plus,
  Play,
  Pause,
  Volume2,
  VolumeX,
  MoreHorizontal,
  Trash2,
  Download,
  Share,
  ChevronLeft,
  ChevronRight,
  Heart,
  Send,
  Smile,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../contexts/ThemeContext";
import Avatar from "../components/Avatar";

const ViewMyStoriesPage: React.FC = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [showPrivacyPopup, setShowPrivacyPopup] = useState(false);
  const [selectedStory, setSelectedStory] = useState<any>(null);
  const [selectedUserIndex, setSelectedUserIndex] = useState(0);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState<{
    [key: string]: boolean;
  }>({});
  const [isVideoMuted, setIsVideoMuted] = useState<{ [key: string]: boolean }>(
    {}
  );
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedReaction, setSelectedReaction] = useState<string | null>(null);

  // NOTE: Dữ liệu cứng, cần merge BE nếu lấy từ server
  const privacyOptions = [
    { value: "private", label: "Chỉ mình tôi" },
    { value: "friends", label: "Bạn bè" },
    { value: "public", label: "Công khai" },
  ];

  // Unified story users data structure
  const storyUsers = [
    {
      id: 0,
      name: "DAT DEV",
      avatar: "./asset/image.png",
      isVerified: true,
      isCurrentUser: true,
      stories: [
        {
          id: 1,
          content: {
            type: "image" as const,
            url: "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=800",
            text: "My latest project! 🚀",
            backgroundColor: "#6366f1",
          },
          timestamp: "2 hours ago",
          duration: 5000,
          views: 234,
          reactions: [
            {
              emoji: "❤️",
              count: 45,
              users: ["Mike Rodriguez", "Emily Davis"],
            },
            { emoji: "🔥", count: 23, users: ["Lisa Wang"] },
          ],
          analytics: {
            reach: 456,
            impressions: 523,
            profileVisits: 12,
            websiteClicks: 5,
          },
        },
        {
          id: 2,
          content: {
            type: "video" as const,
            url: "https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4",
            text: "Behind the scenes 📸",
            backgroundColor: "#8b5cf6",
          },
          timestamp: "5 hours ago",
          duration: 8000,
          views: 189,
          reactions: [
            {
              emoji: "😍",
              count: 67,
              users: ["Mike Rodriguez", "Emily Davis"],
            },
          ],
          analytics: {
            reach: 298,
            impressions: 341,
            profileVisits: 8,
            websiteClicks: 2,
          },
        },
        {
          id: 3,
          content: {
            type: "image" as const,
            url: "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=800",
            text: "Good morning! ☀️",
            backgroundColor: "#ec4899",
          },
          timestamp: "1 day ago",
          duration: 5000,
          views: 156,
          reactions: [{ emoji: "☀️", count: 89, users: ["Sarah Chen"] }],
          analytics: {
            reach: 234,
            impressions: 267,
            profileVisits: 5,
            websiteClicks: 1,
          },
        },
      ],
    },
    {
      id: 1,
      name: "Sarah Chen",
      avatar:
        "https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
      isVerified: true,
      isCurrentUser: false,
      stories: [
        {
          id: 4,
          content: {
            type: "image" as const,
            url: "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=800",
            text: "Working on some amazing UX designs today! 🎨",
            backgroundColor: "#10b981",
          },
          timestamp: "1 hour ago",
          duration: 5000,
          views: 298,
          reactions: [],
        },
      ],
    },
    {
      id: 2,
      name: "Mike Rodriguez",
      avatar:
        "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
      isVerified: false,
      isCurrentUser: false,
      stories: [
        {
          id: 5,
          content: {
            type: "video" as const,
            url: "https://sample-videos.com/zip/10/mp4/SampleVideo_640x360_1mb.mp4",
            text: "New React features are incredible! 🚀",
            backgroundColor: "#8b5cf6",
          },
          timestamp: "3 hours ago",
          duration: 8000,
          views: 156,
          reactions: [],
        },
      ],
    },
  ];

  const currentUser = storyUsers[selectedUserIndex];
  const currentStory = currentUser?.stories[selectedStoryIndex];
  const totalStories = currentUser?.stories.length || 0;
  const isViewingOwnStory = currentUser?.isCurrentUser;

  const reactions = [
    "❤️",
    "😍",
    "😂",
    "😮",
    "😢",
    "😡",
    "👍",
    "🔥",
    "💯",
    "🎉",
  ];

  const viewers = [
    {
      name: "Mike Rodriguez",
      avatar:
        "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
      time: "2m ago",
      isFollowing: true,
    },
    {
      name: "Emily Davis",
      avatar:
        "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
      time: "5m ago",
      isFollowing: true,
    },
  ];

  const handleStoryClick = (userIndex: number, storyIndex: number = 0) => {
    setSelectedUserIndex(userIndex);
    setSelectedStoryIndex(storyIndex);
    setProgress(0);
  };

  const handleNextStory = () => {
    if (selectedStoryIndex < totalStories - 1) {
      setSelectedStoryIndex(selectedStoryIndex + 1);
      setProgress(0);
    } else if (selectedUserIndex < storyUsers.length - 1) {
      setSelectedUserIndex(selectedUserIndex + 1);
      setSelectedStoryIndex(0);
      setProgress(0);
    }
  };

  const handlePrevStory = () => {
    if (selectedStoryIndex > 0) {
      setSelectedStoryIndex(selectedStoryIndex - 1);
      setProgress(0);
    } else if (selectedUserIndex > 0) {
      const prevUser = storyUsers[selectedUserIndex - 1];
      setSelectedUserIndex(selectedUserIndex - 1);
      setSelectedStoryIndex(prevUser.stories.length - 1);
      setProgress(0);
    }
  };

  const handleReaction = (emoji: string) => {
    setSelectedReaction(emoji);
    setTimeout(() => setSelectedReaction(null), 1000);
  };

  const handleSendComment = () => {
    if (comment.trim()) {
      setComment("");
    }
  };

  const handleDeleteStory = (storyId: number) => {
    console.log("Delete story:", storyId);
  };

  const handleDownloadStory = (storyId: number) => {
    console.log("Download story:", storyId);
  };

  const handleShareStory = (storyId: number) => {
    console.log("Share story:", storyId);
  };

  // Auto progress for stories
  useEffect(() => {
    if (!currentStory || isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNextStory();
          return 0;
        }
        return prev + 100 / (currentStory.duration / 100);
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentStory, isPaused, selectedStoryIndex, selectedUserIndex]);

  // Initialize with first story
  useEffect(() => {
    if (storyUsers.length > 0 && !currentStory) {
      setSelectedUserIndex(0);
      setSelectedStoryIndex(0);
    }
  }, []);

  return (
    <div
      className={`min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38] flex`}
    >
      {/* Left Sidebar */}
      <div className="w-80 h-screen bg-white dark:bg-gray-800 text-black dark:text-white flex flex-col p-4 shadow-lg sticky top-0 overflow-hidden">
        {/* Header */}
        <div className="flex items-center gap-2 mb-6 flex-shrink-0">
          <ArrowLeft
            onClick={() => navigate(-1)}
            className="w-5 h-5 text-gray-600 dark:text-gray-300 cursor-pointer"
          />
        </div>
        <div className="flex items-center space-x-3 mb-4 flex-shrink-0">
          <img
            onClick={() => navigate("/profile")}
            src="./asset/image.png"
            alt="User Avatar"
            className="w-10 h-10 rounded-full object-cover cursor-pointer"
          />
          <p>DAT DEV</p>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
          {/* My Stories Section */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-purple-600">
                Stories của tôi
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => navigate("/create-story")}
                  className="p-2 bg-purple-500 hover:bg-purple-600 rounded-full"
                  title="Tạo story mới"
                >
                  <Plus className="w-5 h-5 text-white" />
                </button>
                <button
                  onClick={() => setShowPrivacyPopup(true)}
                  className="p-2 bg-purple-500 hover:bg-purple-600 rounded-full"
                  title="Cài đặt quyền riêng tư"
                >
                  <Settings className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4 mt-2 mb-8">
              <div
                className={`relative w-full h-24 bg-gradient-to-r from-blue-100/60 to-indigo-100/60 dark:from-blue-900/40 dark:to-indigo-900/40 rounded-2xl overflow-hidden flex items-center group cursor-pointer hover:scale-[1.03] hover:shadow-xl transition-all duration-200 border-2 ${
                  selectedUserIndex === 0
                    ? "border-blue-500"
                    : "border-blue-200 dark:border-blue-800"
                }`}
                title="My Stories"
                onClick={() => handleStoryClick(0)}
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
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {storyUsers[0].stories.length} stories • 2h ago
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Friends Stories Section */}
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-purple-600">
              Stories của bạn bè
            </h3>
          </div>

          <div className="flex flex-col gap-4 mt-2 pb-4">
            {storyUsers.slice(1).map((user, index) => (
              <div
                key={user.id}
                className={`relative w-full h-24 bg-gradient-to-r from-purple-100/60 to-pink-100/60 dark:from-purple-900/40 dark:to-pink-900/40 rounded-2xl overflow-hidden flex items-center group cursor-pointer hover:scale-[1.03] hover:shadow-xl transition-all duration-200 border-2 ${
                  selectedUserIndex === index + 1
                    ? "border-purple-500"
                    : "border-purple-200 dark:border-purple-800"
                }`}
                title={user.name}
                onClick={() => handleStoryClick(index + 1)}
              >
                <img
                  src={user.stories[0]?.content.url}
                  alt={`${user.name}'s story`}
                  className="h-full w-28 object-cover rounded-l-2xl border-r-2 border-purple-200 dark:border-purple-800 flex-shrink-0"
                />
                <div className="flex items-center px-4 flex-1 min-w-0">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-12 h-12 rounded-full border-2 border-white dark:border-purple-400 object-cover shadow-md flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0 ml-4">
                    <span className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate block">
                      {user.name}
                    </span>
                    <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                      {user.stories.length} story • {user.stories[0]?.timestamp}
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

      {/* Main Story Viewer */}
      <div className="flex-1 flex">
        {currentStory ? (
          <div className="w-full max-w-md mx-auto my-4 relative">
            {/* Story Container */}
            <div className="bg-black rounded-2xl overflow-hidden h-[calc(100vh-2rem)] max-w-sm mx-auto relative">
              {/* Progress Bars */}
              <div className="absolute top-4 left-4 right-4 z-20">
                <div className="flex space-x-1">
                  {Array.from({ length: totalStories }).map((_, index) => (
                    <div
                      key={index}
                      className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
                    >
                      <div
                        className={`h-full bg-white transition-all duration-300 ${
                          index < selectedStoryIndex
                            ? "w-full"
                            : index === selectedStoryIndex
                            ? `w-[${Math.min(progress, 100)}%]`
                            : "w-0"
                        }`}
                        style={{
                          width:
                            index === selectedStoryIndex
                              ? `${Math.min(progress, 100)}%`
                              : index < selectedStoryIndex
                              ? "100%"
                              : "0%",
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Story Header */}
              <div className="absolute top-8 left-4 right-4 z-20 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar name={currentUser.name} size="sm" />
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="text-white font-semibold text-sm">
                        {currentUser.name}
                      </h3>
                      {currentUser.isVerified && (
                        <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                      {isViewingOwnStory && (
                        <span className="text-white/70 text-xs bg-white/20 px-2 py-1 rounded-full">
                          Your Story
                        </span>
                      )}
                    </div>
                    <p className="text-white/80 text-xs">
                      {currentStory.timestamp}
                    </p>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center space-x-2">
                  {currentStory.content.type === "video" && <></>}

                  {isViewingOwnStory && (
                    <>
                      <button
                        onClick={() => handleDeleteStory(currentStory.id)}
                        className="p-2 bg-red-500/80 text-white rounded-full hover:bg-red-500 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}

                  {!isViewingOwnStory && (
                    <button className="p-2 bg-black/30 text-white rounded-full hover:bg-black/50 transition-colors">
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Story Content */}
              <div
                className="w-full h-full relative flex items-center justify-center"
                style={{
                  backgroundColor:
                    currentStory.content.backgroundColor || "#000",
                }}
              >
                {currentStory.content.type === "image" ? (
                  <img
                    src={currentStory.content.url}
                    alt="Story content"
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <video
                    src={currentStory.content.url}
                    className="max-w-full max-h-full object-contain"
                    autoPlay
                    muted={isMuted}
                    loop
                  />
                )}

                {/* Text Overlay */}
                {currentStory.content.text && (
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center px-8">
                      <p className="text-white text-xl md:text-2xl font-bold drop-shadow-lg">
                        {currentStory.content.text}
                      </p>
                    </div>
                  </div>
                )}

                {/* Navigation Areas */}
                <button
                  onClick={handlePrevStory}
                  className="absolute left-0 top-0 bottom-0 w-1/3 flex items-center justify-start pl-4 text-white/0 hover:text-white/50 transition-colors"
                  disabled={selectedUserIndex === 0 && selectedStoryIndex === 0}
                >
                  <ChevronLeft className="w-8 h-8" />
                </button>
                <button
                  onClick={handleNextStory}
                  className="absolute right-0 top-0 bottom-0 w-1/3 flex items-center justify-end pr-4 text-white/0 hover:text-white/50 transition-colors"
                >
                  <ChevronRight className="w-8 h-8" />
                </button>

                {/* Reaction Animation */}
                <AnimatePresence>
                  {selectedReaction && (
                    <motion.div
                      initial={{ scale: 0, y: 0 }}
                      animate={{ scale: [0, 1.5, 1], y: -100 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl pointer-events-none z-30"
                    >
                      {selectedReaction}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Story Footer */}
              <div className="absolute bottom-4 left-4 right-4 z-20">
                {/* Reactions Bar */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    {isViewingOwnStory && (
                      <button className="flex items-center space-x-2 bg-black/30 backdrop-blur-sm text-white px-3 py-2 rounded-full hover:bg-black/50 transition-colors">
                        <Eye className="w-4 h-4" />
                        <span className="text-sm">{currentStory.views}</span>
                      </button>
                    )}

                    {currentStory.reactions.map((reaction, index) => (
                      <button
                        key={index}
                        onClick={() =>
                          !isViewingOwnStory && handleReaction(reaction.emoji)
                        }
                        className={`flex items-center space-x-1 bg-black/30 backdrop-blur-sm text-white px-3 py-2 rounded-full transition-colors ${
                          !isViewingOwnStory
                            ? "hover:bg-black/50"
                            : "cursor-default"
                        }`}
                      >
                        <span>{reaction.emoji}</span>
                        <span className="text-sm">{reaction.count}</span>
                      </button>
                    ))}
                  </div>

                  {!isViewingOwnStory && (
                    <button
                      onClick={() => setShowReactions(!showReactions)}
                      className="p-2 bg-black/30 backdrop-blur-sm text-white rounded-full hover:bg-black/50 transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Quick Reactions */}
                {!isViewingOwnStory && (
                  <AnimatePresence>
                    {showReactions && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="flex items-center space-x-2 mb-4 bg-black/50 backdrop-blur-sm rounded-full p-2"
                      >
                        {reactions.slice(0, 6).map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => handleReaction(emoji)}
                            className="w-8 h-8 flex items-center justify-center text-lg hover:scale-125 transition-transform"
                          >
                            {emoji}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}

                {/* Comment Input */}
                {!isViewingOwnStory && (
                  <div className="flex items-center space-x-3">
                    <Avatar name="Current User" size="sm" />
                    <div className="flex-1 flex items-center bg-black/30 backdrop-blur-sm rounded-full px-4 py-2">
                      <input
                        type="text"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Send message..."
                        className="flex-1 bg-transparent text-white placeholder-white/70 focus:outline-none text-sm"
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleSendComment()
                        }
                      />
                      <div className="flex items-center space-x-2 ml-2">
                        <button className="text-white/70 hover:text-white transition-colors">
                          <Smile className="w-4 h-4" />
                        </button>
                        <button
                          onClick={handleSendComment}
                          disabled={!comment.trim()}
                          className="text-white/70 hover:text-white transition-colors disabled:opacity-50"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <Eye className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                Select a story to view
              </h3>
              <p>Choose from your stories or friends' stories on the left</p>
            </div>
          </div>
        )}

        {/* Right Sidebar - Analytics/Viewers */}
        {currentStory && (
          <div className="hidden lg:block w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700">
            <div className="p-4 h-full flex flex-col">
              {isViewingOwnStory ? (
                <>
                  <div className="flex space-x-1 mb-4">
                    <button
                      onClick={() => setShowAnalytics(false)}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        !showAnalytics
                          ? "bg-blue-500 text-white"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      Viewers ({currentStory.views})
                    </button>
                    <button
                      onClick={() => setShowAnalytics(true)}
                      className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        showAnalytics
                          ? "bg-blue-500 text-white"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      Reactions
                    </button>
                  </div>

                  <div className="flex-1 overflow-y-auto">
                    {!showAnalytics ? (
                      <div className="space-y-3">
                        {viewers.map((viewer, index) => (
                          <div
                            key={index}
                            className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                          >
                            <img
                              src={viewer.avatar}
                              alt={viewer.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                            <div className="flex-1">
                              <h4 className="text-gray-900 dark:text-gray-100 font-medium text-sm">
                                {viewer.name}
                              </h4>
                              <p className="text-gray-500 dark:text-gray-400 text-xs">
                                {viewer.time}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {currentStory.reactions.map((reaction, index) => (
                          <div
                            key={index}
                            className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
                          >
                            <div className="flex items-center space-x-2 mb-3">
                              <span className="text-2xl">{reaction.emoji}</span>
                              <span className="text-gray-900 dark:text-gray-100 font-medium text-sm">
                                {reaction.count} people reacted
                              </span>
                            </div>
                            <div className="space-y-2">
                              {reaction.users.map((user, userIndex) => (
                                <div
                                  key={userIndex}
                                  className="text-gray-600 dark:text-gray-400 text-sm"
                                >
                                  {user}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <h4 className="text-gray-900 dark:text-gray-100 font-semibold">
                    Quick React
                  </h4>
                  <div className="grid grid-cols-5 gap-3">
                    {reactions.map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => handleReaction(emoji)}
                        className="w-12 h-12 flex items-center justify-center text-2xl rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors hover:scale-110"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                  <div className="space-y-3 mt-6">
                    <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg transition-colors font-medium text-sm">
                      View Profile
                    </button>
                    <button className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 py-3 rounded-lg transition-colors font-medium text-sm">
                      Send Message
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ViewMyStoriesPage;
