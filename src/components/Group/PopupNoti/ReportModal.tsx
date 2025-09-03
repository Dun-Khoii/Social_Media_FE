import React, { useState, useEffect } from "react";
import { Flag, X, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string, description?: string) => Promise<void>;
  loading: boolean;
  postAuthor: string;
}

type NotificationType = "success" | "error" | null;

const ReportModal: React.FC<ReportModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  postAuthor,
}) => {
  const [selectedReason, setSelectedReason] = useState("");
  const [description, setDescription] = useState("");
  const [notification, setNotification] = useState<{
    type: NotificationType;
    message: string;
  }>({ type: null, message: "" });

  const reasons = [
    { value: "spam", label: "Spam" },
    { value: "harassment", label: "Harassment" },
    { value: "inappropriate_content", label: "Inappropriate Content" },
    { value: "violence", label: "Violence" },
    { value: "hate_speech", label: "Hate Speech" },
    { value: "misinformation", label: "Misinformation" },
    { value: "other", label: "Other" },
  ];

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedReason("");
      setDescription("");
      setNotification({ type: null, message: "" });
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    if (!selectedReason) return;

    try {
      await onConfirm(selectedReason, description || undefined);

      setNotification({
        type: "success",
        message:
          "Report has been submitted successfully. We will review and handle it as soon as possible.",
      });

      // Auto close after 3 seconds
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (error: any) {
      let errorMessage = "Unable to submit report. Please try again.";

      if (error.response?.status === 400) {
        if (
          error.response.data.message?.includes("already reported") ||
          error.response.data.message?.includes("đã báo cáo")
        ) {
          errorMessage = "You have already reported this post.";
        } else if (
          error.response.data.message?.includes("cannot report") ||
          error.response.data.message?.includes("không thể report")
        ) {
          errorMessage = "You cannot report your own post.";
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.response?.status === 403) {
        errorMessage = "You don't have permission to report this post.";
      } else if (error.response?.status === 404) {
        errorMessage = "Post not found.";
      }

      setNotification({
        type: "error",
        message: errorMessage,
      });
    }
  };

  if (!isOpen) return null;

  const getNotificationIcon = () => {
    switch (notification.type) {
      case "success":
        return (
          <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
        );
      case "error":
        return <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getNotificationTitle = () => {
    switch (notification.type) {
      case "success":
        return "Report Submitted";
      case "error":
        return "Error";
      default:
        return "";
    }
  };

  const getNotificationBgColor = () => {
    switch (notification.type) {
      case "success":
        return "bg-green-100 dark:bg-green-900/30";
      case "error":
        return "bg-red-100 dark:bg-red-900/30";
      default:
        return "";
    }
  };

  const getNotificationTextColor = () => {
    switch (notification.type) {
      case "success":
        return "text-green-900 dark:text-green-100";
      case "error":
        return "text-red-900 dark:text-red-100";
      default:
        return "";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
              <Flag className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Report Post
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {notification.type ? (
            // Notification state
            <div className="text-center">
              <div
                className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${getNotificationBgColor()}`}
              >
                {getNotificationIcon()}
              </div>
              <h4
                className={`text-lg font-semibold mb-2 ${getNotificationTextColor()}`}
              >
                {getNotificationTitle()}
              </h4>
              <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                {notification.message}
              </p>
              {notification.type === "success" && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                  Modal will close automatically in 3 seconds...
                </p>
              )}
            </div>
          ) : (
            // Report form state
            <>
              <div className="mb-4">
                <p className="text-gray-700 dark:text-gray-300 mb-2">
                  Report post by{" "}
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {postAuthor}
                  </span>
                </p>
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Only report if the post violates community guidelines
                    </p>
                  </div>
                </div>
              </div>

              {/* Reason selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Select reason for reporting *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {reasons.map((reason) => (
                    <label
                      key={reason.value}
                      className={`flex items-center justify-center p-3 rounded-lg border-2 cursor-pointer transition-all text-center ${
                        selectedReason === reason.value
                          ? "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                      }`}
                    >
                      <input
                        type="radio"
                        value={reason.value}
                        checked={selectedReason === reason.value}
                        onChange={(e) => setSelectedReason(e.target.value)}
                        className="sr-only"
                      />
                      <span className="text-sm font-medium">
                        {reason.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Additional details (optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
                  rows={3}
                  placeholder="Describe the issue you encountered with this post..."
                  maxLength={500}
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {description.length}/500 characters
                </p>
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        {!notification.type && (
          <div className="flex space-x-3 p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={loading || !selectedReason}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Submitting...</span>
                </div>
              ) : (
                `Submit Report`
              )}
            </button>
          </div>
        )}

        {/* Close button for error state */}
        {notification.type === "error" && (
          <div className="p-6 pt-0 border-t border-gray-200 dark:border-gray-700">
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

export default ReportModal;
