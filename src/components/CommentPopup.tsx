import { useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Smile,
  Reply,
  Image as ImageIcon,
  Edit3,
  Trash2,
  Check,
  XCircle,
} from "lucide-react";
import {
  CreateCommentData,
  getCommentsOfPost,
  createComment,
  Post as PostType,
  reactToComment,
  removeCommentReaction,
  getUserReactionsForComments,
  updateComment,
  deleteComment,
} from "../api";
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
  reactionCounts?: Record<string, number>;
  userReaction?: string | null;
  media?: {
    url: string;
    media_type: "image" | "video";
  };
}

interface CommentPopupProps {
  isOpen: boolean;
  onClose: () => void;
  post: PostType | null;
}

const CommentPopup = ({ isOpen, onClose, post }: CommentPopupProps) => {
  const [newCommentText, setNewCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingComment, setEditingComment] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const { user } = useAuth();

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

  const handleReactionChange = async (
    commentId: number,
    newReaction: string | null
  ) => {
    try {
      // Update the UI immediately for better UX
      const updateCommentReaction = (commentsList: Comment[]): Comment[] => {
        return commentsList.map((comment) => {
          if (comment._id === commentId) {
            return { ...comment, userReaction: newReaction };
          }
          if (comment.replies && comment.replies.length > 0) {
            return {
              ...comment,
              replies: updateCommentReaction(comment.replies),
            };
          }
          return comment;
        });
      };

      setComments((prev) => updateCommentReaction(prev));

      // Call API to update reaction
      if (newReaction === null) {
        await removeCommentReaction(commentId.toString());
      } else {
        await reactToComment({
          comment_id: commentId.toString(),
          type: newReaction as
            | "like"
            | "love"
            | "haha"
            | "wow"
            | "sad"
            | "angry",
        });
      }
    } catch (error) {
      console.error("Error updating comment reaction:", error);
      // Revert the change if API call fails
      const revertCommentReaction = (commentsList: Comment[]): Comment[] => {
        return commentsList.map((comment) => {
          if (comment._id === commentId) {
            return { ...comment, userReaction: comment.userReaction };
          }
          if (comment.replies && comment.replies.length > 0) {
            return {
              ...comment,
              replies: revertCommentReaction(comment.replies),
            };
          }
          return comment;
        });
      };
      setComments((prev) => revertCommentReaction(prev));
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
  };

  const handleEditComment = async (commentId: number, newContent: string) => {
    try {
      await updateComment(commentId.toString(), { content: newContent });

      // Update the comment in the state recursively
      const updateCommentContent = (commentsList: Comment[]): Comment[] => {
        return commentsList.map((comment) => {
          if (comment._id === commentId) {
            return { ...comment, content: newContent };
          }
          if (comment.replies && comment.replies.length > 0) {
            return {
              ...comment,
              replies: updateCommentContent(comment.replies),
            };
          }
          return comment;
        });
      };

      setComments((prev) => updateCommentContent(prev));
      setEditingComment(null);
      setEditText("");
    } catch (error) {
      console.error("Error updating comment:", error);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await deleteComment(commentId.toString());

      // Remove the comment from state recursively
      const removeCommentFromList = (commentsList: Comment[]): Comment[] => {
        return commentsList
          .filter((comment) => comment._id !== commentId)
          .map((comment) => ({
            ...comment,
            replies: comment.replies
              ? removeCommentFromList(comment.replies)
              : undefined,
          }));
      };

      setComments((prev) => removeCommentFromList(prev));
    } catch (error) {
      console.error("Error deleting comment:", error);
    }
  };

  const startEditComment = (comment: Comment) => {
    setEditingComment(comment._id);
    setEditText(comment.content);
  };

  const cancelEditComment = () => {
    setEditingComment(null);
    setEditText("");
  };

  useEffect(() => {
    const fetchComments = async () => {
      if (!post) return;
      try {
        const res = await getCommentsOfPost(post._id);
        if (res?.data?.comments) {
          const commentsData = res.data.comments;

          // Collect all comment IDs (including nested replies)
          const collectCommentIds = (commentsList: Comment[]): string[] => {
            const ids: string[] = [];
            commentsList.forEach((comment) => {
              ids.push(comment._id.toString());
              if (comment.replies && comment.replies.length > 0) {
                ids.push(...collectCommentIds(comment.replies));
              }
            });
            return ids;
          };

          const commentIds = collectCommentIds(commentsData);

          // Fetch user reactions for all comments
          let userReactions: Record<string, string> = {};
          if (commentIds.length > 0) {
            try {
              const reactionsRes = await getUserReactionsForComments(
                commentIds
              );
              userReactions = reactionsRes?.data?.reactions || {};
            } catch (error) {
              console.error("Error fetching user reactions:", error);
            }
          }

          // Add user reactions to comments
          const addReactionsToComments = (
            commentsList: Comment[]
          ): Comment[] => {
            return commentsList.map((comment) => ({
              ...comment,
              userReaction: userReactions[comment._id.toString()] || null,
              replies: comment.replies
                ? addReactionsToComments(comment.replies)
                : undefined,
            }));
          };

          setComments(addReactionsToComments(commentsData));
        }
      } catch (error) {
        console.error("Error fetching comments:", error);
      }
    };
    // Reset states when popup opens
    if (isOpen) {
      setNewCommentText("");
      setReplyTo(null);
      setSelectedImage(null);
      setImagePreview(null);
      setEditingComment(null);
      setEditText("");
      // Fetch comments for the post
      fetchComments();
    }
  }, [isOpen, post?._id]);

  if (!post) return null;

  // Function to find a comment by ID in nested structure
  const findCommentById = (
    commentId: number,
    commentsList: Comment[]
  ): Comment | null => {
    for (const comment of commentsList) {
      if (comment._id === commentId) {
        return comment;
      }
      if (comment.replies && comment.replies.length > 0) {
        const found = findCommentById(commentId, comment.replies);
        if (found) return found;
      }
    }
    return null;
  };

  const handleCreateComment = async () => {
    if ((!newCommentText.trim() && !selectedImage) || !post || !user) return;

    try {
      const data: CreateCommentData = {
        post_id: post._id,
        content: newCommentText.trim(),
        parent_comment_id: replyTo?.toString(),
      };

      // Add media if selected
      if (selectedImage) {
        data.media = [selectedImage];
      }

      const res = await createComment(data);
      if (res?.data?.comment) {
        const newCommentData = {
          _id: res.data.comment._id,
          user_id: {
            _id: user._id,
            fullName: user.fullName,
            avatar_url: user.avatar_url || "",
          },
          content: newCommentText.trim(),
          createdAt: res.data.comment.createdAt || new Date().toISOString(),
          replies: [],
          parent_comment_id: replyTo || undefined,
          userReaction: null,
          media: res.data.comment.media || undefined,
        };

        // If it's a reply, find the parent and add it to replies
        if (replyTo) {
          const updateCommentsRecursively = (
            commentsList: Comment[]
          ): Comment[] => {
            return commentsList.map((comment) => {
              if (comment._id === replyTo) {
                return {
                  ...comment,
                  replies: [...(comment.replies || []), newCommentData],
                };
              }
              if (comment.replies && comment.replies.length > 0) {
                return {
                  ...comment,
                  replies: updateCommentsRecursively(comment.replies),
                };
              }
              return comment;
            });
          };

          setComments((prev) => updateCommentsRecursively(prev));
        } else {
          // If it's a top-level comment, add it to the top
          setComments((prev) => [newCommentData, ...prev]);
        }

        setNewCommentText("");
        setReplyTo(null);
        setSelectedImage(null);
        setImagePreview(null);
      }
    } catch (error) {
      console.error("Error creating comment:", error);
      // You can add a toast notification here to show error to user
    }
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

              {/* Edit mode */}
              {editingComment === comment._id ? (
                <div className="mt-2">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        handleEditComment(comment._id, editText);
                      } else if (e.key === "Escape") {
                        cancelEditComment();
                      }
                    }}
                    autoFocus
                  />
                  <div className="flex space-x-2 mt-2">
                    <button
                      onClick={() => handleEditComment(comment._id, editText)}
                      className="flex items-center space-x-1 text-green-600 hover:text-green-700 text-xs"
                    >
                      <Check className="w-3 h-3" />
                      <span>Save</span>
                    </button>
                    <button
                      onClick={cancelEditComment}
                      className="flex items-center space-x-1 text-gray-500 hover:text-gray-700 text-xs"
                    >
                      <XCircle className="w-3 h-3" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-700 dark:text-gray-200">
                  {comment.content}
                </div>
              )}

              {/* Display comment image if exists */}
              {comment.media && comment.media.media_type === "image" && (
                <div className="mt-2">
                  <img
                    src={comment.media.url}
                    alt="Comment attachment"
                    className="max-w-full h-auto max-h-64 rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() => window.open(comment.media!.url, "_blank")}
                  />
                </div>
              )}

              {/* Display comment video if exists */}
              {comment.media && comment.media.media_type === "video" && (
                <div className="mt-2">
                  <video
                    src={comment.media.url}
                    controls
                    className="max-w-full h-auto max-h-64 rounded-lg"
                  />
                </div>
              )}
            </div>
            <div className="text-xs text-gray-500 mt-1 flex items-center space-x-3">
              <span>{formatDate(comment.createdAt)}</span>

              <ReactionButton
                reaction={comment.userReaction || null}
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

              {/* Show edit and delete buttons only for comment owner */}
              {user &&
                comment.user_id._id === user._id &&
                editingComment !== comment._id && (
                  <>
                    <button
                      onClick={() => startEditComment(comment)}
                      className="flex items-center space-x-1 hover:text-blue-500 transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => {
                        if (
                          window.confirm(
                            "Are you sure you want to delete this comment?"
                          )
                        ) {
                          handleDeleteComment(comment._id);
                        }
                      }}
                      className="flex items-center space-x-1 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </>
                )}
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
                {/* Reply indicator */}
                {replyTo && (
                  <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-blue-600 dark:text-blue-400">
                        Replying to{" "}
                        {findCommentById(replyTo, comments)?.user_id.fullName ||
                          "Someone"}
                      </span>
                      <button
                        onClick={() => setReplyTo(null)}
                        className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex space-x-3">
                  <Avatar
                    src={user?.avatar_url}
                    name={user?.fullName || "Anonymous"}
                    size="md"
                  />
                  <div className="flex-1">
                    {/* Image preview */}
                    {imagePreview && (
                      <div className="mb-3 relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="max-w-xs max-h-32 rounded-lg object-cover"
                        />
                        <button
                          onClick={removeSelectedImage}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={newCommentText}
                        onChange={(e) => setNewCommentText(e.target.value)}
                        placeholder={
                          replyTo ? "Write a reply..." : "Write a comment..."
                        }
                        className="flex-1 p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                        onKeyPress={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleCreateComment();
                          }
                        }}
                      />

                      {/* Image upload button */}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                        id="comment-image-upload"
                      />
                      <label
                        htmlFor="comment-image-upload"
                        className="p-3 text-gray-400 hover:text-blue-500 transition-colors cursor-pointer"
                      >
                        <ImageIcon className="w-5 h-5" />
                      </label>

                      <button className="p-3 text-gray-400 hover:text-yellow-500 transition-colors">
                        <Smile className="w-5 h-5" />
                      </button>
                      <button
                        onClick={handleCreateComment}
                        disabled={!newCommentText.trim() && !selectedImage}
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
