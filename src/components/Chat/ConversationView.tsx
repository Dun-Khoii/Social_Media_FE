import React from "react";
import ChatPrivate from "./ChatPrivate";
import ChatGroup from "./ChatGroup";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { Message } from "../../hooks/ChatHooks/useConversation";

interface ConversationViewProps {
  selectedChat: ChatItem;
  handleBackToList: () => void;
  handleClose: () => void;
  messages: Message[];
  conversationLoading: boolean;
  loadingMore?: boolean;
  hasMore?: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  messagesContainerRef?: React.RefObject<HTMLDivElement>;
  handleScroll?: (e: React.UIEvent<HTMLDivElement>) => void;
  message: string;
  setMessage: (message: string) => void;
  handleSendMessage: () => void;
  selectedFiles: File[];
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  removeSelectedFile: (index: number) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;

  handleOpenSettingsGroup: () => void;
  handleCloseSettingsGroup: () => void;

  // Call props
  startAudioCall: (chat: ChatItem) => void;
  startVideoCall: (chat: ChatItem) => void;

  activeCalls: any[];
  joinExistingCall: (existingChannelId: string, type: string) => void;
}

const ConversationView: React.FC<ConversationViewProps> = (props) => {
  const { selectedChat } = props;

  // Render appropriate chat component based on chat type
  if (selectedChat.type === "private") {
    return <ChatPrivate {...props} />;
  } else if (selectedChat.type === "group") {
    return <ChatGroup {...props} />;
  }

  // Fallback
  return (
    <div className="flex justify-center items-center h-full text-gray-500">
      <p>Loại chat không được hỗ trợ</p>
    </div>
  );
};

export default ConversationView;
