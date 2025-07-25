import React, { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  X,
  Minimize2,
  Send,
  Smile,
  Image,
  Paperclip,
  Phone,
  Video,
  Circle,
} from "lucide-react";
import DefaultAvatar from "./DefaultAvatar";

interface Message {
  id: number;
  text: string;
  sender: "me" | "other";
  timestamp: Date;
  type: "text" | "image" | "file";
}

interface ChatBoxProps {
  friend: {
    id: number;
    name: string;
    avatar?: string;
    isOnline: boolean;
  };
  isMinimized: boolean;
  onClose: () => void;
  onMinimize: () => void;
  position: number;
}

const ChatBox = ({
  friend,
  isMinimized,
  onClose,
  onMinimize,
  position,
}: ChatBoxProps) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      text: "Chào! Bạn khỏe không?",
      sender: "other",
      timestamp: new Date(Date.now() - 300000),
      type: "text",
    },
    {
      id: 2,
      text: "Tôi khỏe! Đang làm việc với một số thiết kế mới. Còn bạn thì sao?",
      sender: "me",
      timestamp: new Date(Date.now() - 240000),
      type: "text",
    },
    {
      id: 3,
      text: "Nghe hay đấy! Tôi rất muốn xem khi bạn sẵn sàng chia sẻ.",
      sender: "other",
      timestamp: new Date(Date.now() - 180000),
      type: "text",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (message.trim()) {
      const newMessage: Message = {
        id: messages.length + 1,
        text: message,
        sender: "me",
        timestamp: new Date(),
        type: "text",
      };
      setMessages([...messages, newMessage]);
      setMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  // Calculate position with responsive spacing
  const rightPosition =
    window.innerWidth < 640 ? 16 + position * 280 : 24 + position * 340;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className={`fixed bottom-1 bg-white dark:bg-gray-800 rounded-t-2xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 ${
        isMinimized ? "h-12 sm:h-14" : "h-80 sm:h-96"
      } w-64 sm:w-80 transition-all duration-300`}
      style={{ right: `${rightPosition}px` }}
    >
      {/* Chat Header */}
      <div className='flex items-center justify-between p-3 sm:p-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-2xl'>
        <div className='flex items-center space-x-2 sm:space-x-3 min-w-0'>
          <div className='relative'>
            <DefaultAvatar name={friend.name} size='sm' />
            {friend.isOnline && (
              <Circle className='absolute -bottom-0.5 -right-0.5 w-2 h-2 sm:w-3 sm:h-3 text-green-500 fill-current' />
            )}
          </div>
          <div className='min-w-0'>
            <h3 className='font-semibold text-white text-xs sm:text-sm truncate'>
              {friend.name}
            </h3>
            <p className='text-xs text-white/80'>
              {friend.isOnline ? "Đang hoạt động" : "2 giờ trước"}
            </p>
          </div>
        </div>
        <div className='flex items-center space-x-1'>
          <button className='p-1 sm:p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors'>
            <Phone className='w-3 h-3 sm:w-4 sm:h-4' />
          </button>
          <button className='p-1 sm:p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors'>
            <Video className='w-3 h-3 sm:w-4 sm:h-4' />
          </button>
          <button
            onClick={onMinimize}
            className='p-1 sm:p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors'
          >
            <Minimize2 className='w-3 h-3 sm:w-4 sm:h-4' />
          </button>
          <button
            onClick={onClose}
            className='p-1 sm:p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors'
          >
            <X className='w-3 h-3 sm:w-4 sm:h-4' />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className='flex-1 p-3 sm:p-4 space-y-2 sm:space-y-3 overflow-y-auto h-48 sm:h-64'>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === "me" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-xs px-2 sm:px-3 py-1.5 sm:py-2 rounded-2xl text-xs sm:text-sm ${
                    msg.sender === "me"
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                  }`}
                >
                  <p>{msg.text}</p>
                  <p
                    className={`text-xs mt-1 ${
                      msg.sender === "me"
                        ? "text-white/70"
                        : "text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    {formatTime(msg.timestamp)}
                  </p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <div className='p-3 sm:p- border-t border-gray-200 dark:border-gray-700'>
            <div className='flex items-end space-x-2'>
              <div className='flex-1 min-w-0'>
                <div className='flex items-center bg-gray-100 dark:bg-gray-700 rounded-full px-2 sm:px-3 py-1.5 sm:py-2'>
                  <input
                    type='text'
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder='Nhập tin nhắn...'
                    className='flex-1 bg-transparent text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-xs sm:text-sm focus:outline-none min-w-0'
                  />
                  <div className='flex items-center space-x-1 ml-1 sm:ml-2 flex-shrink-0'>
                    <button className='p-0.5 sm:p-1 text-gray-500 dark:text-gray-400 hover:text-purple-500 transition-colors'>
                      <Smile className='w-3 h-3 sm:w-4 sm:h-4' />
                    </button>
                    <button className='p-0.5 sm:p-1 text-gray-500 dark:text-gray-400 hover:text-purple-500 transition-colors'>
                      <Image className='w-3 h-3 sm:w-4 sm:h-4' />
                    </button>
                    <button className='p-0.5 sm:p-1 text-gray-500 dark:text-gray-400 hover:text-purple-500 transition-colors'>
                      <Paperclip className='w-3 h-3 sm:w-4 sm:h-4' />
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={handleSendMessage}
                disabled={!message.trim()}
                className='p-1.5 sm:p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0'
              >
                <Send className='w-3 h-3 sm:w-4 sm:h-4' />
              </button>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
};

export default ChatBox;
