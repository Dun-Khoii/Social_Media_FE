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
  BadgeCheck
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

  // ------- Loading skeleton giữ nguyên ngắn gọn -------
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
        <div className="rounded-3xl p-6 bg-gray-100 dark:bg-gray-800 border border-gray-200/50 dark:border-gray-600/50 animate-pulse h-56" />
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

      {/* Outer gradient ring */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[26px] p-[1.5px] bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-600 shadow-[0_0_0_1px_rgba(236,72,153,0.15),0_20px_40px_-20px_rgba(147,51,234,0.45)]"
      >
        {/* Top ribbon */}
        <div className="relative">
          <div className="absolute -top-3 left-3 right-3 h-8 rounded-xl bg-gradient-to-r from-pink-400/90 to-purple-500/90 backdrop-blur-md text-white flex items-center justify-between px-3 text-xs">
            <div className="flex items-center gap-1 font-semibold">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20">
                <Megaphone className="w-3 h-3" /> Ad
              </span>
              <span className="opacity-80 hidden sm:inline">Sponsored</span>
            </div>
            <span className="opacity-80 hidden sm:inline">Ad</span>
          </div>

          {/* Inner card */}
          <div className="rounded-[24px] bg-white dark:bg-gray-900 border border-white/60 dark:border-white/10">
            <div className="p-4 sm:p-6">
              {/* Header */}
              <div className="flex items-start gap-3 my-4">
                <Avatar
                  src={post.author.avatar_url}
                  name={post.author.fullName}
                  size="md"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                      {post.author.fullName}
                    </h3>
                    <BadgeCheck className="w-4 h-4 text-fuchsia-500" />
                    <span className="ml-2 text-[11px] px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300 border border-pink-200/70 dark:border-pink-500/30">
                      Sponsored
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {formatDate(post.createdAt)}
                  </p>
                </div>
              </div>

              {/* Content */}
              <div className="mb-4">
                <p className="text-gray-900 dark:text-white text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap">
                  {post.content || "No content"}
                </p>
              </div>

              {/* Media grid with Ad badges */}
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
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.05 }}
                        className="relative overflow-hidden bg-gray-100 dark:bg-gray-800"
                        style={{ aspectRatio: post.media!.length === 1 ? "16/10" : "1" }}
                      >
                        {m.type === "image" ? (
                          <img src={m.url} alt="" className="w-full h-full object-cover" />
                        ) : m.type === "video" ? (
                          <video src={m.url} className="w-full h-full object-cover" controls />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-700">
                            <span className="text-gray-600 dark:text-gray-400 text-sm">{m.filename}</span>
                          </div>
                        )}

                        {/* corner badge */}
                        <span className="absolute top-2 left-2 text-[10px] px-1.5 py-0.5 rounded-md bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow">
                          Ad
                        </span>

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

              {/* Reactions summary */}
              {(post.likes?.length || 0) + (post.comments?.length || 0) > 0 && (
                <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200 dark:border-white/10">
                  <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    {post.likes?.length ? `${post.likes.length.toLocaleString()} likes` : ""}
                  </div>
                  <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                    {post.comments?.length ? <span>{post.comments.length} Comments</span> : null}
                    {post.shares_count > 0 ? <span>{post.shares_count} Shares</span> : null}
                  </div>
                </div>
              )}

              {/* Disabled actions */}
              <div className="flex items-center justify-between pt-1 opacity-70">
                <div className="flex items-center space-x-6 text-gray-800 dark:text-gray-400 text-sm">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5" /> <span className="hidden sm:inline">Like</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-5 h-5" />{" "}
                    <span className="hidden sm:inline">Comment</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Share2 className="w-5 h-5" /> <span className="hidden sm:inline">Share</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400">
                  <Eye className="w-4 h-4" />
                  <span className="text-xs sm:text-sm">
                    {((post.likes?.length || 0) * 3).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Promo footer bar */}
            <div className="rounded-b-[24px] overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 sm:px-6 py-3 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-fuchsia-500/10 dark:to-purple-500/10 border-t border-pink-200/50 dark:border-fuchsia-500/20">
                <div className="text-[12px] sm:text-sm text-fuchsia-700 dark:text-fuchsia-300">
                  Want to promote your content? Reach more people with ads.
                </div>
                <button
                  type="button"
                  className="self-start sm:self-auto inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow hover:opacity-90 transition"
                >
                  <Megaphone className="w-4 h-4" />
                  Create Ad
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      <p className="text-center text-xs text-gray-500 dark:text-gray-400">
        This post will appear as sponsored content in users’ feeds.
      </p>
    </div>
  );
};

export default SelectedPostPreview;
