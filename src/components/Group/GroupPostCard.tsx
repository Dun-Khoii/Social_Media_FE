import React, { useEffect, useRef, useState } from "react";
import {
  Users,
  MessageCircle,
  Share2,
  Eye,
  MoreHorizontal,
  Edit,
  Trash2,
  Flag,
  Check,
  X,
} from "lucide-react";
import Avatar from "../Avatar";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ReactionButton } from "../Reactions";
import {
  getUserReactionsForGroupPosts,
  reactToGroupPost,
  removeGroupPostReaction,
  reportGroupPost,
  deleteGroupPost,
  updateGroupPost,
  increasePostGroupViewCount,
  getGroupPostReactions,
} from "../../api/groupPosts";
import ReportModal from "./PopupNoti/ReportModal";
import UpdateDeletePostModal from "./PopupNoti/UpdateDeletePostModal";
import { useAuth } from "../../contexts/AuthContext";
import { useApp } from "../../contexts/AppContext";

import likeIcon from "../../icons/like.png";
import loveIcon from "../../icons/love.png";
import hahaIcon from "../../icons/haha.png";
import wowIcon from "../../icons/wow.png";
import sadIcon from "../../icons/sad.png";
import angryIcon from "../../icons/angry.png";
import { formatDate } from "../../utils/ConvertDate";
import PostPopup from "../PostPopup";

type GroupPost = {
  id: string;
  groupName: string;
  groupId: string;
  author: string | { _id: string };
  author_name: string;
  avatar: string;
  content: string;
  media?: Array<{
    url: string;
    type: "image" | "video";
  }>;
  viewCount: number;
  time: string;
  likes: number;
  shares: number;
  reactions?: Array<{
    id: string;
    type: string;
  }>;
  reactions_count?: number;
  comments_count?: number;
  shares_count?: number;
};

interface GroupPostCardProps {
  post: GroupPost;
  onCommentClick?: () => void;
  showGroupBadge?: boolean;
  onDelete?: (id: string) => void;
}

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

const GroupPostCard: React.FC<GroupPostCardProps> = ({
  post,
  onCommentClick,
  showGroupBadge = true,
  onDelete,
}) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { zoomMediaGallery } = useApp();
  const [reaction, setReaction] = useState<string>("");
  const [commentCount, setCommentCount] = useState<number>(
    post.comments_count || 0
  );
  const [showDropdown, setShowDropdown] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [viewed, setViewed] = useState(false);
  const postRef = useRef<HTMLDivElement>(null);
  const [reactionData, setReactionData] = useState<{
    reactions: any[];
    counts: { _id: string; count: number }[];
  }>({ reactions: [], counts: [] });

  //Content
  const [isContentExpanded, setIsContentExpanded] = useState(false);
  const MAX_CONTENT_LENGTH = 300;

  //edit and noti states
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(post.content);
  const [editLoading, setEditLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationType, setNotificationType] = useState<
    "success" | "error" | "warning" | "confirm"
  >("success");
  const [notificationAction, setNotificationAction] = useState<
    "edit" | "delete" | "general"
  >("general");
  const [notificationMessage, setNotificationMessage] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [isDeleted, setIsDeleted] = useState(false);
  const [shouldRemoveAfterClose, setShouldRemoveAfterClose] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const currentUserId = user?._id;
  const isOwnPost = post.author === currentUserId;

  // Format comment text based on count
  const formatCommentText = (count: number) => {
    if (count === 0) return "Comment";
    if (count === 1) return "1 Comment";
    return `${count} Comments`;
  };

  //Get user reaction for the postGroup
  useEffect(() => {
    const getReaction = async () => {
      try {
        const res = await getUserReactionsForGroupPosts([post.id]);
        const reactionResponse = await getGroupPostReactions(post.id);
        setReaction(res.data.reactions[post.id] || "");
        setReactionData(reactionResponse.data || { reactions: [], counts: [] });
      } catch (error) {
        console.error("Error getting group post reaction:", error);
        setReaction("");
        setReactionData({ reactions: [], counts: [] });
      }
    };
    getReaction();
  }, [post.id]);

  // Handle reaction change
  const handleReactionChange = async (newReaction: string | null) => {
    const previousReaction = reaction;

    try {
      if (newReaction === null || newReaction === previousReaction) {
        setReaction("");
        await removeGroupPostReaction(post.id);
      } else {
        setReaction(newReaction);
        await reactToGroupPost({
          postgr_id: post.id,
          type: newReaction as
            | "like"
            | "love"
            | "haha"
            | "wow"
            | "sad"
            | "angry",
        });
      }
      const reactionResponse = await getGroupPostReactions(post.id);
      setReactionData(reactionResponse.data || { reactions: [], counts: [] });
    } catch (error) {
      console.error("Error updating group post reaction:", error);
      setReaction(previousReaction);
    }
  };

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

  // Handle dropdown actions
  const handleEdit = () => {
    setShowDropdown(false);
    setIsEditing(true);
    setEditContent(post.content);
  };

  const showNotificationModal = (
    type: "success" | "error" | "warning" | "confirm",
    action: "edit" | "delete" | "general",
    message: string
  ) => {
    setNotificationType(type);
    setNotificationAction(action);
    setNotificationMessage(message);
    setShowNotification(true);
  };

  const handleSaveEdit = async () => {
    if (!editContent.trim() || editContent === post.content) {
      setIsEditing(false);
      return;
    }

    setEditLoading(true);
    try {
      await updateGroupPost(post.id, { content: editContent });
      // Update the post content locally
      post.content = editContent;
      setIsEditing(false);

      // Show success notification
      showNotificationModal(
        "success",
        "edit",
        "Your post has been updated successfully!"
      );
    } catch (error) {
      console.error("Error updating post:", error);

      // Show error notification
      showNotificationModal(
        "error",
        "edit",
        "Failed to update your post. Please try again later."
      );
    } finally {
      setEditLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent(post.content);
  };

  const handleDelete = () => {
    setShowDropdown(false);

    // Show confirmation modal
    showNotificationModal(
      "confirm",
      "delete",
      "Are you sure you want to delete this post? This action cannot be undone."
    );
  };
  const handleConfirmDelete = async () => {
    setDeleteLoading(true);
    try {
      await deleteGroupPost(post.id);

      setNotificationType("success");
      setNotificationAction("delete");
      setNotificationMessage("Your post has been deleted successfully!");
      setShouldRemoveAfterClose(true);
    } catch (error) {
      console.error("Error deleting post:", error);
      setNotificationType("error");
      setNotificationAction("delete");
      setNotificationMessage(
        "Failed to delete your post. Please try again later."
      );
      setShouldRemoveAfterClose(false);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCloseNotification = () => {
    setShowNotification(false);
    if (shouldRemoveAfterClose) {
      onDelete?.(post.id);
      setIsDeleted(true);
      setShouldRemoveAfterClose(false);
    }
  };

  const handleReport = () => {
    setShowDropdown(false);
    setShowReportModal(true);
  };

  const handleReportSubmit = async (reason: string, description?: string) => {
    setReportLoading(true);
    try {
      await reportGroupPost(post.id, {
        reason: reason as any,
        description,
      });
    } catch (error) {
      throw error; // Let ReportModal handle the error
    } finally {
      setReportLoading(false);
    }
  };

  const shouldTruncateContent = () => {
    return post.content.length > MAX_CONTENT_LENGTH;
  };

  // Add this helper function to get displayed content
  const getDisplayedContent = () => {
    if (!shouldTruncateContent() || isContentExpanded) {
      return post.content;
    }
    return post.content.slice(0, MAX_CONTENT_LENGTH) + "...";
  };

  const totalReactions = reactionData.counts.reduce(
    (total, count) => total + count.count,
    0
  );
  const reactionsDisplay = reactionData.reactions?.slice(0, 3) || [];
  const likesCount = totalReactions;

  // Increase view count when post comes into view
  useEffect(() => {
    if (!postRef.current || viewed) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && !viewed) {
          setViewed(true);
          increasePostGroupViewCount(post.id);
        }
      },
      { threshold: 0.5 } // phải hiện >= 50% bài viết mới tính là "xem"
    );

    observer.observe(postRef.current);

    return () => {
      if (postRef.current) observer.unobserve(postRef.current);
    };
  }, [post.id, viewed]);

  const handleMediaClick = (index: number) => {
    if (!post.media) return;

    const mediaObjects = post.media.map((item) => ({
      type: item.type as "image" | "video" | "audio" | "document",
      url: item.url,
    }));

    zoomMediaGallery(mediaObjects, index);
  };
  if (isDeleted) return null;
  console.log("Rendering GroupPostCard for post ID:", post);
  return (
    <div
      ref={postRef}
      className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg dark:shadow-xl transition-all duration-100 hover:shadow-xl dark:hover:shadow-2xl"
    >
      {/* Group Badge */}
      {showGroupBadge && (
        <div className="flex items-center space-x-2 mb-4">
          <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <Users className="w-4 h-4 text-white" />
          </div>
          <span
            onClick={() => navigate(`/group/${post.groupId}`)}
            className="text-sm font-medium text-purple-500 hover:text-purple-600 cursor-pointer"
          >
            {post.groupName}
          </span>
        </div>
      )}

      {/* Post Header */}
      <div className="flex items-center justify-between mb-4">
        <Link
          to={`/profile/${post.author}`}
          className="flex items-center space-x-3"
        >
          <Avatar src={post.avatar} name={post.author_name} size="md" />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white hover:underline">
              {post.author_name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatDate(post.time)}
            </p>
          </div>
        </Link>

        {/* More Options Dropdown */}
        {!isEditing && (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <MoreHorizontal className="w-5 h-5" />
            </button>

            {showDropdown && (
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
        )}
      </div>

      {/* Post Content */}
      {isEditing ? (
        <div className="mb-4">
          <textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="w-full p-4 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
            style={{
              minHeight:
                Math.max(120, Math.min(editContent.length * 0.8 + 80, 600)) +
                "px",
              maxHeight: "600px",
              height: "auto",
            }}
            placeholder="What's on your mind?"
            disabled={editLoading}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = "auto";
              const scrollHeight = target.scrollHeight;
              const contentLength = target.value.length;

              // Tính chiều cao dựa trên nội dung
              let newHeight;
              if (contentLength < 100) {
                newHeight = Math.max(120, scrollHeight); // Minimum 120px cho content ngắn
              } else if (contentLength < 500) {
                newHeight = Math.max(200, scrollHeight); // Medium height
              } else {
                newHeight = Math.max(300, scrollHeight); // Larger height cho content dài
              }

              target.style.height = Math.min(newHeight, 600) + "px";
            }}
            ref={(textarea) => {
              if (textarea) {
                const contentLength = editContent.length;
                let initialHeight;
                if (contentLength < 100) {
                  initialHeight = 120;
                } else if (contentLength < 500) {
                  initialHeight = 200;
                } else {
                  initialHeight = 300;
                }
                textarea.style.height = initialHeight + "px";
                textarea.style.height =
                  Math.min(
                    Math.max(initialHeight, textarea.scrollHeight),
                    600
                  ) + "px";
              }
            }}
          />
          <div className="flex items-center justify-end space-x-3 mt-4">
            <button
              onClick={handleCancelEdit}
              disabled={editLoading}
              className="px-6 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors disabled:opacity-50 flex items-center space-x-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={editLoading || !editContent.trim()}
              className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center space-x-2"
            >
              {editLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{editLoading ? "Saving..." : "Save"}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="mb-4">
          <p className="text-gray-900 dark:text-white leading-relaxed whitespace-pre-line break-words">
            {getDisplayedContent()}
          </p>
          {shouldTruncateContent() && (
            <button
              onClick={() => setIsContentExpanded(!isContentExpanded)}
              className="mt-2 text-purple-500 hover:text-purple-600 dark:text-purple-400 dark:hover:text-purple-300 font-medium text-sm transition-colors duration-200 hover:underline"
            >
              {isContentExpanded ? "See less" : "See more"}
            </button>
          )}
        </div>
      )}

      {/* Post Media - Only show when not editing */}
      {!isEditing && post.media && post.media.length > 0 && (
        <div className="mb-4 rounded-xl overflow-hidden">
          {/* 1 media item */}
          {post.media.length === 1 && (
            <div
              className="w-full bg-gray-200 rounded-xl overflow-hidden flex justify-center items-center max-h-[600px] cursor-pointer"
              onClick={() => handleMediaClick(0)}
            >
              {post.media[0].type === "image" ? (
                <img
                  src={post.media[0].url}
                  alt="Post"
                  loading="lazy"
                  className="object-contain max-h-[600px] w-auto hover:scale-105 transition-transform duration-200"
                />
              ) : (
                <video
                  src={post.media[0].url}
                  className="object-contain max-h-[600px] w-auto"
                  controls
                  preload="metadata"
                  onClick={(e) => e.stopPropagation()}
                />
              )}
            </div>
          )}

          {/* 2 media items */}
          {post.media.length === 2 && (
            <div className="grid grid-cols-2 gap-2">
              {post.media.map((mediaItem, idx) => (
                <div
                  key={idx}
                  className="w-full h-96 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => handleMediaClick(idx)}
                >
                  {mediaItem.type === "image" ? (
                    <img
                      src={mediaItem.url}
                      alt={`Post ${idx}`}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <video
                      src={mediaItem.url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 3 media items */}
          {post.media.length === 3 && (
            <div className="grid grid-cols-3 gap-2">
              <div
                className="col-span-2 w-full h-96 rounded-lg overflow-hidden cursor-pointer"
                onClick={() => handleMediaClick(0)}
              >
                {post.media[0].type === "image" ? (
                  <img
                    src={post.media[0].url}
                    alt="Post 0"
                    loading="lazy"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                  />
                ) : (
                  <video
                    src={post.media[0].url}
                    className="w-full h-full object-cover"
                    controls
                    preload="metadata"
                    onClick={(e) => e.stopPropagation()}
                  />
                )}
              </div>
              <div className="flex flex-col gap-2">
                <div
                  className="w-full h-48 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => handleMediaClick(1)}
                >
                  {post.media[1].type === "image" ? (
                    <img
                      src={post.media[1].url}
                      alt="Post 1"
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <video
                      src={post.media[1].url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </div>
                <div
                  className="w-full h-48 rounded-lg overflow-hidden cursor-pointer"
                  onClick={() => handleMediaClick(2)}
                >
                  {post.media[2].type === "image" ? (
                    <img
                      src={post.media[2].url}
                      alt="Post 2"
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <video
                      src={post.media[2].url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 4+ media items */}
          {post.media.length >= 4 && (
            <div className="grid grid-cols-2 gap-2">
              {post.media.slice(0, 4).map((mediaItem, idx) => (
                <div
                  key={idx}
                  className="relative overflow-hidden bg-gray-200 dark:bg-gray-700 cursor-pointer rounded-lg"
                  style={{ aspectRatio: "1" }}
                  onClick={() => handleMediaClick(idx)}
                >
                  {mediaItem.type === "image" ? (
                    <img
                      src={mediaItem.url}
                      alt={`Post ${idx}`}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  ) : (
                    <video
                      src={mediaItem.url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}

                  {/* Show count overlay on last item if more than 4 */}
                  {post.media.length > 4 && idx === 3 && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                      <span className="text-white text-lg font-bold">
                        +{post.media.length - 4}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reactions Summary - Only show when not editing */}
      {!isEditing && (likesCount > 0 || commentCount > 0) && (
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
            {commentCount > 0 && <span>{formatCommentText(commentCount)}</span>}
            {post.shares_count > 0 && <span>{post.shares_count} Shares</span>}
          </div>
        </div>
      )}

      {/* Post Actions - Only show when not editing */}
      {!isEditing && (
        <div className="flex items-center justify-between pt-1 border-gray-100 dark:border-gray-700">
          <div className="flex items-center space-x-6">
            <ReactionButton
              reaction={reaction}
              onChange={handleReactionChange}
            />

            <button
              onClick={onCommentClick}
              className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-blue-500 transition-all duration-200 hover:scale-105 text-sm"
            >
              <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="font-medium hidden sm:inline">Comment</span>
            </button>
            <button className="flex items-center space-x-1 sm:space-x-2 text-gray-800 dark:text-gray-400 hover:text-green-500 transition-all duration-200 hover:scale-105 text-sm">
              <Share2 className="w-5 h-5" />
              <span className="font-medium hidden sm:inline">Share</span>
            </button>
          </div>
          <div className="flex items-center space-x-2 text-gray-400">
            <Eye className="w-4 h-4" />
            <span className="text-xs sm:text-sm">{post.viewCount || 0}</span>
          </div>
        </div>
      )}

      {/* Report Modal */}
      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onConfirm={handleReportSubmit}
        loading={reportLoading}
        postAuthor={post.author_name}
      />

      {/* Notification Modal */}
      <UpdateDeletePostModal
        isOpen={showNotification}
        onClose={handleCloseNotification}
        onConfirm={
          notificationType === "confirm" ? handleConfirmDelete : undefined
        }
        type={notificationType}
        action={notificationAction}
        message={notificationMessage}
        loading={deleteLoading}
        confirmButtonText="Delete"
        cancelButtonText="Cancel"
      />
    </div>
  );
};

export default GroupPostCard;
