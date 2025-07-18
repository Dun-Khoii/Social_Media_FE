import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Heart,
  Reply,
  MoreHorizontal,
  Send,
  Smile,
  Edit3,
  Trash2,
} from "lucide-react";
import DefaultAvatar from "./DefaultAvatar";

interface Comment {
  id: number;
  author: string;
  content: string;
  time: string;
  likes: number;
  isLiked: boolean;
  isOwn: boolean;
  replies?: Comment[];
}

interface CommentPopupProps {
  isOpen: boolean;
  onClose: () => void;
  post: {
    id: number;
    author?: string;
    content: string;
    time: string;
  } | null;
}

const CommentPopup: React.FC<CommentPopupProps> = ({
  isOpen,
  onClose,
  post,
}) => {
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [editingComment, setEditingComment] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");

  const [comments, setComments] = useState<Comment[]>([
    {
      id: 1,
      author: "Sarah Chen",
      content:
        "This is really insightful! I've been struggling with similar challenges in my recent project.",
      time: "2 hours ago",
      likes: 12,
      isLiked: false,
      isOwn: false,
      replies: [
        {
          id: 11,
          author: "Evgen Ledo",
          content:
            "Thanks Sarah! I'd love to hear more about your project challenges.",
          time: "1 hour ago",
          likes: 3,
          isLiked: true,
          isOwn: true,
        },
      ],
    },
    {
      id: 2,
      author: "Mike Rodriguez",
      content:
        "Great work! The user research methodology you described is exactly what we need for our upcoming project.",
      time: "3 hours ago",
      likes: 8,
      isLiked: true,
      isOwn: false,
    },
  ]);

  if (!post) return null;

  const handleAddComment = () => {
    if (newComment.trim()) {
      const comment: Comment = {
        id: Date.now(),
        author: "Current User",
        content: newComment,
        time: "Just now",
        likes: 0,
        isLiked: false,
        isOwn: true,
      };

      if (replyTo) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === replyTo
              ? { ...c, replies: [...(c.replies || []), comment] }
              : c
          )
        );
        setReplyTo(null);
      } else {
        setComments((prev) => [comment, ...prev]);
      }

      setNewComment("");
    }
  };

  const handleLikeComment = (
    commentId: number,
    isReply = false,
    parentId?: number
  ) => {
    if (isReply && parentId) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === parentId
            ? {
                ...c,
                replies: c.replies?.map((r) =>
                  r.id === commentId
                    ? {
                        ...r,
                        isLiked: !r.isLiked,
                        likes: r.isLiked ? r.likes - 1 : r.likes + 1,
                      }
                    : r
                ),
              }
            : c
        )
      );
    } else {
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? {
                ...c,
                isLiked: !c.isLiked,
                likes: c.isLiked ? c.likes - 1 : c.likes + 1,
              }
            : c
        )
      );
    }
  };

  const handleEditComment = (commentId: number, newContent: string) => {
    setComments((prev) =>
      prev.map((c) => (c.id === commentId ? { ...c, content: newContent } : c))
    );
    setEditingComment(null);
    setEditContent("");
  };

  const handleDeleteComment = (commentId: number) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const startEdit = (comment: Comment) => {
    setEditingComment(comment.id);
    setEditContent(comment.content);
  };

  const renderComment = (
    comment: Comment,
    isReply = false,
    parentId?: number
  ) => (
    <div key={comment.id} className={`${isReply ? "ml-12" : ""} space-y-3`}>
      <div className="flex space-x-3">
        <DefaultAvatar name={comment.author} size="sm" />
        <div className="flex-1">
          <div className="bg-gray-50 dark:bg-gray-700 rounded-2xl p-3">
            <div className="flex items-center justify-between mb-1">
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                {comment.author}
              </h4>
              {comment.isOwn && (
                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => startEdit(comment)}
                    className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                  >
                    <Edit3 className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleDeleteComment(comment.id)}
                    className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
            {editingComment === comment.id ? (
              <div className="space-y-2">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white resize-none"
                  rows={2}
                />
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleEditComment(comment.id, editContent)}
                    className="px-3 py-1 bg-purple-500 text-white rounded-lg text-xs font-medium hover:bg-purple-600 transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setEditingComment(null);
                      setEditContent("");
                    }}
                    className="px-3 py-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-xs font-medium hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-gray-900 dark:text-white text-sm leading-relaxed">
                {comment.content}
              </p>
            )}
          </div>
          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span>{comment.time}</span>
            <button
              onClick={() => handleLikeComment(comment.id, isReply, parentId)}
              className={`flex items-center space-x-1 hover:text-red-500 transition-colors ${
                comment.isLiked ? "text-red-500" : ""
              }`}
            >
              <Heart
                className={`w-3 h-3 ${comment.isLiked ? "fill-current" : ""}`}
              />
              <span>{comment.likes}</span>
            </button>
            {!isReply && (
              <button
                onClick={() => setReplyTo(comment.id)}
                className="flex items-center space-x-1 hover:text-purple-500 transition-colors"
              >
                <Reply className="w-3 h-3" />
                <span>Reply</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="space-y-3">
          {comment.replies.map((reply) =>
            renderComment(reply, true, comment.id)
          )}
        </div>
      )}

      {/* Reply Input */}
      {replyTo === comment.id && (
        <div className="ml-12 flex space-x-3">
          <DefaultAvatar name="Current User" size="sm" />
          <div className="flex-1 flex space-x-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={`Reply to ${comment.author}...`}
              className="flex-1 p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              onKeyPress={(e) => e.key === "Enter" && handleAddComment()}
            />
            <button
              onClick={handleAddComment}
              disabled={!newComment.trim()}
              className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          open={isOpen}
          onClose={onClose}
          className="relative z-50"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

          <div className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[90vh] overflow-hidden my-8"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-pink-500 sticky top-0 z-10">
                <Dialog.Title className="text-xl font-bold text-white font-poppins">
                  Comments
                </Dialog.Title>
                <button
                  onClick={onClose}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Original Post */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <div className="flex space-x-3">
                  <DefaultAvatar name={post.author || "User"} size="md" />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {post.author || "User"}
                      </h3>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {post.time}
                      </span>
                    </div>
                    <p className="text-gray-900 dark:text-white leading-relaxed">
                      {post.content}
                    </p>
                  </div>
                </div>
              </div>

              {/* Comments */}
              <div className="flex-1 overflow-y-auto max-h-96 p-6">
                <div className="space-y-6">
                  {comments.map((comment) => renderComment(comment))}
                </div>
              </div>

              {/* Add Comment */}
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 sticky bottom-0">
                <div className="flex space-x-3">
                  <DefaultAvatar name="Current User" size="md" />
                  <div className="flex-1">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                        className="flex-1 p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                        onKeyPress={(e) =>
                          e.key === "Enter" && !replyTo && handleAddComment()
                        }
                      />
                      <button className="p-3 text-gray-400 hover:text-yellow-500 transition-colors">
                        <Smile className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleAddComment}
                        disabled={!newComment.trim()}
                        className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default CommentPopup;
