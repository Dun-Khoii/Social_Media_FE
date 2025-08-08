import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Copy, Check, MessageCircle, Mail, Share2 } from "lucide-react";
import Avatar from "./Avatar";

type SharePopupProps = {
  isOpen: boolean;
  onClose: () => void;
};

const SharePopup: React.FC<SharePopupProps> = ({ isOpen, onClose }) => {
  // Hardcoded data for UI only
  // Thay thế mảng shareOptions này bằng dữ liệu từ BE nếu cần tuỳ biến nền tảng chia sẻ
  const shareOptions = [
    {
      id: "facebook",
      name: "Facebook",
      icon: "📘",
      color: "from-blue-500 to-blue-600",
    },
    {
      id: "twitter",
      name: "Twitter",
      icon: "🐦",
      color: "from-sky-400 to-sky-500",
    },
    {
      id: "linkedin",
      name: "LinkedIn",
      icon: "💼",
      color: "from-blue-600 to-blue-700",
    },
    {
      id: "whatsapp",
      name: "WhatsApp",
      icon: "💬",
      color: "from-green-500 to-green-600",
    },
    {
      id: "telegram",
      name: "Telegram",
      icon: "✈️",
      color: "from-blue-400 to-blue-500",
    },
    {
      id: "email",
      name: "Email",
      icon: "📧",
      color: "from-gray-500 to-gray-600",
    },
  ];
  // Thay thế mảng friends này bằng dữ liệu bạn bè thực từ BE
  const friends = [
    { id: 1, fullName: "Sarah Chen", avatar_url: "", isOnline: true },
    { id: 2, fullName: "Mike Rodriguez", avatar_url: "", isOnline: false },
    { id: 3, fullName: "Emily Davis", avatar_url: "", isOnline: true },
    { id: 4, fullName: "David Wilson", avatar_url: "", isOnline: false },
    { id: 5, fullName: "Lisa Wang", avatar_url: "", isOnline: true },
    { id: 6, fullName: "Alex Johnson", avatar_url: "", isOnline: false },
  ];
  // Thay selectedFriends bằng state thực tế khi tích hợp BE
  const copied = false;
  const selectedFriends: number[] = [1, 3]; // Example: 2 friends selected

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
          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md max-h-[90vh] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-pink-500">
                <div className="flex items-center space-x-3">
                  <Share2 className="w-6 h-6 text-white" />
                  <Dialog.Title className="text-xl font-bold text-white font-poppins">
                    Share Post
                  </Dialog.Title>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6 flex-1 overflow-y-auto">
                {/* Copy Link */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Copy Link
                  </h3>
                  <div className="flex items-center space-x-2">
                    {/* THay thế giá trị value bằng link thực tế của bài post từ BE */}
                    <input
                      type="text"
                      value="https://example.com/post/123"
                      readOnly
                      className="flex-1 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-600 dark:text-gray-400"
                    />
                    <button
                      className={`p-3 rounded-lg font-medium transition-all duration-200 hover:scale-105 flex items-center space-x-2 ${
                        copied
                          ? "bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400"
                          : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
                      }`}
                    >
                      {copied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Social Platforms */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Share to Social Media
                  </h3>
                  <div className="grid grid-cols-3 gap-3">
                    {shareOptions.map((option) => (
                      <button
                        key={option.id}
                        className={`p-4 bg-gradient-to-r ${option.color} text-white rounded-xl hover:shadow-lg transition-all duration-200 hover:scale-105 text-center`}
                      >
                        <div className="text-2xl mb-2">{option.icon}</div>
                        <div className="text-xs font-medium">{option.name}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Send to Friends */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                    Send to Friends
                  </h3>
                  <div className="max-h-40 overflow-y-auto space-y-2">
                    {friends.map((friend) => (
                      <div
                        key={friend.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedFriends.includes(friend.id)
                            ? "bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700"
                            : "hover:bg-gray-50 dark:hover:bg-gray-700"
                        }`}
                      >
                        <div className="relative">
                          <Avatar name={friend.fullName} src={friend.avatar_url} size="sm" />
                          {friend.isOnline && (
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                            {friend.fullName}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            {friend.isOnline ? "Online" : "Offline"}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full border-2 transition-colors ${
                            selectedFriends.includes(friend.id)
                              ? "bg-purple-500 border-purple-500"
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                        >
                          {selectedFriends.includes(friend.id) && (
                            <Check className="w-3 h-3 text-white m-0.5" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  {selectedFriends.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
                        <MessageCircle className="w-4 h-4" />
                        <span>
                          Send to {selectedFriends.length} friend
                          {selectedFriends.length > 1 ? "s" : ""}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default SharePopup;
