import { useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Send, Smile, Reply, Edit3, Trash2 } from "lucide-react";
import { getCommentsOfPost, Post as PostType } from "../api";
import Avatar from "./Avatar";
import Post from "./Post";
import { useAuth } from "../contexts/AuthContext";
import { ReactionButton } from "./Reactions";

interface Comment {
  _id: number;
  user_id: {
    _id: string;
    fullName: string;
    avatar_url: string;
  };
  parent_comment_id?: number;
  content: string;
  createdAt: string;
  replies?: Comment[];
}

interface CommentPopupProps {
  isOpen: boolean;
  onClose: () => void;
  post: PostType | null;
}

const CommentPopup = ({ isOpen, onClose, post }: CommentPopupProps) => {
  const [newComment, setNewComment] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [editingComment, setEditingComment] = useState<number | null>(null);
  const [editContent, setEditContent] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);
  const { user } = useAuth();
  const [commentReactions, setCommentReactions] = useState<
    Record<number, string | null>
  >({});

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();

    const diffInMinutes = Math.floor(diffMs / (1000 * 60));
    const diffInHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffInWeeks = Math.floor(diffInDays / 7);

    if (diffInMinutes < 1) return "Vừa xong";
    if (diffInMinutes < 60) return `${diffInMinutes} phút`;
    if (diffInHours < 24) return `${diffInHours} giờ`;
    if (diffInDays < 7) return `${diffInDays} ngày`;

    return `${diffInWeeks} tuần`;
  };

  const handleReactionChange = (
    commentId: number,
    newReaction: string | null
  ) => {
    setCommentReactions((prev) => ({
      ...prev,
      [commentId]: newReaction,
    }));
    // TODO: Gọi API cập nhật reaction cho comment ở đây
  };

  useEffect(() => {
    const fetchComments = async () => {
      // Simulate fetching comments from an API
      const res = await getCommentsOfPost(post._id);
      if (res) {
        setComments(res.data.comments);
      }
    };
    // Reset states when popup opens
    if (isOpen) {
      setNewComment("");
      setReplyTo(null);
      setEditingComment(null);
      setEditContent("");
      // Fetch comments for the post
      fetchComments();
    }
  }, [isOpen, post?._id]);

  if (!post) return null;

  const handleEditComment = (commentId: number, newContent: string) => {
    setComments((prev) =>
      prev.map((c) => (c._id === commentId ? { ...c, content: newContent } : c))
    );
    setEditingComment(null);
    setEditContent("");
  };

  const handleDeleteComment = (commentId: number) => {
    setComments((prev) => prev.filter((c) => c._id !== commentId));
  };

  const startEdit = (comment: Comment) => {
    setEditingComment(comment._id);
    setEditContent(comment.content);
  };

  const CommentItem = ({
    comment,
    isReply = false,
  }: {
    comment: Comment;
    isReply?: boolean;
  }) => {
    return (
      <div className={`${isReply ? "ml-2" : ""} my-3`}>
        <div className="flex items-start space-x-3">
          <img
            src={comment.user_id.avatar_url}
            className="w-8 h-8 rounded-full"
          />
          <div className="flex-1">
            <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
              <div className="text-sm font-semibold text-gray-800 dark:text-white">
                {comment.user_id.fullName}
              </div>
              <div className="text-sm text-gray-700 dark:text-gray-200">
                {comment.content}
              </div>
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {formatDate(comment.createdAt)}
              <ReactionButton
                reaction={commentReactions[comment._id] || null}
                onChange={(newReaction) =>
                  handleReactionChange(comment._id, newReaction)
                }
              />
              <button
                onClick={() => setReplyTo(comment._id)}
                className="flex items-center space-x-1 hover:text-purple-500 transition-colors"
              >
                <Reply className="w-3 h-3" />
                <span>Reply</span>
              </button>
            </div>

            {/* Hiển thị các reply nếu có */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="mt-2 space-y-2">
                {comment.replies.map((reply) => (
                  <CommentItem key={reply._id} comment={reply} isReply={true} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const CommentList = ({ comments }: { comments: Comment[] }) => {
    return (
      <div className="space-y-4">
        {comments.map((comment) => (
          <CommentItem key={comment._id} comment={comment} />
        ))}
      </div>
    );
  };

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
              className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[90vh] overflow-scroll my-8"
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
              <Post key={post._id} post={post} onCommentClick={() => {}} />

              {/* Comments */}
              <div className="flex-1 overflow-y-auto max-h-96 p-6">
                <div className="space-y-6">
                  <CommentList comments={comments} />
                </div>
              </div>

              {/* Add Comment */}
              <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 sticky bottom-0">
                <div className="flex space-x-3">
                  <Avatar
                    src={user.avatar_url}
                    name={user.fullName}
                    size="md"
                  />
                  <div className="flex-1">
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Write a comment..."
                        className="flex-1 p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                        onKeyPress={(e) => {}}
                      />
                      <button className="p-3 text-gray-400 hover:text-yellow-500 transition-colors">
                        <Smile className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {}}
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
