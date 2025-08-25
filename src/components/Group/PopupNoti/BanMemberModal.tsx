import React, { useState, useEffect } from "react";
import {
  UserMinus,
  X,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Ban,
} from "lucide-react";

interface BanMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void>;
  loading: boolean;
  memberName: string;
}

type NotificationType = "success" | "warning" | null;

const BanMemberModal: React.FC<BanMemberModalProps> = ({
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

  const [banReason, setBanReason] = useState("");

  // Reset notification and reason when modal opens
  useEffect(() => {
    if (isOpen) {
      setNotification({ type: null, message: "" });
      setBanReason("");
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    try {
      await onConfirm(banReason.trim() || undefined);

      setNotification({
        type: "success",
        message: `${memberName} has been successfully banned from the group.`,
      });

      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      let errorMessage = "Failed to ban member. Please try again.";

      if (error.response?.status === 403) {
        if (error.response.data?.error === "Permission denied") {
          errorMessage = "You don't have permission to ban members.";
        } else if (
          error.response.data?.error === "Need to demote before banning"
        ) {
          errorMessage =
            "Cannot ban an admin. Please demote them first before banning.";
        } else {
          errorMessage = "You don't have permission to perform this action.";
        }
      } else if (error.response?.status === 404) {
        if (error.response.data?.error === "Member not found") {
          errorMessage = "Member not found in this group.";
        } else {
          errorMessage = "Group or member not found.";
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
        return "Member Banned Successfully";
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4 max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full bg-red-100 dark:bg-red-900/30">
              <Ban className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Ban Member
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
            // Confirmation state
            <div className="space-y-3">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full mb-3 bg-red-100 dark:bg-red-900/30">
                  <Ban className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Ban Member from Group
                </h4>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-4 text-center">
                You are about to ban <strong>{memberName}</strong> from this
                group.
              </p>

              {/* Member Info */}
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {memberName}
                    </p>
                    <p className="text-sm text-red-600 dark:text-red-400">
                      Will be banned from the group
                    </p>
                  </div>
                  <Ban className="w-8 h-8 text-red-500" />
                </div>
              </div>

              {/* Ban Reason Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Reason for ban (optional)
                </label>
                <textarea
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Enter the reason for banning this member..."
                  rows={2}
                  maxLength={500}
                  className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {banReason.length}/500 characters
                </p>
              </div>

              {/* Warning & Effects - Compact Layout */}
              <div className="grid gap-3">
                {/* Warning */}
                <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                        Warning
                      </p>
                      <p className="text-xs text-orange-700 dark:text-orange-300">
                        This action cannot be undone easily. The member will be
                        removed from the group and will need to be manually
                        unbanned to rejoin.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Effects of banning */}
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-white mb-2">
                    Effects of banning:
                  </p>
                  <ul className="text-xs text-gray-600 dark:text-gray-400 space-y-0.5">
                    <li>• Member will be immediately removed from the group</li>
                    <li>• Member cannot rejoin without being unbanned</li>
                    <li>• Member will receive a notification about the ban</li>
                    <li>• All their posts and comments remain in the group</li>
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
              className="flex-1 px-4 py-2 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 bg-gradient-to-r from-red-500 to-red-600"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Banning...</span>
                </div>
              ) : (
                "Ban Member"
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

export default BanMemberModal;
