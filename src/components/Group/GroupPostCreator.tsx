import React, { useState } from "react";
import { Image, Video, Smile, MapPin, Send } from "lucide-react";
import { motion } from "framer-motion";
import Avatar from "../Avatar";
import GroupPostPopup from "./GroupPostPopup";

interface GroupPostCreatorProps {
  currentUser?: {
    avatar_url?: string;
    username?: string;
    fullName?: string;
  };
  groupName?: string;
  loading?: boolean;
  onRefreshPosts?: () => Promise<void>; // Callback to refresh posts
}

const GroupPostCreator: React.FC<GroupPostCreatorProps> = ({
  currentUser,
  groupName = "group",
  loading = false,
  onRefreshPosts,
}) => {
  const [showPopup, setShowPopup] = useState(false);
  const [postText, setPostText] = useState("");

  const handleOpenPopup = () => {
    setShowPopup(true);
  };

  const handleClosePopup = () => {
    setShowPopup(false);
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 transition-all duration-300"
      >
        <div className="flex items-start space-x-4">
          {/* User Avatar */}
          {currentUser && (
            <div className="flex-shrink-0">
              <Avatar
                src={currentUser.avatar_url}
                alt={currentUser.fullName || currentUser.username}
                size="md"
              />
            </div>
          )}

          <div className="flex-1 min-w-0">
            {/* Text Area */}
            <motion.textarea
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              onClick={handleOpenPopup}
              placeholder="Share something with the group..."
              whileFocus={{ scale: 1.01 }}
              className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200 cursor-pointer"
              rows={3}
              readOnly
            />

            {/* Action Buttons */}
            <div className="flex items-center justify-between mt-4">
              <div className="flex space-x-4">
                {/* Photo Upload */}
                <motion.button
                  onClick={handleOpenPopup}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={loading}
                  className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-colors group disabled:opacity-50"
                >
                  <motion.div whileHover={{ rotate: 5 }}>
                    <Image className="w-5 h-5" />
                  </motion.div>
                  <span className="text-sm font-medium">Photo</span>
                </motion.button>

                <motion.button
                  onClick={handleOpenPopup}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={loading}
                  className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors disabled:opacity-50"
                >
                  <motion.div whileHover={{ rotate: 5 }}>
                    <Video className="w-5 h-5" />
                  </motion.div>
                  <span className="text-sm font-medium">Video</span>
                </motion.button>

                <motion.button
                  onClick={handleOpenPopup}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={loading}
                  className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-yellow-500 transition-colors disabled:opacity-50"
                >
                  <motion.div whileHover={{ rotate: 5 }}>
                    <Smile className="w-5 h-5" />
                  </motion.div>
                  <span className="text-sm font-medium">Emoji</span>
                </motion.button>

                <motion.button
                  onClick={handleOpenPopup}
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={loading}
                  className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                >
                  <motion.div whileHover={{ rotate: 5 }}>
                    <MapPin className="w-5 h-5" />
                  </motion.div>
                  <span className="text-sm font-medium">Location</span>
                </motion.button>
              </div>

              {/* Post Button */}
              <motion.button
                onClick={handleOpenPopup}
                disabled={loading}
                whileHover={
                  !loading
                    ? {
                        scale: 1.05,
                        boxShadow: "0 10px 25px rgba(147, 51, 234, 0.4)",
                      }
                    : {}
                }
                whileTap={!loading ? { scale: 0.95 } : {}}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 shadow-lg hover:shadow-purple-500/25"
              >
                <Send className="w-4 h-4" />
                <span>Post</span>
              </motion.button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Group Post Popup */}
      <GroupPostPopup
        isOpen={showPopup}
        onClose={handleClosePopup}
        currentUser={currentUser}
        groupName={groupName}
        onRefreshPosts={onRefreshPosts}
      />
    </>
  );
};

export default GroupPostCreator;
