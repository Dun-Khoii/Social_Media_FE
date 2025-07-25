import { useState, useEffect } from "react";
import { Post, User, Comment } from "../api/types";
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  CreatePostData,
} from "../api/posts";

export const usePosts = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAllPosts();
      if (response.data.success) {
        setPosts(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
      setError("Không thể tải bài viết");
    } finally {
      setLoading(false);
    }
  };

  const createNewPost = async (data: CreatePostData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await createPost(data);
      if (response.data.success) {
        // Refresh posts after creating
        await fetchPosts();
        return response.data.data;
      }
    } catch (error) {
      console.error("Error creating post:", error);
      setError("Không thể tạo bài viết");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateExistingPost = async (id: string, data: any) => {
    try {
      setLoading(true);
      setError(null);
      const response = await updatePost(id, data);
      if (response.data.success) {
        await fetchPosts();
        return response.data.data;
      }
    } catch (error) {
      console.error("Error updating post:", error);
      setError("Không thể cập nhật bài viết");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteExistingPost = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await deletePost(id);
      await fetchPosts();
    } catch (error) {
      console.error("Error deleting post:", error);
      setError("Không thể xóa bài viết");
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    posts,
    loading,
    error,
    fetchPosts,
    createNewPost,
    updateExistingPost,
    deleteExistingPost,
  };
};
