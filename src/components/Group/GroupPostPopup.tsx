import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import { createGroupPost } from "../../api/groupPosts";
import { useParams } from "react-router-dom";
import { X, Image, Video, Smile, MapPin, Send, Paperclip } from "lucide-react";
import Avatar from "../Avatar";
import PostResultModal from "./PopupNoti/PostResultModal";

interface GroupPostPopupProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser?: {
    avatar_url?: string;
    username?: string;
    fullName?: string;
  };
  groupName?: string;
  onRefreshPosts?: () => Promise<void>; // Callback to refresh posts
}

const GroupPostPopup: React.FC<GroupPostPopupProps> = ({
  isOpen,
  onClose,
  currentUser,
  groupName = "group",
  onRefreshPosts,
}) => {
  const { groupId } = useParams();
  const [content, setContent] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [shouldRefreshAfterModal, setShouldRefreshAfterModal] = useState(false);
  const [postResult, setPostResult] = useState<{
    type: "success" | "pending" | "error" | "restricted" | null;
    message: string;
    restrictReason?: string;
    restrictUntil?: string;
  }>({ type: null, message: "" });

  const handleSubmit = async () => {
    if (content.trim() && !isSubmitting && groupId) {
      setIsSubmitting(true);
      try {
        const response = await createGroupPost({
          group_id: groupId,
          content: content.trim(),
          media: attachments.length > 0 ? attachments : undefined,
        });

        // Reset form and close popup
        setContent("");
        setAttachments([]);
        onClose();

        // Handle different response cases based on message content
        if (response.data.message.includes("chờ duyệt")) {
          // Pending approval case
          setPostResult({
            type: 'pending',
            message: "Your post is awaiting admin approval."
          });
          setShouldRefreshAfterModal(false); // Don't refresh for pending posts
        } else {
          // Success case - post was approved/created
          setPostResult({
            type: 'success',
            message: "Your post has been published successfully!"
          });
          setShouldRefreshAfterModal(true); // Mark to refresh after modal closes
        }

        setShowResultModal(true);

      } catch (error: any) {
        console.error("Error creating group post:", error);

        let errorType: "error" | "restricted" = "error";
        let errorMessage = "Failed to create post. Please try again.";
        let restrictReason = "";
        let restrictUntil = "";

        if (error.response?.status === 403) {
          if (error.response.data.error.includes("hạn chế đăng bài")) {
            errorType = "restricted";
            errorMessage = error.response.data.error;
            restrictReason = error.response.data.restrict_reason || "";

            const dateMatch = error.response.data.error.match(/đến (.+)/);
            if (dateMatch) {
              restrictUntil = dateMatch[1];
            }
            onClose();
          } else if (
            error.response.data.error.includes("không phải thành viên")
          ) {
            errorMessage = "You are not a member of this group.";
          } else {
            errorMessage = error.response.data.error;
          }
        } else if (error.response?.status === 404) {
          errorMessage = "Group not found.";
        } else if (error.response?.data?.error) {
          errorMessage = error.response.data.error;
        }

        setPostResult({
          type: errorType,
          message: errorMessage,
          restrictReason,
          restrictUntil,
        });
        setShouldRefreshAfterModal(false); // Don't refresh for errors
        setShowResultModal(true);
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleModalClose = async () => {
    setShowResultModal(false);
    
    // Refresh posts after modal closes if needed (only for successful posts)
    if (shouldRefreshAfterModal && onRefreshPosts) {
      setShouldRefreshAfterModal(false);
      await onRefreshPosts();
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachments((prev) => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <Dialog
            open={isOpen}
            as={motion.div}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto"
            onClose={onClose}
          >
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
              <Dialog.Overlay className="fixed inset-0 transition-opacity bg-black bg-opacity-75" />

              <motion.div
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.8, y: 50 }}
                className="inline-block w-full max-w-2xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-gray-800 shadow-xl rounded-3xl relative"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Create Post in Group
                  </h3>
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* User Info */}
                {currentUser && (
                  <div className="flex items-center space-x-3 mb-4">
                    <Avatar
                      src={currentUser.avatar_url}
                      alt={currentUser.fullName || currentUser.username}
                      size="md"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {currentUser.fullName || currentUser.username}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Posting to {groupName}
                      </p>
                    </div>
                  </div>
                )}

                {/* Content Input */}
                <div className="mb-4">
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Share something with the group..."
                    className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                    rows={4}
                    disabled={isSubmitting}
                  />
                </div>

                {/* Attachments Preview */}
                {attachments.length > 0 && (
                  <div className="mb-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {attachments.map((file, index) => (
                        <div key={index} className="relative group">
                          <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden flex items-center justify-center">
                            {file.type.startsWith("image/") ? (
                              <img
                                src={URL.createObjectURL(file)}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                            ) : file.type.startsWith("video/") ? (
                              <div className="w-full h-full flex items-center justify-center">
                                <Video className="w-8 h-8 text-gray-400" />
                              </div>
                            ) : (
                              <div className="text-center p-2">
                                <Paperclip className="w-6 h-6 text-gray-400 mx-auto mb-1" />
                                <span className="text-xs text-gray-500 truncate block">
                                  {file.name}
                                </span>
                              </div>
                            )}
                          </div>
                          <button
                            onClick={() => removeAttachment(index)}
                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                            disabled={isSubmitting}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center justify-between">
                  <div className="flex space-x-2">
                    <label className="cursor-pointer p-2 text-gray-500 hover:text-green-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Image className="w-5 h-5" />
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={isSubmitting}
                      />
                    </label>
                    <label className="cursor-pointer p-2 text-gray-500 hover:text-blue-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                      <Video className="w-5 h-5" />
                      <input
                        type="file"
                        multiple
                        accept="video/*"
                        onChange={handleFileUpload}
                        className="hidden"
                        disabled={isSubmitting}
                      />
                    </label>
                    <button
                      className="p-2 text-gray-500 hover:text-yellow-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      disabled={isSubmitting}
                    >
                      <Smile className="w-5 h-5" />
                    </button>
                    <button
                      className="p-2 text-gray-500 hover:text-red-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      disabled={isSubmitting}
                    >
                      <MapPin className="w-5 h-5" />
                    </button>
                  </div>

                  <motion.button
                    onClick={handleSubmit}
                    disabled={!content.trim() || isSubmitting}
                    whileHover={!isSubmitting ? { scale: 1.05 } : {}}
                    whileTap={!isSubmitting ? { scale: 0.95 } : {}}
                    className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                      content.trim() && !isSubmitting
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:shadow-purple-500/25"
                        : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Posting...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Post</span>
                      </>
                    )}
                  </motion.button>
                </div>
              </motion.div>
            </div>
          </Dialog>
        )}
      </AnimatePresence>

      {/* Post Result Modal */}
      <PostResultModal
        isOpen={showResultModal}
        onClose={handleModalClose}
        result={postResult}
      />
    </>
  );
};

export default GroupPostPopup;