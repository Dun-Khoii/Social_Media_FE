    import React, { useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Flag,
  Repeat2,
} from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "../contexts/AppContext";
import ImageZoomPopup from "./ImageZoomPopup";
import Avatar from "./Avatar";

// TODO: Merge BE: Interface này cần đồng bộ với dữ liệu trả về từ backend
interface ResharedPostProps {
  post: {
    id: number;
    sharer: {
      name: string;
      avatar_url?: string;
      time: string;
    };
    shareCaption?: string;
    originalPost: {
      id: number;
      user: {
        name: string;
        avatar_url?: string;
        time: string;
        isVerified?: boolean;
      };
      content: string;
      images?: string[];
      reactions?: string[];
      likes: number;
      comments: number;
      shares: number;
    };
  };
  onCommentClick?: () => void;
}

const ResharedPost: React.FC<ResharedPostProps> = ({
  post,
  onCommentClick,
}) => {
  // State cho các action UI
  const [liked, setLiked] = useState(false);
  const [showReportMenu, setShowReportMenu] = useState(false);
  const [showImageZoom, setShowImageZoom] = useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const { setSelectedPost } = useApp();

  // TODO: Merge BE: Xử lý like bài viết gốc (gọi API BE)
  const handleLike = () => {
    setLiked(!liked);
    // TODO: Merge BE: Gọi API like bài viết gốc ở đây
  };

  // TODO: Merge BE: Xử lý share bài viết gốc (gọi API BE)
  const handleShare = () => {
    // TODO: Merge BE: Gọi API share bài viết gốc ở đây nếu cần
    setSelectedPost(post as any); // Giữ lại chức năng mở popup share cho bài viết chia sẻ
  };

  // Xử lý zoom ảnh
  const handleImageClick = (imageUrl: string) => {
    setSelectedImage(imageUrl);
    setShowImageZoom(true);
  };

  // TODO: Merge BE: Xử lý report bài viết (gọi API BE)
  const handleReport = (reason: string) => {
    // TODO: Merge BE: Gọi API report bài viết ở đây
    console.log("Reporting post:", post.id, "Reason:", reason);
    setShowReportMenu(false);
  };

  // Các tuỳ chọn report (có thể lấy từ BE nếu cần)
  const reportOptions = [
    "Spam or misleading",
    "Harassment or bullying",
    "Inappropriate content",
    "Copyright violation",
    "False information",
    "Other",
  ];

  // UI chính của bài viết chia sẻ
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-100 dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[8px_8px_16px_rgba(0,0,0,0.2),0px_0px_12px_rgba(190,185,185,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgb(122,117,117/0.6)] transition-all duration-300"
      style={{ borderColor: "#e0e0e0" }}
    >
      {/* Reshare Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <motion.div whileHover={{ scale: 1.1 }} className="relative">
            <Avatar name={post.sharer.name} size="md" />
            <Avatar src={post.sharer.avatar_url} name={post.sharer.name} size="md" />
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="username text-primary dark:text-white text-sm sm:text-base truncate">
                {post.sharer.name}
              </h3>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center space-x-1 text-gray-500 dark:text-gray-400"
              >
                <Repeat2 className="w-4 h-4" />
                <span className="text-xs">reshared</span>
              </motion.div>
            </div>
            <p className="text-xs sm:text-sm text-secondary dark:text-gray-400 font-inter">
              {post.sharer.time}
            </p>
          </div>
        </div>
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.1, rotate: 90 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setShowReportMenu(!showReportMenu)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1"
          >
            <MoreHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.button>

          {/* Report Menu */}
          {showReportMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              className="absolute right-0 top-8 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-20 overflow-hidden"
            >
              <div className="p-2">
                <div className="flex items-center space-x-2 p-3 border-b border-gray-100 dark:border-gray-700">
                  <Flag className="w-4 h-4 text-red-500" />
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    Report Post
                  </span>
                </div>
                {reportOptions.map((option, index) => (
                  <button
                    key={index}
                    onClick={() => handleReport(option)}
                    className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    {option}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Share Caption */}
      {post.shareCaption && (
        <div className="mb-4 p-auto bg-gray-50 dark:bg-gray-800 rounded-xl">
          <p className="text-gray-900 dark:text-white text-sm sm:text-base leading-relaxed">
            {post.shareCaption}
          </p>
        </div>
      )}

      {/* Original Post Container */}
      <div className="border-2 border-gray-200 dark:border-gray-600 rounded-xl p-4 bg-gray-50 dark:bg-gray-700 relative">
        {/* Original Post Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-3">
            <motion.div whileHover={{ scale: 1.1 }} className="relative">
              <Avatar src={post.originalPost.user.avatar_url} name={post.originalPost.user.name} size="sm" />
            </motion.div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center space-x-2">
                <h4 className="username text-primary dark:text-white text-sm truncate">
                  {post.originalPost.user.name}
                </h4>
                {post.originalPost.user.isVerified && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.2, rotate: 360 }}
                    className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 text-white"
                  >
                    <span className="text-white text-xs">✓</span>
                  </motion.div>
                )}
              </div>
              <p className="text-xs text-secondary dark:text-gray-400 font-inter ">
                {post.originalPost.user.time}
              </p>
            </div>
          </div>
        </div>
        {/* Original Post Content */}
        <p className="post-content mb-3 text-sm text-primary dark:text-white">
          {post.originalPost.content}
        </p>
        {/* Original Post Images */}
        {Array.isArray(post.originalPost.images) &&
          post.originalPost.images.length > 0 && (
            <div
              className={`grid gap-1 sm:gap-2 mb-3 rounded-xl overflow-hidden grid-cols-2 grid-rows-2`}
              style={{ minHeight: "8rem" }}
            >
              {post.originalPost.images.slice(0, 4).map((image, index) => (
                <motion.div
                  key={index}
                  className="relative group cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  onClick={() => handleImageClick(image)}
                >
                  <img
                    src={image}
                    alt={`Original post image ${index + 1}`}
                    className="w-full h-24 sm:h-32 object-cover transition-transform duration-300"
                  />
                  {index === 3 &&
                    (post.originalPost.images?.length ?? 0) > 4 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white font-bold text-2xl">
                          +{(post.originalPost.images?.length ?? 0) - 4}
                        </span>
                      </div>
                    )}
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    className="absolute inset-0 bg-black/20 transition-opacity duration-300"
                  />
                </motion.div>
              ))}
            </div>
          )}
        {/* Original Post Reactions Bar */}
        {post.originalPost.reactions && (
          <div className="flex items-center justify-between py-2 border-t border-gray-200 dark:border-gray-600">
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-1">
                {post.originalPost.reactions.map((reaction, index) => (
                  <motion.span
                    key={index}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.3, zIndex: 10 }}
                    className="w-4 h-4 sm:w-5 sm:h-5 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center text-xs border border-gray-200 dark:border-gray-600 cursor-pointer"
                  >
                    {reaction}
                  </motion.span>
                ))}
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {post.originalPost.likes.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400">
              <span>{post.originalPost.comments} Comments</span>
              <span>{post.originalPost.shares} Shares</span>
            </div>
          </div>
        )}
      </div>

      {/* Reshared Post Action Buttons */}
      <div className="flex items-center justify-between pt-4">
        <div className="flex items-center space-x-4 sm:space-x-6">
          <motion.button
            onClick={handleLike}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9, rotate: liked ? 0 : -10 }}
            className={`flex items-center space-x-1 sm:space-x-2 transition-all duration-300 text-sm ${
              liked
                ? "text-red-500"
                : "text-gray-800 dark:text-gray-400 hover:text-red-500"
            }`}
          >
            <motion.div
              animate={liked ? { scale: [1, 1.3, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              <Heart
                className={`w-4 h-4 sm:w-5 sm:h-5 ${
                  liked ? "fill-current" : ""
                }`}
              />
            </motion.div>
            <span className="btn-text hidden sm:inline ">Like</span>
          </motion.button>

          <motion.button
            onClick={onCommentClick}
            whileHover={{ scale: 1.1, x: 2 }}
            whileTap={{ scale: 0.9 }}
            className="flex items-center space-x-1 sm:space-x-2 text-secondary dark:text-secondary-dark hover:text-blue-500 transition-all duration-300 text-sm"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 dark:text-gray-400" />
            <span className="btn-text hidden sm:inline dark:text-gray-400">
              Comment
            </span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleShare}
            className="flex items-center space-x-1 sm:space-x-2 text-secondary dark:text-secondary-dark hover:text-green-500 transition-all duration-300 text-sm"
          >
            <Share2 className="w-4 h-4 sm:w-5 sm:h-5 dark:text-gray-400" />
            <span className="btn-text hidden sm:inline dark:text-gray-400">
              Share
            </span>
          </motion.button>
        </div>
        {/* <div className="flex items-center space-x-1 sm:space-x-2 text-muted dark:text-muted-dark">
          <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="text-xs sm:text-sm">
            {post.originalPost.likes * 3}
          </span>
        </div> */}
      </div>

      {/* Click outside to close report menu */}
      {showReportMenu && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setShowReportMenu(false)}
        />
      )}

      {/* Image Zoom Popup */}
      <ImageZoomPopup
        isOpen={showImageZoom}
        onClose={() => setShowImageZoom(false)}
        imageUrl={selectedImage}
        imageTitle={`${post.originalPost.user.name}'s post`}
        imageDescription={post.originalPost.content}
      />
    </motion.div>
  );
};

export default ResharedPost;
