import React, { useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Eye,
  Star,
  BarChart3,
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
  const [showReactions, setShowReactions] = useState(false);

  const handleLike = () => {
    setLiked(!liked);
  };

  // Helper function to format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Vừa xong";
    if (diffInHours < 24) return `${diffInHours} giờ trước`;
    if (diffInHours < 48) return "Hôm qua";
    return date.toLocaleDateString('vi-VN');
  };

  // Helper function to get user's full name
  const getUserDisplayName = (user: any) => {
    if (user.first_name && user.last_name) {
      return `${user.first_name} ${user.last_name}`;
    }
    return user.username || user.email;
  };

  // Count reactions
  const likesCount = post.reactions?.filter(r => r.type === 'like').length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gray-100 dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[8px_8px_16px_rgba(0,0,0,0.2),0px_0px_12px_rgba(190,185,185,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgb(122,117,117/0.6)] transition-all duration-300`}
    >
      {/* Ad Badge */}
      {post.isAd && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-between mb-4 p-3 bg-gradient-to-r from-[#FF5A57] to-[#FCCBF0] rounded-2xl -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 mb-4 sm:mb-6"
        >
          <div className="flex items-center space-x-2">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
            >
              <BarChart3 className="w-4 h-4 text-yellow-300" />
            </motion.div>
            <span className="text-white text-sm font-bold">📢 Ad</span>
          </div>
          <div className="text-white text-xs bg-white/20 px-2 py-1 rounded-full backdrop-blur-sm">
            Ad
          </div>
        </motion.div>
      )}

      {/* Post Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <motion.div whileHover={{ scale: 1.1 }} className="relative">
            <DefaultAvatar name={post.user.name} size="md" />
          </motion.div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center space-x-2">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base truncate">
                {post.user.name}
              </h3>
              {post.user.isVerified && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.2, rotate: 360 }}
                  className="w-4 h-4 sm:w-5 sm:h-5 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0"
                >
                  <span className="text-white text-xs">✓</span>
                </motion.div>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {post.user.time}
            </p>
          </div>
        </div>
        <motion.button
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1"
        >
          <MoreHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
        </motion.button>
      </div>

      {/* Post Content */}
      <p
        className={`mb-4 leading-relaxed text-sm sm:text-base ${
          post.isAd
            ? "text-gray-900 dark:text-white font-medium"
            : "text-gray-900 dark:text-white"
        }`}
      >
        {post.content}
      </p>

      {/* Post Images */}
      {post.images && post.images.length > 0 && (
        <div
          className={`grid gap-1 sm:gap-2 mb-4 rounded-xl overflow-hidden ${
            post.images.length === 1
              ? "grid-cols-1"
              : post.images.length === 2
              ? "grid-cols-2"
              : "grid-cols-3"
          }`}
        >
          {post.images.map((image, index) => (
            <motion.div
              key={index}
              className="relative group"
              whileHover={{ scale: 1.02 }}
            >
              <img
                src={image}
                alt={`Post image ${index + 1}`}
                className="w-full h-32 sm:h-48 object-cover transition-transform duration-300 cursor-pointer"
              />
              <motion.div
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                className="absolute inset-0 bg-black/20 transition-opacity duration-300"
              />
              {post.isAd && index === 0 && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 left-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center space-x-1 shadow-lg"
                >
                  <BarChart3 className="w-3 h-3" />
                  <span>Ad</span>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Reactions Bar */}
      {post.reactions && (
        <div className="flex items-center justify-between py-3 border-t border-gray-200/50 dark:border-gray-700/50">
          <div className="flex items-center space-x-2">
            <div className="flex -space-x-1">
              {post.reactions.map((reaction, index) => (
                <motion.span
                  key={index}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.3, zIndex: 10 }}
                  className="w-5 h-5 sm:w-6 sm:h-6 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center text-xs sm:text-sm border border-gray-200/50 dark:border-gray-600/50 cursor-pointer"
                >
                  {reaction}
                </motion.span>
              ))}
            </div>
            <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {post.likes.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            <span>{post.comments} Comments</span>
            <span>{post.shares} Shares</span>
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
            <span className="font-medium hidden sm:inline">Like</span>
          </motion.button>

          <motion.button
            onClick={onCommentClick}
            whileHover={{ scale: 1.1, x: 2 }}
            whileTap={{ scale: 0.9 }}
            className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-blue-500 transition-all duration-300 text-sm"
          >
            <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-medium hidden sm:inline">Comment</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1, rotate: 5 }}
            whileTap={{ scale: 0.9 }}
            className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-green-500 transition-all duration-300 text-sm"
          >
            <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
            <span className="font-medium hidden sm:inline">Share</span>
          </motion.button>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2 text-gray-400">
          <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
          <span className="text-xs sm:text-sm">{post.likes * 3}</span>
        </div>
      </div>

      {/* Ad CTA for ad posts */}
      {post.isAd && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4 p-3 sm:p-4 bg-purple-100/80 dark:bg-purple-900/30 backdrop-blur-sm rounded-xl border border-purple-200/50 dark:border-purple-700/50"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between space-y-3 sm:space-y-0">
            <div>
              <h4 className="font-semibold text-purple-900 dark:text-purple-100 text-sm">
                Want to promote your content?
              </h4>
              <p className="text-purple-700 dark:text-purple-300 text-xs">
                Create an ad and reach more people!
              </p>
            </div>
            <motion.button
              whileHover={{
                scale: 1.05,
                boxShadow: "0 10px 25px rgba(147, 51, 234, 0.4)",
              }}
              whileTap={{ scale: 0.95 }}
              className="bg-gradient-to-r from-[#E02F75] to-[#FCCBF0] text-white px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 w-full sm:w-auto shadow-lg"
            >
              Create Ad
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default Post;
