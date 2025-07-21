import React, { useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Eye,
} from "lucide-react";
import { motion } from "framer-motion";
import DefaultAvatar from "./DefaultAvatar";
import { Post as PostType } from "../api/types";

interface PostProps {
  post: PostType;
  onCommentClick?: () => void;
}

const Post: React.FC<PostProps> = ({ post, onCommentClick }) => {
  const [liked, setLiked] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
  };

  // Helper function to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Vừa xong";
    if (diffInHours < 24) return `${diffInHours} giờ trước`;
    if (diffInHours < 48) return "Hôm qua";
    return date.toLocaleDateString("vi-VN");
  };

  // Helper function to get user's full name
  const getUserDisplayName = (user: PostType["author"]) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    return user.username || user.email;
  };

  // Count reactions
  const likesCount =
    post.reactions?.filter((r) => r.type === "like").length || 0;
  const reactionsDisplay = post.reactions?.slice(0, 3) || [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-100 dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[8px_8px_16px_rgba(0,0,0,0.2),0px_0px_12px_rgba(190,185,185,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgb(122,117,117/0.6)] transition-all duration-300"
    >
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <DefaultAvatar name={getUserDisplayName(post.author)} size="md" />
          </div>
          <div className="flex-grow">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                {getUserDisplayName(post.author)}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {formatDate(post.created_at)}
            </p>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors duration-200"
        >
          <MoreHorizontal className="w-5 h-5" />
        </motion.button>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-gray-900 dark:text-white text-sm sm:text-base leading-relaxed whitespace-pre-wrap">
          {post.content}
        </p>
      </div>

      {/* Media Content */}
      {post.media && post.media.length > 0 && (
        <div className="mb-4">
          <div
            className={`grid gap-2 rounded-2xl overflow-hidden ${
              post.media.length === 1
                ? "grid-cols-1"
                : post.media.length === 2
                ? "grid-cols-2"
                : post.media.length === 3
                ? "grid-cols-2"
                : "grid-cols-2"
            }`}
          >
            {post.media.map((media, index) => (
              <motion.div
                key={media.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className={`relative overflow-hidden bg-gray-200 dark:bg-gray-700 ${
                  post.media!.length === 3 && index === 0 ? "col-span-2" : ""
                } ${index >= 3 ? "hidden" : ""}`}
                style={{
                  aspectRatio: post.media!.length === 1 ? "16/10" : "1",
                }}
              >
                {media.type === "image" ? (
                  <img
                    src={media.url}
                    alt=""
                    className="w-full h-full object-cover cursor-pointer"
                  />
                ) : media.type === "video" ? (
                  <video
                    src={media.url}
                    className="w-full h-full object-cover cursor-pointer"
                    controls
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-600">
                    <span className="text-gray-600 dark:text-gray-400">
                      {media.filename}
                    </span>
                  </div>
                )}

                {/* Show count for multiple images */}
                {post.media!.length > 3 && index === 2 && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white text-lg font-bold">
                      +{post.media!.length - 3}
                    </span>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Reactions Summary */}
      {(likesCount > 0 || post.comments_count > 0) && (
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            {reactionsDisplay.length > 0 && (
              <div className="flex items-center -space-x-1">
                {reactionsDisplay.map((reaction, index) => (
                  <motion.span
                    key={reaction.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.3, zIndex: 10 }}
                    className="w-5 h-5 sm:w-6 sm:h-6 bg-red-500 rounded-full flex items-center justify-center text-xs text-white border-2 border-white dark:border-gray-800 cursor-pointer"
                  >
                    ❤️
                  </motion.span>
                ))}
              </div>
            )}
            {likesCount > 0 && (
              <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                {likesCount.toLocaleString()}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {post.comments_count > 0 && (
              <span>{post.comments_count} Bình luận</span>
            )}
            {post.shares_count > 0 && <span>{post.shares_count} Chia sẻ</span>}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-3">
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
            <span className="font-medium hidden sm:inline">Thích</span>
          </motion.button>

          <motion.button
            onClick={onCommentClick}
            whileHover={{ scale: 1.1, x: 2 }}
            whileTap={{ scale: 0.9 }}
            className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-blue-500 transition-all duration-300 text-sm"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-medium hidden sm:inline">Bình luận</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-green-500 transition-all duration-300 text-sm"
          >
            <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-medium hidden sm:inline">Chia sẻ</span>
          </motion.button>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2 text-gray-400">
          <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="text-xs sm:text-sm">
            {(likesCount * 3).toLocaleString()}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default Post;
