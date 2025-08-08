import React, { useState } from "react";
import {
  ArrowLeft,
  Phone,
  Video,
  X,
  Users,
  Settings,
  UserPlus,
  Crown,
  Shield,
} from "lucide-react";
import MessageInput from "./MessageInput";
import Avatar from "../Avatar";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { Message } from "../../hooks/ChatHooks/useConversation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../../contexts/AuthContext";

interface ChatGroupProps {
  selectedChat: ChatItem;
  handleBackToList: () => void;
  handleClose: () => void;
  messages: Message[];
  conversationLoading: boolean;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  message: string;
  setMessage: (message: string) => void;
  handleSendMessage: () => void;
  selectedFiles: File[];
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  removeSelectedFile: (index: number) => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
}

const ChatGroup: React.FC<ChatGroupProps> = ({
  selectedChat,
  handleBackToList,
  handleClose,
  messages,
  conversationLoading,
  messagesEndRef,
  message,
  setMessage,
  handleSendMessage,
  selectedFiles,
  handleFileChange,
  removeSelectedFile,
  fileInputRef,
}) => {
  const [showMembersList, setShowMembersList] = useState(false);
  const [showGroupSettings, setShowGroupSettings] = useState(false);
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
    <>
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
              <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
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
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Gọi thoại nhóm"
            >
              <Phone className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="Gọi video nhóm"
            >
              <Video className="w-4 h-4" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowMembersList(!showMembersList)}
              className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
              title="View members"
            >
              <Users className="w-4 h-4" />
            </motion.button>

            {isAdmin && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowGroupSettings(!showGroupSettings)}
                className="p-1.5 hover:bg-white/20 rounded-lg transition-colors"
                title="Cài đặt nhóm"
              >
                <Settings className="w-4 h-4" />
              </motion.button>
            )}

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

        {/* Members List */}
        <AnimatePresence>
          {showMembersList && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 pt-3 border-t border-white/20"
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-medium">
                  Thành viên ({memberCount})
                </h4>
                {isAdmin && (
                  <button className="text-xs bg-white/20 px-2 py-1 rounded-full hover:bg-white/30 transition-colors flex items-center gap-1">
                    <UserPlus className="w-3 h-3" />
                    Thêm
                  </button>
                )}
              </div>
              <div className="max-h-32 overflow-y-auto space-y-1">
                {members.map((member: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-1 rounded hover:bg-white/10 transition-colors"
                  >
                    <Avatar
                      src={member.userId?.avatar_url}
                      name={member.userId?.fullName}
                      size="sm"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium truncate">
                        {member.userId?.fullName || "Unknown User"}
                      </p>
                    </div>
                    {member.role === "admin" && (
                      <Crown className="w-3 h-3 text-yellow-300 flex-shrink-0" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Messages Container */}
      <div className="flex-1 p-3 space-y-3 overflow-y-auto bg-gray-50 dark:bg-gray-900">
        {conversationLoading ? (
          <div className="flex justify-center items-center h-full">
            <div className="flex flex-col items-center gap-2">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Đang tải tin nhắn...
              </p>
            </div>
          </div>
        ) : messages.length > 0 ? (
          <div className="space-y-2">
            {messages.map((msg, index) => {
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
              const senderName =
                senderMember?.userId?.fullName || "Unknown User";
              const senderAvatar = senderMember?.userId?.avatar_url;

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
                            {senderName}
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
                              src={senderAvatar}
                              name={senderName}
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
              Nhóm có {memberCount} thành viên
            </p>
            <p className="text-sm text-gray-400 dark:text-gray-500">
              Hãy bắt đầu cuộc trò chuyện nhóm bằng cách gửi tin nhắn đầu tiên
            </p>
          </div>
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
        placeholder={`Nhắn tin trong ${selectedChat.name || "nhóm"}...`}
      />
    </>
  );
};

export default ChatGroup;
