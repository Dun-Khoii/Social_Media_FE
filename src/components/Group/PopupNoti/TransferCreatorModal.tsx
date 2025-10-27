import React, { useState, useEffect } from "react";
import { Crown, X, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface TransferCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  newCreatorName: string;
  groupName: string;
}

type NotificationType = "success" | "error" | null;

const TransferCreatorModal: React.FC<TransferCreatorModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  newCreatorName,
  groupName,
}) => {
  const [notification, setNotification] = useState<{
    type: NotificationType;
    message: string;
  }>({ type: null, message: "" });

  // Reset notification when modal opens
  useEffect(() => {
    if (isOpen) {
      setNotification({ type: null, message: "" });
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    try {
      await onConfirm();

      setNotification({
        type: "success",
        message: `Creator role has been successfully transferred to ${newCreatorName}.`,
      });

      setTimeout(() => {
        handleSuccessClose();
      }, 2000);
    } catch (error: any) {
      let errorMessage = "Failed to transfer creator role. Please try again.";

      if (error.response?.status === 403) {
        errorMessage =
          "Only the current creator can transfer the creator role.";
      } else if (error.response?.status === 400) {
        if (error.response.data.error.includes("admin member")) {
          errorMessage =
            "The selected user must be an admin member to become creator.";
        } else {
          errorMessage = error.response.data.error || "Invalid request.";
        }
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }

      setNotification({
        type: "error",
        message: errorMessage,
      });
    }
  };

  const handleSuccessClose = () => {
    onClose();
    setTimeout(() => {
      window.location.reload();
    }, 300);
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
        return "Transfer Successful";
      case "error":
        return "Transfer Failed";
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
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <Crown className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Transfer Creator Role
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
        <div className="p-6">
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
                <>
                  <p className="text-gray-700 dark:text-gray-300">
                    {notification.message}
                  </p>
                  <div className="mt-4 space-y-2">
                    <button
                      onClick={handleSuccessClose}
                      className="w-full px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
                    >
                      OK
                    </button>
                    <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                      Page will reload automatically in 2 seconds...
                    </p>
                  </div>
                </>
              )}
            </div>
          ) : (
            // Confirmation state
            <>
              {/* Warning message */}
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-red-800 dark:text-red-300 mb-1">
                      Critical Action
                    </h4>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      This action cannot be undone. You will lose creator
                      privileges permanently.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Are you sure you want to transfer the creator role of{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {groupName}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-purple-600 dark:text-purple-400">
                  {newCreatorName}
                </span>
                ?
              </p>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>What happens after transfer:</strong>
                </p>
                <ul className="text-sm text-gray-600 dark:text-gray-300 mt-1 space-y-1">
                  <li>
                    • <span className="font-medium">{newCreatorName}</span>{" "}
                    becomes the new group creator
                  </li>
                  <li>• You will remain as an admin member</li>
                  <li>
                    • The new creator will have full control over the group
                  </li>
                  <li>• This action cannot be reversed by you</li>
                </ul>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  <strong>Note:</strong> Only admin members can become creators.
                  Make sure {newCreatorName} is ready to take on this
                  responsibility.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Actions */}
        {!notification.type && (
          <div className="flex space-x-3 p-6 pt-0">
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
              className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Transferring...</span>
                </div>
              ) : (
                "Transfer Role"
              )}
            </button>
          </div>
        )}

        {/* Close button for notification state */}
        {notification.type === "error" && (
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

export default TransferCreatorModal;
