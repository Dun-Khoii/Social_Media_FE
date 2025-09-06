import React, { useEffect, useRef, useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Flag,
  Megaphone,
} from "lucide-react";
import { motion } from "framer-motion";
import { Post as PostType } from "../api/types";
import Avatar from "./Avatar";
import { ReactionButton } from "./Reactions";
import {
  countCommentsOfPost,
  getPostReactions,
  getUserReactionsForPosts,
  increasePostViewCount,
  reactToPost,
} from "../api";
import { formatDate } from "../utils/ConvertDate";
import { Link } from "react-router-dom";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";

interface PostProps {
  post: PostType;
  onCommentClick?: () => void;
}

const Post = ({ post, onCommentClick }: PostProps) => {
  const [reaction, setReaction] = useState<string>("");
  const [reactionData, setReactionData] = useState<{
    reactions: any[];
    counts: { _id: string; count: number }[];
  }>({ reactions: [], counts: [] });
  const [countComments, setCountComments] = useState<number>(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const { zoomMediaGallery } = useApp();
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentUserId = user?._id;
  const isOwnPost = post.author._id === currentUserId;

  useEffect(() => {
    const getReaction = async () => {
      try {
        const res = await getUserReactionsForPosts(post._id);
        const reactionResponse = await getPostReactions(post._id);
        const resCountComments = await countCommentsOfPost(post._id);
        console.log("reaction ", reactionResponse.data);
        setReaction(res.data.type || "");
        setReactionData(reactionResponse.data || { reactions: [], counts: [] });
        setCountComments(resCountComments.data || 0);
      } catch (error) {
        console.warn("Error loading reactions:", error);
        // Set default values if API fails
        setReaction("");
        setReactionData({ reactions: [], counts: [] });
        setCountComments(0);
      }
    };
    getReaction();
  }, [post]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleReactionChange = async (newReaction: string | null) => {
    setReaction(newReaction || "");
    await reactToPost({
      post_id: post._id,
      type: newReaction as "like" | "love" | "haha" | "wow" | "sad" | "angry",
    });
  };

  // Handle dropdown actions
  const handleCreateCampaign = () => {
    setShowDropdown(false);
    console.log("Create campaign for post:", post._id);
  };

  const handleEdit = () => {
    setShowDropdown(false);
    console.log("Edit post:", post._id);
  };

  const handleDelete = () => {
    setShowDropdown(false);
    console.log("Delete post:", post._id);
  };

  const handleReport = () => {
    setShowDropdown(false);
    console.log("Report post:", post._id);
  };

  // Convert post media to MediaObj format for gallery
  const convertToMediaObjects = (postMedia: any[]) => {
    return postMedia.map((media) => ({
      type: media.type as "image" | "video" | "audio" | "document",
      url: media.url,
    }));
  };

  // Handle media click - open gallery with all media
  const handleMediaClick = (clickedIndex: number) => {
    if (post.media && post.media.length > 0) {
      const mediaObjects = convertToMediaObjects(post.media);
      zoomMediaGallery(mediaObjects, clickedIndex);
    }
  };

  // Calculate total reactions from counts array
  const totalReactions = reactionData.counts.reduce(
    (total, count) => total + count.count,
    0
  );

  // Get reactions for display (first 3 actual reactions)
  const reactionsDisplay = reactionData.reactions?.slice(0, 3) || [];

  // For backward compatibility, use totalReactions as likesCount
  const likesCount = totalReactions;

  // Function to get reaction icon
  const getReactionIcon = (reactionType: string) => {
    switch (reactionType) {
      case "like":
        return "👍";
      case "love":
        return "❤️";
      case "haha":
        return "😂";
      case "wow":
        return "😮";
      case "sad":
        return "😢";
      case "angry":
        return "😡";
      default:
        return "👍";
    }
  };
  const ref = useRef<HTMLDivElement | null>(null);
  const [viewed, setViewed] = useState(false);

  useEffect(() => {
    if (!ref.current || viewed) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !viewed) {
          setViewed(true);
          increasePostViewCount(post._id);
        }
      },
      { threshold: 0.5 } // phải hiện >= 50% bài viết mới tính là "xem"
    );

    observer.observe(ref.current);

    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [post._id, viewed]);

  // Intersection Observer for video autoplay
  useEffect(() => {
    if (!videoRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting) {
          setIsVideoVisible(true);
          // Auto play video when visible
          if (videoRef.current) {
            videoRef.current.play().catch(console.error);
          }
        } else {
          setIsVideoVisible(false);
          // Pause video when not visible
          if (videoRef.current) {
            videoRef.current.pause();
          }
        }
      },
      {
        threshold: 0.5, // Video phải hiển thị >= 50% mới autoplay
        rootMargin: "-50px", // Tạo margin để tránh autoplay quá sớm
      }
    );

    observer.observe(videoRef.current);

    return () => {
      if (videoRef.current) observer.unobserve(videoRef.current);
    };
  }, []);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-100 dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[8px_8px_16px_rgba(0,0,0,0.2),0px_0px_12px_rgba(190,185,185,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgb(122,117,117/0.6)] transition-all duration-100"
    >
      {/* Post Header */}
      <div className="flex items-start justify-between mb-4">
        <Link
          to={`/profile/${post.author._id}`}
          className="flex items-start space-x-3"
        >
          <div className="flex-shrink-0">
            <Avatar
              src={post.author.avatar_url}
              name={post.author.fullName}
              size="md"
            />
          </div>
          <div className="flex-grow">
            <div className="flex items-center space-x-2 hover:underline">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base">
                {post.author.fullName}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              {formatDate(post.createdAt)}
            </p>
          </div>
        </Link>

        {/* More Options Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <motion.button
            onClick={() => setShowDropdown(!showDropdown)}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors duration-200 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <MoreHorizontal className="w-5 h-5" />
          </motion.button>

          {showDropdown && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
              {isOwnPost ? (
                <>
                  <button
                    onClick={handleCreateCampaign}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                  >
                    <Megaphone className="w-4 h-4" />
                    <span>Create Campaign</span>
                  </button>
                  <button
                    onClick={handleEdit}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit Post</span>
                  </button>
                  <button
                    onClick={handleDelete}
                    className="w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={handleReport}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2"
                >
                  <Flag className="w-4 h-4" />
                  <span>Report</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-gray-900 dark:text-white text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words">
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
                ? "grid-cols-3"
                : "grid-cols-2"
            }`}
          >
            {post.media.slice(0, 4).map((media, index) => (
              <motion.div
                key={media._id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className={`relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer ${
                  post.media!.length === 3 && index === 0 ? "col-span-1" : ""
                }`}
                style={{
                  aspectRatio: post.media!.length === 1 ? "16/10" : "1",
                }}
                onClick={() => handleMediaClick(index)}
              >
                {media.type === "image" ? (
                  <img
                    src={media.url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : media.type === "video" ? (
                  <div className="relative w-full h-full">
                    <video
                      ref={index === 0 ? videoRef : null}
                      src={media.url}
                      className="w-full h-full object-cover"
                      controls
                      muted
                      loop
                      playsInline
                      preload="metadata"
                    />
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-600">
                    <span className="text-gray-600 dark:text-gray-400 text-sm text-center px-2">
                      {media.filename || `${media.type.toUpperCase()} File`}
                    </span>
                  </div>
                )}

                {/* Show count for multiple images */}
                {post.media!.length > 4 && index === 3 && (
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

      {/* Reactions Summary */}
      {(likesCount > 0 || post.comments_count > 0) && (
        <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            {reactionsDisplay.length > 0 && (
              <div className="flex items-center -space-x-1">
                {reactionsDisplay.map((reactionItem, index) => (
                  <motion.span
                    key={reactionItem._id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.3, zIndex: 10 }}
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs text-white border-2 border-white dark:border-gray-800 cursor-pointer relative`}
                    title={`${reactionItem.user_id.fullName} reacted ${reactionItem.type}`}
                  >
                    {getReactionIcon(reactionItem.type)}
                  </motion.span>
                ))}
              </div>
            )}
            {likesCount > 0 && (
              <span className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                {likesCount.toLocaleString()}{" "}
                {likesCount === 1 ? "reaction" : "reactions"}
              </span>
            )}
          </div>
          <div className="flex items-center space-x-3 sm:space-x-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400">
            {countComments > 0 && <span>{countComments} Comments</span>}
            {post.shares_count > 0 && <span>{post.shares_count} Shares</span>}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-3">
        <div className="flex items-center space-x-4 sm:space-x-6">
          <ReactionButton reaction={reaction} onChange={handleReactionChange} />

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
          <span className="text-xs sm:text-sm">{post.viewCount || 0}</span>
        </div>
      </div>
    </motion.div>
  );
};

export default Post;
