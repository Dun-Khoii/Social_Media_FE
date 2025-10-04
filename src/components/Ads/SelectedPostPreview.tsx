import React, { useEffect, useState } from "react";
import { getPostById } from "../../api";
import type { Post as PostType } from "../../api";
import { motion } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Share2,
  Eye,
  Megaphone,
  BadgeCheck,
  BarChart3
} from "lucide-react";
import Avatar from "../Avatar";
import { formatDate } from "../../utils/ConvertDate";

interface SelectedPostPreviewProps {
  postId: string;
}

const SelectedPostPreview: React.FC<SelectedPostPreviewProps> = ({ postId }) => {
  const [post, setPost] = useState<PostType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        setLoading(true);
        const res = await getPostById(postId);
        setPost(res.data);
      } catch (e) {
        console.error("Error fetching post:", e);
      } finally {
        setLoading(false);
      }
    };
    if (postId) fetchPost();
  }, [postId]);

  // ------- Loading skeleton -------
  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-md font-semibold text-gray-900 dark:text-white">
            Selected Post Preview
          </h4>
          <div className="flex items-center space-x-2 text-xs px-3 py-1 bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 rounded-full animate-pulse">
            <Megaphone className="w-3 h-3" />
            <span>Will be promoted</span>
          </div>
        </div>
        <div className="rounded-3xl p-6 bg-white dark:bg-gray-800 border border-gray-200/50 dark:border-gray-600/50 animate-pulse h-56" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="text-center py-8 text-gray-500 dark:text-gray-400">
        <p>Post not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Title row */}
      <div className="flex items-center justify-between">
        <h4 className="text-md font-semibold text-gray-900 dark:text-white">
          Selected Post Preview
        </h4>
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex items-center space-x-2 text-xs px-3 py-1 bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-500/20 dark:to-purple-500/20 text-fuchsia-700 dark:text-fuchsia-300 rounded-full border border-fuchsia-200 dark:border-fuchsia-500/30"
        >
          <Megaphone className="w-3 h-3" />
          <span className="font-medium">Will be promoted</span>
        </motion.div>
      </div>

      {/* Post Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[8px_8px_16px_rgba(0,0,0,0.2),0px_0px_12px_rgba(190,185,185,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgb(122,117,117/0.6)]"
      >
        {/* Ad Banner */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-center justify-between mb-4 p-3 bg-gradient-to-r from-[#FF5A57] to-[#FCCBF0] rounded-2xl -mx-4 sm:-mx-6 -mt-4 sm:-mt-6 sm:mb-6"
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

        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start space-x-3">
            <div className="flex-shrink-0">
              <Avatar
                src={post.author.avatar_url}
                name={post.author.fullName}
                size="md"
              />
            </div>
            <div className="flex-grow">
              <div className="flex items-center space-x-2">
                <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                  {post.author.fullName}
                </h3>
                <BadgeCheck className="w-4 h-4 text-fuchsia-500" />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {formatDate(post.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="mb-4">
          <p className="text-gray-900 dark:text-white text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words">
            {post.content || "No content"}
          </p>
        </div>

        {/* Media grid */}
        {post.media && post.media.length > 0 && (
          <div className="mb-4">
            <div
              className={`grid gap-2 rounded-2xl overflow-hidden ${
                post.media.length === 1
                  ? "grid-cols-1"
                  : post.media.length === 2
                  ? "grid-cols-2"
                  : post.media.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-2"
              }`}
            >
              {post.media.slice(0, 4).map((m, i) => (
                <motion.div
                  key={m._id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative overflow-hidden bg-gray-200 dark:bg-gray-700"
                  style={{ aspectRatio: post.media!.length === 1 ? "16/10" : "1" }}
                >
                  {m.type === "image" ? (
                    <img src={m.url} alt="" className="w-full h-full object-cover" loading="lazy" />
                  ) : m.type === "video" ? (
                    <video src={m.url} className="w-full h-full object-cover" controls />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-700">
                      <span className="text-gray-600 dark:text-gray-400 text-sm">{m.filename}</span>
                    </div>
                  )}

                  {/* +N overlay */}
                  {post.media!.length > 4 && i === 3 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-white text-lg font-bold">
                        +{post.media!.length - 4}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3">
          <div className="flex items-center space-x-4 sm:space-x-6 opacity-50">
            <div className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 text-sm">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium hidden sm:inline">Like</span>
            </div>
            <div className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 text-sm">
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium hidden sm:inline">Comment</span>
            </div>
            <div className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 text-sm">
              <Share2 className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium hidden sm:inline">Share</span>
            </div>
          </div>
          <div className="flex items-center space-x-1 sm:space-x-2 text-gray-400">
            <Eye className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="text-xs sm:text-sm">
              {(post.viewCount || 0).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Promo footer */}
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
      </motion.div>

      <p className="text-center text-xs text-gray-500 dark:text-gray-400">
        This post will appear as sponsored content in users' feeds.
      </p>
    </div>
  );
};

export default SelectedPostPreview;