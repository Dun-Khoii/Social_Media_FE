import React, { useCallback, useEffect, useState } from "react";
import PostCreator from "./PostCreator";
import Post from "./Post";
import Stories from "./Stories";
import { useApp } from "../contexts/AppContext";
import { Post as PostType } from "../api/types";
import { getAllPosts, getPostById } from "../api";
import { useInfinityScroll } from "../hooks/useInfinityScroll";
import { useParams } from "react-router-dom";

const MainFeed: React.FC = () => {
  const { setSelectedPost, setShowCommentPopup, setLoading } = useApp();
  // const [posts, setPosts] = useState([]);
  const { postId } = useParams<{ postId?: string }>();
  const handleCommentClick = (post: PostType) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
  };
  useEffect(() => {
    const fetchPost = async (postId: string) => {
      const res = await getPostById(postId);
      if (res.status === 200) {
        console.log(res.data);
        setSelectedPost(res.data);
        setShowCommentPopup(true);
      }
    };
    if (postId) {
      fetchPost(postId);
    } else {
      setSelectedPost(null);
      setShowCommentPopup(false);
    }
  }, [postId]);

  const {
    data: posts,
    loading,
    hasMore,
    error,
    loadMore,
    refresh,
    setData,
  } = useInfinityScroll<PostType>({
    fetchFunction: async (page, limit) => {
      const res = await getAllPosts(page, limit); // bạn cần sửa getAllPosts nhận page + limit
      return {
        posts: res.data.posts,
        total: res.data.total,
        page,
        limit,
      };
    },
    limit: 5,
  });
  // IntersectionObserver để load thêm khi cuộn đến cuối
  const observer = React.useRef<IntersectionObserver | null>(null);
  const lastPostRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (loading) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMore();
        }
      });

      if (node) observer.current.observe(node);
    },
    [loading, hasMore, loadMore]
  );
  const handleDelete = (postId: string) => {
    setData((prev) => prev.filter((post) => post._id !== postId));
  };
  const handlePostCreated = (newPost: PostType) => {
    setData((prev) => [newPost, ...prev]);
  };
  return (
    <div className="max-w-3xl mx-auto p-3 sm:p-4 lg:p-6 space-y-4 sm:space-y-6 min-h-screen">
      {/* Stories Section */}
      <div className="bg-gray-100 dark:bg-gray-800 rounded-3xl px-2 py-0 sm:px-6 sm:py-4 shadow transition-all duration-300">
        <Stories />
      </div>

      {/* Post creator */}
      <div className="dark:shadow transition-all duration-300">
        <PostCreator />
      </div>

      {/* Posts */}
      <div className="space-y-4 sm:space-y-6">
        {loading && posts.length === 0 && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
              <p className="text-gray-600 dark:text-gray-400">
                Loading posts...
              </p>
            </div>
          </div>
        )}

        {!loading && posts.length === 0 && (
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
        )}

        {posts.map((post: PostType, index) => {
          if (index === posts.length - 1) {
            return (
              <div ref={lastPostRef} key={post._id}>
                <Post
                  post={post}
                  onCommentClick={() => handleCommentClick(post)}
                  onPostDeleted={handleDelete}
                />
              </div>
            );
          } else {
            return (
              <Post
                key={post._id}
                post={post}
                onCommentClick={() => handleCommentClick(post)}
                onPostDeleted={handleDelete}
              />
            );
          }
        })}

        {loading && posts.length > 0 && (
          <p className="text-center text-gray-500">Loading more...</p>
        )}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {!hasMore && posts.length > 0 && (
          <p className="text-center text-gray-500">No more posts</p>
        )}
      </div>
    </div>
  );
};

export default MainFeed;
