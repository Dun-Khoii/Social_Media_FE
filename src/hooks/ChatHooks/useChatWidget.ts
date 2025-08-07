import { useCallback, useEffect, useState } from "react";
import { useMessaging } from "../useMessaging";
import { useChatList, ChatItem } from "./useChatList";
import { useConversation } from "./useConversation";
import { useCreateGroup } from "./useCreateGroup";
import { searchFriends } from "../../api";

export const useChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);

  // Initialize specialized hooks
  const chatList = useChatList();
  const conversation = useConversation(selectedChat?.channelId || null);
  const createGroup = useCreateGroup();
  const { newMessages, isConnected, clearNewMessages } = useMessaging();

  // Open widget
  const openWidget = useCallback(() => {
    setIsOpen(true);
  }, []);

  // Close widget
  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSelectedChat(null);
    chatList.setSearchInputValue("");
    createGroup.hideCreateGroupModal();
  }, [chatList, createGroup]);

  // Handle chat selection
  const handleChatSelect = useCallback(
    async (chat: ChatItem) => {
      // Mark as read in chat list
      chatList.markChatAsRead(chat.channelId);

      // Set selected chat (this will trigger useConversation to load messages)
      setSelectedChat(chat);

      // Clear search
      chatList.setSearchInputValue("");
    },
    [chatList]
  );

  // Handle back to list
  const handleBackToList = useCallback(() => {
    setSelectedChat(null);
  }, []);

  // Handle create new channel
  const handleCreateNewChannel = useCallback(
    async (friend: any) => {
      const newChat = await chatList.handleCreateNewChannel(friend);
      if (newChat) {
        setSelectedChat(newChat);
      }
    },
    [chatList]
  );

  // Handle send message with chat list update
  const handleSendMessage = useCallback(async () => {
    const result = await conversation.handleSendMessage();
    if (result && selectedChat) {
      chatList.updateSentMessage(
        selectedChat.channelId,
        result.lastMessage,
        result.time
      );
    }
  }, [conversation, chatList, selectedChat]);

  // Handle group creation
  const handleCreateGroupComplete = useCallback(async () => {
    try {
      await createGroup.handleCreateGroup();
      await chatList.fetchChatList();
    } catch (error) {
      console.error("Failed to create group:", error);
    }
  }, [createGroup, chatList]);

  // Auto-fetch when opening widget - chỉ fetch 1 lần
  useEffect(() => {
    if (isOpen && chatList.chats.length === 0 && !chatList.loading) {
      chatList.fetchChatList();
    }
  }, [isOpen]); // Loại bỏ chatList dependency để tránh re-fetch

  // Handle new messages from socket
  useEffect(() => {
    if (newMessages.length > 0) {
      newMessages.forEach((message) => {
        // Update chat list with new message
        chatList.updateNewMessage(message.channelId, message);

        // Update conversation if it's the current one
        conversation.handleNewMessage(message);
      });
      clearNewMessages();
    }
  }, [newMessages, clearNewMessages, chatList, conversation]);

  const handleSearchFriends = useCallback(
    async (query: string) => {
      await searchFriends(query)
        .then((response) => {
          // Handle successful search results
          chatList.setFriendSearchResults(response.data);
        })
        .catch((error) => {
          // Handle errors
          console.error("Error searching friends:", error);
        });
    },
    [searchFriends]
  );

  useEffect(() => {
    handleSearchFriends(chatList.searchInputValue);
  }, [chatList.searchInputValue]);

  return {
    // Widget state
    isOpen,
    openWidget,
    handleClose,
    isConnected,

    // Chat selection state
    selectedChat,
    handleChatSelect,
    handleBackToList,

    // Chat list props
    chats: chatList.chats,
    loading: chatList.loading,
    searchInputValue: chatList.searchInputValue,
    setSearchInputValue: chatList.setSearchInputValue,
    searchQuery: chatList.searchQuery,
    friendSearchResults: chatList.friendSearchResults,
    isSearchingFriends: chatList.isSearchingFriends,
    totalUnread: chatList.totalUnread,
    fetchChatList: chatList.fetchChatList,
    handleCreateNewChannel,

    // Conversation props (từ useConversation)
    messages: conversation.messages,
    conversationLoading: conversation.loading,
    message: conversation.message,
    setMessage: conversation.setMessage,
    selectedFiles: conversation.selectedFiles,
    handleFileChange: conversation.handleFileChange,
    removeSelectedFile: conversation.removeSelectedFile,
    handleSendMessage,
    messagesEndRef: conversation.messagesEndRef,
    fileInputRef: conversation.fileInputRef,

    // Create group props
    showCreateGroup: createGroup.showCreateGroup,
    handleShowCreateGroup: createGroup.handleShowCreateGroup,
    handleCloseCreateGroup: createGroup.hideCreateGroupModal,
    handleCreateGroupComplete,
  };
};
