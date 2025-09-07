import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { getChannelMessages } from "../../api/chat-channel";
import { useAuth } from "../../contexts/AuthContext";
import { useMessaging } from "../useMessaging";

interface Message {
  id: string | number;
  text: string;
  sender: "me" | "other";
  sender_id?: string;
  fullName?: string;
  messageType?: string;
  avatar_url?: string;
  time: string;
  type: "text";
  media: Array<{
    url: string;
    type: string;
  }>;
  tempId?: string; // thêm để quản lý optimistic message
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

  const pendingScrollToBottom = useRef(false);
  const initialFetchComplete = useRef(false);
  const previousMessagesCount = useRef(0);
  const lastScrollTop = useRef(0);
  const isUserScroll = useRef(true);
  const isInitialRenderRef = useRef(true);

  const abortController = useRef<AbortController | null>(null);

  const [ activeCall, setActiveCall ] = useState<any>(null);

  // Reset khi đổi channel
  useEffect(() => {
    if (!channelId) {
      setMessages([]);
      setMessage("");
      setSelectedFiles([]);
      setLoading(false);
      setHasMore(true);
      setPage(1);
      initialFetchComplete.current = false;
      previousMessagesCount.current = 0;
      return;
    }

    setMessages([]);
    setHasMore(true);
    setPage(1);
    setLoading(true);
    initialFetchComplete.current = false;
    previousMessagesCount.current = 0;
    lastScrollTop.current = 0;

    pendingScrollToBottom.current = true;
    isUserScroll.current = false;

    fetchMessages(1, true).then(() => {
      initialFetchComplete.current = true;
      isUserScroll.current = true;
    });
  }, [channelId]);

  // Handle file change
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files && event.target.files.length > 0) {
        const fileArray = Array.from(event.target.files);
        setSelectedFiles((prev) => [...prev, ...fileArray]);
      }
    },
    []
  );

  const removeSelectedFile = useCallback((index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Format message từ backend
  const formatMessage = (msg: any): Message => ({
    id: msg._id,
    text: msg.content || "",
    sender: (msg.from._id || msg.from) === user?._id ? "me" : "other",
    sender_id: msg.from._id || msg.from,
    fullName: msg.from.fullName,
    messageType: msg.messageType || "",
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
  });

  // Fetch messages
  const fetchMessages = useCallback(
    async (pageNum: number = 1, isInitial: boolean = false) => {
      if (!channelId) return;

      abortController.current?.abort();
      abortController.current = new AbortController();

      try {
        if (isInitial) setLoading(true);
        else setLoadingMore(true);

        const response = await getChannelMessages(channelId, {
          page: pageNum,
          limit: 20,
          signal: abortController.current.signal,
        });

        if (response.success && response.messages) {
          const formattedMessages: Message[] =
            response.messages.map(formatMessage);

          if (isInitial) {
            setMessages(formattedMessages);
            if (formattedMessages.length > 0) {
              requestAnimationFrame(() => {
                scrollToBottom();
              });
            }
          } else {
            setMessages((prev) => [...formattedMessages, ...prev]);
          }

          const hasMoreMessages =
            response.pagination?.hasMore ?? formattedMessages.length === 20;
          setHasMore(hasMoreMessages);
          setPage(pageNum);
          setActiveCall(response.activeCall || null);
        } else {
          if (isInitial) setMessages([]);
          setHasMore(false);
        }
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Error fetching messages:", error);
        }
        if (isInitial) setMessages([]);
        setHasMore(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [channelId, user?._id]
  );

  // Gửi tin nhắn
  const handleSendMessage = useCallback(async () => {
    if (!channelId || (!message.trim() && selectedFiles.length === 0))
      return null;

    try {
      const tempId = "temp-" + Date.now();
      const payload = {
        channelId,
        content: message.trim(),
        media: selectedFiles,
      };

      const newMessageForUI: Message = {
        id: tempId,
        tempId,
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

      setMessages((prev) => [...prev, newMessageForUI]);
      sendSocketMessage({ ...payload });

      const messageContent = message.trim();
      setMessage("");
      setSelectedFiles([]);

      requestAnimationFrame(() => scrollToBottom());

      return {
        lastMessage: messageContent || "Đã gửi tệp đính kèm",
        time: "Vừa xong",
      };
    } catch (error) {
      console.error("Error sending message:", error);
      return null;
    }
  }, [channelId, message, selectedFiles, sendSocketMessage]);

  // Nhận tin nhắn từ socket
  const handleNewMessage = useCallback(
    (newMessage: any) => {
      if (!channelId || newMessage.channelId !== channelId) return;

      setMessages((prev) => {
        if (newMessage.tempId) {
          return prev.map((msg) =>
            msg.id === newMessage.tempId
              ? { ...msg, ...formatMessage(newMessage) }
              : msg
          );
        }
        if (!prev.some((msg) => msg.id === newMessage._id)) {
          return [...prev, formatMessage(newMessage)];
        }
        return prev;
      });

      requestAnimationFrame(() => scrollToBottom());
    },
    [channelId]
  );

  const loadMoreMessages = useCallback(() => {
    if (!hasMore || loadingMore || loading) return;
    fetchMessages(page + 1, false);
  }, [hasMore, loadingMore, loading, page, fetchMessages]);

  useEffect(() => {
    const timer = setTimeout(() => {
      isInitialRenderRef.current = false;
    }, 500);
    return () => {
      clearTimeout(timer);
      isInitialRenderRef.current = true;
    };
  }, []);

  // Scroll event
  const handleScroll = useCallback(
    async (e: React.UIEvent<HTMLDivElement>) => {
      if (
        isInitialRenderRef.current ||
        pendingScrollToBottom.current ||
        !initialFetchComplete.current
      ) {
        return;
      }

      const container = e.currentTarget;
      const { scrollTop, scrollHeight, clientHeight } = container;
      if (scrollHeight <= clientHeight || scrollHeight === 0) return;

      const deltaScroll = Math.abs(scrollTop - lastScrollTop.current);
      lastScrollTop.current = scrollTop;

      if (deltaScroll > 300) {
        isUserScroll.current = false;
        setTimeout(() => {
          isUserScroll.current = true;
        }, 200);
        return;
      }

      if (!isUserScroll.current) return;

      const isNearTop = scrollTop < 200;
      if (isNearTop && hasMore && !loadingMore && !loading) {
        const oldScrollHeight = scrollHeight;
        const oldScrollTop = scrollTop;
        pendingScrollToBottom.current = true;

        await loadMoreMessages();
        requestAnimationFrame(() => {
          if (messagesContainerRef.current) {
            const newScrollHeight = messagesContainerRef.current.scrollHeight;
            messagesContainerRef.current.scrollTop =
              newScrollHeight - oldScrollHeight + oldScrollTop;
          }
          pendingScrollToBottom.current = false;
        });
      }
    },
    [hasMore, loadingMore, loading, loadMoreMessages]
  );

  // Auto scroll khi có tin nhắn mới
  const scrollToBottom = useCallback(() => {
    if (!messagesEndRef.current) return;
    isUserScroll.current = false;
    pendingScrollToBottom.current = true;

    messagesEndRef.current.scrollIntoView({ behavior: "smooth" });

    setTimeout(() => {
      pendingScrollToBottom.current = false;
      isUserScroll.current = true;
    }, 300);
  }, []);

  useLayoutEffect(() => {
    if (messages.length > 0 && initialFetchComplete.current) {
      if (loadingMore) {
        previousMessagesCount.current = messages.length;
        return;
      }
      if (messages.length > previousMessagesCount.current) {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage.sender === "me") {
          requestAnimationFrame(() => scrollToBottom());
        } else if (messagesContainerRef.current) {
          const { scrollTop, scrollHeight, clientHeight } =
            messagesContainerRef.current;
          const isNearBottom = scrollTop + clientHeight >= scrollHeight - 300;
          if (isNearBottom) {
            requestAnimationFrame(() => scrollToBottom());
          }
        }
      }
      previousMessagesCount.current = messages.length;
    }
  }, [messages, scrollToBottom, loadingMore]);

  return {
    messages,
    loading,
    loadingMore,
    hasMore,
    message,
    setMessage,
    selectedFiles,
    messagesEndRef,
    fileInputRef,
    messagesContainerRef,
    handleFileChange,
    removeSelectedFile,
    handleSendMessage,
    handleNewMessage,
    refreshMessages: () => fetchMessages(1, true),
    loadMoreMessages,
    handleScroll,
    activeCall,
  };
};

export type { Message };
