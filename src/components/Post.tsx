import { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  Share2,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Flag,
  BarChart3,
  Globe,
  Lock,
  Users,
} from "lucide-react";
import ReportPopup from "./Report";
import { motion } from "framer-motion";
import { Post as PostType } from "../api/types";
import Avatar from "./Avatar";
import { ReactionButton } from "./Reactions";
import {
  deletePost,
  getPostReactions,
  getUserReactionsForPosts,
  increasePostViewCount,
  reactToPost,
} from "../api";
import { formatDate } from "../utils/ConvertDate";
import { Link } from "react-router-dom";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-hot-toast";
import Swal from "sweetalert2";
import SharePopup from "./SharePopup";

import likeIcon from "../icons/like.png";
import loveIcon from "../icons/love.png";
import hahaIcon from "../icons/haha.png";
import wowIcon from "../icons/wow.png";
import sadIcon from "../icons/sad.png";
import angryIcon from "../icons/angry.png";

interface PostProps {
  post: PostType;
  onCommentClick?: () => void;
  onPostDeleted?: (postId: string) => void;
  isPreview?: boolean;
}

// Function to get reaction icon
const getReactionIcon = (reactionType: string) => {
  switch (reactionType) {
    case "like":
      return (
        <img
          src={likeIcon}
          alt="Like"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      );
    case "love":
      return (
        <img
          src={loveIcon}
          alt="Love"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      );
    case "haha":
      return (
        <img
          src={hahaIcon}
          alt="Haha"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      );
    case "wow":
      return (
        <img
          src={wowIcon}
          alt="Wow"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      );
    case "sad":
      return (
        <img
          src={sadIcon}
          alt="Sad"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      );
    case "angry":
      return (
        <img
          src={angryIcon}
          alt="Angry"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      );
    default:
      return (
        <img
          src={likeIcon}
          alt="Like"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      );
  }
};

const Post = ({
  post,
  onCommentClick,
  onPostDeleted,
  isPreview = false,
}: PostProps) => {
  const [reaction, setReaction] = useState<string>("");
  const [showSharePopup, setShowSharePopup] = useState(false);
  const [showReportPopup, setShowReportPopup] = useState(false);
  const [reactionData, setReactionData] = useState<{
    reactions: any[];
    counts: { _id: string; count: number }[];
  }>({ reactions: [], counts: [] });
  const [uniqueReactions, setUniqueReactions] = useState<
    { type: string; users: any }[]
  >([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const { zoomMediaGallery } = useApp();
  const [isVideoVisible, setIsVideoVisible] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { setShowEditPostPopup, setSelectedPost } = useApp();
  const [expanded, setExpanded] = useState(false);
  const [expandedShared, setExpandedShared] = useState(false);
  const isOwnPost = post.author._id === user?._id;

  useEffect(() => {
    const getReaction = async () => {
      try {
        const res = await getUserReactionsForPosts(post._id);
        const reactionResponse = await getPostReactions(post._id);
        setReaction(res.data?.type || "");
        setReactionData(reactionResponse.data || { reactions: [], counts: [] });
      } catch (error) {
        console.warn("Error loading reactions:", error);
        // Set default values if API fails
        setReaction("");
        setReactionData({ reactions: [], counts: [] });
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
    if (isPreview) return;
    try {
      const res = await reactToPost({
        post_id: post._id,
        type: newReaction as "like" | "love" | "haha" | "wow" | "sad" | "angry",
      });

      if (res.status !== 201) {
        toast.error("Failed to update reaction. Please try again.");
        return;
      }

      // Cập nhật state cá nhân
      setReaction(newReaction || "");

      // Clone ra array mới để tránh mutate trực tiếp
      let updatedReactions = reactionData.reactions.filter(
        (r) => r.user_id._id !== user?._id
      );

      // Nếu có reaction mới thì thêm vào
      if (newReaction) {
        updatedReactions.push({
          type: newReaction,
          user_id: { _id: user?._id, fullName: user?.fullName }, // lấy từ state user hiện tại
        });
      }

      setReactionData((prev) => ({
        ...prev,
        reactions: updatedReactions,
      }));
    } catch (err) {
      toast.error("Something went wrong.");
    }
  };

  const handleEdit = () => {
    if (isPreview) return;
    setSelectedPost(post);
    setShowEditPostPopup(true);
    setShowDropdown(false);
  };

  const handleDelete = async () => {
    if (isPreview) return;
    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        const res = await deletePost(post._id);
        if (res.status === 200) {
          toast.success("Post deleted successfully!");
          onPostDeleted?.(post._id);
        }
      } catch (error: any) {
        // Xử lý lỗi khi bài đăng có quảng cáo đang hoạt động
        if (
          error.response?.status === 400 &&
          error.response?.data?.hasActiveAds
        ) {
          await Swal.fire({
            title: "Cannot Delete Post",
            text: "This post has active ads. Please cancel the ads before deleting the post.",
            icon: "error",
            confirmButtonText: "OK",
          });
        } else {
          toast.error(
            error.response?.data?.message ||
              "Failed to delete post. Please try again."
          );
        }
      } finally {
        setShowDropdown(false);
      }
    }
  };

  const handleReport = () => {
    if (isPreview) return;
    setShowDropdown(false);
    setShowReportPopup(true);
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
    if (isPreview) return;
    if (post.media && post.media.length > 0) {
      const mediaObjects = convertToMediaObjects(post.media);
      zoomMediaGallery(mediaObjects, clickedIndex);
    }
  };
  const handleSharedMediaClick = (clickedIndex: number) => {
    if (isPreview) return;
    if (post.shared_post_id?.media && post.shared_post_id.media.length > 0) {
      const mediaObjects = convertToMediaObjects(post.shared_post_id.media);
      zoomMediaGallery(mediaObjects, clickedIndex);
    }
  };

  useEffect(() => {
    // Get reactions for display
    const groupedReactions =
      reactionData.reactions?.reduce((acc, reaction) => {
        if (!acc[reaction.type]) {
          acc[reaction.type] = [];
        }
        acc[reaction.type].push(reaction.user_id.fullName);
        return acc;
      }, {}) || {};

    // Convert object -> array để map
    const uniqueReactions = Object.entries(groupedReactions).map(
      ([type, users]) => ({
        type,
        users,
      })
    );
    setUniqueReactions(uniqueReactions);
  }, [reactionData.reactions]);
  // For backward compatibility, use totalReactions as likesCount
  const likesCount = reactionData.reactions.length;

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
    <>
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gray-100 dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[8px_8px_16px_rgba(0,0,0,0.2),0px_0px_12px_rgba(190,185,185,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgb(122,117,117/0.6)] transition-all duration-100"
      >
        {post.isAd && (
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
        )}
        {/* Post Header */}
        <div className="flex items-start justify-between mb-4 space-x-2">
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
          </Link>
          <div className="flex-grow">
            <div className="flex items-center space-x-2 hover:underline">
              <Link
                to={`/profile/${post.author._id}`}
                className="font-semibold text-gray-900 dark:text-white text-sm sm:text-base hover:underline"
              >
                {post.author.fullName}
              </Link>
            </div>
            <p className="flex items-center text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 space-x-1">
              <Link to={`/post/${post._id}`} className="hover:underline">
                {formatDate(post.createdAt)}
              </Link>
              {post.type === "Public" ? (
                <Globe className="w-4 h-4 text-gray-400" />
              ) : post.type === "Friends" ? (
                <Users className="w-4 h-4 text-gray-400" />
              ) : (
                <Lock className="w-4 h-4 text-gray-400" />
              )}
            </p>
          </div>

          {/* More Options Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <motion.button
              onClick={() => !isPreview && setShowDropdown(!showDropdown)}
              whileHover={!isPreview ? { scale: 1.1 } : {}}
              whileTap={!isPreview ? { scale: 0.9 } : {}}
              className={`text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors duration-200 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 ${
                isPreview ? "cursor-default opacity-50" : "cursor-pointer"
              }`}
              disabled={isPreview}
            >
              <MoreHorizontal className="w-5 h-5" />
            </motion.button>

            {showDropdown && !isPreview && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
                {isOwnPost ? (
                  <>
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
          <p
            className={`text-gray-900 dark:text-white text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words ${
              !expanded ? "line-clamp-5" : ""
            }`}
          >
            {post.content}
          </p>
          {post.content.split("\n").length > 5 || post.content.length > 200 ? (
            <button
              className="text-blue-500 mt-1 text-sm"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          ) : null}
        </div>

        {/* Shared Post Preview */}
        {post.shared_post_id && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden bg-gray-50 dark:bg-gray-900/50"
          >
            <div className="p-3 sm:p-4">
              {/* Header shared post */}
              <Link
                to={`/profile/${post.shared_post_id.user_id?._id}`}
                className="flex items-center space-x-3 mb-2"
              >
                <Avatar
                  src={post.shared_post_id.user_id?.avatar_url}
                  name={post.shared_post_id.user_id?.fullName}
                  size="sm"
                />
                <div>
                  <h4 className="text-sm font-semibold text-gray-800 dark:text-white hover:underline">
                    {post.shared_post_id.user_id?.fullName}
                  </h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatDate(post.shared_post_id?.createdAt)}
                  </p>
                </div>
              </Link>

              {/* Content shared post */}
              <div className="mb-4">
                <p
                  className={`text-gray-800 dark:text-gray-200 text-sm sm:text-base leading-relaxed whitespace-pre-wrap break-words ${
                    !expandedShared ? "line-clamp-5" : ""
                  }`}
                >
                  {post.shared_post_id?.content}
                </p>
                {post.shared_post_id?.content.split("\n").length > 5 ||
                post.shared_post_id?.content.length > 200 ? (
                  <button
                    className="text-blue-500 mt-1 text-sm"
                    onClick={() => setExpandedShared(!expandedShared)}
                  >
                    {expandedShared ? "Show less" : "Read more"}
                  </button>
                ) : null}
              </div>

              {/* Media shared post */}
              {post.shared_post_id?.media &&
                post.shared_post_id.media.length > 0 && (
                  <div className="mb-4">
                    {post.shared_post_id.media.length === 3 ? (
                      // 🔹 Layout riêng cho 3 ảnh: 2 trên, 1 dưới full
                      <div className="grid gap-2 rounded-2xl overflow-hidden">
                        <div className="grid grid-cols-2 gap-2">
                          {post.shared_post_id.media
                            .slice(0, 2)
                            .map((media, index) => (
                              <motion.div
                                key={media._id}
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.1 }}
                                whileHover={{ scale: 1.03 }}
                                className="relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer"
                                style={{ aspectRatio: "1" }}
                                onClick={() => handleSharedMediaClick(index)}
                              >
                                {media.type === "image" ? (
                                  <img
                                    src={media.url}
                                    alt=""
                                    className="w-full h-full object-cover"
                                    loading="lazy"
                                  />
                                ) : (
                                  <video
                                    src={media.url}
                                    className="w-full h-full object-cover"
                                    controls
                                    muted
                                    loop
                                    playsInline
                                    preload="metadata"
                                  />
                                )}
                              </motion.div>
                            ))}
                        </div>

                        {/* Ảnh thứ 3 (full chiều ngang) */}
                        <motion.div
                          key={post.shared_post_id.media[2]._id}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 0.2 }}
                          whileHover={{ scale: 1.03 }}
                          className="relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer"
                          style={{ aspectRatio: "16/9" }}
                          onClick={() => handleSharedMediaClick(2)}
                        >
                          {post.shared_post_id.media[2].type === "image" ? (
                            <img
                              src={post.shared_post_id.media[2].url}
                              alt=""
                              className="w-full h-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <video
                              src={post.shared_post_id.media[2].url}
                              className="w-full h-full object-cover"
                              controls
                              muted
                              loop
                              playsInline
                              preload="metadata"
                            />
                          )}
                        </motion.div>
                      </div>
                    ) : (
                      // 🔹 Layout mặc định (1, 2, >=4 ảnh)
                      <div
                        className={`grid gap-2 rounded-2xl overflow-hidden ${
                          post.shared_post_id.media.length === 1
                            ? "grid-cols-1"
                            : post.shared_post_id.media.length === 2
                            ? "grid-cols-2"
                            : "grid-cols-2"
                        }`}
                      >
                        {post.shared_post_id.media
                          .slice(0, 4)
                          .map((media, index) => (
                            <motion.div
                              key={media._id}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: index * 0.1 }}
                              whileHover={{ scale: 1.02 }}
                              className="relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer"
                              style={{
                                aspectRatio:
                                  post.shared_post_id.media.length === 1
                                    ? "16/10"
                                    : "1",
                              }}
                              onClick={() => handleSharedMediaClick(index)}
                            >
                              {media.type === "image" ? (
                                <img
                                  src={media.url}
                                  alt=""
                                  className="w-full h-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <video
                                  src={media.url}
                                  className="w-full h-full object-cover"
                                  controls
                                  muted
                                  loop
                                  playsInline
                                  preload="metadata"
                                />
                              )}

                              {/* Hiển thị overlay +N nếu có hơn 4 ảnh */}
                              {post.shared_post_id.media.length > 4 &&
                                index === 3 && (
                                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <span className="text-white text-lg font-bold">
                                      +{post.shared_post_id.media.length - 4}
                                    </span>
                                  </div>
                                )}
                            </motion.div>
                          ))}
                      </div>
                    )}
                  </div>
                )}
            </div>
          </motion.div>
        )}

        {/* Media Content */}
        {post.media && post.media.length > 0 && (
          <div className="mb-4">
            {post.media.length === 3 ? (
              // 🔹 Layout riêng cho 3 ảnh: 2 trên, 1 dưới full
              <div className="grid gap-2 rounded-2xl overflow-hidden">
                {/* Ảnh thứ 3 (full chiều ngang) */}
                <motion.div
                  key={post.media[0]._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  whileHover={{ scale: 1.03 }}
                  className="relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer"
                  style={{ aspectRatio: "16/9" }}
                  onClick={() => handleMediaClick(0)}
                >
                  {post.media[0].type === "image" ? (
                    <img
                      src={post.media[0].url}
                      alt=""
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <video
                      src={post.media[0].url}
                      className="w-full h-full object-cover"
                      controls
                      muted
                      loop
                      playsInline
                      preload="metadata"
                    />
                  )}
                </motion.div>
                <div className="grid grid-cols-2 gap-2">
                  {post.media.slice(1, 3).map((media, index) => (
                    <motion.div
                      key={media._id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: 1.03 }}
                      className="relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer"
                      style={{ aspectRatio: "1" }}
                      onClick={() => handleMediaClick(index)}
                    >
                      {media.type === "image" ? (
                        <img
                          src={media.url}
                          alt=""
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <video
                          src={media.url}
                          className="w-full h-full object-cover"
                          controls
                          muted
                          loop
                          playsInline
                          preload="metadata"
                        />
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              // 🔹 Layout mặc định (1, 2, >=4 ảnh)
              <div
                className={`grid gap-2 rounded-2xl overflow-hidden ${
                  post.media.length === 1
                    ? "grid-cols-1"
                    : post.media.length === 2
                    ? "grid-cols-2"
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
                    className="relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer"
                    style={{
                      aspectRatio: post.media.length === 1 ? "16/10" : "1",
                    }}
                    onClick={() => handleMediaClick(index)}
                  >
                    {media.type === "image" ? (
                      <img
                        src={media.url}
                        alt=""
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <video
                        src={media.url}
                        className="w-full h-full object-cover"
                        controls
                        muted
                        loop
                        playsInline
                        preload="metadata"
                      />
                    )}

                    {/* Hiển thị overlay +N nếu có hơn 4 ảnh */}
                    {post.media.length > 4 && index === 3 && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        <span className="text-white text-lg font-bold">
                          +{post.media.length - 4}
                        </span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Reactions Summary */}
        {(likesCount > 0 || post.commentCount > 0) && (
          <div className="flex items-center justify-between mb-3 pb-3 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
              {uniqueReactions.length > 0 && (
                <div className="flex items-center -space-x-1">
                  {uniqueReactions.map((reactionItem, index) => (
                    <motion.span
                      key={reactionItem.type}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ scale: 1.3, zIndex: 10 }}
                      className="w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-xs text-white border-2 border-white dark:border-gray-800 cursor-pointer relative"
                      title={
                        reactionItem.users.length > 10
                          ? `${reactionItem.users
                              .slice(0, 10)
                              .join("\n")} and ${
                              reactionItem.users.length - 10
                            } more people...`
                          : reactionItem.users.join("\n")
                      }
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
              {post.commentCount > 0 && (
                <span>{post.commentCount} Comments</span>
              )}
              {post.shares_count > 0 && <span>{post.shares_count} Shares</span>}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-3">
          <div className="flex items-center space-x-4 sm:space-x-6">
            <ReactionButton
              reaction={reaction}
              onChange={handleReactionChange}
            />

            <motion.button
              onClick={() => !isPreview && onCommentClick?.()}
              whileHover={!isPreview ? { scale: 1.1, x: 2 } : {}}
              whileTap={!isPreview ? { scale: 0.9 } : {}}
              className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-blue-500 transition-all duration-300 text-sm"
              disabled={isPreview}
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium hidden sm:inline">Comment</span>
            </motion.button>
            <motion.button
              whileHover={!isPreview ? { scale: 1.1, rotate: 5 } : {}}
              whileTap={!isPreview ? { scale: 0.9 } : {}}
              className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-green-500 transition-all duration-300 text-sm"
              onClick={() => !isPreview && setShowSharePopup(true)}
              disabled={isPreview}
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
                <Link to="/ads/create">Create Ad</Link>
              </motion.button>
            </div>
          </motion.div>
        )}
      </motion.div>
      {!isPreview && (
        <>
          <SharePopup
            isOpen={showSharePopup}
            onClose={() => setShowSharePopup(false)}
            shared_post_id={post._id}
          />
          <ReportPopup
            isOpen={showReportPopup}
            onClose={() => setShowReportPopup(false)}
            postId={post._id}
            postAuthor={{
              _id: post.author._id,
              username: post.author.username,
              fullName: post.author.fullName,
            }}
          />
        </>
      )}
    </>
  );
};

export default Post;
