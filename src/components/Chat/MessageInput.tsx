import React, { useEffect, useRef } from "react";
import { Send, Paperclip } from "lucide-react";
import { motion } from "framer-motion";
import FilePreview from "./FileReview";

interface MessageInputProps {
  message: string;
  setMessage: (message: string) => void;
  selectedFiles: File[];
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  removeSelectedFile: (index: number) => void;
  handleSendMessage: () => void;
  fileInputRef: React.RefObject<HTMLInputElement>;
  placeholder?: string; // Thêm prop placeholder tùy chọn
}

const MessageInput: React.FC<MessageInputProps> = ({
  message,
  setMessage,
  selectedFiles,
  handleFileChange,
  removeSelectedFile,
  handleSendMessage,
  fileInputRef,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto"; // reset trước
      const newHeight = textareaRef.current.scrollHeight;
      const maxHeight = 120; // ~5 dòng

      if (newHeight > maxHeight) {
        textareaRef.current.style.height = `${maxHeight}px`;
        textareaRef.current.style.overflowY = "auto"; // bật scroll
      } else {
        textareaRef.current.style.height = `${newHeight}px`;
        textareaRef.current.style.overflowY = "hidden"; // ẩn scroll
      }
    }
  }, [message]);

  return (
    <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      {/* File Preview Area */}
      <FilePreview
        selectedFiles={selectedFiles}
        removeSelectedFile={removeSelectedFile}
        />
      {/* Input Area */}
      <div className="flex items-end gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          multiple
          accept="image/*,video/*"
          className="hidden"
        />

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-gray-500 hover:text-purple-500 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors"
          title="Đính kèm file"
        >
          <Paperclip className="w-5 h-5" />
        </motion.button>

        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Aa"
            rows={1}
            className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent resize-none text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 scrollbar-thin"
            style={{
              minHeight: "40px",
              maxHeight: "120px",
            }}
          />
        </div>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleSendMessage}
          disabled={!message.trim() && selectedFiles.length === 0}
          className={`p-2 rounded-lg transition-colors ${
            message.trim() || selectedFiles.length > 0
              ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:from-purple-600 hover:to-pink-600"
              : "bg-gray-200 dark:bg-gray-700 text-gray-400 cursor-not-allowed"
          }`}
          title="Gửi tin nhắn"
        >
          <Send className="w-5 h-5" />
        </motion.button>
      </div>
    </div>
  );
};

export default MessageInput;
