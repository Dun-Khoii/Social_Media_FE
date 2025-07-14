import React, { useState } from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, MessageCircle, Circle } from "lucide-react";
import DefaultAvatar from "./DefaultAvatar";

interface MessagingPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const MessagingPopup: React.FC<MessagingPopupProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState("");

  // Same friends data as FloatingChatButton for consistency
  const friends = [
    {
      id: 1,
      name: "DAT DEV 1",
      isOnline: true,
      lastMessage: "Hey! How are you?",
      time: "2m ago",
    },
    {
      id: 3,
      name: "DAT DEV 2",
      isOnline: true,
      lastMessage: "See you tomorrow",
      time: "3h ago",
    },
        {
      id: 3,
      name: "DAT DEV 3",
      isOnline: true,
      lastMessage: "See you tomorrow",
      time: "3h ago",
    },
        {
      id: 3,
      name: "DAT DEV 4",
      isOnline: true,
      lastMessage: "See you tomorrow",
      time: "3h ago",
    },
        {
      id: 3,
      name: "DAT DEV 5",
      isOnline: true,
      lastMessage: "See you tomorrow",
      time: "3h ago",
    },
  ];

  const filteredFriends = friends.filter((friend) =>
    friend.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStartChat = (friend: any) => {
    // Use the global openChat function
    if ((window as any).openChat) {
      (window as any).openChat(friend);
      onClose();
    }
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

          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[80vh] overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-pink-500">
                <div className="flex items-center space-x-3">
                  <MessageCircle className="w-6 h-6 text-white" />
                  <Dialog.Title className="text-xl font-bold text-white font-poppins">
                    Messenger
                  </Dialog.Title>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search */}
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm kiếm bạn bè..."
                    className="w-full pl-10 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  />
                </div>
              </div>

              {/* Friends List */}
              <div className="overflow-y-auto max-h-96">
                {filteredFriends.length > 0 ? (
                  <div className="p-2">
                    {filteredFriends.map((friend) => (
                      <button
                        key={friend.id}
                        onClick={() => handleStartChat(friend)}
                        className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="relative">
                          <DefaultAvatar name={friend.name} size="md" />
                          {friend.isOnline && (
                            <Circle className="absolute -bottom-0.5 -right-0.5 w-3 h-3 text-green-500 fill-current" />
                          )}
                        </div>
                        <div className="flex-1 text-left">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                              {friend.name}
                            </h3>
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              {friend.time}
                            </span>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                            {friend.lastMessage}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <MessageCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                    <p className="text-gray-500 dark:text-gray-400">
                      No friends found
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  Click on a friend to start chatting
                </p>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default MessagingPopup;
