import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Image,
  Video,
  Smile,
  MapPin,
  Users,
  Globe,
  Lock,
  Send,
  Paperclip,
  AtSign,
} from "lucide-react";
import DefaultAvatar from "./DefaultAvatar";
import { useApp } from "../contexts/AppContext";
import { createPost } from "../api";

interface PostPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const PostPopup: React.FC<PostPopupProps> = ({ isOpen, onClose }) => {
  const [content, setContent] = useState("");
  const [selectedPrivacy, setSelectedPrivacy] = useState("public");
  const [selectedGroup, setSelectedGroup] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { currentUser, fetchPosts, setError } = useApp();

  const privacyOptions = [
    {
      id: "public",
      label: "Công khai",
      icon: Globe,
      description: "Mọi người đều có thể thấy bài viết này",
    },
    {
      id: "friends",
      label: "Bạn bè",
      icon: Users,
      description: "Chỉ bạn bè có thể thấy",
    },
    {
      id: "private",
      label: "Riêng tư",
      icon: Lock,
      description: "Chỉ bạn có thể thấy bài viết này",
    },
  ];

  const handleSubmit = async () => {
    if (content.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await createPost({
          content: content.trim(),
          privacy: selectedPrivacy,
          media: attachments.length > 0 ? attachments : undefined,
        });

        // Refresh posts after successful creation
        await fetchPosts();

        // Reset form and close popup
        setContent("");
        setAttachments([]);
        setSelectedPrivacy("public");
        onClose();
      } catch (error) {
        console.error("Error creating post:", error);
        setError("Không thể tạo bài viết. Vui lòng thử lại.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachments((prev) => [...prev, ...files]);
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const getUserDisplayName = () => {
    if (!currentUser) return "User";
    if (currentUser.first_name && currentUser.last_name) {
      return `${currentUser.first_name} ${currentUser.last_name}`;
    }
    return currentUser.username || currentUser.email;
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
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
                  Tạo bài viết
                </h3>
                <button
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Info */}
              <div className="flex items-center space-x-3 mb-4">
                <DefaultAvatar name={getUserDisplayName()} size="md" />
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    {getUserDisplayName()}
                  </h4>
                  <div className="flex items-center space-x-1 mt-1">
                    {privacyOptions.map((option) => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedPrivacy(option.id)}
                        className={`flex items-center space-x-1 px-3 py-1 rounded-full text-xs transition-colors ${
                          selectedPrivacy === option.id
                            ? "bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                        }`}
                      >
                        <option.icon className="w-3 h-3" />
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Content Input */}
              <div className="mb-4">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Bạn đang nghĩ gì?"
                  className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-2xl resize-none focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-colors"
                  rows={4}
                  disabled={isSubmitting}
                />
              </div>

              {/* Attachments Preview */}
              {attachments.length > 0 && (
                <div className="mb-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {attachments.map((file, index) => (
                      <div key={index} className="relative">
                        <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                          {file.type.startsWith("image/") ? (
                            <img
                              src={URL.createObjectURL(file)}
                              alt=""
                              className="w-full h-full object-cover rounded-lg"
                            />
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
                          className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-xs hover:bg-red-600 transition-colors"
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
                      accept="image/*,video/*"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                  </label>
                  <button
                    className="p-2 text-gray-500 hover:text-blue-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    disabled={isSubmitting}
                  >
                    <Video className="w-5 h-5" />
                  </button>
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
                      ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:shadow-lg"
                      : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Đang đăng...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Đăng bài</span>
                    </>
                  )}
                </motion.button>
              </div>
            </motion.div>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default PostPopup;
