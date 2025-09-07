import React from "react";
import {
  ArrowLeft,
  Phone,
  Video,
  X,
  Users,
  Settings,
  Crown,
} from "lucide-react";
import MessageInput from "./MessageInput";
import Avatar from "../Avatar";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { Message } from "../../hooks/ChatHooks/useConversation";
import { motion } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";
import ActiveCallBanner from "../Call/ActiveCallBanner";
import { CallType } from "../../config/agora.config";

interface ChatGroupProps {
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
  startCall: (chat: ChatItem, callType: CallType) => void;
  activeCall: any;
  joinExistingCall: (channelCallId: string, type: CallType, chatInfo: ChatItem) => void;
  callDuration: any;
}

const ChatGroup: React.FC<ChatGroupProps> = ({
  selectedChat,
  handleBackToList,
  handleClose,
  messages,
  conversationLoading,
  loadingMore = false,
  hasMore = true,
  messagesEndRef,
  messagesContainerRef,
  handleScroll,
  message,
  setMessage,
  handleSendMessage,
  selectedFiles,
  handleFileChange,
  removeSelectedFile,
  fileInputRef,
  handleOpenSettingsGroup,
  startCall,
  activeCall,
  joinExistingCall,
  callDuration,
}) => {
  const { user } = useAuth();
  // Group members
  const members = selectedChat.members || [];
  const memberCount = members.length;

  // Check if current user is admin
  const currentUserMember = members.find(
    (member: any) => member.userId._id === user?._id
  );
  const isAdmin = currentUserMember?.role === "admin";

  return (
    <div className="relative flex flex-col h-full">
      {/* Group Chat Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1">
            <button
              onClick={handleBackToList}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="relative">
              <Avatar
                src={selectedChat.avatar}
                name={selectedChat.name}
                size="sm"
              />
              <div
                className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 border-2 border-white rounded-full ${
                  selectedChat.isOnline ? "bg-green-500" : "bg-red-500"
                }`}
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm truncate">
                  {selectedChat.name || "Nhóm chat"}
                </h3>
                {selectedChat.type === "group" && (
                  <Users className="w-3 h-3 flex-shrink-0" />
                )}
              </div>
              <p className="text-xs text-white/80 truncate">
                {memberCount} members
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => startCall(selectedChat, CallType.AUDIO)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Gọi thoại nhóm"
            >
              <Phone className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => startCall(selectedChat, CallType.VIDEO)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Gọi video nhóm"
            >
              <Video className="w-4 h-4" />
            </motion.button>

            {
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleOpenSettingsGroup}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                title="Cài đặt nhóm"
              >
                <Settings className="w-4 h-4" />
              </motion.button>
            }

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleClose}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Đóng"
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>

      {activeCall && (
        <ActiveCallBanner
          chatName={selectedChat.name}
          callType={activeCall.type}
          onJoin={() => {
            joinExistingCall(
              activeCall.channelCallId,
              activeCall.callType,
              selectedChat
            );
            console.log(
              "Joining existing call:",
              activeCall.channelCallId,
              activeCall.callType
            );
          }}
          duration={callDuration}
          className="mt-0 mx-0 rounded-t-none z-50" // Thay đổi từ top-0 thành mt-0 và thêm z-10
        />
      )}

      {/* Messages Container */}
      <div
        ref={messagesContainerRef}
        onScroll={handleScroll}
        className="flex-1 p-3 space-y-3 overflow-y-auto bg-gray-50 dark:bg-gray-900"
      >
        {conversationLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Loading messages...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Load More Indicator */}
            {loadingMore && (
              <div className="flex justify-center py-4">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-500"></div>
                  <p className="text-xs text-gray-500">
                    Loading more messages...
                  </p>
                </div>
              </div>
            )}

            {messages.length > 0 ? (
              <div className="space-y-2">
                {messages.map((msg, index) => {
                  if (msg.messageType === "system") {
                    return (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2 }}
                        className="flex justify-center my-2"
                      >
                        <div className="bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 text-xs px-3 py-1 rounded-full shadow-sm text-center">
                          {msg.text}
                        </div>
                      </motion.div>
                    );
                  }
                  const isConsecutive =
                    index > 0 &&
                    messages[index - 1].sender === msg.sender &&
                    new Date(messages[index - 1].time).getTime() -
                      new Date(msg.time).getTime() <
                      300000; // 5 minutes

                  // Get sender info for group messages
                  const senderMember = members.find(
                    (member: any) => member.userId._id === msg.sender_id
                  );

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2 }}
                      className={`flex ${
                        msg.sender === "me" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`flex ${
                          msg.sender === "me" ? "flex-row-reverse" : "flex-row"
                        } items-start gap-2 max-w-[75%]`}
                      >
                        <div className="flex flex-col">
                          {/* Sender name for group messages */}
                          {msg.sender !== "me" && !isConsecutive && (
                            <div className="flex items-center gap-1 mb-1 ml-10">
                              <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                                {msg.fullName}
                              </p>
                              {senderMember?.role === "admin" && (
                                <Crown className="w-3 h-3 text-yellow-500 flex-shrink-0" />
                              )}
                            </div>
                          )}

                          <div className="flex items-start gap-2">
                            {/* Avatar for other users - now aligned with message bubble */}
                            {msg.sender !== "me" && !isConsecutive && (
                              <div className="flex-shrink-0">
                                <Avatar
                                  src={msg.avatar_url}
                                  name={msg.fullName}
                                  size="sm"
                                />
                              </div>
                            )}

                            {msg.sender !== "me" && isConsecutive && (
                              <div className="w-8 flex-shrink-0" />
                            )}

                            {/* Message bubble */}
                            <div
                              className={`px-4 py-2 rounded-2xl text-sm break-words ${
                                msg.sender === "me"
                                  ? "bg-gradient-to-r from-green-500 to-blue-600 text-white rounded-br-md"
                                  : "bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-bl-md"
                              }`}
                            >
                              {/* Text content */}
                              {msg.text && (
                                <p className="whitespace-pre-wrap">
                                  {msg.text}
                                </p>
                              )}

                              {/* Media content */}
                              {msg.media && msg.media.length > 0 && (
                                <div className="mt-2 space-y-2">
                                  {msg.media.map((file, mediaIndex) => (
                                    <div
                                      key={mediaIndex}
                                      className="rounded-lg overflow-hidden"
                                    >
                                      {file.type.startsWith("image") ? (
                                        <img
                                          src={file.url}
                                          alt={`Hình ảnh ${mediaIndex + 1}`}
                                          className="max-w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                                          onClick={() =>
                                            window.open(file.url, "_blank")
                                          }
                                        />
                                      ) : (
                                        <video
                                          src={file.url}
                                          controls
                                          className="max-w-full h-auto rounded-lg"
                                          preload="metadata"
                                        >
                                          Trình duyệt không hỗ trợ video.
                                        </video>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Timestamp */}
                          <p
                            className={`text-xs mt-1 px-1 ${
                              msg.sender === "me"
                                ? "text-right text-gray-500"
                                : "text-left text-gray-500 ml-10"
                            }`}
                          >
                            {msg.time}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col justify-center items-center h-full text-center">
                <div className="mb-4">
                  <div className="relative">
                    <Avatar
                      src={selectedChat.avatar}
                      name={selectedChat.name}
                      size="xl"
                    />
                    <div className="absolute -bottom-1 -right-1 bg-green-500 p-1 rounded-full">
                      <Users className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {selectedChat.name || "Nhóm chat"}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-2">
                  Group has {memberCount} members
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Start the group conversation by sending the first message
                </p>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <MessageInput
        message={message}
        setMessage={setMessage}
        selectedFiles={selectedFiles}
        handleFileChange={handleFileChange}
        removeSelectedFile={removeSelectedFile}
        handleSendMessage={handleSendMessage}
        fileInputRef={fileInputRef}
        placeholder={`Enter a message to ${selectedChat.name || "group"}...`}
      />
    </div>
  );
};

export default ChatGroup;
