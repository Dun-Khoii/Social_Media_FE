import { useCallback, useEffect, useRef, useState } from "react";
import { getChannelMessages } from "../../api/chat-channel";
import { useAuth } from "../../contexts/AuthContext";
import { useMessaging } from "../useMessaging";

interface Message {
  id: string | number;
  text: string;
  sender: "me" | "other";
  sender_id?: string;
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
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { user } = useAuth();
  const { sendMessage: sendSocketMessage } = useMessaging();

  // Reset state when channelId changes
  useEffect(() => {
    if (!channelId) {
      setMessages([]);
      setMessage("");
      setSelectedFiles([]);
      setLoading(false);
      return;
    }

    // Fetch messages for new channel
    fetchMessages();
  }, [channelId]);

  // Handle file change
  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      if (event.target.files) {
        setSelectedFiles(Array.from(event.target.files));
      }
    },
    []
  );

  // Remove selected file
  const removeSelectedFile = useCallback((index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    if (!channelId) return;

    try {
      setLoading(true);
      const response = await getChannelMessages(channelId);

      if (response.success && response.messages) {
        const formattedMessages: Message[] = response.messages.map(
          (msg: any) => ({
            id: msg._id,
            text: msg.content || "",
            sender: (msg.from._id || msg.from) === user?._id ? "me" : "other",
            sender_id: msg.from._id || msg.from,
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

        setMessages(formattedMessages);
      } else {
        setMessages([]);
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      setMessages([]);
    } finally {
      setLoading(false);
    }
  }, [channelId, user?._id]);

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
          sender: (newMessage.from._id || newMessage.from) === user?._id ? "me" : "other",
          sender_id: newMessage.from._id || newMessage.from,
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

    // Input state
    message,
    setMessage,
    selectedFiles,

    // Refs
    messagesEndRef,
    fileInputRef,

    // Actions
    handleFileChange,
    removeSelectedFile,
    handleSendMessage,
    handleNewMessage,
    refreshMessages: fetchMessages,
  };
};

export type { Message };
