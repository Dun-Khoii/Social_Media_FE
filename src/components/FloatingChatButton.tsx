import React, { useState } from "react";
import {
  MessageCircle,
  X,
  Send,
  Search,
  Phone,
  Video,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import DefaultAvatar from "./DefaultAvatar";
import { useApp } from "../contexts/AppContext";
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

const FloatingChatButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const { setShowMessagingPopup } = useApp();

  const recentChats = [
    {
      id: 1,
      name: "Amanda Johnson",
      lastMessage: "Hey! How are you doing?",
      time: "2m ago",
      unread: 2,
      isOnline: true,
      messages: [
        {
          id: 1,
          text: "Hey! How are you doing?",
          sender: "other",
          time: "2m ago",
        },
        {
          id: 2,
          text: "I'm good! Just working on some designs",
          sender: "me",
          time: "1m ago",
        },
        {
          id: 3,
          text: "That sounds great! Can't wait to see them",
          sender: "other",
          time: "now",
        },
      ],
    },
    {
      id: 2,
      name: "John Smith",
      lastMessage: "Thanks for the help!",
      time: "1h ago",
      unread: 0,
      isOnline: false,
      messages: [
        {
          id: 1,
          text: "Could you help me with this project?",
          sender: "other",
          time: "2h ago",
        },
        {
          id: 2,
          text: "Sure! What do you need help with?",
          sender: "me",
          time: "2h ago",
        },
        {
          id: 3,
          text: "Thanks for the help!",
          sender: "other",
          time: "1h ago",
        },
      ],
    },
    {
      id: 3,
      name: "Rosaline Kumar",
      lastMessage: "See you tomorrow",
      time: "3h ago",
      unread: 1,
      isOnline: true,
      messages: [
        {
          id: 1,
          text: "Are we still meeting tomorrow?",
          sender: "other",
          time: "4h ago",
        },
        {
          id: 2,
          text: "Yes, at 2 PM as planned",
          sender: "me",
          time: "3h ago",
        },
        { id: 3, text: "See you tomorrow", sender: "other", time: "3h ago" },
      ],
    },
    {
      id: 4,
      name: "David Wilson",
      lastMessage: "Great work on the project",
      time: "1d ago",
      unread: 0,
      isOnline: false,
      messages: [
        {
          id: 1,
          text: "Great work on the project",
          sender: "other",
          time: "1d ago",
        },
        {
          id: 2,
          text: "Thank you! I really enjoyed working on it",
          sender: "me",
          time: "1d ago",
        },
      ],
    },
    {
      id: 5,
      name: "Lisa Wang",
      lastMessage: "Let's catch up soon",
      time: "2d ago",
      unread: 3,
      isOnline: true,
      messages: [
        {
          id: 1,
          text: "It's been a while since we talked",
          sender: "other",
          time: "2d ago",
        },
        { id: 2, text: "Let's catch up soon", sender: "other", time: "2d ago" },
      ],
    },
    {
      id: 6,
      name: "Mike Rodriguez",
      lastMessage: "Perfect! Thanks",
      time: "3d ago",
      unread: 0,
      isOnline: false,
      messages: [
        {
          id: 1,
          text: "Can you send me the files?",
          sender: "other",
          time: "3d ago",
        },
        { id: 2, text: "Sure, sending them now", sender: "me", time: "3d ago" },
        { id: 3, text: "Perfect! Thanks", sender: "other", time: "3d ago" },
      ],
    },
  ];

  const filteredChats = recentChats.filter((chat) =>
    chat.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSendMessage = () => {
    if (message.trim() && selectedChat) {
      const newMessage = {
        id: Date.now(),
        text: message,
        sender: "me",
        time: "now",
      };

      // Update the selected chat's messages
      const updatedChat = {
        ...selectedChat,
        messages: [...selectedChat.messages, newMessage],
        lastMessage: message,
        time: "now",
      };

      setSelectedChat(updatedChat);
      setMessage("");
    }
  };

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat);
    setSearchQuery("");
  };

  const handleBackToList = () => {
    setSelectedChat(null);
  };

  const handleClose = () => {
    setIsOpen(false);
    setSelectedChat(null);
    setSearchQuery("");
  };

  const totalUnread = recentChats.reduce(
    (total, chat) => total + chat.unread,
    0
  );

  return (
    <>
      {/* Floating Chat Button - Hidden when popup is open */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50"
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            <motion.button
              onClick={() => setIsOpen(true)}
              whileHover={{
                scale: 1.1,
                boxShadow: "0 10px 25px rgba(147, 51, 234, 0.4)",
              }}
              whileTap={{ scale: 0.9 }}
              className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg transition-all duration-200 flex items-center justify-center relative backdrop-blur-sm"
              style={{
                boxShadow: "0 8px 32px rgba(147, 51, 234, 0.3)",
              }}
            >
              <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />

              {totalUnread > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg"
                >
                  {totalUnread > 9 ? "9+" : totalUnread}
                </motion.span>
              )}
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Popup - Messenger Style */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 w-80 sm:w-96 h-96 sm:h-[500px] bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 z-50 overflow-hidden flex flex-col"
            style={{
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          >
            {!selectedChat ? (
              // Chat List View
              <>
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 text-white flex items-center justify-between">
                  <h3 className="font-bold text-lg font-poppins">Tin nhắn</h3>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleClose}
                      className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Search */}
                <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Tìm kiếm..."
                      className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    />
                  </div>
                </div>

                {/* Chat List */}
                <div className="flex-1 overflow-y-auto">
                  {filteredChats.map((chat) => (
                    <motion.div
                      key={chat.id}
                      onClick={() => handleChatSelect(chat)}
                      whileHover={{
                        backgroundColor: "rgba(147, 51, 234, 0.05)",
                      }}
                      className="flex items-center space-x-3 p-3 cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700/50"
                    >
                      <div className="relative">
                        <DefaultAvatar name={chat.name} size="md" />
                        {chat.isOnline && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                            {chat.name}
                          </h4>
                          <span className="text-xs text-gray-500 dark:text-gray-400 flex-shrink-0">
                            {chat.time}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                          {chat.lastMessage}
                        </p>
                      </div>
                      {chat.unread > 0 && (
                        <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold flex-shrink-0">
                          {chat.unread > 9 ? "9+" : chat.unread}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              </>
            ) : (
              // Individual Chat View
              <>
                {/* Chat Header */}
                <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 text-white flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={handleBackToList}
                      className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <FaArrowRight className="w-4 h-4 rotate-180" />
                      
                    </button>
                    <div className="relative">
                      <DefaultAvatar name={selectedChat.name} size="sm" />
                      {selectedChat.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 border border-white rounded-full" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">
                        {selectedChat.name}
                      </h3>
                      <p className="text-xs text-white/80">
                        {selectedChat.isOnline ? "Active now" : "Active 2h ago"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button className="p-1.5 hover:bg-white/20 rounded-lg transition-colors">
                      <Phone className="w-4 h-4" />
                    </button>
                    <button className="p-1.5 hover:bg-white/20 rounded-lg transition-colors">
                      <Video className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleClose}
                      className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 p-3 space-y-2 overflow-y-auto">
                  {selectedChat.messages.map((msg: any) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.sender === "me" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-xs px-3 py-2 rounded-2xl text-sm ${
                          msg.sender === "me"
                            ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                            : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                        }`}
                      >
                        <p>{msg.text}</p>
                        <p
                          className={`text-xs mt-1 ${
                            msg.sender === "me"
                              ? "text-white/70"
                              : "text-gray-500 dark:text-gray-400"
                          }`}
                        >
                          {msg.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Message Input */}
                <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleSendMessage()
                      }
                      placeholder="Type a message..."
                      className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={!message.trim()}
                      className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingChatButton;
