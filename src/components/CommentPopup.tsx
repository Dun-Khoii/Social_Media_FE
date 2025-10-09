import { useEffect, useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Reply,
  Image as ImageIcon,
  Edit3,
  Trash2,
  Check,
  XCircle,
  Loader2,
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
import Post from "./Post";
import { useAuth } from "../contexts/AuthContext";
import { ReactionButton } from "./Reactions";
import { formatDateToAgo } from "../utils/ConvertDate";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";

interface Comment {
  _id: number;
  user_id: {
    _id: string;
    fullName: string;
    avatar_url: string;
  };
  parent_comment_id?: number | null;
  content: string;
  createdAt: string;
  replies?: Comment[];

  // Từ BE 3 cấp
  level?: 0 | 1 | 2;
  thread_parent_id?: number | null;
  reply_to_comment_id?: number | null;

  reactionCounts?: Record<string, number>;
  userReaction?: string | null;
  media?: { url: string; media_type: "image" | "video" };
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
  const [expandedComments, setExpandedComments] = useState<Set<number>>(
    new Set()
  );
  const [expandedRoots, setExpandedRoots] = useState<Set<number>>(new Set());
  const [expandedLevel1, setExpandedLevel1] = useState<Set<number>>(new Set());
  const { user } = useAuth();
  const [commentLoading, setCommentLoading] = useState(false);

  const handleReactionChange = async (
    commentId: number,
    newReaction: string | null
  ) => {
    try {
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
    }
  };

  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      setSelectedImage(file);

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
      const res = await deleteComment(commentId.toString());

      if (res?.status === 200) {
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

        toast.success("Comment deleted successfully!");

        setComments((prev) => removeCommentFromList(prev));
      }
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

  const findRootIdOf = (id: number, list: Comment[]): number | null => {
    for (const r of list) {
      if (r._id === id) return r._id;
      if (
        r.replies?.some(
          (l1) => l1._id === id || l1.replies?.some((l2) => l2._id === id)
        )
      ) {
        return r._id;
      }
    }
    return null;
  };

  const expandRootAndScroll = (targetId: number) => {
    const rootId = findRootIdOf(targetId, comments);
    if (rootId) {
      setExpandedRoots((prev) => {
        const s = new Set(prev);
        s.add(rootId);
        return s;
      });
      setTimeout(() => scrollToComment(targetId), 0);
    }
  };

  const depthBg = ["bg-gray-300", "bg-blue-400", "bg-purple-500"];

  const scrollToComment = (commentId: number) => {
    const el = document.getElementById(`comment-${commentId}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("ring-2", "ring-purple-400");
    setTimeout(() => el.classList.remove("ring-2", "ring-purple-400"), 2000);
  };

  useEffect(() => {
    const fetchComments = async () => {
      if (!post) return;
      try {
        const res = await getCommentsOfPost(post._id);
        if (res?.data?.comments) {
          const commentsData = res.data.comments;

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

    if (isOpen) {
      setNewCommentText("");
      setReplyTo(null);
      setSelectedImage(null);
      setImagePreview(null);
      setEditingComment(null);
      setEditText("");
      setExpandedRoots(new Set());
      setExpandedLevel1(new Set());
      fetchComments();
    }
  }, [isOpen, post?._id]);

  if (!post) return null;

  const findCommentById = (
    commentId: number,
    list: Comment[]
  ): Comment | null => {
    for (const c of list) {
      if (c._id === commentId) return c;
      if (c.replies?.length) {
        const f = findCommentById(commentId, c.replies);
        if (f) return f;
      }
    }
    return null;
  };

  const findParentOf = (
    id: number,
    list: Comment[],
    parent: Comment | null = null
  ): Comment | null => {
    for (const c of list) {
      if (c._id === id) return parent;
      const p = c.replies?.length ? findParentOf(id, c.replies!, c) : null;
      if (p) return p;
    }
    return null;
  };

  const insertUnderLevel1 = (
    list: Comment[],
    level1Id: number,
    child: Comment
  ): Comment[] => {
    return list.map((root) => {
      if (!root.replies?.length) return root;
      const replies = root.replies.map((l1) =>
        l1._id === level1Id
          ? { ...l1, replies: [...(l1.replies || []), child] }
          : l1
      );
      return { ...root, replies };
    });
  };

  const handleCreateComment = async () => {
    if ((!newCommentText.trim() && !selectedImage) || !post || !user) return;

    try {
      setCommentLoading(true);
      const data: CreateCommentData = {
        post_id: post._id,
        content: newCommentText.trim(),
        parent_comment_id: replyTo?.toString(),
      };
      if (selectedImage) data.media = [selectedImage];

      const res = await createComment(data);
      const server = res?.data?.comment;
      if (!server) return;

      const newNode: Comment = {
        _id: server._id,
        user_id: {
          _id: user._id,
          fullName: user.fullName,
          avatar_url: user.avatar_url || "",
        },
        content: server.content,
        createdAt: server.createdAt || new Date().toISOString(),
        media: server.media || undefined,
        replies: [],
        parent_comment_id: server.parent_comment_id || replyTo || undefined,
        level: server.level,
        thread_parent_id: server.thread_parent_id,
        reply_to_comment_id: server.reply_to_comment_id,
        userReaction: null,
      };

      setComments((prev) => {
        if (!replyTo) return [...prev, newNode];

        const level =
          server.level ??
          (() => {
            const parent = findCommentById(replyTo!, prev);
            if (!parent) return 1 as 0 | 1 | 2;
            return (((parent as any).level ?? 0) + 1) as 0 | 1 | 2;
          })();

        if (level === 1) {
          const insert = (list: Comment[]): Comment[] =>
            list.map((c) =>
              c._id === replyTo
                ? { ...c, replies: [...(c.replies || []), newNode] }
                : { ...c, replies: c.replies ? insert(c.replies) : c.replies }
            );
          return insert(prev);
        }

        const level1Id =
          server.thread_parent_id ||
          (() => {
            const directParent = findCommentById(replyTo!, prev);
            const parentOfDirect = directParent
              ? findParentOf(directParent._id, prev)
              : null;
            if (parentOfDirect && !findParentOf(parentOfDirect._id, prev)) {
              return replyTo!;
            }
            return parentOfDirect?._id || replyTo!;
          })();

        return insertUnderLevel1(prev, level1Id, newNode);
      });

      setNewCommentText("");
      setReplyTo(null);
      setSelectedImage(null);
      setImagePreview(null);
      setCommentLoading(false);
    } catch (err) {
      console.error("Error creating comment:", err);
    }
  };

  const CommentItem = ({
    comment,
    depth = 0,
  }: {
    comment: Comment;
    depth?: 0 | 1 | 2;
  }) => {
    const isEditing = editingComment === comment._id;
    const clamped = Math.min(depth, 2) as 0 | 1 | 2;
    const barClass = depthBg[clamped] ?? "bg-gray-300";

    return (
      <div
        id={`comment-${comment._id}`}
        className="relative flex space-x-2 items-start group transition-all duration-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
      >
        <div className={`w-1 rounded-full ${barClass} mt-2`} />
        <div className="flex-1">
          {comment.parent_comment_id && (
            <div className="text-xs text-gray-500 italic mb-1">
              Replying to{" "}
              <span
                className="underline cursor-pointer hover:text-blue-500"
                onClick={() => expandRootAndScroll(comment.parent_comment_id!)}
              >
                {findCommentById(comment.parent_comment_id!, comments)?.user_id
                  .fullName || "user"}
              </span>
            </div>
          )}
          <div className="flex items-start space-x-3">
            <img
              src={comment.user_id.avatar_url}
              className="w-8 h-8 rounded-full"
              loading="lazy"
            />
            <div className="flex-1">
              <div className="bg-gray-100 dark:bg-gray-700 px-3 pt-2 pb-3 rounded-lg">
                <Link
                  to={`/profile/${comment.user_id._id}`}
                  className="text-sm font-semibold text-gray-800 dark:text-white hover:text-purple-500 dark:hover:text-purple-400 hover:underline transition-colors"
                >
                  {comment.user_id.fullName}
                </Link>
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full mt-2 p-2 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleEditComment(comment._id, editText);
                        } else if (e.key === "Escape") {
                          cancelEditComment();
                        }
                      }}
                      autoFocus
                    />
                    <div className="flex space-x-2 mt-2 text-xs">
                      <button
                        onClick={() => handleEditComment(comment._id, editText)}
                        className="text-green-600 hover:text-green-700"
                      >
                        <Check className="inline w-3 h-3 mr-1" />
                        Save
                      </button>
                      <button
                        onClick={cancelEditComment}
                        className="text-gray-500 hover:text-gray-700"
                      >
                        <XCircle className="inline w-3 h-3 mr-1" />
                        Cancel
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="text-sm text-gray-700 dark:text-gray-200 mt-1">
                    {comment.content}
                  </div>
                )}
                {comment.media && comment.media.media_type === "image" && (
                  <div className="mt-2">
                    <img
                      src={comment.media.url}
                      alt="Comment attachment"
                      loading="lazy"
                      className="max-w-full h-auto max-h-64 rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity"
                      onClick={() => window.open(comment.media!.url, "_blank")}
                    />
                  </div>
                )}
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
                <span>{formatDateToAgo(comment.createdAt)}</span>
                <ReactionButton
                  reaction={comment.userReaction || null}
                  onChange={(newReaction) =>
                    handleReactionChange(comment._id, newReaction)
                  }
                />
                <button
                  onClick={() => setReplyTo(comment._id)}
                  className="flex items-center space-x-1 hover:text-purple-500 transition-colors underline"
                >
                  <Reply className="w-3 h-3" />
                  <span>Reply</span>
                </button>
                {user && comment.user_id._id === user._id && !isEditing && (
                  <>
                    <button
                      onClick={() => startEditComment(comment)}
                      className="flex items-center space-x-1 hover:text-blue-500 transition-colors underline"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={async () => {
                        const result = await Swal.fire({
                          title:
                            "Are you sure you want to delete this comment?",
                          text: "This action cannot be undone!",
                          icon: "warning",
                          showCancelButton: true,
                          confirmButtonColor: "#d33",
                          cancelButtonColor: "#3085d6",
                          confirmButtonText: "Delete",
                          cancelButtonText: "Cancel",
                        });
                        if (result.isConfirmed) {
                          handleDeleteComment(comment._id);
                        }
                      }}
                      className="flex items-center space-x-1 hover:text-red-500 transition-colors underline"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const toggleRoot = (id: number) =>
    setExpandedRoots((prev) => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });

  const toggleL1 = (id: number) =>
    setExpandedLevel1((prev) => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });

  const CommentList = ({ comments }: { comments: Comment[] }) => (
    <div className="space-y-4">
      {comments.map((root) => (
        <div key={root._id}>
          <CommentItem comment={root} depth={0} />

          {root.replies?.length ? (
            <div className="ml-8">
              {!expandedRoots.has(root._id) ? (
                <button
                  onClick={() => toggleRoot(root._id)}
                  className="text-blue-500 ml-8 hover:text-blue-700 text-sm underline"
                >
                  See {root.replies.length} repl
                  {root.replies.length === 1 ? "y" : "ies"}
                </button>
              ) : (
                <>
                  <button
                    onClick={() => toggleRoot(root._id)}
                    className="text-blue-500 ml-8 hover:text-blue-700 text-sm underline"
                  >
                    Hide replies
                  </button>

                  <div className="space-y-4 mt-2">
                    {root.replies.map((l1) => (
                      <div key={l1._id}>
                        <CommentItem comment={l1} depth={1} />
                        {l1.replies?.length ? (
                          <div className="ml-8">
                            {!expandedLevel1.has(l1._id) ? (
                              <button
                                onClick={() => toggleL1(l1._id)}
                                className="text-blue-500 ml-8 hover:text-blue-700 text-sm underline"
                              >
                                See {l1.replies.length} repl
                                {l1.replies.length === 1 ? "y" : "ies"}
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => toggleL1(l1._id)}
                                  className="text-blue-500 ml-8 hover:text-blue-700 text-sm underline"
                                >
                                  Hide replies
                                </button>
                                <div className="space-y-4 mt-2">
                                  {l1.replies.map((l2) => (
                                    <CommentItem
                                      key={l2._id}
                                      comment={l2}
                                      depth={2}
                                    />
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : null}
        </div>
      ))}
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
          className="relative z-40"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          <div className="fixed inset-0 flex items-center justify-center p-4 overflow-hidden scrollbar-hide">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[90vh] overflow-hiden my-8 overflow-y-auto scrollbar-hide"
            >
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-pink-500 sticky top-0 z-10">
                <Dialog.Title className="text-xl font-bold text-white font-poppins">
                  {post.user_id?.fullName || post.author?.fullName}'s Article
                </Dialog.Title>
                <button
                  onClick={onClose}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <Post key={post._id} post={post} onCommentClick={() => {}} />

              <div className="flex-1 min-h-0 overflow-y-auto p-6">
                <div className="space-y-6">
                  <CommentList comments={comments} />
                </div>
              </div>

              <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 sticky bottom-0">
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
                  <img
                    src={user?.avatar_url}
                    title={user?.fullName || "Anonymous"}
                    loading="lazy"
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div className="flex-1">
                    {imagePreview && (
                      <div className="mb-3 relative inline-block">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          loading="lazy"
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
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            handleCreateComment();
                          }
                        }}
                      />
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
                      {commentLoading ? (
                        <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl flex items-center justify-center">
                          <Loader2 className="w-5 h-5 animate-spin" />
                        </div>
                      ) : (
                        <button
                          onClick={handleCreateComment}
                          disabled={!newCommentText.trim() && !selectedImage}
                          className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Send className="w-5 h-5" />
                        </button>
                      )}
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
