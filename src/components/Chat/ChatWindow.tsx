import React from "react";
import ChatListView from "./ChatListView";
import ConversationView from "./ConversationView";
import { motion } from "framer-motion";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { Message } from "../../hooks/ChatHooks/useConversation";
import { CallType } from "../../config/agora.config";

interface ChatWindowProps {
  // Widget state
  isConnected: boolean;
  handleClose: () => void;
  selectedChat: ChatItem | null;
  handleBackToList: () => void;

  // Chat list props
  chats: ChatItem[];
  loading: boolean;
  searchInputValue: string;
  setSearchInputValue: (value: string) => void;
  searchQuery: string;
  friendSearchResults: any[];
  isSearchingFriends: boolean;
  handleChatSelect: (chat: ChatItem) => void;
  handleCreateNewChannel: (friend: any) => void;
  handleShowCreateGroup: () => void;
  handleMuteChat: (channelId: string, isMuted: boolean) => Promise<void>;
  handleDeleteChat: (channelId: string) => Promise<void>;

  // Conversation props
  messages: Message[];
  conversationLoading: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  message: string;
  setMessage: (message: string) => void;
  selectedFiles: File[];
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  removeSelectedFile: (index: number) => void;
  handleSendMessage: () => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  messagesContainerRef?: React.RefObject<HTMLDivElement>;
  handleScroll?: (e: React.UIEvent<HTMLDivElement>) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  handleOpenSettingsGroup: () => void;
  handleCloseSettingsGroup: () => void;

  // Call props
  startCall: (chat: ChatItem, callType: CallType) => void;
  activeCall: any;
  joinExistingCall: (
    channelCallId: string,
    type: CallType,
    chatInfo: ChatItem
  ) => void;
  callDuration: any;
}

export const ChatWindow: React.FC<ChatWindowProps> = (props) => {
  const { selectedChat } = props;

  return (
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
        <ChatListView
          isConnected={props.isConnected}
          handleShowCreateGroup={props.handleShowCreateGroup}
          handleClose={props.handleClose}
          searchInputValue={props.searchInputValue}
          setSearchInputValue={props.setSearchInputValue}
          searchQuery={props.searchQuery}
          loading={props.loading}
          chats={props.chats}
          handleChatSelect={props.handleChatSelect}
          handleCreateNewChannel={props.handleCreateNewChannel}
          friendSearchResults={props.friendSearchResults}
          isSearchingFriends={props.isSearchingFriends}
          handleMuteChat={props.handleMuteChat}
          handleDeleteChat={props.handleDeleteChat}
        />
      ) : (
        <ConversationView
          selectedChat={selectedChat}
          handleBackToList={props.handleBackToList}
          handleClose={props.handleClose}
          messages={props.messages}
          conversationLoading={props.conversationLoading}
          loadingMore={props.loadingMore}
          hasMore={props.hasMore}
          messagesEndRef={props.messagesEndRef}
          messagesContainerRef={props.messagesContainerRef}
          handleScroll={props.handleScroll}
          message={props.message}
          setMessage={props.setMessage}
          handleSendMessage={props.handleSendMessage}
          selectedFiles={props.selectedFiles}
          handleFileChange={props.handleFileChange}
          removeSelectedFile={props.removeSelectedFile}
          fileInputRef={props.fileInputRef}
          handleOpenSettingsGroup={props.handleOpenSettingsGroup}
          handleCloseSettingsGroup={props.handleCloseSettingsGroup}
          startCall={props.startCall}
          activeCall={props.activeCall}
          joinExistingCall={props.joinExistingCall}
          callDuration={props.callDuration}
        />
      )}
    </motion.div>
  );
};
