import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import {
  MessageCircle,
  X,
  Send,
  Search,
  Phone,
  Video,
  ArrowLeft,
  Paperclip,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "./Avatar";
import { useMessaging } from "../hooks/useMessaging";
import { useAuth } from "../contexts/AuthContext";
import { getChannelMessages, getUserChannels } from "../api/chat-channel";
import useDebounce from "../hooks/useDebounce";
import { creatChannelPrivate } from "../api/chat-channel"; // Import API tạo channel mới
import { searchFriends } from "../api";

interface ChatItem {
  _id: string;
  channelId: string;
  type: "private" | "group";
  name: string;
  avatar?: string;
  lastMessage?: string;
  time?: string;
  unread: number;
  isOnline: boolean;
  messages?: any[];
  members?: any[];
}

const FloatingChatButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
  const [message, setMessage] = useState("");
  const [recentChats, setRecentChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"private" | "group">("private");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [friendSearchResults, setFriendSearchResults] = useState<any[]>([]);
  const [isSearchingFriends, setIsSearchingFriends] = useState(false);
  const { user } = useAuth();
  const {
    sendMessage: sendSocketMessage,
    newMessages,
    isConnected,
    clearNewMessages, // Thêm clearNewMessages ở đây
  } = useMessaging();
  const [searchInputValue, setSearchInputValue] = useState("");
  const searchQuery = useDebounce(searchInputValue, 300); // Debounce 300ms

  // Thêm state mới để lưu các file ảnh
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Hàm xử lý khi người dùng chọn file
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFiles(Array.from(event.target.files));
    }
  };

  // Hàm để xóa một ảnh đã chọn
  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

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
        // Cập nhật cache nếu đã có tin nhắn của channel này
        if (messageCache.current.has(message.channelId)) {
          const cachedMessages =
            messageCache.current.get(message.channelId) || [];

          // Kiểm tra trùng lặp
          const messageExists = cachedMessages.some(
            (msg) => msg.id === message._id
          );
          if (!messageExists) {
            const formattedMessage = {
              id: message._id,
              text: message.content,
              sender: "other",
              time: new Date(message.createdAt).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              // Thêm phần media nếu có
              media: message.media?.map((file: any) => ({
                url: file.url,
                type: file.type,
              })),
            };

            messageCache.current.set(message.channelId, [
              ...cachedMessages,
              formattedMessage,
            ]);
          }
        }

        // Cập nhật lastMessage trong danh sách chat
        setRecentChats((prev) =>
          prev.map((chat) =>
            chat.channelId === message.channelId
              ? {
                  ...chat,
                  lastMessage: message.content,
                  time: "Vừa xong",
                  unread: chat.unread + 1,
                }
              : chat
          )
        );

        // Cập nhật selectedChat nếu đang xem channel này
        if (selectedChat && message.channelId === selectedChat.channelId) {
          setSelectedChat((prev) => {
            if (!prev) return prev;

            const formattedMessage = {
              id: message._id,
              text: message.content,
              sender: "other",
              time: new Date(message.createdAt).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              // Thêm phần media nếu có
              media: message.media?.map((file: any) => ({
                url: file.url,
                type: file.type,
              })),
            };

            return {
              ...prev,
              messages: [...(prev.messages || []), formattedMessage],
            };
          });
        }
      });

      // Xóa các tin nhắn đã xử lý
      clearNewMessages();
    }
  }, [newMessages, clearNewMessages, selectedChat]);

  const fetchChatList = async () => {
    try {
      setLoading(true);
      const response = await getUserChannels();
      if (response.success) {
        const chats: ChatItem[] = response.data.map((channel: any) => {
          // Tìm tên hiển thị cho channel
          let displayName = "";
          let displayAvatar = "";

          if (channel.type === "group") {
            displayName = channel.name || "Group Chat";
            displayAvatar = channel.avatar;
          } else {
            // Với private channel, tìm member còn lại (không phải current user)
            const otherMember = channel.members?.find(
              (member: any) => member.userId._id !== user?._id
            );
            displayName = otherMember?.userId.fullName || "Unknown User";
            displayAvatar = otherMember?.userId.avatar_url;
          }

          return {
            _id: channel._id,
            channelId: channel.channelId,
            type: channel.type,
            name: displayName,
            avatar: displayAvatar,
            lastMessage: "Nhấn để xem tin nhắn",
            unread: 0, // TODO: Tính từ backend
            isOnline: Math.random() > 0.5, // TODO: Từ socket status
            members: channel.members,
          };
        });
        setRecentChats(chats);
      }
    } catch (error) {
      console.error("Error fetching chat list:", error);
    } finally {
      setLoading(false);
    }
  };

  // Thêm cache để lưu trữ tin nhắn đã fetch
  const messageCache = useRef(new Map<string, any[]>());
  const fetchMessages = useCallback(
    async (channelId: string, forceRefresh = false) => {
      try {
        // Kiểm tra cache trước khi fetch
        if (!forceRefresh && messageCache.current.has(channelId)) {
          const cachedMessages = messageCache.current.get(channelId);
          setSelectedChat((currentSelectedChat) => {
            if (
              currentSelectedChat &&
              currentSelectedChat.channelId === channelId
            ) {
              return {
                ...currentSelectedChat,
                messages: cachedMessages,
              };
            }
            return currentSelectedChat;
          });
          return;
        }

        setLoading(true);
        const response = await getChannelMessages(channelId);

        if (response.success) {
          const messages = response.messages.map((msg: any) => ({
            id: msg._id,
            text: msg.content,
            sender: msg.from === user?._id ? "me" : "other",
            time: new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
              hour: "2-digit",
              minute: "2-digit",
            }),
            type: "text",
            media: msg.media?.map((file: any) => ({
              url: file.url,
              type: file.type,
            })),
          }));

          // Lưu vào cache
          messageCache.current.set(channelId, messages);

          // Cập nhật UI
          setSelectedChat((currentSelectedChat) => {
            if (
              currentSelectedChat &&
              currentSelectedChat.channelId === channelId
            ) {
              return {
                ...currentSelectedChat,
                messages,
              };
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
        chat.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [recentChats, searchQuery] // Sử dụng searchQuery đã debounced
  );

  const handleSendMessage = async () => {
    // Điều kiện gửi: có tin nhắn chữ HOẶC có file được chọn
    if ((message.trim() || selectedFiles.length > 0) && selectedChat) {
      try {
        // Dữ liệu để gửi qua socket, sử dụng channelId thay vì to
        const payload = {
          channelId: selectedChat.channelId,
          content: message.trim(),
          media: selectedFiles, // Gửi mảng các đối tượng File
        };

        // 1. Cập nhật UI ngay lập tức (Optimistic Update)
        const newMessageForUI = {
          id: Date.now(),
          text: message.trim(),
          sender: "me" as const,
          time: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          // Tạo URL tạm thời để hiển thị ảnh ngay lập tức
          media: selectedFiles.map((file) => ({
            url: URL.createObjectURL(file),
            type: file.type.startsWith("image") ? "image" : "video",
          })),
        };

        const updatedMessages = selectedChat.messages
          ? [...selectedChat.messages, newMessageForUI]
          : [newMessageForUI];

        const updatedChat = {
          ...selectedChat,
          messages: updatedMessages,
          lastMessage: message.trim() || "Đã gửi tệp đính kèm",
          time: "Vừa xong",
        };
        setSelectedChat(updatedChat);

        // Cập nhật danh sách chat bên ngoài
        setRecentChats((prev) =>
          prev.map((chat) =>
            chat.channelId === selectedChat.channelId
              ? {
                  ...chat,
                  lastMessage: updatedChat.lastMessage,
                  time: "Vừa xong",
                }
              : chat
          )
        );

        // 2. Gửi dữ liệu thật qua socket
        sendSocketMessage(payload);

        // 3. Reset state sau khi gửi
        setMessage("");
        setSelectedFiles([]);

        // Auto scroll
        setTimeout(() => {
          scrollToBottom();
        }, 100);
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
  };

  const handleChatSelect = useCallback(
    async (chat: ChatItem) => {
      setSearchInputValue("");

      // Reset unread count for this chat
      setRecentChats((prev) =>
        prev.map((c) =>
          c.channelId === chat.channelId ? { ...c, unread: 0 } : c
        )
      );

      // Set selected chat first without messages
      setSelectedChat({
        ...chat,
        messages: [], // Initialize with empty array
      });

      // Then fetch messages for this chat
      await fetchMessages(chat.channelId);
    },
    [fetchMessages]
  );

  // Xử lý khi click vào bạn bè chưa có channel
  const handleCreateNewChannel = async (friend: any) => {
    try {
      setLoading(true);
      // Tạo channel mới
      const response = await creatChannelPrivate({
        userAId: user?._id,
        userBId: friend._id,
      });

      if (response.status === 200 || response.status === 201 || response.success) {
        // Fetch lại danh sách chat
        await fetchChatList();

        // Tìm channel vừa tạo
        const newChannel = response.data;

        // Tạo ChatItem từ channel mới
        const newChatItem: ChatItem = {
          _id: newChannel._id,
          channelId: newChannel.channelId,
          type: "private",
          name: friend.fullName,
          avatar: friend.avatar_url,
          lastMessage: "Nhấn để bắt đầu trò chuyện",
          unread: 0,
          isOnline: false, // Cần cập nhật từ socket
          members: newChannel.members,
        };

        // Select chat mới tạo
        handleChatSelect(newChatItem);

        // Reset search
        setSearchInputValue("");
      }
    } catch (error) {
      console.error("Error creating new channel:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBackToList = useCallback(() => {
    setSelectedChat(null);
  }, []);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSelectedChat(null);
    setSearchInputValue("");
  }, []);

  const totalUnread = useMemo(() => {
    return recentChats.reduce(
      (total, chat) =>
        total + (typeof chat.unread === "number" ? chat.unread : 0),
      0
    );
  }, [recentChats]);

  // Auto scroll to bottom function chat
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

  // Tìm kiếm bạn bè khi query thay đổi
  useEffect(() => {
    // Chỉ tìm kiếm bạn bè nếu không tìm thấy trong chat list và query không rỗng
    const searchInFriends = async () => {
      if (!searchQuery.trim()) {
        setFriendSearchResults([]);
        return;
      }

      // Kiểm tra nếu không có kết quả trong danh sách chat hiện tại
      const chatResults = recentChats.filter((chat) =>
        chat.name.toLowerCase().includes(searchQuery.toLowerCase())
      );

      if (chatResults.length === 0) {
        try {
          setIsSearchingFriends(true);
          const response = await searchFriends(searchQuery);
          // Lọc những người đã có chat với user
          const channelUserIds = recentChats
            .filter((chat) => chat.type === "private")
            .flatMap((chat) => chat.members?.map((m) => m.userId._id) || []);

          // Lọc bỏ những bạn bè đã có channel
          const filteredFriends = response.data.filter(
            (friend: any) => !channelUserIds.includes(friend._id)
          );

          setFriendSearchResults(filteredFriends);
        } catch (error) {
          console.error("Error searching friends:", error);
        } finally {
          setIsSearchingFriends(false);
        }
      } else {
        setFriendSearchResults([]);
      }
    };

    searchInFriends();
  }, [searchQuery, recentChats]);

  return (
    <>
      {/* Floating Chat Button - Hidden when popup is open */}
      <AnimatePresence>
        {!isOpen && (
          <motion.div
            className='fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50'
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
              className='w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg transition-all duration-200 flex items-center justify-center relative backdrop-blur-sm'
              style={{
                boxShadow: "0 8px 32px rgba(147, 51, 234, 0.3)",
              }}
            >
              <MessageCircle className='w-5 h-5 sm:w-6 sm:h-6' />

              {totalUnread > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className='absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg'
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
            className='fixed bottom-4 sm:bottom-6 right-4 sm:right-6 w-80 sm:w-96 h-96 sm:h-[500px] bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 z-50 overflow-hidden flex flex-col'
            style={{
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          >
            {!selectedChat ? (
              // Chat List View
              <>
                {/* Header */}
                <div className='bg-gradient-to-r from-purple-500 to-pink-500 p-4 text-white flex items-center justify-between'>
                  <div className='flex items-center space-x-2'>
                    <h3 className='font-bold text-lg font-poppins'>Message</h3>
                    <div
                      className={`w-2 h-2 rounded-full ${
                        isConnected ? "bg-green-400" : "bg-red-400"
                      }`}
                      title={isConnected ? "Đã kết nối" : "Mất kết nối"}
                    />
                  </div>
                  <div className='flex items-center space-x-2'>
                    <button
                      onClick={handleClose}
                      className='p-1.5 hover:bg-white/20 rounded-lg transition-colors'
                    >
                      <X className='w-5 h-5' />
                    </button>
                  </div>
                </div>

                {/* Search */}
                <div className='p-3 border-b border-gray-200 dark:border-gray-700'>
                  <div className='relative'>
                    <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400' />
                    <input
                      type='text'
                      value={searchInputValue} // Sử dụng giá trị input gốc
                      onChange={(e) => setSearchInputValue(e.target.value)} // Cập nhật state input
                      placeholder='Tìm kiếm...'
                      className='w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400'
                    />
                    {searchInputValue !== searchQuery && (
                      <div className='absolute right-3 top-1/2 transform -translate-y-1/2'>
                        <div className='w-3 h-3 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin'></div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chat List */}
                <div className='flex-1 overflow-y-auto'>
                  {loading ? (
                    <div className='flex justify-center items-center h-full'>
                      <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500'></div>
                    </div>
                  ) : (
                    <>
                      {/* Hiển thị kết quả tìm kiếm trong chat */}
                      {filteredChats.length > 0 && (
                        <>
                          {searchQuery && (
                            <div className='px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700'>
                              Kết quả từ trò chuyện
                            </div>
                          )}
                          {filteredChats.map((chat) => (
                            <motion.div
                              key={chat._id}
                              onClick={() => handleChatSelect(chat)}
                              whileHover={{
                                backgroundColor: "rgba(147, 51, 234, 0.05)",
                              }}
                              className='flex items-center space-x-3 p-3 cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700/50'
                            >
                              <div className='relative'>
                                <Avatar
                                  src={chat.avatar}
                                  name={chat.name}
                                  size='md'
                                />
                                {chat.isOnline && (
                                  <div className='absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full' />
                                )}
                              </div>
                              <div className='flex-1 min-w-0'>
                                <div className='flex items-center justify-between'>
                                  <h4 className='font-semibold text-gray-900 dark:text-white text-sm truncate'>
                                    {chat.name}
                                  </h4>
                                  <span className='text-xs text-gray-500 dark:text-gray-400 flex-shrink-0'>
                                    {chat.time}
                                  </span>
                                </div>
                                <p className='text-sm text-gray-600 dark:text-gray-400 truncate'>
                                  {chat.lastMessage}
                                </p>
                              </div>
                              {chat.unread > 0 && (
                                <div className='w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold flex-shrink-0'>
                                  {chat.unread > 9 ? "9+" : chat.unread}
                                </div>
                              )}
                            </motion.div>
                          ))}
                        </>
                      )}

                      {/* Hiển thị kết quả tìm kiếm trong bạn bè */}
                      {friendSearchResults.length > 0 && (
                        <>
                          <div className='px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700'>
                            Kết quả từ bạn bè
                          </div>
                          {friendSearchResults.map((friend) => (
                            <motion.div
                              key={friend._id}
                              onClick={() => handleCreateNewChannel(friend)}
                              whileHover={{
                                backgroundColor: "rgba(147, 51, 234, 0.05)",
                              }}
                              className='flex items-center space-x-3 p-3 cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700/50'
                            >
                              <div className='relative'>
                                <Avatar
                                  src={friend.avatar_url}
                                  name={friend.fullName}
                                  size='md'
                                />
                                {friend.isOnline && (
                                  <div className='absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full' />
                                )}
                              </div>
                              <div className='flex-1 min-w-0'>
                                <div className='flex items-center justify-between'>
                                  <h4 className='font-semibold text-gray-900 dark:text-white text-sm truncate'>
                                    {friend.fullName}
                                  </h4>
                                </div>
                                <p className='text-sm text-gray-600 dark:text-gray-400 truncate'>
                                  Nhấn để bắt đầu trò chuyện
                                </p>
                              </div>
                              <div className='text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full'>
                                Mới
                              </div>
                            </motion.div>
                          ))}
                        </>
                      )}

                      {/* Hiển thị loading khi đang tìm kiếm bạn bè */}
                      {isSearchingFriends && (
                        <div className='flex justify-center items-center py-4'>
                          <div className='animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500'></div>
                          <span className='ml-2 text-sm text-gray-500 dark:text-gray-400'>
                            Đang tìm kiếm...
                          </span>
                        </div>
                      )}

                      {/* Thông báo không tìm thấy kết quả */}
                      {filteredChats.length === 0 &&
                        friendSearchResults.length === 0 &&
                        !isSearchingFriends &&
                        searchQuery && (
                          <div className='flex flex-col justify-center items-center h-32 text-gray-500 dark:text-gray-400'>
                            <p>Không tìm thấy kết quả</p>
                            <p className='text-xs mt-1'>
                              Thử từ khóa khác hoặc tạo cuộc trò chuyện mới
                            </p>
                          </div>
                        )}

                      {/* Hiển thị khi không có tìm kiếm */}
                      {!searchQuery && filteredChats.length === 0 && (
                        <div className='flex justify-center items-center h-full text-gray-500 dark:text-gray-400'>
                          <p>Không có cuộc trò chuyện nào</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </>
            ) : (
              // Individual Chat View
              <>
                {/* Chat Header */}
                <div className='bg-gradient-to-r from-purple-500 to-pink-500 p-3 text-white flex items-center justify-between'>
                  <div className='flex items-center space-x-3'>
                    <button
                      onClick={handleBackToList}
                      className='p-1 hover:bg-white/20 rounded-lg transition-colors'
                    >
                      <ArrowLeft className='w-4 h-4' />
                    </button>
                    <div className='relative'>
                      <Avatar
                        src={selectedChat.avatar}
                        name={selectedChat.name}
                        size='sm'
                      />
                      {selectedChat.isOnline && (
                        <div className='absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 border border-white rounded-full' />
                      )}
                    </div>
                    <div>
                      <h3 className='font-semibold text-sm'>
                        {selectedChat.name}
                      </h3>
                      <p className='text-xs text-white/80'>
                        {selectedChat.isOnline ? "Active now" : "Active 2h ago"}
                      </p>
                    </div>
                  </div>
                  <div className='flex items-center space-x-1'>
                    <button className='p-1.5 hover:bg-white/20 rounded-lg transition-colors'>
                      <Phone className='w-4 h-4' />
                    </button>
                    <button className='p-1.5 hover:bg-white/20 rounded-lg transition-colors'>
                      <Video className='w-4 h-4' />
                    </button>
                    <button
                      onClick={handleClose}
                      className='p-1.5 hover:bg-white/20 rounded-lg transition-colors'
                    >
                      <X className='w-5 h-5' />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className='flex-1 p-3 space-y-2 overflow-y-auto'>
                  {loading ? (
                    <div className='flex justify-center items-center h-full'>
                      <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500'></div>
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
                          {/* Hiển thị media nếu có */}
                          <div className='message-media'>
                            {msg.media?.map((file: any, index: number) =>
                              file.type.startsWith("image") ? (
                                <img
                                  key={index}
                                  src={file.url}
                                  alt={`media ${index}`}
                                  className='mt-2 max-w-full rounded-lg'
                                />
                              ) : (
                                <video
                                  key={index}
                                  src={file.url}
                                  controls
                                  className='mt-2 max-w-full rounded-lg'
                                />
                              )
                            )}
                          </div>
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
                    <div className='flex justify-center items-center h-full text-gray-500 dark:text-gray-400'>
                      <p>Not message</p>
                    </div>
                  )}
                  {/* Scroll anchor */}
                  <div ref={messagesEndRef} />
                </div>

                {/* Message Input */}
                <div className='p-3 border-t border-gray-200 dark:border-gray-700'>
                  {/* Khu vực xem trước ảnh - đã cải tiến */}
                  {selectedFiles.length > 0 && (
                    <div className='pb-2 mb-2 border-b border-gray-200 dark:border-gray-700'>
                      <div className='flex space-x-2 overflow-x-auto p-1'>
                        {selectedFiles.map((file, index) => (
                          <div key={index} className='relative flex-shrink-0'>
                            {/* Hiển thị ảnh hoặc video đã chọn */}
                            {/* Sử dụng URL.createObjectURL để tạo đường dẫn tạm thời */}
                            {file.type.startsWith("image") ? (
                              <img
                                src={URL.createObjectURL(file)}
                                alt='preview'
                                className='w-16 h-16 object-cover rounded-lg'
                              />
                            ) : (
                              <video
                                src={URL.createObjectURL(file)}
                                controls
                                className='w-16 h-16 object-cover rounded-lg'
                              />
                            )}
                            <button
                              onClick={() => removeSelectedFile(index)}
                              className='absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 bg-gray-700 text-white rounded-full text-xs hover:bg-red-500 transition-colors'
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Khu vực nhập liệu */}
                  <div className='flex items-center space-x-2'>
                    {/* Nút đính kèm file - đã cải tiến */}
                    <input
                      type='file'
                      multiple
                      accept='image/*,video/*'
                      ref={fileInputRef}
                      style={{ display: "none" }}
                      onChange={handleFileChange}
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className='p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors'
                    >
                      <Paperclip className='w-5 h-5' />
                    </button>

                    {/* Ô nhập liệu */}
                    <input
                      type='text'
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && handleSendMessage()
                      }
                      placeholder='Enter your messages...'
                      className='flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400'
                    />

                    {/* Nút Gửi - đã sửa lỗi logic */}
                    <button
                      onClick={handleSendMessage}
                      disabled={!message.trim() && selectedFiles.length === 0}
                      className='p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100'
                    >
                      <Send className='w-5 h-5' />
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
