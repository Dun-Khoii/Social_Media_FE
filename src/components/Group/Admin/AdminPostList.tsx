import React, { useState, useEffect } from "react";
import {
  Edit3,
  Trash2,
  Eye,
  Heart,
  MessageCircle,
  Newspaper,
  Share2,
  MoreHorizontal,
  Pin,
  Flag,
  Check,
  Loader2,
  X,
} from "lucide-react";
import {
  getPendingPostsInGroup,
  approvePost,
  rejectPost,
  pinPost,
  banUser,
  type GroupPost,
} from "../../../api/groupPosts";

interface AdminPostListProps {
  groupId: string;
  onPostsChange?: () => void; // Add this prop
}

const AdminPostList: React.FC<AdminPostListProps> = ({
  groupId,
  onPostsChange,
}) => {
  const [posts, setPosts] = useState<GroupPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banMenuPostId, setBanMenuPostId] = useState<string | null>(null);
  const [processingPostId, setProcessingPostId] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggleExpand = (id: string) =>
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  // Fetch posts từ API
  const fetchPosts = async () => {
    try {
      setLoading(true);
      const data = await getPendingPostsInGroup(groupId);
      setPosts(data);
      setError(null);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch posts");
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [groupId]);

  // Format thời gian
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    return `${diffInDays} days ago`;
  };

  const handleEdit = (postId: string) => {
    console.log("Chỉnh sửa bài viết:", postId);
    // TODO: Implement edit functionality
  };

  const handleApprove = async (postId: string) => {
    try {
      setProcessingPostId(postId);
      await approvePost(groupId, postId);
      // Remove post from pending list after approval
      setPosts(posts.filter((post) => post._id !== postId));
      // Call parent callback to refresh counts
      onPostsChange?.();
    } catch (err: any) {
      console.error("Error approving post:", err);
      alert(err.response?.data?.message || "Failed to approve post");
    } finally {
      setProcessingPostId(null);
    }
  };

  const handleReject = async (
    postId: string,
    markAsViolation: boolean = false
  ) => {
    try {
      setProcessingPostId(postId);
      await rejectPost(groupId, postId, markAsViolation);
      // Remove post from list after rejection
      setPosts(posts.filter((post) => post._id !== postId));
      // Call parent callback to refresh counts
      onPostsChange?.();
    } catch (err: any) {
      console.error("Error rejecting post:", err);
      alert(err.response?.data?.message || "Failed to reject post");
    } finally {
      setProcessingPostId(null);
    }
  };

  const handlePin = async (postId: string) => {
    try {
      await pinPost(groupId, postId);
      console.log("Ghim bài viết:", postId);
      // TODO: Update post pin status in local state
    } catch (err: any) {
      console.error("Error pinning post:", err);
      alert(err.response?.data?.message || "Failed to pin post");
    }
  };

  const handleBan = async (
    type: "permanent" | "3days",
    userId: string,
    username: string
  ) => {
    try {
      await banUser(groupId, userId, type);
      console.log(
        `Người dùng "${username}" đã bị ban ${
          type === "permanent" ? "vĩnh viễn" : "3 ngày"
        }`
      );
      setBanMenuPostId(null);
    } catch (err: any) {
      console.error("Error banning user:", err);
      alert(err.response?.data?.message || "Failed to ban user");
    }
  };

  const toggleBanMenu = (postId: string) => {
    setBanMenuPostId((prev) => (prev === postId ? null : postId));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-8 h-8 animate-spin text-purple-500" />
        <span className="ml-2 text-gray-600 dark:text-gray-400">
          Loading posts...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl p-4">
        <p className="text-red-600 dark:text-red-400">{error}</p>
        <button
          onClick={fetchPosts}
          className="mt-2 text-sm text-red-600 dark:text-red-400 hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Pending Posts ({posts.length})
        </h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={fetchPosts}
            className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
          >
            Refresh
          </button>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center border border-gray-200 dark:border-gray-700">
          <Newspaper className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400">
            No pending posts to review
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post._id}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700"
            >
              {/* Post Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {post.user_id.username.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {post.user_id.username}
                      </h4>
                      <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 text-xs rounded-full">
                        {post.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {formatTime(post.created_at)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-1 relative">
                  <button
                    onClick={() => handlePin(post._id)}
                    className="p-2 text-gray-400 hover:text-purple-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Pin post"
                  >
                    <Pin className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(post._id)}
                    className="p-2 text-gray-400 hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Edit post"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    onClick={() => toggleBanMenu(post._id)}
                    title="More actions"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>

                  {/* Menu ban */}
                  {banMenuPostId === post._id && (
                    <div className="absolute right-0 top-10 z-10 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg">
                      <button
                        onClick={() =>
                          handleBan(
                            "3days",
                            post.user_id._id,
                            post.user_id.username
                          )
                        }
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        Ban for 3 days
                      </button>
                      <button
                        onClick={() =>
                          handleBan(
                            "permanent",
                            post.user_id._id,
                            post.user_id.username
                          )
                        }
                        className="block w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        Permanently ban
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Post Content */}
              {/* Post Content */}
              <div className="text-gray-900 dark:text-white text-sm mb-3 leading-relaxed">
                <p
                  className="whitespace-pre-wrap"
                  style={
                    !expanded[post._id] &&
                    post.content &&
                    post.content.length > 0
                      ? {
                          display: "-webkit-box",
                          WebkitLineClamp: 4 as unknown as number, // TS ok
                          WebkitBoxOrient: "vertical" as any,
                          overflow: "hidden",
                        }
                      : undefined
                  }
                >
                  {post.content}
                </p>

                {post.content && post.content.length > 0 && (
                  <button
                    onClick={() => toggleExpand(post._id)}
                    className="text-purple-500 hover:text-purple-600 text-sm font-medium mt-1"
                  >
                    {expanded[post._id] ? "Thu gọn" : "Xem thêm"}
                  </button>
                )}
              </div>

              {/* Post Media*/}
              {post.media && post.media.length > 0 && (
                <div className="mb-4 rounded-xl overflow-hidden">
                  {post.media.length === 1 ? (
                    // 1 media
                    <div
                      className="relative bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden flex items-center justify-center"
                      style={{ maxHeight: 480 }}
                    >
                      {post.media[0].type === "image" ? (
                        <img
                          src={post.media[0].url}
                          alt="Post content"
                          className="object-contain max-h-[480px] w-auto"
                          loading="lazy"
                          onError={(e) => {
                            console.error(
                              "Image failed to load:",
                              post.media[0].url
                            );
                            (
                              e.currentTarget as HTMLImageElement
                            ).style.display = "none";
                          }}
                        />
                      ) : (
                        <video
                          src={post.media[0].url}
                          controls
                          preload="metadata"
                          className="object-contain max-h-[480px] w-auto"
                          onError={() =>
                            console.error(
                              "Video failed to load:",
                              post.media[0].url
                            )
                          }
                        />
                      )}
                    </div>
                  ) : (
                    // >=2 media
                    <div className="grid grid-cols-2 gap-2">
                      {post.media.slice(0, 4).map((media, index) => (
                        <div
                          key={index}
                          className={`relative bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden flex items-center justify-center ${
                            post.media.length === 3 && index === 0
                              ? "row-span-2 h-56 sm:h-64"
                              : "h-40 sm:h-48"
                          }`}
                        >
                          {media.type === "image" ? (
                            <img
                              src={media.url}
                              alt={`Post content ${index + 1}`}
                              className="max-h-full max-w-full object-contain"
                              loading="lazy"
                              onError={(e) => {
                                console.error(
                                  "Image failed to load:",
                                  media.url
                                );
                                (
                                  e.currentTarget as HTMLImageElement
                                ).style.display = "none";
                              }}
                            />
                          ) : (
                            <video
                              src={media.url}
                              controls
                              preload="metadata"
                              className="max-h-full max-w-full object-contain"
                              onError={() =>
                                console.error(
                                  "Video failed to load:",
                                  media.url
                                )
                              }
                            />
                          )}

                          {/* Count overlay */}
                          {post.media.length > 4 && index === 3 && (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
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

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2">
                <button
                  onClick={() => handleApprove(post._id)}
                  disabled={processingPostId === post._id}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white text-sm font-medium rounded-lg flex items-center gap-2 disabled:opacity-50 hover:shadow-lg transition-all duration-200"
                >
                  {processingPostId === post._id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4" />
                  )}
                  Approve
                </button>
                <button
                  onClick={() => handleReject(post._id, false)}
                  disabled={processingPostId === post._id}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg flex items-center gap-2 disabled:opacity-50 transition-all duration-200"
                >
                  {processingPostId === post._id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                  Reject
                </button>
                <button
                  onClick={() => handleReject(post._id, true)}
                  disabled={processingPostId === post._id}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg flex items-center gap-2 disabled:opacity-50 transition-all duration-200"
                >
                  {processingPostId === post._id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Flag className="w-4 h-4" />
                  )}
                  Reject & Mark Violation
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminPostList;
