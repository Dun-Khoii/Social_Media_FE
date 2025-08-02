import React, { useState } from "react";
import {
  Edit3,
  Trash2,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Pin,
  Flag,
  Check,
} from "lucide-react";

// MERGE BE: Thay thế mảng posts tĩnh bằng dữ liệu từ API backend
const AdminPostList: React.FC = () => {
  const posts = [
    {
      id: 1,
      author: "Sarah Chen",
      content:
        "Welcome to our UX Designers Community! Please introduce yourself and share what brings you here.",
      image:
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400",
      time: "2 days ago",
      likes: 45,
      comments: 12,
      shares: 8,
      views: 234,
      isPinned: true,
      isReported: false,
    },
    {
      id: 2,
      author: "Mike Rodriguez",
      content:
        "Quick question for the community: What are your go-to tools for creating user journey maps?",
      time: "5 hours ago",
      likes: 23,
      comments: 18,
      shares: 3,
      views: 156,
      isPinned: false,
    },
    {
      id: 3,
      author: "Emily Davis",
      content:
        "Just finished a comprehensive user research study. The insights about user behavior patterns were fascinating!",
      image:
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400",
      time: "1 day ago",
      likes: 67,
      comments: 24,
      shares: 15,
      views: 345,
      isPinned: false,
    },
    {
      id: 4,
      author: "David Wilson",
      content:
        "Sharing some resources for beginner UX designers. Hope this helps!",
      time: "3 days ago",
      likes: 89,
      comments: 34,
      shares: 22,
      views: 567,
      isPinned: false,
    },
  ];

  // MERGE BE: Thực hiện các chức năng chỉnh sửa, xóa, ghim, duyệt, ban với API backend
  const handleEdit = (postId: number) => {
    // TODO: Gọi API backend để chỉnh sửa bài viết
    console.log("Chỉnh sửa bài viết:", postId);
  };

  const handleRemove = (postId: number) => {
    // TODO: Gọi API backend để xóa bài viết
    console.log("Xóa bài viết:", postId);
  };

  const handlePin = (postId: number) => {
    // TODO: Gọi API backend để ghim/hủy ghim bài viết
    console.log("Ghim bài viết:", postId);
  };

  const handleApprove = (postId: number) => {
    // TODO: Gọi API backend để duyệt bài viết
    console.log("Duyệt bài viết:", postId);
  };

  const handleDelete = (postId: number) => {
    // TODO: Gọi API backend để xóa bài viết
    console.log("Xóa bài viết:", postId);
  };

  const [banMenuPostId, setBanMenuPostId] = useState<number | null>(null);

  const handleBan = (type: "permanent" | "3days", userName: string) => {
    // TODO: Gọi API backend để ban user
    console.log(
      `Người dùng "${userName}" đã bị ban ${
        type === "permanent" ? "vĩnh viễn" : "3 ngày"
      }`
    );
    setBanMenuPostId(null);
  };

  const toggleBanMenu = (postId: number) => {
    setBanMenuPostId((prev) => (prev === postId ? null : postId));
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Group Posts ({posts.length})
        </h3>
        <div className="flex items-center space-x-2">
          <select className="px-3 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm">
            <option>All Posts</option>
            <option>Pinned Posts</option>
            <option>Recent Posts</option>
          </select>
        </div>
      </div>

      {/* Posts List */}
      <div className="space-y-4">
        {posts.map((post) => (
          <div
            key={post.id}
            className={`bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border transition-all duration-200 ${
              post.isReported
                ? "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/10"
                : "border-gray-200 dark:border-gray-700"
            }`}
          >
            {/* Post Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img
                  src="./asset/image.png"
                  alt={post.author}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                      {post.author}
                    </h4>
                    {post.isPinned && (
                      <Pin className="w-4 h-4 text-purple-500" />
                    )}
                    {post.isReported && (
                      <Flag className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {post.time}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-1 relative">
                <button
                  onClick={() => handlePin(post.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    post.isPinned
                      ? "text-purple-500 bg-purple-100 dark:bg-purple-900/20"
                      : "text-gray-400 hover:text-purple-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                  title={post.isPinned ? "Unpin post" : "Pin post"}
                >
                  <Pin className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleEdit(post.id)}
                  className="p-2 text-gray-400 hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  title="Edit post"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  onClick={() => toggleBanMenu(post.id)}
                  title="Ban user"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
                {/* Menu ban */}
                {banMenuPostId === post.id && (
                  <div className="absolute right-0 z-10 mt-2 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg">
                    <button
                      onClick={() => handleBan("3days", post.author)}
                      className="block w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Ban for 3 days
                    </button>
                    <button
                      onClick={() => handleBan("permanent", post.author)}
                      className="block w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Permanently ban
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Report Alert */}
            {/* ...xóa UI báo cáo... */}

            {/* Post Content */}
            <p className="text-gray-900 dark:text-white text-sm mb-3 leading-relaxed">
              {post.content}
            </p>

            {/* Post Image */}
            {post.image && (
              <div className="mb-3 rounded-lg overflow-hidden">
                <img
                  src={post.image}
                  alt="Post content"
                  className="w-full h-auto object-cover"
                />
              </div>
            )}
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => handleApprove(post.id)}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-lg flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Approve
              </button>
              <button
                onClick={() => handleRemove(post.id)}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminPostList;
