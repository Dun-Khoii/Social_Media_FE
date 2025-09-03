import React, { useState, useEffect } from "react";
import {
  Send,
  X,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
} from "lucide-react";

interface PostResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: {
    type: "success" | "pending" | "error" | "restricted" | null;
    message: string;
    restrictReason?: string;
    restrictUntil?: string;
  };
}

const PostResultModal: React.FC<PostResultModalProps> = ({
  isOpen,
  onClose,
  result,
}) => {
  // Auto close for success and pending after 5 seconds
  useEffect(() => {
    if (isOpen && (result.type === "success" || result.type === "pending")) {
      const timer = setTimeout(() => {
        onClose();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isOpen, result.type, onClose]);

  if (!isOpen || !result.type) return null;

  const getIcon = () => {
    switch (result.type) {
      case "success":
        return (
          <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
        );
      case "pending":
        return <Clock className="w-8 h-8 text-blue-600 dark:text-blue-400" />;
      case "restricted":
        return (
          <AlertTriangle className="w-8 h-8 text-orange-600 dark:text-orange-400" />
        );
      case "error":
        return <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getTitle = () => {
    switch (result.type) {
      case "success":
        return "Post Published!";
      case "pending":
        return "Post Pending Review";
      case "restricted":
        return "Posting Restricted";
      case "error":
        return "Post Failed";
      default:
        return "";
    }
  };

  const getBgColor = () => {
    switch (result.type) {
      case "success":
        return "bg-green-100 dark:bg-green-900/30";
      case "pending":
        return "bg-blue-100 dark:bg-blue-900/30";
      case "restricted":
        return "bg-orange-100 dark:bg-orange-900/30";
      case "error":
        return "bg-red-100 dark:bg-red-900/30";
      default:
        return "";
    }
  };

  const getTextColor = () => {
    switch (result.type) {
      case "success":
        return "text-green-900 dark:text-green-100";
      case "pending":
        return "text-blue-900 dark:text-blue-100";
      case "restricted":
        return "text-orange-900 dark:text-orange-100";
      case "error":
        return "text-red-900 dark:text-red-100";
      default:
        return "";
    }
  };

  // Format date for restricted until
  const formatRestrictUntil = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return date.toLocaleString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4"
      style={{ marginTop: "0px" }}
    >
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <Send className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Post Status
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="text-center">
            <div
              className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${getBgColor()}`}
            >
              {getIcon()}
            </div>
            <h4 className={`text-lg font-semibold mb-3 ${getTextColor()}`}>
              {getTitle()}
            </h4>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              {result.type === "restricted"
                ? "You are temporarily restricted from posting in this group."
                : result.message}
            </p>

            {/* Additional info for restricted posts */}
            {result.type === "restricted" && (
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4 mb-4 text-left">
                {result.restrictReason && (
                  <div className="mb-3">
                    <p className="text-sm font-semibold text-orange-700 dark:text-orange-300 mb-1">
                      Restriction Reason:
                    </p>
                    <p className="text-sm text-orange-600 dark:text-orange-400">
                      {result.restrictReason}
                    </p>
                  </div>
                )}
                {result.restrictUntil && (
                  <div>
                    <p className="text-sm font-semibold text-orange-700 dark:text-orange-300 mb-1">
                      Restriction Ends:
                    </p>
                    <p className="text-sm text-orange-600 dark:text-orange-400">
                      {formatRestrictUntil(result.restrictUntil)}
                    </p>
                  </div>
                )}
                <div className="mt-3 pt-3 border-t border-orange-200 dark:border-orange-800">
                  <p className="text-xs text-orange-600 dark:text-orange-400">
                    You can post again after the restriction period ends.
                  </p>
                </div>
              </div>
            )}

            {/* Auto close message for success and pending */}
            {(result.type === "success" || result.type === "pending") && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                This modal will close automatically in 5 seconds...
              </p>
            )}
          </div>
        </div>

        {/* Close button for error and restricted cases */}
        {(result.type === "error" || result.type === "restricted") && (
          <div className="p-6 pt-0">
            <button
              onClick={onClose}
              className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostResultModal;
