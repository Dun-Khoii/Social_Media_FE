import React, { useState, useEffect } from "react";
import { UserPlus, X, CheckCircle, XCircle, Clock } from "lucide-react";

interface JoinGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  groupName: string;
  isPrivate: boolean;
}

type NotificationType = 'success' | 'error' | 'request_sent' | null;

const JoinGroupModal: React.FC<JoinGroupModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  groupName,
  isPrivate,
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
      
      if (isPrivate) {
        setNotification({
          type: 'request_sent',
          message: 'Your join request has been sent to the group admins.'
        });
      } else {
        setNotification({
          type: 'success',
          message: 'You have successfully joined the group!'
        });
      }
      
      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      let errorMessage = "Failed to join group. Please try again.";
      
      if (error.response?.status === 400) {
        if (error.response.data.error.includes("Already a member")) {
          errorMessage = "You are already a member of this group.";
        } else if (error.response.data.error.includes("Request sent")) {
          errorMessage = "Join request already sent. Please wait for admin approval.";
          setNotification({
            type: 'request_sent',
            message: errorMessage
          });
          // Auto close after 2 seconds
          setTimeout(() => {
            onClose();
          }, 2000);
          return;
        }
      } else if (error.response?.status === 403) {
        errorMessage = "You are banned from this group and cannot join.";
      } else if (error.response?.status === 404) {
        errorMessage = "Group not found.";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }
      
      setNotification({
        type: 'error',
        message: errorMessage
      });
    }
  };

  if (!isOpen) return null;

  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'success':
        return <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />;
      case 'request_sent':
        return <Clock className="w-8 h-8 text-blue-600 dark:text-blue-400" />;
      case 'error':
        return <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getNotificationTitle = () => {
    switch (notification.type) {
      case 'success':
        return 'Welcome!';
      case 'request_sent':
        return 'Please Wait';
      case 'error':
        return 'Error';
      default:
        return '';
    }
  };

  const getNotificationBgColor = () => {
    switch (notification.type) {
      case 'success':
        return 'bg-green-100 dark:bg-green-900/30';
      case 'request_sent':
        return 'bg-blue-100 dark:bg-blue-900/30';
      case 'error':
        return 'bg-red-100 dark:bg-red-900/30';
      default:
        return '';
    }
  };

  const getNotificationTextColor = () => {
    switch (notification.type) {
      case 'success':
        return 'text-green-900 dark:text-green-100';
      case 'request_sent':
        return 'text-blue-900 dark:text-blue-100';
      case 'error':
        return 'text-red-900 dark:text-red-100';
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-full">
              <UserPlus className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Join Group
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
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${getNotificationBgColor()}`}>
                {getNotificationIcon()}
              </div>
              <h4 className={`text-lg font-semibold mb-2 ${getNotificationTextColor()}`}>
                {getNotificationTitle()}
              </h4>
              <p className="text-gray-700 dark:text-gray-300">
                {notification.message}
              </p>
              {(notification.type === 'success' || notification.type === 'request_sent') && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  This modal will close automatically...
                </p>
              )}
            </div>
          ) : (
            // Confirmation state
            <>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Do you want to join{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {groupName}
                </span>
                ?
              </p>
              {isPrivate ? (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    <strong>Private Group:</strong> Your request will be sent to group admins for approval.
                  </p>
                </div>
              ) : (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-3 mb-4">
                  <p className="text-sm text-green-700 dark:text-green-300">
                    <strong>Public Group:</strong> You will join immediately.
                  </p>
                </div>
              )}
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
                  <span>Joining...</span>
                </div>
              ) : (
                `Join Group`
              )}
            </button>
          </div>
        )}

        {/* Close button for notification state*/}
        {notification.type === 'error' && (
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

export default JoinGroupModal;