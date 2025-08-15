// components/Group/GroupPostCard.tsx
import React, { useEffect, useState } from "react";
import {
  Users,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  MoreHorizontal,
} from "lucide-react";
import Avatar from "../Avatar";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ReactionButton } from "../Reactions";
import {
  getUserReactionsForGroupPosts,
  reactToGroupPost,
  removeGroupPostReaction,
} from "../../api/groupPosts";

type GroupPost = {
  id: string;
  groupName: string;
  groupId: string;
  author: string;
  author_name: string;
  avatar: string;
  content: string;
  media?: Array<{
    url: string;
    type: "image" | "video";
  }>;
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
}

const GroupPostCard: React.FC<GroupPostCardProps> = ({
  post,
  onCommentClick,
  showGroupBadge = true,
}) => {
  const navigate = useNavigate();
  const [reaction, setReaction] = useState<string>("");
  const [commentCount, setCommentCount] = useState<number>(
    post.comments_count || 0
  );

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
        console.log("User reaction for group post:", res.data);
        setReaction(res.data.reactions[post.id] || "");
      } catch (error) {
        console.error("Error getting group post reaction:", error);
      }
    };
    getReaction();
  }, [post.id]);

  // Handle reaction change
  const handleReactionChange = async (newReaction: string | null) => {
    const previousReaction = reaction;

    try {
      if (newReaction === null || newReaction === reaction) {
        setReaction("");
        await removeGroupPostReaction(post.id);
      } else {
        setReaction(newReaction);
        await reactToGroupPost({
          postgr_id: post.id,
          reaction_type: newReaction as
            | "like"
            | "love"
            | "haha"
            | "wow"
            | "sad"
            | "angry",
        });
      }
    } catch (error) {
      console.error("Error updating group post reaction:", error);
      // Revert reaction on error
      setReaction(previousReaction);
    }
  };

  // Count reactions
  const likesCount =
    post.reactions?.filter((r) => r.type === "like").length || 0;
  const reactionsDisplay = post.reactions?.slice(0, 3) || [];

  // Render media item (image or video)
  const renderMediaItem = (mediaItem: any, index: number) => {
    const { url, type, filename } = mediaItem;

    return (
      <motion.div
        key={index}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: index * 0.1 }}
        whileHover={{ scale: 1.02 }}
        className={`relative overflow-hidden bg-gray-200 dark:bg-gray-700 ${
          post.media!.length === 3 && index === 0 ? "col-span-2" : ""
        } ${index >= 4 ? "hidden" : ""}`}
        style={{
          aspectRatio: post.media!.length === 1 ? "16/10" : "1",
        }}
      >
        {type === "image" ? (
          <img
            src={url}
            alt="Post content"
            className="w-full h-full object-cover cursor-pointer hover:scale-105 transition-transform duration-200"
          />
        ) : type === "video" ? (
          <video
            src={url}
            className="w-full h-full object-cover cursor-pointer"
            controls
            preload="metadata"
          />
        ) : (
          // Fallback for other file types
          <div className="w-full h-full flex items-center justify-center bg-gray-300 dark:bg-gray-600">
            <span className="text-gray-600 dark:text-gray-400 text-sm">
              {filename || "File"}
            </span>
          </div>
        )}

        {/* Show count for multiple media items */}
        {post.media!.length > 4 && index === 3 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-lg font-bold">
              +{post.media!.length - 4}
            </span>
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-lg dark:shadow-xl transition-all duration-100 hover:shadow-xl dark:hover:shadow-2xl">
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
        <div className="flex items-center space-x-3">
          <Avatar src={post.avatar} name={post.author_name} size="md" />
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              {post.author_name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {post.time}
            </p>
          </div>
        </div>
        <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Post Content */}
      <p className="text-gray-900 dark:text-white mb-4 leading-relaxed whitespace-pre-line break-words">
        {post.content}
      </p>

      {/* Post Media (Images/Videos) */}
      {post.media && post.media.length > 0 && (
        <div className="mb-4 rounded-xl overflow-hidden">
          {/* 1 media item */}
          {post.media.length === 1 && (
            <div className="w-full bg-gray-200 rounded-xl overflow-hidden flex justify-center items-center max-h-[600px]">
              {post.media[0].type === "image" ? (
                <img
                  src={post.media[0].url}
                  alt="Post"
                  className="object-contain max-h-[600px] w-auto"
                />
              ) : (
                <video
                  src={post.media[0].url}
                  className="object-contain max-h-[600px] w-auto"
                  controls
                  preload="metadata"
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
                  className="w-full h-96 rounded-lg overflow-hidden"
                >
                  {mediaItem.type === "image" ? (
                    <img
                      src={mediaItem.url}
                      alt={`Post ${idx}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={mediaItem.url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
                    />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 3 media items */}
          {post.media.length === 3 && (
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 w-full h-96 rounded-lg overflow-hidden">
                {post.media[0].type === "image" ? (
                  <img
                    src={post.media[0].url}
                    alt="Post 0"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <video
                    src={post.media[0].url}
                    className="w-full h-full object-cover"
                    controls
                    preload="metadata"
                  />
                )}
              </div>
              <div className="flex flex-col gap-2">
                <div className="w-full h-48 rounded-lg overflow-hidden">
                  {post.media[1].type === "image" ? (
                    <img
                      src={post.media[1].url}
                      alt="Post 1"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={post.media[1].url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
                    />
                  )}
                </div>
                <div className="w-full h-48 rounded-lg overflow-hidden">
                  {post.media[2].type === "image" ? (
                    <img
                      src={post.media[2].url}
                      alt="Post 2"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={post.media[2].url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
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
                  className="relative w-full h-64 rounded-lg overflow-hidden"
                >
                  {mediaItem.type === "image" ? (
                    <img
                      src={mediaItem.url}
                      alt={`Post ${idx}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <video
                      src={mediaItem.url}
                      className="w-full h-full object-cover"
                      controls
                      preload="metadata"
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

      {/* Reactions Summary*/}
      {(likesCount > 0 || post.comments_count > 0) && (
        <div className="flex items-center justify-between pb-1 border-b border-gray-100 dark:border-gray-700">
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
            {commentCount > 0 && <span>{formatCommentText(commentCount)}</span>}
            {post.shares_count > 0 && <span>{post.shares_count} Shares</span>}
          </div>
        </div>
      )}

      {/* Post Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center space-x-6">
          <ReactionButton reaction={reaction} onChange={handleReactionChange} />

          <button
            onClick={onCommentClick}
            className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-all duration-200 hover:scale-105"
          >
            <MessageCircle className="w-5 h-5" />
            <span className="font-medium">Comment</span>
          </button>
          <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-all duration-200 hover:scale-105">
            <Share2 className="w-5 h-5" />
            <span className="font-medium">{post.shares}</span>
          </button>
        </div>
        <div className="flex items-center space-x-2 text-gray-400">
          <Eye className="w-4 h-4" />
          <span className="text-sm">{(likesCount * 3).toLocaleString()}</span>
        </div>
      </div>
    </div>
  );
};

export default GroupPostCard;
