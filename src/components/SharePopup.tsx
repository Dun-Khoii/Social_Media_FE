import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Globe,
  Users,
  Lock,
  Image,
  Smile,
} from "lucide-react";
import Avatar from "./Avatar";

type SharePopupProps = {
  isOpen: boolean;
  onClose: () => void;
};

const SharePopup: React.FC<SharePopupProps> = ({ isOpen, onClose }) => {
  const [shareText, setShareText] = useState("");
  const [audience, setAudience] = useState("Public");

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
          {/* Overlay */}
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

          {/* Popup container */}
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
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

              {/* User Info */}
              <div className="flex items-center space-x-3 px-6 py-4">
                <Avatar size="xl" />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    Quốc Đạt
                  </h4>
                  <div className="flex space-x-2 mt-1">
                    <button
                      className={`flex items-center px-3 py-1 rounded-lg text-xs font-medium border transition ${
                        audience === "Public"
                          ? "bg-gray-200 border-gray-400 text-gray-900"
                          : "bg-gray-100 border-gray-300 text-gray-600"
                      }`}
                      onClick={() => setAudience("Public")}
                    >
                      <Globe className="w-4 h-4 mr-1" />
                      Công khai
                    </button>
                    <button
                      className={`flex items-center px-3 py-1 rounded-lg text-xs font-medium border transition ${
                        audience === "Friends"
                          ? "bg-gray-200 border-gray-400 text-gray-900"
                          : "bg-gray-100 border-gray-300 text-gray-600"
                      }`}
                      onClick={() => setAudience("Friends")}
                    >
                      <Users className="w-4 h-4 mr-1" />
                      Bạn bè
                    </button>
                    <button
                      className={`flex items-center px-3 py-1 rounded-lg text-xs font-medium border transition ${
                        audience === "Only me"
                          ? "bg-gray-200 border-gray-400 text-gray-900"
                          : "bg-gray-100 border-gray-300 text-gray-600"
                      }`}
                      onClick={() => setAudience("Only me")}
                    >
                      <Lock className="w-4 h-4 mr-1" />
                      Chỉ mình tôi
                    </button>
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 flex-1">
                <textarea
                  value={shareText}
                  onChange={(e) => setShareText(e.target.value)}
                  placeholder="What's on your mind?"
                  className="w-full min-h-[120px] p-3 bg-transparent border-none focus:ring-0 text-gray-900 dark:text-white text-base resize-none"
                />
              </div>

              {/* Action row */}
              <div className="px-6 py-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                    Add to your post
                  </span>
                  <div className="flex items-center space-x-3">
                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                      <Image className="w-5 h-5 text-green-500" />
                    </button>
                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition">
                      <Smile className="w-5 h-5 text-yellow-500" />
                    </button>
                  </div>
                </div>
              </div>
              {/* Footer */}
              <div className="px-6 py-4">
                <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200">
                  Share
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default SharePopup;
