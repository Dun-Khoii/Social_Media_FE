import React from "react";
import { Image, MapPin, Users } from "lucide-react";
import { motion } from "framer-motion";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const PostCreator: React.FC = () => {
  const { setShowPostPopup } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCreatePost = () => {
    setShowPostPopup(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-100 dark:bg-gray-800 rounded-3xl p-4 sm:p-6 shadow-[8px_8px_16px_rgba(0,0,0,0.2),0px_0px_12px_rgba(190,185,185,0.6)] dark:shadow-[0px_8px_16px_rgba(0,0,0,0.4),-6px_-6px_12px_rgba(255,255,255,0.02)] transition-all duration-300"
    >
      <div className="flex items-start space-x-3 sm:space-x-4">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center space-x-3">
            <img
              src={user?.avatar_url}
              alt="Avatar"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover cursor-pointer hover:scale-105 transition-all duration-300"
              onClick={() => navigate(`/profile/${user?._id}`)}
            />
            <motion.textarea
              onClick={handleCreatePost}
              placeholder="What are you thinking?"
              whileFocus={{ scale: 1.02 }}
              className="w-full p-2 sm:p-3 border-none rounded-2xl resize-none bg-white/50 dark:bg-gray-700/50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-300 cursor-pointer text-sm sm:text-base hover:bg-gray-200 dark:hover:bg-gray-700/70 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
              rows={1}
              readOnly
            />
          </div>
          <div className="border-b-2 border-gray-300 dark:border-gray-700"></div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 space-y-3 sm:space-y-0">
            <div className="flex space-x-3 sm:space-x-4">
              <motion.button
                onClick={handleCreatePost}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-1 sm:space-x-2 text-gray-500 dark:text-gray-400 hover:text-purple-500 transition-all duration-300 whitespace-nowrap group"
              >
                <motion.div
                  whileHover={{ rotate: 5 }}
                  className="group-hover:text-green-500 transition-colors"
                >
                  <Image className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.div>
                <span className="text-xs sm:text-sm font-medium">Image</span>
              </motion.button>

              <motion.button
                onClick={handleCreatePost}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-1 sm:space-x-2 text-gray-500 dark:text-gray-400 hover:text-purple-500 transition-all duration-300 whitespace-nowrap group"
              >
                <motion.div
                  whileHover={{ rotate: 5 }}
                  className="group-hover:text-red-500 transition-colors"
                >
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.div>
                <span className="text-xs sm:text-sm font-medium">Location</span>
              </motion.button>

              <motion.button
                onClick={handleCreatePost}
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-1 sm:space-x-2 text-gray-500 dark:text-gray-400 hover:text-purple-500 transition-all duration-300 whitespace-nowrap group"
              >
                <motion.div
                  whileHover={{ rotate: 5 }}
                  className="group-hover:text-blue-500 transition-colors"
                >
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                </motion.div>
                <span className="text-xs sm:text-sm font-medium">Public</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PostCreator;
