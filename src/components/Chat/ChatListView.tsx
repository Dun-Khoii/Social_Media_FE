import React, { useState, useRef, useEffect } from "react";
import {
  MoreVertical,
  Plus,
  Search,
  VolumeX,
  Volume2,
  Trash2,
  X,
} from "lucide-react";
import Avatar from "../Avatar";
import { motion } from "framer-motion";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { useAuth } from "../../contexts/AuthContext";

interface ChatListViewProps {
  isConnected: boolean;
  handleShowCreateGroup: () => void;
  handleClose: () => void;
  searchInputValue: string;
  setSearchInputValue: (value: string) => void;
  searchQuery: string;
  loading: boolean;
  chats: ChatItem[];
  handleChatSelect: (chat: ChatItem) => void;
  handleCreateNewChannel: (friend: any) => void;
  friendSearchResults: any[];
  isSearchingFriends: boolean;
  handleMuteChat?: (channelId: string, isMuted: boolean) => Promise<void>;
  handleDeleteChat?: (channelId: string) => Promise<void>;
}

const ChatListView: React.FC<ChatListViewProps> = ({
  isConnected,
  handleShowCreateGroup,
  handleClose,
  searchInputValue,
  setSearchInputValue,
  searchQuery,
  loading,
  chats,
  handleChatSelect,
  handleCreateNewChannel,
  friendSearchResults,
  isSearchingFriends,
  handleMuteChat,
  handleDeleteChat,
}) => {
  const [activeFilter, setActiveFilter] = useState<
    "unread" | "group" | "private" | "all"
  >("all");
  const { user } = useAuth();
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Filter chats based on selected filter
  const getFilteredChatsByType = (chats: any[]) => {
    switch (activeFilter) {
      case "unread":
        return chats.filter((chat) => chat.unread > 0);
      case "group":
        return chats.filter((chat) => chat.type === "group");
      case "private":
        return chats.filter((chat) => chat.type === "private");
      case "all":
      default:
        return chats;
    }
  };

  const displayedChats = getFilteredChatsByType(chats);
  const filterButtons = [
    { key: "all", label: "All" },
    { key: "unread", label: "Unread" },
    { key: "group", label: "Group" },
    { key: "private", label: "Friends" },
  ] as const;

  const toggleMenu = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    setOpenMenuId(openMenuId === chatId ? null : chatId);
  };

  const handleMuteToggle = async (
    e: React.MouseEvent,
    channelId: string,
    isMuted: boolean
  ) => {
    e.stopPropagation();
    if (handleMuteChat) {
      await handleMuteChat(channelId, !isMuted);
    }
    setOpenMenuId(null);
  };

  const handleDelete = async (e: React.MouseEvent, channelId: string) => {
    e.stopPropagation();
    if (handleDeleteChat) {
      await handleDeleteChat(channelId);
    }
    setOpenMenuId(null);
  };

  return (
    <>
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 text-white flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <h3 className="font-bold text-lg font-poppins">Message</h3>
          <div
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-green-400" : "bg-red-400"
            }`}
            title={isConnected ? "Online" : "Offline"}
          />
        </div>
        <div className="flex items-center space-x-2">
          <button onClick={handleShowCreateGroup}>
            <Plus className="w-5 h-5" />
          </button>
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
            value={searchInputValue}
            onChange={(e) => setSearchInputValue(e.target.value)}
            placeholder="Search..."
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
          />
          {searchInputValue !== searchQuery && (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              <div className="w-3 h-3 rounded-full border-2 border-gray-300 border-t-purple-500 animate-spin"></div>
            </div>
          )}
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="px-3 py-2 border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-1 overflow-x-auto scrollbar-hide">
          {filterButtons.map(({ key, label }) => {
            const isActive = activeFilter === key;
            const count =
              key === "all"
                ? chats.length
                : key === "unread"
                ? chats.filter((chat) => chat.unread > 0).length
                : key === "group"
                ? chats.filter((chat) => chat.type === "group").length
                : chats.filter((chat) => chat.type === "private").length;

            return (
              <motion.button
                key={key}
                onClick={() => setActiveFilter(key)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`
                  flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap
                  ${
                    isActive
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-sm"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }
                `}
              >
                <span>{label}</span>
                {count > 0 && (
                  <span
                    className={`
                    px-1.5 py-0.5 rounded-full text-xs font-bold min-w-[16px] text-center
                    ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-purple-500 text-white"
                    }
                  `}
                  >
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
          </div>
        ) : (
          <>
            {/* Hiển thị kết quả tìm kiếm trong chat */}
            {displayedChats.length > 0 && (
              <>
                {(searchQuery || activeFilter !== "all") && (
                  <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
                    <span>
                      {searchQuery
                        ? `Search results from chat (${displayedChats.length})`
                        : `${
                            filterButtons.find((f) => f.key === activeFilter)
                              ?.label
                          } (${displayedChats.length})`}
                    </span>
                  </div>
                )}
                {displayedChats.map((chat) => {
                  const me = chat.members?.find(
                    (m: { userId: { _id: string } }) => m.userId._id === user?._id
                  );
                  const isMuted = me?.isMuted ?? false;
                  return (
                    <motion.div
                      key={chat._id}
                      onClick={() => handleChatSelect(chat)}
                      whileHover={{
                        backgroundColor: "rgba(147, 51, 234, 0.05)",
                      }}
                      className={`
                      flex items-center space-x-3 p-3 cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700/50 relative
                      ${
                        chat.unread > 0
                          ? "bg-purple-50 dark:bg-purple-900/10"
                          : ""
                      }
                    `}
                    >
                      <div className="relative">
                        <Avatar src={chat.avatar} name={chat.name} size="md" />
                        {chat.isOnline && (
                          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <h4
                              className={`font-semibold text-sm truncate ${
                                chat.unread > 0
                                  ? "text-gray-900 dark:text-white"
                                  : "text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {chat.name}
                            </h4>
                            {chat.type === "group" && (
                              <span className="text-xs px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 rounded-full">
                                Group
                              </span>
                            )}
                            {isMuted && (
                              <VolumeX className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                            )}
                          </div>
                        </div>
                        <p
                          className={`text-sm truncate ${
                            chat.unread > 0
                              ? "text-gray-900 dark:text-white font-medium"
                              : "text-gray-600 dark:text-gray-400"
                          }`}
                        >
                          {chat.lastMessage}
                        </p>
                      </div>
                      {chat.unread > 0 && (
                        <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold flex-shrink-0">
                          {chat.unread > 9 ? "9+" : chat.unread}
                        </div>
                      )}
                      <div className="relative">
                        <button
                          onClick={(e) =>
                            toggleMenu(e, chat.channelId || chat._id)
                          }
                          className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <MoreVertical className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </button>

                        {openMenuId === (chat.channelId || chat._id) && (
                          <div
                            ref={menuRef}
                            className="absolute right-0 mt-1 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg z-10 py-1 ring-1 ring-black ring-opacity-5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              onClick={(e) =>
                                handleMuteToggle(e, chat.channelId, isMuted)
                              }
                              className="flex items-center w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              {isMuted ? (
                                <>
                                  <Volume2 className="w-4 h-4 mr-2" />
                                  <span>Unmute</span>
                                </>
                              ) : (
                                <>
                                  <VolumeX className="w-4 h-4 mr-2" />
                                  <span>Mute</span>
                                </>
                              )}
                            </button>
                            <button
                              onClick={(e) => handleDelete(e, chat.channelId)}
                              className="flex items-center w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              <span>Delete</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </>
            )}

            {/* Hiển thị kết quả tìm kiếm trong bạn bè */}
            {friendSearchResults.length > 0 && (
              <>
                <div className="px-3 py-2 text-xs font-medium text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
                  <span>
                    Result from friends ({friendSearchResults.length})
                  </span>
                </div>
                {friendSearchResults.map((friend) => (
                  <motion.div
                    key={friend._id}
                    onClick={() => handleCreateNewChannel(friend)}
                    whileHover={{
                      backgroundColor: "rgba(147, 51, 234, 0.05)",
                    }}
                    className="flex items-center space-x-3 p-3 cursor-pointer transition-colors border-b border-gray-100 dark:border-gray-700/50"
                  >
                    <div className="relative">
                      <Avatar
                        src={friend.avatar_url}
                        name={friend.fullName}
                        size="md"
                      />
                      {friend.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                          {friend.fullName}
                        </h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        Click to start a conversation
                      </p>
                    </div>
                    <div className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-300 rounded-full">
                      New
                    </div>
                  </motion.div>
                ))}
              </>
            )}

            {/* Hiển thị loading khi đang tìm kiếm bạn bè */}
            {isSearchingFriends && (
              <div className="flex justify-center items-center py-4">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-500"></div>
                <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
                  Searching...
                </span>
              </div>
            )}

            {/* Thông báo không tìm thấy kết quả */}
            {chats.length === 0 &&
              friendSearchResults.length === 0 &&
              !isSearchingFriends &&
              searchQuery && (
                <div className="flex flex-col justify-center items-center h-32 text-gray-500 dark:text-gray-400">
                  <p>No results found</p>
                  <p className="text-xs mt-1">
                    Try a different keyword or create a new conversation
                  </p>
                </div>
              )}

            {/* Hiển thị khi không có tìm kiếm */}
            {!searchQuery && chats.length === 0 && (
              <div className="flex justify-center items-center h-full text-gray-500 dark:text-gray-400">
                <p>No conversations found</p>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default ChatListView;
