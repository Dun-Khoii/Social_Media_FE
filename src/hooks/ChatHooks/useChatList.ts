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

// Types
interface UserRef {
  _id: string;
  fullName: string;
  avatar_url?: string;
}

interface Member {
  userId: string | UserRef;
  role: "admin" | "member";
  isMuted?: boolean;
}

interface Message {
  _id: string;
  content?: string;
  createdAt: string;
  sender: string | UserRef;
}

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
  messages?: Message[];
  members?: Member[];
  lastMessageTime?: string;
  lastActive?: string | null;
  is_deleted?: boolean;
}

export const useChatList = () => {
  const [recentChats, setRecentChats] = useState<ChatItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchInputValue, setSearchInputValue] = useState("");
  const [friendSearchResults, setFriendSearchResults] = useState<UserRef[]>([]);
  const [isSearchingFriends, setIsSearchingFriends] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);

  const searchAbortController = useRef<AbortController | null>(null);
  const lastSearchQuery = useRef<string>("");
  const hasInitialFetch = useRef<boolean>(false);

  const { user } = useAuth();
  const searchQuery = useDebounce(searchInputValue, 300);
  const userId = useMemo(() => user?._id, [user?._id]);
  const ting = useTingSound();

  const [userOnlineStatus, setUserOnlineStatus] = useState<any[]>([]);

  // Helpers
  const normalizeId = (id: string | UserRef) =>
    typeof id === "string" ? id : id._id;

  const fetchUserOnlineStatus = useCallback(async () => {
    if (!userId) return [];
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

  const fetchChatList = useCallback(async () => {
    if (!userId) return;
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
              (member: Member) => normalizeId(member.userId) !== userId
            );
            const otherUser = otherMember?.userId as UserRef;
            displayName = otherUser?.fullName || "Unknown User";
            displayAvatar = otherUser?.avatar_url || "";
          }

          return {
            _id: channel._id,
            channelId: channel.channelId,
            type: channel.type,
            name: displayName,
            avatar: displayAvatar,
            lastMessage: channel.lastMessage?.media
              ? channel.lastMessage?.media === "image"
                ? "Sent an image"
                : "Sent a video"
              : channel.lastMessage?.content || "No messages yet",
            unread: channel.unreadCount || 0,
            members: channel.members,
            lastMessageTime: channel.lastMessageTime,
            isOnline: false,
          };
        });

        // Sort by last message time
        const sortedChats = chats.sort((a, b) => {
          const timeA = new Date(a.lastMessageTime || 0).getTime();
          const timeB = new Date(b.lastMessageTime || 0).getTime();
          return timeB - timeA;
        });
        setRecentChats(sortedChats);
      }
    } catch (error) {
      console.error("Error fetching chat list:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Friend search effect (single debounce)
  useEffect(() => {
    const searchInFriends = async () => {
      if (!searchQuery.trim() || searchQuery === "") {
        setFriendSearchResults([]);
        lastSearchQuery.current = "";
        return;
      }
      if (searchQuery === lastSearchQuery.current) return;

      if (searchAbortController.current) searchAbortController.current.abort();
      try {
        setIsSearchingFriends(true);
        searchAbortController.current = new AbortController();
        const response = await searchFriends(searchQuery);

        if (searchAbortController.current?.signal.aborted) return;

        const channelUserIds = recentChats
          .filter((chat) => chat.type === "private")
          .flatMap(
            (chat) => chat.members?.map((m) => normalizeId(m.userId)) || []
          );

        const filteredFriends = response.data.filter(
          (friend: UserRef) => !channelUserIds.includes(friend._id)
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
    searchInFriends();

    return () => {
      if (searchAbortController.current) searchAbortController.current.abort();
    };
  }, [searchQuery]);

  // Auto fetch on mount
  useEffect(() => {
    if (userId && !hasInitialFetch.current) {
      hasInitialFetch.current = true;
      fetchChatList();
    }
  }, [userId, fetchChatList]);

  // Online status updater
  useEffect(() => {
    if (!userId) return;
    const interval = setInterval(async () => {
      const onlineStatuses = await fetchUserOnlineStatus();
      updateChatOnlineStatus(onlineStatuses);
    }, 30000);
    return () => clearInterval(interval);
  }, [userId, fetchUserOnlineStatus]);

  // Update online status
  const updateChatOnlineStatus = (onlineStatuses: any[]) => {
    setRecentChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.type === "group") {
          const onlineStatus = chat.members?.some((member) => {
            const memberId = normalizeId(member.userId);
            if (memberId === userId) return false;
            const friendStatus = onlineStatuses.find(
              (f) => f.friendId === memberId
            );
            return friendStatus?.isOnline;
          });
          return { ...chat, isOnline: onlineStatus ?? false };
        } else {
          const otherMember = chat.members?.find(
            (m) => normalizeId(m.userId) !== userId
          );
          const friendStatus = onlineStatuses.find(
            (f) => f.friendId === normalizeId(otherMember?.userId || "")
          );
          return {
            ...chat,
            isOnline: friendStatus?.isOnline ?? false,
            lastActive: friendStatus?.lastActive
              ? formatDateToAgo(friendStatus.lastActive)
              : null,
          };
        }
      })
    );
  };

  // --- Actions ---
  const handleCreateNewChannel = useCallback(
    async (friend: UserRef) => {
      if (!userId) return null;
      try {
        setLoading(true);
        const response = await creatChannelPrivate({
          userAId: userId,
          userBId: friend._id,
        });
        if (response?.success) {
          await fetchChatList();
          setSearchInputValue("");
          return response.data;
        }
      } catch (error) {
        console.error("Error creating new channel:", error);
      } finally {
        setLoading(false);
      }
      return null;
    },
    [userId, fetchChatList]
  );

  const handleMuteChat = async (channelId: string, isMuted: boolean) => {
    if (!userId) return;
    try {
      const response = await muteGroupChat(channelId, isMuted);
      if (response?.success) {
        setRecentChats((prevChats) =>
          prevChats.map((chat) =>
            chat.channelId === channelId
              ? {
                  ...chat,
                  members: chat.members?.map((m) =>
                    normalizeId(m.userId) === userId ? { ...m, isMuted } : m
                  ),
                }
              : chat
          )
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
        setRecentChats((prevChats) =>
          prevChats.map((chat) =>
            chat.channelId === channelId ? { ...chat, is_deleted: false } : chat
          )
        );
      }
    } catch (error) {
      console.error("Error restoring chat:", error);
    }
  };

  const markChatAsRead = useCallback((channelId: string) => {
    setRecentChats((prev) =>
      prev.map((chat) =>
        chat.channelId === channelId ? { ...chat, unread: 0 } : chat
      )
    );
  }, []);

  const updateChatWithNewMessage = useCallback(
    (channelId: string, message: Message, isCurrentChat = false) => {
      setRecentChats((prev) => {
        const idx = prev.findIndex((c) => c.channelId === channelId);
        if (idx === -1) return prev;

        const updated = {
          ...prev[idx],
          lastMessage: message.content || "Attachment sent",
          time: "Just now",
          lastMessageTime: new Date().toISOString(),
          unread: isCurrentChat ? 0 : (prev[idx].unread || 0) + 1,
        };

        const me = updated.members?.find(
          (m) => normalizeId(m.userId) === userId
        );
        if (me && !me.isMuted) ting.current?.play();

        return [updated, ...prev.filter((_, i) => i !== idx)];
      });
    },
    [userId, ting]
  );

  const updateChatWithSentMessage = useCallback(
    (channelId: string, lastMessage: string, time: string) => {
      setRecentChats((prev) => {
        const idx = prev.findIndex((c) => c.channelId === channelId);
        if (idx === -1) return prev;
        const updated = {
          ...prev[idx],
          lastMessage,
          time,
          lastMessageTime: new Date().toISOString(),
          unread: 0,
        };
        return [updated, ...prev.filter((_, i) => i !== idx)];
      });
    },
    []
  );

  // Derived data
  const filteredChats = useMemo(
    () =>
      recentChats.filter((chat) =>
        chat.name.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    [recentChats, searchQuery]
  );

  const totalUnread = useMemo(
    () => recentChats.reduce((sum, c) => sum + (c.unread || 0), 0),
    [recentChats]
  );

  return {
    chats: filteredChats,
    totalUnread,
    loading,
    selectedChat,
    setSelectedChat,

    searchInputValue,
    setSearchInputValue,
    friendSearchResults,
    setFriendSearchResults,
    isSearchingFriends,

    fetchChatList,
    handleCreateNewChannel,
    handleMuteChat,
    handleDeleteChat,
    handleRestoreChat,

    markChatAsRead,
    updateNewMessage: updateChatWithNewMessage,
    updateSentMessage: updateChatWithSentMessage,

    rawChats: recentChats,
  };
};

export type { ChatItem, Member, Message, UserRef };
