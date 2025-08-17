import React from "react";
import { Send, Paperclip, X, Play } from "lucide-react";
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
  placeholder = "Nhập tin nhắn...", // Default placeholder
}) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
      {/* Selected Files Preview */}
      {/* {selectedFiles.length > 0 && (
        <div className="mb-2 flex gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
          {selectedFiles.map((file, index) => {
            if (file.type.startsWith("image/")) {
              return (
                <div
                  key={index}
                  className="relative flex-shrink-0 w-20 h-20 group"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    className="w-20 h-20 object-cover rounded-md border border-gray-200 dark:border-gray-600"
                  />
                  <button
                    onClick={() => removeSelectedFile(index)}
                    className="absolute -top-1 -right-1 p-1 bg-gray-200 dark:bg-gray-600 hover:bg-red-500 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-gray-700 dark:text-gray-200" />
                  </button>
                </div>
              );
            } else if (file.type.startsWith("video/")) {
              return (
                <div
                  key={index}
                  className="relative flex-shrink-0 w-20 h-20 group"
                >
                  <video
                    src={URL.createObjectURL(file)}
                    className="w-20 h-20 object-cover rounded-md border border-gray-200 dark:border-gray-600"
                    muted
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-md">
                    <Play className="w-6 h-6 text-white" />
                  </div>
                  <button
                    onClick={() => removeSelectedFile(index)}
                    className="absolute -top-1 -right-1 p-1 bg-gray-200 dark:bg-gray-600 hover:bg-red-500 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-gray-700 dark:text-gray-200" />
                  </button>
                </div>
              );
            }
            return null;
          })}
        </div>
      )} */}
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
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={placeholder}
            rows={1}
            className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-transparent resize-none text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            style={{
              minHeight: "40px",
              maxHeight: "120px",
              overflow: "auto",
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
