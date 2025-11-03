import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Image,
  Video,
  Users,
  Globe,
  Lock,
  Send,
  Paperclip,
} from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { createPost } from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Swal from "sweetalert2";

interface PostPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const privacyOptions = [
  {
    id: "Public",
    label: "Public",
    icon: Globe,
    description: "Everyone can see this post",
  },
  {
    id: "Friends",
    label: "Friends",
    icon: Users,
    description: "Only friends can see this post",
  },
  {
    id: "Private",
    label: "Private",
    icon: Lock,
    description: "Only you can see this post",
  },
];

const PostPopup: React.FC<PostPopupProps> = ({ isOpen, onClose }) => {
  const [content, setContent] = useState("");
  const [selectedPrivacy, setSelectedPrivacy] = useState("Public");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { setError, setShowPostPopup, setNewPostCreated } = useApp();

  const handleSubmit = async () => {
    if (content.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        const res = await createPost({
          content: content.trim(),
          privacy: selectedPrivacy,
          media: attachments.length > 0 ? attachments : undefined,
        });

        if (res.status !== 201) {
          toast.error("Failed to create post. Please try again.");
          setError("Cannot create post. Please try again.");
          return;
        }
        setNewPostCreated(res.data.post);

        handleClose();
        toast.success("Post created successfully!");
      } catch (error) {
        Swal.fire({
          icon: "error",
          title: "Failed to create post",
          text: "Please try again.",
        });
        console.error("Error creating post:", error);
        setError("Cannot create post. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    const maxSize = 10 * 1024 * 1024; // 10MB

    const validFiles = files.filter((file) => {
      if (file.type.startsWith("image/") && file.size > maxSize) {
        Swal.fire({
          icon: "error",
          title: "File Too Large!",
          text: `${file.name} exceeds the 10MB limit.`,
        });
        return false;
      } else if (file.type.startsWith("video/") && file.size > maxSize * 10) {
        Swal.fire({
          icon: "error",
          title: "File Too Large!",
          text: `${file.name} exceeds the 100MB limit.`,
        });
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;
    setAttachments((prev) => [...prev, ...files]);
  };

  const handleClose = () => {
    setContent("");
    setAttachments([]);
    setSelectedPrivacy("Public");
    onClose();
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          open={isOpen}
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 overflow-y-auto"
          onClose={handleClose}
        >
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <Dialog.Overlay className="fixed inset-0 transition-opacity bg-purple-900 bg-opacity-50" />

            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="inline-block w-full max-w-2xl p-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-gray-800 shadow-xl rounded-3xl relative"
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Create Post
                </h3>
                <button
                  onClick={handleClose}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* User Info */}
              <div className="flex items-center space-x-3 mb-4">
                <img
                  src={user.avatar_url}
                  loading="lazy"
                  className="w-10 h-10 rounded-full cursor-pointer hover:scale-110 transition-all duration-300"
                  onClick={() => {
                    setShowPostPopup(false);
                    navigate(`/profile/${user._id}`);
                  }}
                />
                <div>
                  <h4
                    className="font-semibold text-gray-900 dark:text-white cursor-pointer hover:underline"
                    onClick={() => {
                      setShowPostPopup(false);
                      navigate(`/profile/${user._id}`);
                    }}
                  >
                    {user.fullName}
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
                  placeholder="What's on your mind?"
                  className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-2xl resize-none focus:outline-none focus:border-blue-500 dark:focus:border-blue-400 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-colors"
                  rows={4}
                  disabled={isSubmitting}
                />
              </div>

              {/* Attachments Preview */}
              {attachments.length > 0 && (
                <div className="mb-4">
                  <div
                    className="flex gap-2 overflow-x-auto p-2 scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent"
                    onWheel={(e) => {
                      if (e.currentTarget) {
                        e.preventDefault(); // chặn cuộn dọc
                        e.currentTarget.scrollLeft += e.deltaY; // cuộn dọc → ngang
                      }
                    }}
                  >
                    {attachments.map((file, index) => (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        whileHover={{ scale: 1.02 }}
                        key={index}
                        className="relative flex-shrink-0 w-32"
                      >
                        <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                          {file.type.startsWith("image/") ? (
                            <img
                              src={URL.createObjectURL(file)}
                              alt=""
                              loading="lazy"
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
                      </motion.div>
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
                  <label className="cursor-pointer p-2 text-gray-500 hover:text-green-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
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
                      <span>Waiting...</span>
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
  );
};

export default PostPopup;
