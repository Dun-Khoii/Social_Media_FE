import React, {  useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Globe,
  Users,
  Lock,
  Send,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { sharePost } from "../api";
import { toast } from "react-toastify";

type SharePopupProps = {
  isOpen: boolean;
  onClose: () => void;
  shared_post_id: string;
};

const SharePopup: React.FC<SharePopupProps> = ({
  isOpen,
  onClose,
  shared_post_id,
}) => {
  const [content, setContent] = useState("");
  const [selectedPrivacy, setSelectedPrivacy] = useState("Public");
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async () => {
    if (content.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await sharePost({
          content: content.trim(),
          type: selectedPrivacy,
          original_post_id: shared_post_id,
        });

        // Reset form and close popup
        setContent("");
        setSelectedPrivacy("Public");
        onClose();
        toast.success("Share post successfully!");
      } catch (error) {
        console.error("Error sharing post:", error);
        toast.error(error?.response?.data?.message || "Failed to share post.");
      } finally {
        setIsSubmitting(false);
      }
    }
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
          onClose={onClose}
        >
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
            <Dialog.Overlay className="fixed inset-0 transition-opacity bg-purple-900 bg-opacity-50" />

            <motion.div
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, y: 50 }}
              className="inline-block w-full max-w-2xl pb-6 my-8 overflow-hidden text-left align-middle transition-all transform bg-white dark:bg-gray-800 shadow-xl rounded-3xl relative"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-pink-500">
                <Dialog.Title className="text-lg font-semibold text-white">
                  Share Post
                </Dialog.Title>
                <button
                  onClick={onClose}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="px-6">
                {/* User Info */}
                <div className="flex items-center space-x-3 py-4">
                  <img
                    src={user?.avatar_url}
                    alt="Avatar"
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {user?.fullName}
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

                {/* Content */}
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
                {/* Footer */}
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
                      <span>Share</span>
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

export default SharePopup;
