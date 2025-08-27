import React from "react";
import { ArrowLeft, Phone, Video, X, MoreVertical } from "lucide-react";
import MessageInput from "./MessageInput";
import Avatar from "../Avatar";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { Message } from "../../hooks/ChatHooks/useConversation";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

interface ChatPrivateProps {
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
  // Call props
  startAudioCall: (chat: ChatItem) => void;
  startVideoCall: (chat: ChatItem) => void;
}

const ChatPrivate: React.FC<ChatPrivateProps> = ({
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
  startAudioCall,
  startVideoCall,
}) => {
  const { user } = useAuth();
  // Get other user from members (for private chat)
  const otherUser = selectedChat.members?.find(
    (member: any) => member.userId._id !== user?._id
  )?.userId;

  // Handle call actions
  const handleAudioCall = () => {
    startAudioCall(selectedChat);
  };

  const handleVideoCall = () => {
    startVideoCall(selectedChat);
  };

  return (
    <>
      {/* Private Chat Header */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={handleBackToList}
              className="p-1 hover:bg-white/20 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <Link to={`/profile/${otherUser?._id}`} className="relative">
              <Avatar
                src={selectedChat.avatar || otherUser?.avatar_url}
                name={selectedChat.name || otherUser?.fullName}
                size="sm"
              />
              {selectedChat.isOnline && (
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
              )}
            </Link>

            <div className="flex-1">
              <h3 className="font-semibold text-sm">
                {selectedChat.name || otherUser?.fullName || "Unknown User"}
              </h3>
              <p className="text-xs text-white/80">
                {selectedChat.isOnline ? "Online" : selectedChat.lastActive}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1">
            {/* Audio Call Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleAudioCall}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Audio Call"
            >
              <Phone className="w-4 h-4" />
            </motion.button>

            {/* Video Call Button */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleVideoCall}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Video Call"
            >
              <Video className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleClose}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div
        ref={messagesContainerRef}
        onScroll={
          handleScroll
            ? (e) => {
                // Only pass actual user scrolling events to the handler
                // Let the hook determine if it should be processed
                handleScroll(e);
              }
            : undefined
        }
        className="flex-1 p-3 space-y-3 overflow-y-auto bg-gray-50 dark:bg-gray-900"
      >
        {conversationLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Message loading...
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Load More Indicator */}
            {loadingMore && (
              <div className="flex justify-center py-4">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
                  <p className="text-xs text-gray-500">
                    Loading more messages...
                  </p>
                </div>
              </div>
            )}

            {messages.length > 0 ? (
              <div className="space-y-2">
                {messages.map((msg, index) => {
                  const isConsecutive =
                    index > 0 &&
                    messages[index - 1].sender === msg.sender &&
                    new Date(messages[index - 1].time).getTime() -
                      new Date(msg.time).getTime() <
                      300000; // 5 minutes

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
                        {/* Avatar for other user */}
                        {msg.sender !== "me" && !isConsecutive && (
                          <div className="mt-0.5">
                            <Avatar
                              src={selectedChat.avatar || otherUser?.avatar_url}
                              name={selectedChat.name || otherUser?.fullName}
                              size="sm"
                            />
                          </div>
                        )}

                        {msg.sender !== "me" && isConsecutive && (
                          <div className="w-6" />
                        )}

                        <div className="flex flex-col">
                          {/* Message bubble */}
                          <div
                            className={`px-4 py-2 rounded-2xl text-sm break-words ${
                              msg.sender === "me"
                                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-br-md"
                                : "bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 rounded-bl-md"
                            }`}
                          >
                            {/* Text content */}
                            {msg.text && (
                              <p className="whitespace-pre-wrap">{msg.text}</p>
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
                                        Browser does not support the video tag.
                                      </video>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Timestamp */}
                          <p
                            className={`text-xs mt-1 px-1 ${
                              msg.sender === "me"
                                ? "text-right text-gray-500"
                                : "text-left text-gray-500"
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
                  <Avatar
                    src={selectedChat.avatar || otherUser?.avatar_url}
                    name={selectedChat.name || otherUser?.fullName}
                    size="xl"
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {selectedChat.name || otherUser?.fullName || "Unknown User"}
                </h3>
                <p className="text-gray-500 dark:text-gray-400 mb-4">
                  You and{" "}
                  {selectedChat.name || otherUser?.fullName || "this person"}{" "}
                  are connected on Social Media
                </p>
                <p className="text-sm text-gray-400 dark:text-gray-500">
                  Start with a message to start the conversation.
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
        placeholder={`Nhắn tin cho ${
          selectedChat.name || otherUser?.fullName || "người này"
        }...`}
      />
    </>
  );
};

export default ChatPrivate;
