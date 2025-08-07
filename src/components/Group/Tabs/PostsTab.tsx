import React from "react";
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
  onRefreshPosts?: () => Promise<void>; // Callback to refresh posts
}

const PostsTab: React.FC<PostsTabProps> = ({
  posts,
  onCommentClick,
  loading = false,
  currentUser,
  groupName = "group",
  onRefreshPosts
}) => {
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
        onRefreshPosts={onRefreshPosts} // Pass the callback to refresh posts
      />

      {/* Group Posts using GroupPostCard */}
      {posts.length > 0 ? (
        posts.map((post) => (
          <GroupPostCard
            key={post.id || post._id}
            post={post}
            onCommentClick={() => onCommentClick(post)}
            showGroupBadge={false}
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
