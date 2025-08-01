import React, { useState } from "react";
import {
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Flag,
  Edit3,
  Trash2,
  MoreHorizontal,
} from "lucide-react";


// Type cho bài viết
// Type cho bài viết
type Post = {
  id: number;
  author: string;
  content: string;
  images?: string[]; // Khi merge BE, đổi sang mảng ảnh
  time: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  isReported: boolean;
  isUnderReview: boolean;
};

const ReportedAndReviewPosts: React.FC = () => {
  // TODO: Khi merge BE, truyền danh sách post từ BE vào props hoặc context
  // Dữ liệu cứng cho post bị report và kiểm duyệt
  // TODO: Khi merge BE, truyền danh sách post từ BE vào props hoặc context
  // Dữ liệu cứng cho post bị report và kiểm duyệt (images là mảng)
  const posts: Post[] = [
    {
      id: 101,
      author: "Alex Johnson",
      content: "I think this content violates some community guidelines...",
      images: [
        "https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=400",
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400",
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400",
        "https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=400",
      ],
      time: "4 hours ago",
      likes: 5,
      comments: 2,
      shares: 0,
      views: 42,
      isReported: true,
      isUnderReview: false,
    },
    {
      id: 103,
      author: "Maria Garcia",
      content:
        "This post contains hate speech and was flagged by multiple users.",
      images: [
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400",
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400",
      ],
      time: "2 hours ago",
      likes: 2,
      comments: 0,
      shares: 0,
      views: 20,
      isReported: true,
      isUnderReview: false,
    },
    {
      id: 104,
      author: "John Smith",
      content: "Spam post detected. Please check and take action.",
      images: [
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400",
      ],
      time: "10 minutes ago",
      likes: 0,
      comments: 0,
      shares: 0,
      views: 12,
      isReported: true,
      isUnderReview: false,
    },
    {
      id: 102,
      author: "Jane Doe",
      content: "This is spam content. Please take it down!",
      images: [
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400",
        "https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=400",
      ],
      time: "1 day ago",
      likes: 3,
      comments: 1,
      shares: 0,
      views: 18,
      isReported: false,
      isUnderReview: true,
    },
    {
      id: 105,
      author: "Emily Davis",
      content: "This post is under review for possible copyright violation.",
      images: [
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400",
      ],
      time: "3 hours ago",
      likes: 1,
      comments: 0,
      shares: 0,
      views: 8,
      isReported: false,
      isUnderReview: true,
    },
    {
      id: 106,
      author: "David Wilson",
      content: "This post is being checked for inappropriate images.",
      images: [
        "https://images.pexels.com/photos/91227/pexels-photo-91227.jpeg?auto=compress&cs=tinysrgb&w=400",
      ],
      time: "5 hours ago",
      likes: 0,
      comments: 0,
      shares: 0,
      views: 5,
      isReported: false,
      isUnderReview: true,
    },
  ];

  const [banMenuPostId, setBanMenuPostId] = useState<number | null>(null);

  const handleResolveReport = (postId: number) => {
    console.log("Resolved report for post:", postId);
  };

  const handleDeletePost = (postId: number) => {
    console.log("Deleted post:", postId);
  };

  const handleBan = (type: "permanent" | "3days", userName: string) => {
    console.log(
      `User "${userName}" has been banned ${
        type === "permanent" ? "permanently" : "for 3 days"
      }`
    );
    setBanMenuPostId(null);
  };

  const toggleBanMenu = (postId: number) => {
    setBanMenuPostId((prev) => (prev === postId ? null : postId));
  };

  return (
    <div className="space-y-4">
      {/* TODO: Khi merge BE, truyền danh sách post bị report và kiểm duyệt từ BE */}
      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
        Reported Posts ({posts.filter((post) => post.isReported).length})
      </h3>
      <div className="grid grid-cols-1 gap-4">
        {posts
          .filter((post) => post.isReported && !post.isUnderReview)
          .map((post) => (
            <div
              key={post.id}
              className="relative bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl p-4 shadow-sm min-h-[400px]"
            >
              {/* ...existing code cho từng post... */}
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
                      <Flag className="w-4 h-4 text-red-500" />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {post.time}
                    </p>
                  </div>
                </div>
                <div className="relative">
                  <button
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    onClick={() => toggleBanMenu(post.id)}
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                  {/* Ban Menu */}
                  {banMenuPostId === post.id && (
                    <div className="absolute right-0 z-10 mt-2 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-md shadow-lg">
                      <button
                        onClick={() => handleBan("3days", post.author)}
                        className="block w-full px-4 py-2 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        3 day ban
                      </button>
                      <button
                        onClick={() => handleBan("permanent", post.author)}
                        className="block w-full px-4 py-2 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        Permanent ban
                      </button>
                    </div>
                  )}
                </div>
              </div>
              {/* Alert */}
              <div className="mb-3 p-3 bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Flag className="w-4 h-4 text-red-500" />
                  <span className="text-sm font-medium text-red-600 dark:text-red-400">
                    This post has been reported and is under review.
                  </span>
                </div>
              </div>
              {/* Content */}
              <p className="text-gray-900 dark:text-white text-sm mb-3 leading-relaxed">
                {post.content}
              </p>
              {/* Hình ảnh: tự động layout/phóng to */}
              {post.images &&
                post.images.length > 0 &&
                (post.images.length === 1 ? (
                  <div className="mb-3 rounded-lg overflow-hidden">
                    <img
                      src={post.images[0]}
                      alt="Post image"
                      className="w-full h-64 object-cover rounded-md"
                    />
                  </div>
                ) : (
                  <div className="mb-3 grid grid-cols-2 grid-rows-2 gap-2 rounded-lg overflow-hidden">
                    {post.images.slice(0, 4).map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`Post image ${idx + 1}`}
                        className="w-full h-28 object-cover rounded-md"
                      />
                    ))}
                  </div>
                ))}
              {/* Stats */}
              <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center space-x-1">
                    <Heart className="w-3 h-3" />
                    <span>{post.likes}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MessageCircle className="w-3 h-3" />
                    <span>{post.comments}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Share2 className="w-3 h-3" />
                    <span>{post.shares}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Eye className="w-3 h-3" />
                    <span>{post.views}</span>
                  </span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Post ID: #{post.id}
                </div>
              </div>
              {/* Actions */}
              <div className="mt-4 flex justify-end space-x-2">
                <button
                  onClick={() => handleResolveReport(post.id)}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg text-sm font-medium rounded-lg"
                >
                  Approve
                </button>
                <button
                  onClick={() => handleDeletePost(post.id)}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default ReportedAndReviewPosts;
