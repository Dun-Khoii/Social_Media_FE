import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { MessageCircle, X, Send, Search, Phone, Video } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "./Avatar";
import {
  getChatList,
  getMessagesWithUser,
  UserInfo,
  Message,
} from "../api/chat";
import { useMessaging } from "../hooks/useMessaging";
import { useAuth } from "../contexts/AuthContext";

interface ChatItem extends UserInfo {
  _id: string;
  fullName: string;
  lastMessage?: string;
  time?: string;
  unread: number;
  isOnline: boolean;
  messages?: any[];
}

const FloatingChatButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [recentChats, setRecentChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const {
    sendMessage: sendSocketMessage,
    newMessages,
    isConnected,
  } = useMessaging();

  // Fetch chat list when component mounts or opens
  useEffect(() => {
    if (isOpen && recentChats.length === 0) {
      fetchChatList();
    }
  }, [isOpen]);

  // Listen for new messages
  useEffect(() => {
    if (newMessages.length > 0) {
      newMessages.forEach((message) => {
        // Nếu đang chat với người gửi tin nhắn này
        setSelectedChat((prev) => {
          if (prev && message.from === prev._id) {
            const formattedMessage = {
              id: message._id,
              text: message.content,
              sender: "other" as const,
              time: new Date(message.createdAt).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              }),
            };

            return {
              ...prev,
              messages: [...(prev.messages || []), formattedMessage],
            };
          }
          return prev;
        });

        // Cập nhật lastMessage trong danh sách chat
        setRecentChats((prev) =>
          prev.map((chat) =>
            chat._id === message.from
              ? {
                  ...chat,
                  lastMessage: message.content,
                  time: "Vừa xong",
                  unread: chat.unread + 1,
                }
              : chat
          )
        );
      });
    }
  }, [newMessages]);

  const fetchChatList = async () => {
    try {
      setLoading(true);
      const response = await getChatList();
      if (response.data.success) {
        const chats: ChatItem[] = response.data.users.map((user: UserInfo) => ({
          ...user,
          id: user._id,
          name: user.fullName,
          avatar_url: user.avatar_url,
          lastMessage: "Nhấn để xem tin nhắn",
          time: "Mới",
          unread: 0,
          isOnline: Math.random() > 0.5, // Random online status for demo
        }));
        setRecentChats(chats);
      }
    } catch (error) {
      console.error("Error fetching chat list:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = useCallback(
    async (userId: string, chatData: ChatItem) => {
      try {
        setLoading(true);
        const response = await getMessagesWithUser(userId);
        if (response.data.success) {
          console.log("Fetched messages:", response.data.messages);
          const messages = response.data.messages.map((msg: Message) => ({
            id: msg._id,
            text: msg.content,
            sender: msg.from === user?._id ? "me" : "other",
            time: new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            type: "text",
          }));

          // Update selected chat with messages - only if this is still the selected chat
          console.log("Fetched messages count:", messages.length);
          console.log("Chat data:", chatData);

          setSelectedChat((currentSelectedChat) => {
            // Only update if this is still the selected chat
            if (currentSelectedChat && currentSelectedChat._id === userId) {
              const updatedChat = {
                ...currentSelectedChat,
                messages,
              };
              console.log("Updated chat with messages:", updatedChat);
              return updatedChat;
            }
            return currentSelectedChat;
          });
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoading(false);
      }
    },
    [user?._id]
  );

  const filteredChats = useMemo(
    () =>
      recentChats.filter((chat) =>
        chat.fullName.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [recentChats, searchQuery]
  );

  const handleSendMessage = async () => {
    if (message.trim() && selectedChat) {
      try {
        // Gửi tin nhắn qua socket
        const success = sendSocketMessage(selectedChat._id, message.trim());

        if (success) {
          const newMessage = {
            id: Date.now(),
            text: message,
            sender: "me" as const,
            time: new Date().toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          // Cập nhật tin nhắn ngay lập tức trong UI
          const updatedMessages = selectedChat.messages
            ? [...selectedChat.messages, newMessage]
            : [newMessage];
          const updatedChat = {
            ...selectedChat,
            messages: updatedMessages,
            lastMessage: message,
            time: "Vừa xong",
          };

          setSelectedChat(updatedChat);

          // Update the chat in recentChats list
          setRecentChats((prev) =>
            prev.map((chat) =>
              chat._id === selectedChat._id
                ? { ...chat, lastMessage: message, time: "Vừa xong" }
                : chat
            )
          );

          setMessage("");

          // Auto scroll to bottom after sending message
          setTimeout(() => {
            scrollToBottom();
          }, 100);
        } else {
          console.error("Failed to send message via socket");
        }
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  };

  const handleChatSelect = useCallback(
    async (chat: ChatItem) => {
      console.log("Chat selected:", chat);
      setSearchQuery("");

      // Reset unread count for this chat
      setRecentChats((prev) =>
        prev.map((c) => (c._id === chat._id ? { ...c, unread: 0 } : c))
      );

      // Set selected chat first without messages
      setSelectedChat({
        ...chat,
        messages: [], // Initialize with empty array
      });

      // Then fetch messages for this chat
      await fetchMessages(chat._id, chat);
    },
    [fetchMessages]
  );

  const handleBackToList = useCallback(() => {
    setSelectedChat(null);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSelectedChat(null);
    setSearchQuery("");
  }, []);

  const totalUnread = useMemo(
    () => recentChats.reduce((total, chat) => total + chat.unread, 0),
    [recentChats]
  );

  // Auto scroll to bottom function
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Auto scroll when messages change
  useEffect(() => {
    if (selectedChat && selectedChat.messages) {
      // Small delay to ensure DOM has updated
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    }
  }, [selectedChat?.messages, scrollToBottom]);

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
                  <div className="flex items-center space-x-2">
                    <h3 className="font-bold text-lg font-poppins">Tin nhắn</h3>
                    <div
                      className={`w-2 h-2 rounded-full ${
                        isConnected ? "bg-green-400" : "bg-red-400"
                      }`}
                      title={isConnected ? "Đã kết nối" : "Mất kết nối"}
                    />
                  </div>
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
                  {loading ? (
                    <div className="flex justify-center items-center h-full">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                    </div>
                  ) : filteredChats.length > 0 ? (
                    filteredChats.map((chat) => (
                      <motion.div
                        key={chat._id}
                        onClick={() => handleChatSelect(chat)}
                        whileHover={{
                          backgroundColor: "rgba(147, 51, 234, 0.05)",
                        }}
                        className="flex items-center space-x-3 p-3 cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700/50"
                      >
                        <div className="relative">
                          <Avatar
                            src={chat.avatar_url}
                            name={chat.fullName}
                            size="md"
                          />
                          {chat.isOnline && (
                            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                              {chat.fullName}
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
                    ))
                  ) : (
                    <div className="flex justify-center items-center h-full text-gray-500 dark:text-gray-400">
                      <p>Không có cuộc trò chuyện nào</p>
                    </div>
                  )}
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
                      <X className="w-4 h-4 rotate-45" />
                    </button>
                    <div className="relative">
                      <Avatar
                        src={selectedChat.avatar_url}
                        name={selectedChat.fullName}
                        size="sm"
                      />
                      {selectedChat.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 border border-white rounded-full" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">
                        {selectedChat.fullName}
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
                  {loading ? (
                    <div className="flex justify-center items-center h-full">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                    </div>
                  ) : selectedChat.messages &&
                    selectedChat.messages.length > 0 ? (
                    selectedChat.messages.map((msg: any) => (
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
                    ))
                  ) : (
                    <div className="flex justify-center items-center h-full text-gray-500 dark:text-gray-400">
                      <p>Chưa có tin nhắn nào</p>
                    </div>
                  )}
                  {/* Scroll anchor */}
                  <div ref={messagesEndRef} />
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
