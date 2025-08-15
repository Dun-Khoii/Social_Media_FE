import { useCallback, useEffect, useState } from "react";
import { useMessaging } from "../useMessaging";
import { useChatList, ChatItem } from "./useChatList";
import { useConversation } from "./useConversation";
import { useCreateGroup } from "./useCreateGroup";
import { searchFriends } from "../../api";
import { useSettingGroup } from "./useSettingGroup";
import { markChannelAsRead } from "../../api/channel-unread";
import { useCallManager } from "../useCallManager";

export const useChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null);

  // Initialize specialized hooks
  const chatList = useChatList();
  const conversation = useConversation(selectedChat?.channelId || null);
  const createGroup = useCreateGroup();
  const { newMessages, isConnected, clearNewMessages } = useMessaging();
  const callManager = useCallManager();

  const settingGroup = useSettingGroup();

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
      try {
        // Mark as read in chat list (local state)
        chatList.markChatAsRead(chat.channelId);

        // Mark as read on backend if chat has unread messages
        if (chat.unread > 0) {
          await markChannelAsRead(chat.channelId);
        }

        // Set selected chat (this will trigger useConversation to load messages)
        setSelectedChat(chat);

        // Clear search
        chatList.setSearchInputValue("");
      } catch (error) {
        console.error("Error marking channel as read:", error);
        // Still proceed with chat selection even if mark-as-read fails
        setSelectedChat(chat);
        chatList.setSearchInputValue("");
      }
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
      // Update chat list with sent message (this will also reset unread count)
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

  // Auto-fetch when opening widget if not already loaded
  useEffect(() => {
    if (isOpen && chatList.chats.length === 0 && !chatList.loading) {
      chatList.fetchChatList();
    }
  }, [isOpen]);

  // Handle new messages from socket
  useEffect(() => {
    if (newMessages.length > 0) {
      newMessages.forEach((message) => {
        // Check if the message is for the currently selected chat
        const isCurrentChat = selectedChat?.channelId === message.channelId;

        // Update chat list with new message
        chatList.updateNewMessage(message.channelId, message, isCurrentChat);

        // Update conversation if it's the current one
        if (isCurrentChat) {
          conversation.handleNewMessage(message);
        }
      });
      clearNewMessages();
    }
  }, [newMessages, clearNewMessages, chatList, conversation, selectedChat]);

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
    setSelectedChat,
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
    loadingMore: conversation.loadingMore,
    hasMore: conversation.hasMore,
    message: conversation.message,
    setMessage: conversation.setMessage,
    selectedFiles: conversation.selectedFiles,
    handleFileChange: conversation.handleFileChange,
    removeSelectedFile: conversation.removeSelectedFile,
    handleSendMessage,
    messagesEndRef: conversation.messagesEndRef,
    messagesContainerRef: conversation.messagesContainerRef,
    handleScroll: conversation.handleScroll,
    fileInputRef: conversation.fileInputRef,

    // Create group props
    showCreateGroup: createGroup.showCreateGroup,
    handleShowCreateGroup: createGroup.handleShowCreateGroup,
    handleCloseCreateGroup: createGroup.hideCreateGroupModal,
    handleCreateGroupComplete,

    // Settings group props
    showSettingsGroup: settingGroup.showSettingsGroup,
    handleOpenSettingsGroup: settingGroup.handleOpenSettingsGroup,
    handleCloseSettingsGroup: settingGroup.handleCloseSettingsGroup,

    // Call props
    isCallActive: callManager.isCallActive,
    currentCall: callManager.currentCall,
    startAudioCall: callManager.startAudioCall,
    startVideoCall: callManager.startVideoCall,
    endCall: callManager.endCall,
    getCallParticipants: callManager.getCallParticipants,
  };
};
