import React, { useEffect, useState } from "react";
import PostCreator from "./PostCreator";
import Post from "./Post";
import Stories from "./Stories";
import { useApp } from "../contexts/AppContext";
import { Post as PostType } from "../api/types";
import { getAllPosts } from "../api";
import CommentPopup from "./CommentPopup";
import ResharedPost from "./ResharedPost";
import { MediaZoomModal } from "./Ads/MediaZoomModal";

const MainFeed: React.FC = () => {
  const {
    setSelectedPost,
    setShowCommentPopup,
    selectedPost,
    showCommentPopup,
    loading,
    setLoading,
    showMediaGallery,
    setShowMediaGallery,
    mediaGallery,
    currentMediaIndex,
    setCurrentMediaIndex,
  } = useApp();

  const handleCommentClick = (post: PostType) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
  };

  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const res = await getAllPosts();
        setPosts(res.data);
      } catch (err) {
        console.error("Lỗi lấy bài viết:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Media gallery navigation handlers
  const handleNextMedia = () => {
    setCurrentMediaIndex((prev) =>
      prev < mediaGallery.length - 1 ? prev + 1 : 0
    );
  };

  const handlePrevMedia = () => {
    setCurrentMediaIndex((prev) =>
      prev > 0 ? prev - 1 : mediaGallery.length - 1
    );
  };

  const handleCloseMediaGallery = () => {
    setShowMediaGallery(false);
  };

  if (loading && posts.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 min-h-screen">
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
            <p className="text-gray-600 dark:text-gray-400">
              Đang tải bài viết...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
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
        <div className="space-y-4 sm:space-y-6">
          {posts.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-gray-400 dark:text-gray-500 text-lg mb-4">
                📝
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-2">
                No posts available
              </p>
              <p className="text-gray-500 dark:text-gray-500 text-sm">
                Please create your first post!
              </p>
            </div>
          ) : (
            posts.map((post: PostType) =>
              post.isReshared ? (
                <ResharedPost
                  key={post._id}
                  post={post}
                  onCommentClick={() => handleCommentClick(post)}
                />
              ) : (
                <Post
                  key={post._id}
                  post={post}
                  onCommentClick={() => handleCommentClick(post)}
                />
              )
            )
          )}
        </div>
      </div>

      {/* Media Gallery Modal */}
      {showMediaGallery && mediaGallery.length > 0 && (
        <div
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
          onClick={handleCloseMediaGallery}
        >
          <MediaZoomModal
            media={mediaGallery[currentMediaIndex]}
            onClose={handleCloseMediaGallery}
            showNavigation={mediaGallery.length > 1}
            currentIndex={currentMediaIndex}
            totalCount={mediaGallery.length}
            onNext={handleNextMedia}
            onPrev={handlePrevMedia}
          />
        </div>
      )}
    </>
  );
};

export default MainFeed;
