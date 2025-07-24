import React, { useState } from "react";
import PostCreator from "./PostCreator";
import Post from "./Post";
import Stories from "./Stories";
import { useApp } from "../contexts/AppContext";

const MainFeed: React.FC = () => {
  const { posts, setSelectedPost, setShowCommentPopup, setShowSharePopup } = useApp();

  const handleCommentClick = (post: any) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
    
  };

  return (
    <div className="max-w-3xl mx-auto p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 min-h-screen">
      {/* Stories Section */}
      <div className="bg-gray-100 dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[0px_8px_16px_rgba(0,0,0,0.2),-6px_-6px_12px_rgba(255,255,255,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgba(255,255,255,0.02)] transition-all duration-300">
        <Stories />
      </div>

      {/* Post creator */}
      <div className="dark:shadow-rgba(0, 0, 0, 0.12) transition-all duration-300">
        <PostCreator />
      </div>

      {/* Posts */}
      <div className="space-y-4 sm:space-y-6  ">
        {posts.map((post) => (
          <Post
            key={post.id}
            post={post}
            onCommentClick={() => handleCommentClick(post)}
            onShareClick={() => {
              setSelectedPost(post);
              // Assuming there's a function to show the share popup
              setShowSharePopup(true);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default MainFeed;
