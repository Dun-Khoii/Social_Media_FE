import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import {
  getUserChannels,
  creatChannelPrivate,
  getUserOnlineStatus,
  muteGroupChat,
  deleteChat,
  restoreChat,
} from "../../api/chat-channel";
import { searchFriends } from "../../api";
import { useAuth } from "../../contexts/AuthContext";
import useDebounce from "../useDebounce";
import { formatDateToAgo } from "../../utils/ConvertDate";
import { useTingSound } from "../../utils/soundTing";
import { useChatWidget } from "./useChatWidget";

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
  lastMessageTime?: string; // Add timestamp for sorting
  lastActive?: string; // Add last active time
}

export const useChatList = () => {
  const [recentChats, setRecentChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [friendSearchResults, setFriendSearchResults] = useState<any[]>([]);
  const [isSearchingFriends, setIsSearchingFriends] = useState(false);
const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);
  // Refs để tránh infinite loop
  const searchAbortController = useRef<AbortController | null>(null);
  const lastSearchQuery = useRef<string>("");
  const hasInitialFetch = useRef<boolean>(false);

  const { user } = useAuth();
  const searchQuery = useDebounce(searchInputValue, 300);

  // Memoize user ID để tránh dependency thay đổi liên tục
  const userId = useMemo(() => user?._id, [user?._id]);

  const ting = useTingSound();

  const [userOnlineStatus, setUserOnlineStatus] = useState<any[]>([]);
  const fetchUserOnlineStatus = useCallback(async () => {
    if (!userId) return;

    try {
      const response = await getUserOnlineStatus();
      if (response?.success) {
        setUserOnlineStatus(response.data.onlineStatuses);
        return response.data.onlineStatuses;
      }
    } catch (error) {
      console.error("Error fetching user online status:", error);
    }
    return [];
  }, [userId]);
  // Fetch chat list - sử dụng unreadCount từ getUserChannels
  const fetchChatList = useCallback(async () => {
    if (!userId) return; // Early return nếu chưa có user
    try {
      setLoading(true);

      const response = await getUserChannels();
      if (response?.success) {
        const chats: ChatItem[] = response.data.map((channel: any) => {
          let displayName = "";
          let displayAvatar = "";

          if (channel.type === "group") {
            displayName = channel.name || "Group Chat";
            displayAvatar = channel.avatar;
          } else {
            const otherMember = channel.members?.find(
              (member: any) => member.userId._id !== userId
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
            lastMessage: channel.lastMessage || "Click to show messages",
            unread: channel.unreadCount || 0, // Backend đã tính unreadCount
            members: channel.members,
            lastMessageTime:
              channel.lastMessageTime || channel.updatedAt || channel.createdAt, // Add timestamp for sorting
          };
        });

        // Sort chats by last message time (newest first)
        const sortedChats = chats.sort((a, b) => {
          const timeA = new Date(a.lastMessageTime || 0).getTime();
          const timeB = new Date(b.lastMessageTime || 0).getTime();
          return timeB - timeA; // Newest first
        });

        setRecentChats(sortedChats);
      }
    } catch (error) {
      console.error("Error fetching chat list:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const handleMuteChat = async (channelId: string, isMuted: boolean) => {
    if (!userId) return;

    try {
      const response = await muteGroupChat(channelId, isMuted);
      if (response?.success) {
        // Update local chat list
        setRecentChats((prevChats) =>
          prevChats.map((chat) => {
            if (chat.channelId !== channelId) return chat;

            return {
              ...chat,
              members: chat.members.map((member) =>
                member.userId === userId || member.userId?._id === userId
                  ? { ...member, isMuted }
                  : member
              ),
            };
          })
        );
      }
    } catch (error) {
      console.error("Error muting chat:", error);
    }
  };

  const handleDeleteChat = async (channelId: string) => {
    if (!userId) return;

    try {
      const response = await deleteChat(channelId);
      if (response?.success) {
        // Update local chat list
        setRecentChats((prevChats) =>
          prevChats.filter((chat) => chat.channelId !== channelId)
        );
      }
    } catch (error) {
      console.error("Error deleting chat:", error);
    }
  };

  const handleRestoreChat = async (channelId: string) => {
    if (!userId) return;

    try {
      const response = await restoreChat(channelId);
      if (response?.success) {
        // Update local chat list
        setRecentChats((prevChats) =>
          prevChats.map((chat) => {
            if (chat.channelId === channelId) {
              return { ...chat, isDelete: false };
            }
            return chat;
          })
        );
      }
    } catch (error) {
      console.error("Error restoring chat:", error);
    }
  };

  const updateChatOnlineStatus = (onlineStatuses: any[]) => {
    setRecentChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.type === "group") {
          const onlineStatus = chat.members.some((member: any) => {
            if (member.userId._id.toString() === userId.toString()) return false;
            const friendStatus = onlineStatuses.find(
              (f) => f.friendId === member.userId._id.toString()
            );
            return friendStatus?.isOnline === true;
          });
          return { ...chat, isOnline: onlineStatus };
        } else {
          const otherMember = chat.members?.find(
            (member: any) => member.userId._id !== userId
          );
          const friendStatus = onlineStatuses.find(
            (f) => f.friendId === otherMember?.userId._id
          );
          return { ...chat, isOnline: friendStatus?.isOnline ?? false, lastActive: formatDateToAgo(friendStatus?.lastActive) ?? null };
        }
      })
    );
    setSelectedChat((prevChat: any) => {
      if (!prevChat) return prevChat;

      if (prevChat.type === "group") {
        const onlineStatus = prevChat.members.some((member: any) => {
          if (member.userId._id.toString() === userId.toString()) return false;
          const friendStatus = onlineStatuses.find(
            (f) => f.friendId === member.userId._id.toString()
          );
          return friendStatus?.isOnline === true;
        });
        return { ...prevChat, isOnline: onlineStatus };
      } else {
        const otherMember = prevChat.members?.find(
          (member: any) => member.userId._id !== userId
        );
        const friendStatus = onlineStatuses.find(
          (f) => f.friendId === otherMember?.userId._id
        );
        return {
          ...prevChat,
          isOnline: friendStatus?.isOnline ?? false,
          lastActive: formatDateToAgo(friendStatus?.lastActive) ?? null,
        };
      }
    });
  };

  // Update online status every 10 seconds
  useEffect(() => {
    if (!userId) return;

    const interval = setInterval(async () => {
      const onlineStatuses = await fetchUserOnlineStatus();
      setUserOnlineStatus(onlineStatuses);
      updateChatOnlineStatus(onlineStatuses);
    }, 30000);

    return () => clearInterval(interval);
  }, [userId, fetchUserOnlineStatus]);

  // Handle create new channel
  const handleCreateNewChannel = useCallback(
    async (friend: any) => {
      if (!userId) return;

      try {
        setLoading(true);
        const response = await creatChannelPrivate({
          userAId: userId,
          userBId: friend._id,
        });

        if (
          response.status === 200 ||
          response.status === 201 ||
          response.success
        ) {
          // Fetch lại chat list thay vì gọi fetchChatList (tránh dependency)
          const newResponse = await getUserChannels();
          if (newResponse.success) {
            const chats: ChatItem[] = newResponse.data.map((channel: any) => {
              let displayName = "";
              let displayAvatar = "";
              let onlineStatus = false;

              if (channel.type === "group") {
                displayName = channel.name || "Group Chat";
                displayAvatar = channel.avatar;
              } else {
                const otherMember = channel.members?.find(
                  (member: any) => member.userId._id !== userId
                );
                displayName = otherMember?.userId.fullName || "Unknown User";
                displayAvatar = otherMember?.userId.avatar_url;
                const friendStatus = userOnlineStatus.find(
                  (f) => f.friendId === otherMember?.userId._id
                );
                onlineStatus = friendStatus ? friendStatus.isOnline : false;
              }

              return {
                _id: channel._id,
                channelId: channel.channelId,
                type: channel.type,
                name: displayName,
                avatar: displayAvatar,
                lastMessage: channel.lastMessage || "Click to show messages",
                unread: channel.unreadCount || 0,
                isOnline: onlineStatus,
                members: channel.members,
                lastMessageTime:
                  channel.lastMessageTime ||
                  channel.updatedAt ||
                  channel.createdAt, // Add timestamp
              };
            });
            setRecentChats(chats);
          }

          const newChannel = response.data;
          const newChatItem: ChatItem = {
            _id: newChannel._id,
            channelId: newChannel.channelId,
            type: "private",
            name: friend.fullName,
            avatar: friend.avatar_url,
            lastMessage: "Click to start a conversation",
            lastMessageTime: new Date().toISOString(), // Add current timestamp for new chats
            unread: 0,
            isOnline: false,
            members: newChannel.members,
          };

          setSearchInputValue("");
          return newChatItem;
        }
      } catch (error) {
        console.error("Error creating new channel:", error);
      } finally {
        setLoading(false);
      }
    },
    [userId] // Chỉ depend vào userId
  );

  // Mark chat as read
  const markChatAsRead = useCallback((channelId: string) => {
    setRecentChats((prev) =>
      prev.map((chat) =>
        chat.channelId === channelId ? { ...chat, unread: 0 } : chat
      )
    );
  }, []);

  // Update chat with new message and move to top
  const updateChatWithNewMessage = useCallback(
    (channelId: string, message: any, isCurrentChat: boolean = false) => {
      setRecentChats((prev) => {
        // Find the chat to update
        const chatIndex = prev.findIndex(
          (chat) => chat.channelId === channelId
        );
        if (chatIndex === -1) return prev; // Chat not found, return unchanged

        // Create updated chat
        const updatedChat = {
          ...prev[chatIndex],
          lastMessage: message.content || "Attachment sent",
          time: "Just now",
          lastMessageTime: new Date().toISOString(), // Add current timestamp
          // Only increase unread count if user is not currently viewing this chat
          unread: isCurrentChat ? 0 : (prev[chatIndex].unread || 0) + 1,
        };
        const me = updatedChat.members?.find((m) => m.userId._id === userId);
        if (me && !me.isMuted) {
          ting.current?.play();
        }

        // Remove old chat and add updated chat to the beginning
        const otherChats = prev.filter((_, index) => index !== chatIndex);
        return [updatedChat, ...otherChats];
      });
    },
    [userId, ting]
  );

  // Update chat when user sends message and move to top
  const updateChatWithSentMessage = useCallback(
    (channelId: string, lastMessage: string, time: string) => {
      setRecentChats((prev) => {
        // Find the chat to update
        const chatIndex = prev.findIndex(
          (chat) => chat.channelId === channelId
        );
        if (chatIndex === -1) return prev; // Chat not found, return unchanged

        // Create updated chat
        const updatedChat = {
          ...prev[chatIndex],
          lastMessage,
          time,
          lastMessageTime: new Date().toISOString(), // Add current timestamp
          unread: 0, // Reset unread to 0 since user sent the message
        };

        // Remove old chat and add updated chat to the beginning
        const otherChats = prev.filter((_, index) => index !== chatIndex);
        return [updatedChat, ...otherChats];
      });
    },
    []
  );

  // Get filtered chats
  const filteredChats = useMemo(
    () =>
      recentChats.filter((chat) =>
        chat.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [recentChats, searchQuery]
  );

  // Calculate total unread
  const totalUnread = useMemo(() => {
    return recentChats.reduce(
      (total, chat) =>
        total + (typeof chat.unread === "number" ? chat.unread : 0),
      0
    );
  }, [recentChats]);

  // Memoize channel user IDs - STABLE reference
  const channelUserIds = useMemo(() => {
    return recentChats
      .filter((chat) => chat.type === "private")
      .flatMap((chat) => chat.members?.map((m) => m.userId._id) || [])
      .join(","); // Convert to string để so sánh stable
  }, [recentChats]);

  // Auto-fetch ONLY on mount và khi có userId
  useEffect(() => {
    if (userId && !hasInitialFetch.current) {
      hasInitialFetch.current = true;
      fetchChatList();
    }
  }, [userId, fetchChatList]);

  // Friend search effect - OPTIMIZED
  useEffect(() => {
    const searchInFriends = async () => {
      // Early returns
      if (!searchQuery.trim()) {
        setFriendSearchResults([]);
        lastSearchQuery.current = "";
        return;
      }

      if (searchQuery === lastSearchQuery.current) {
        return;
      }

      // Cancel previous search
      if (searchAbortController.current) {
        searchAbortController.current.abort();
      }

      try {
        setIsSearchingFriends(true);
        searchAbortController.current = new AbortController();

        // Always search friends when there's a search query, don't depend on chat results
        const response = await searchFriends(searchQuery);

        if (searchAbortController.current?.signal.aborted) {
          return;
        }

        // Parse channelUserIds từ string
        const userIdsArray = channelUserIds
          ? channelUserIds.split(",").filter(Boolean)
          : [];

        const filteredFriends = response.data.filter(
          (friend: any) => !userIdsArray.includes(friend._id)
        );

        setFriendSearchResults(filteredFriends);
        lastSearchQuery.current = searchQuery;
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Error searching friends:", error);
          setFriendSearchResults([]);
        }
      } finally {
        setIsSearchingFriends(false);
      }
    };

    const timeoutId = setTimeout(searchInFriends, 300); // Tăng debounce time

    return () => {
      clearTimeout(timeoutId);
      if (searchAbortController.current) {
        searchAbortController.current.abort();
      }
    };
  }, [searchQuery, channelUserIds]); // Loại bỏ filteredChats dependency

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (searchAbortController.current) {
        searchAbortController.current.abort();
      }
    };
  }, []);

  return {
    // Display data (read-only)
    chats: filteredChats,
    totalUnread,
    loading,
    selectedChat,
    setSelectedChat,

    // Search state
    searchInputValue,
    setSearchInputValue,
    searchQuery,
    friendSearchResults,
    setFriendSearchResults,
    isSearchingFriends,

    // Actions
    fetchChatList,
    handleCreateNewChannel,
    handleMuteChat,
    handleDeleteChat,
    handleRestoreChat,

    // Internal actions for coordination
    markChatAsRead,
    updateSentMessage: updateChatWithSentMessage,
    updateNewMessage: updateChatWithNewMessage,

    // Debug helpers
    rawChats: recentChats, // For debugging purposes
  };
};

export type { ChatItem };
