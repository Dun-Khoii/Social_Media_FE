import React, { useState, useEffect } from "react";
import {
  Clock,
  X,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ShieldOff,
} from "lucide-react";

interface RestrictMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (days: number, reason?: string) => Promise<void>;
  loading: boolean;
  memberName: string;
}

type NotificationType = "success" | "warning" | null;

const RestrictMemberModal: React.FC<RestrictMemberModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  memberName,
}) => {
  const [notification, setNotification] = useState<{
    type: NotificationType;
    message: string;
  }>({ type: null, message: "" });

  const [restrictDays, setRestrictDays] = useState<number>(7);
  const [restrictReason, setRestrictReason] = useState("");

  // Predefined day options
  const dayOptions = [
    { value: 1, label: "1 day" },
    { value: 3, label: "3 days" },
    { value: 7, label: "1 week" },
    { value: 14, label: "2 weeks" },
    { value: 30, label: "1 month" },
  ];

  // Reset notification and form when modal opens
  useEffect(() => {
    if (isOpen) {
      setNotification({ type: null, message: "" });
      setRestrictDays(7);
      setRestrictReason("");
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    if (restrictDays <= 0) {
      setNotification({
        type: "warning",
        message: "Please select a valid number of days (greater than 0).",
      });
      return;
    }

    try {
      await onConfirm(restrictDays, restrictReason.trim() || undefined);

      const endDate = new Date();
      endDate.setDate(endDate.getDate() + restrictDays);
      const endDateStr = endDate.toLocaleDateString();

      setNotification({
        type: "success",
        message: `${memberName} has been restricted from posting until ${endDateStr}.`,
      });

      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      let errorMessage = "Failed to restrict member. Please try again.";

      if (error.response?.status === 403) {
        errorMessage = "You don't have permission to restrict members.";
      } else if (error.response?.status === 404) {
        errorMessage = "Member not found in this group.";
      } else if (error.response?.status === 400) {
        if (error.response.data?.error === "Invalid days") {
          errorMessage = "Please enter a valid number of days.";
        } else {
          errorMessage = error.response.data?.error || errorMessage;
        }
      } else if (error.response?.status === 500) {
        errorMessage = "Server error occurred. Please try again later.";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }

      setNotification({
        type: "warning",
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
      case "warning":
        return <AlertTriangle className="w-8 h-8 text-orange-600 dark:text-orange-400" />;
      default:
        return null;
    }
  };

  const getNotificationTitle = () => {
    switch (notification.type) {
      case "success":
        return "Member Restricted Successfully";
      case "warning":
        return "Warning";
      default:
        return "";
    }
  };

  const getNotificationBgColor = () => {
    switch (notification.type) {
      case "success":
        return "bg-green-100 dark:bg-green-900/30";
      case "warning":
        return "bg-orange-100 dark:bg-orange-900/30";
      default:
        return "";
    }
  };

  const getNotificationTextColor = () => {
    switch (notification.type) {
      case "success":
        return "text-green-900 dark:text-green-100";
      case "warning":
        return "text-orange-900 dark:text-orange-100";
      default:
        return "";
    }
  };

  const calculateEndDate = () => {
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + restrictDays);
    return endDate.toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full bg-orange-100 dark:bg-orange-900/30">
              <ShieldOff className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Restrict Member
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

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-4">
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
              <p className="text-gray-700 dark:text-gray-300">
                {notification.message}
              </p>
              {notification.type === "success" && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  This modal will close automatically...
                </p>
              )}
            </div>
          ) : (
            // Restriction form
            <div className="space-y-4">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3 bg-orange-100 dark:bg-orange-900/30">
                  <ShieldOff className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Restrict Member from Posting
                </h4>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-4 text-center">
                You are about to restrict <strong>{memberName}</strong> from posting in this group.
              </p>

              {/* Member Info */}
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {memberName}
                    </p>
                    <p className="text-sm text-orange-600 dark:text-orange-400">
                      Will be restricted from posting
                    </p>
                  </div>
                  <ShieldOff className="w-8 h-8 text-orange-500" />
                </div>
              </div>

              {/* Duration Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Restriction Duration
                </label>
                <div className="grid grid-cols-3 gap-2 mb-3">
                  {dayOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => setRestrictDays(option.value)}
                      className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                        restrictDays === option.value
                          ? 'bg-orange-100 border-orange-300 text-orange-700 dark:bg-orange-900/30 dark:border-orange-600 dark:text-orange-300'
                          : 'bg-gray-50 border-gray-200 text-gray-700 dark:bg-gray-700 dark:border-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
                
                {/* Custom days input */}
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600 dark:text-gray-400">
                    Or custom:
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={restrictDays}
                    onChange={(e) => setRestrictDays(parseInt(e.target.value) || 1)}
                    className="w-20 px-2 py-1 text-sm border border-gray-200 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-orange-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    days
                  </span>
                </div>
                
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  Restriction will end on: <strong>{calculateEndDate()}</strong>
                </p>
              </div>

              {/* Restriction Reason Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reason for restriction (optional)
                </label>
                <textarea
                  value={restrictReason}
                  onChange={(e) => setRestrictReason(e.target.value)}
                  placeholder="Enter the reason for restricting this member..."
                  rows={2}
                  maxLength={500}
                  className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {restrictReason.length}/500 characters
                </p>
              </div>

              {/* Warning & Effects */}
              <div className="grid gap-3">
                {/* Warning */}
                <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                        Temporary Restriction
                      </p>
                      <p className="text-xs text-yellow-700 dark:text-yellow-300">
                        This restriction is temporary and will be automatically lifted after {restrictDays} day{restrictDays > 1 ? 's' : ''}.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Effects of restriction */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Effects of restriction:
                  </p>
                  <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-0.5">
                    <li>• Member cannot create new posts in the group</li>
                    <li>• Member can still view and comment on existing posts</li>
                    <li>• Member will receive a notification about the restriction</li>
                    <li>• Restriction will be automatically lifted after the duration</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions - Fixed at bottom */}
        {!notification.type && (
          <div className="flex space-x-3 p-4 pt-3 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
            <button
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirm}
              disabled={loading}
              className="flex-1 px-4 py-2 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 bg-gradient-to-r from-orange-500 to-orange-600"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Restricting...</span>
                </div>
              ) : (
                "Restrict Member"
              )}
            </button>
          </div>
        )}

        {/* Close button for notification state */}
        {notification.type === "warning" && (
          <div className="p-4 pt-3 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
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

export default RestrictMemberModal;