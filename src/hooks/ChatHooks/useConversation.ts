import { useCallback, useEffect, useRef, useState } from "react";
import { getChannelMessages } from "../../api/chat-channel";
import { useAuth } from "../../contexts/AuthContext";
import { useMessaging } from "../useMessaging";

interface Message {
  id: string | number;
  text: string;
  sender: "me" | "other";
  sender_id?: string;
  fullName?: string;
  avatar_url?: string;
  time: string;
  type: "text";
  media: Array<{
    url: string;
    type: string;
  }>;
}

export const useConversation = (channelId: string | null) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const { user } = useAuth();
  const { sendMessage: sendSocketMessage } = useMessaging();

  // Reset state when channelId changes
  useEffect(() => {
    if (!channelId) {
      setMessages([]);
      setMessage("");
      setSelectedFiles([]);
      setLoading(false);
      setHasMore(true);
      setPage(1);
      return;
    }

    // Reset state for new channel and fetch initial messages
    setMessages([]);
    setHasMore(true);
    setPage(1);
    fetchMessages(1, true);
  }, [channelId]);

  // Handle file change
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) {
        setSelectedFiles((prev) => [...prev, ...Array.from(event.target.files)]);
      }
    },
    []
  );

  // Remove selected file
  const removeSelectedFile = useCallback((index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Fetch messages with pagination
  const fetchMessages = useCallback(
    async (pageNum: number = 1, isInitial: boolean = false) => {
      if (!channelId) return;

      try {
        if (isInitial) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        // Update API call to include pagination parameters
        const response = await getChannelMessages(channelId, {
          page: pageNum,
          limit: 20, // Load 20 messages per page
        });

        if (response.success && response.messages) {
          const formattedMessages: Message[] = response.messages.map(
            (msg: any) => ({
              id: msg._id,
              text: msg.content || "",
              sender: (msg.from._id || msg.from) === user?._id ? "me" : "other",
              sender_id: msg.from._id || msg.from,
              fullName: msg.from.fullName,
              avatar_url: msg.from.avatar_url,
              time: new Date(msg.createdAt).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              }),
              type: "text",
              media:
                msg.media?.map((file: any) => ({
                  url: file.url,
                  type: file.type,
                })) || [],
            })
          );

          if (isInitial) {
            setMessages(formattedMessages);
          } else {
            // Prepend older messages for lazy loading
            setMessages((prev) => [...formattedMessages, ...prev]);
          }

          // Use pagination info from backend
          const hasMoreMessages =
            response.pagination?.hasMore ?? formattedMessages.length === 20;
          setHasMore(hasMoreMessages);
          setPage(pageNum);
        } else {
          if (isInitial) {
            setMessages([]);
          }
          setHasMore(false);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
        if (isInitial) {
          setMessages([]);
        }
        setHasMore(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [channelId, user?._id]
  );

  // Handle send message
  const handleSendMessage = useCallback(async () => {
    if (!channelId || (!message.trim() && selectedFiles.length === 0)) {
      return null;
    }

    try {
      const payload = {
        channelId,
        content: message.trim(),
        media: selectedFiles,
      };

      // Optimistic update
      const newMessageForUI: Message = {
        id: Date.now(),
        text: message.trim(),
        sender: "me",
        time: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
        type: "text",
        media: selectedFiles.map((file) => ({
          url: URL.createObjectURL(file),
          type: file.type.startsWith("image") ? "image" : "video",
        })),
      };

      // Update messages immediately for better UX
      setMessages((prev) => [...prev, newMessageForUI]);

      // Send via socket
      sendSocketMessage(payload);

      // Clear input
      const messageContent = message.trim();
      setMessage("");
      setSelectedFiles([]);

      // Auto scroll
      setTimeout(() => {
        scrollToBottom();
      }, 100);

      // Return info for parent hook to update chat list
      return {
        lastMessage: messageContent || "Đã gửi tệp đính kèm",
        time: "Vừa xong",
      };
    } catch (error) {
      console.error("Error sending message:", error);
      return null;
    }
  }, [channelId, message, selectedFiles, sendSocketMessage]);

  // Handle new message from socket
  const handleNewMessage = useCallback(
    (newMessage: any) => {
      // Only handle if it's for current channel
      if (!channelId || newMessage.channelId !== channelId) {
        return;
      }

      setMessages((prev) => {
        // Check if message already exists
        const messageExists = prev.some((msg) => msg.id === newMessage._id);
        if (messageExists) return prev;

        const formattedMessage: Message = {
          id: newMessage._id,
          text: newMessage.content || "",
          sender:
            (newMessage.from._id || newMessage.from) === user?._id
              ? "me"
              : "other",
          sender_id: newMessage.from._id,
          fullName: newMessage.from.fullName,
          avatar_url: newMessage.from.avatar_url,
          time: new Date(newMessage.createdAt).toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          type: "text",
          media:
            newMessage.media?.map((file: any) => ({
              url: file.url,
              type: file.type,
            })) || [],
        };

        return [...prev, formattedMessage];
      });

      // Auto scroll when receiving new message
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    },
    [channelId]
  );

  // Load more messages for lazy loading
  const loadMoreMessages = useCallback(() => {
    if (!hasMore || loadingMore || loading) return;
    fetchMessages(page + 1, false);
  }, [hasMore, loadingMore, loading, page, fetchMessages]);

  // Handle scroll to detect when to load more messages
  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;

      // Calculate if user scrolled near the top
      const isNearTop = scrollTop < 200;

      console.log("Scroll debug:", {
        scrollTop,
        scrollHeight,
        clientHeight,
        isNearTop,
        hasMore,
        loadingMore,
        loading,
        page,
      });

      // Load more when scrolled near top
      if (isNearTop && hasMore && !loadingMore && !loading) {
        console.log("Loading more messages...");
        loadMoreMessages();
      }
    },
    [hasMore, loadingMore, loading, loadMoreMessages]
  );

  // Auto scroll to bottom
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  // Auto scroll when messages change
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        scrollToBottom();
      }, 100);
    }
  }, [messages, scrollToBottom]);

  // Public API - chỉ expose những gì cần thiết
  return {
    // Data
    messages,
    loading,
    loadingMore,
    hasMore,

    // Input state
    message,
    setMessage,
    selectedFiles,

    // Refs
    messagesEndRef,
    fileInputRef,
    messagesContainerRef,

    // Actions
    handleFileChange,
    removeSelectedFile,
    handleSendMessage,
    handleNewMessage,
    refreshMessages: () => fetchMessages(1, true),
    loadMoreMessages,
    handleScroll,
  };
};

export type { Message };
