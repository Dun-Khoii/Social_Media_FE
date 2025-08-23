import React, { useEffect } from "react";
import GroupPostCard from "../GroupPostCard";
import GroupPostCreator from "../GroupPostCreator";

interface PostsTabProps {
  posts: any[];
  onCommentClick: (post: any) => void;
  loading?: boolean;
  currentUser?: {
    avatar_url?: string;
    username?: string;
    fullName?: string;
  };
  groupName?: string;
  onRefreshPosts?: () => Promise<void>; // Callback để load lại posts từ BE
  onPostDeleted?: (postId: string) => void; // Callback khi xóa post
}

const PostsTab: React.FC<PostsTabProps> = ({
  posts,
  onCommentClick,
  loading = false,
  currentUser,
  groupName = "group",
  onRefreshPosts,
  onPostDeleted,
}) => {
  // ✅ Khi tab mount -> luôn refresh posts từ BE
  useEffect(() => {
    if (onRefreshPosts) {
      onRefreshPosts();
    }
  }, [onRefreshPosts]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-2xl mb-4"></div>
          <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-2xl mb-4"></div>
          <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Post Creator */}
      <GroupPostCreator
        currentUser={currentUser}
        loading={loading}
        groupName={groupName}
        onRefreshPosts={onRefreshPosts} // tạo post mới thì refresh list
      />

      {/* Group Posts using GroupPostCard */}
      {posts.length > 0 ? (
        posts.map((post) => (
          <GroupPostCard
            key={post.id || post._id}
            post={post}
            onCommentClick={() => onCommentClick(post)}
            showGroupBadge={false}
            // ✅ khi xóa post -> update state ngay
            onDelete={onPostDeleted}
          />
        ))
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-500 dark:text-gray-400">
            No posts yet. Be the first to share something!
          </p>
        </div>
      )}
    </div>
  );
};

export default PostsTab;
