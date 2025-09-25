import React, { useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Post from "../../Post";
import { getPostById } from "../../../api/posts";

interface PostPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string | null;
}

const PostPreviewModal: React.FC<PostPreviewModalProps> = ({
  isOpen,
  onClose,
  postId,
}) => {
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && postId) {
      setLoading(true);
      
      getPostById(postId)
        .then(response => {
          if (response.data?.data) {
            setPost(response.data.data);
          } else if (response.data) {
            setPost(response.data);
          }
        })
        .catch(error => {
          console.error("Error fetching post:", error);
          setPost(null);
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen, postId]);

  // Reset post when modal closes
  useEffect(() => {
    if (!isOpen) {
      setPost(null);
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[92vh] flex flex-col"
          >
            {/* Header - Compact */}
            <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Post Preview
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors duration-200"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Post Content - Compact */}
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              <div className="p-4">
                <div className="relative">
                  {/* Promoted Badge - Smaller */}
                  <div className="absolute -top-1 -left-1 z-10">
                    <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-medium shadow-md">
                      🚀 Promoted
                    </div>
                  </div>
                  
                  {loading ? (
                    <div className="flex items-center justify-center py-6">
                      <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
                      <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">Loading...</span>
                    </div>
                  ) : post ? (
                    <div className="mt-2">
                      <Post post={post} isPreview={true} />
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-3">
                        <X className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Post not found</p>
                      <p className="text-xs text-gray-400 mt-1">ID: {postId}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default PostPreviewModal;