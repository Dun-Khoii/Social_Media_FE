import React, { useState, useEffect } from "react";
import { ArrowDown, X, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

interface DemoteSelfModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  memberName: string;
  groupName: string;
}

type NotificationType = 'success' | 'error' | null;

const DemoteSelfModal: React.FC<DemoteSelfModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  memberName,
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
        type: 'success',
        message: 'You have been successfully demoted to member. You will be redirected shortly.'
      });
      
      // Auto close and redirect after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      let errorMessage = "Failed to demote. Please try again.";
      
      if (error.response?.status === 403) {
        errorMessage = "You don't have permission to perform this action.";
      } else if (error.response?.status === 400) {
        errorMessage = error.response.data.error || "Invalid request.";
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
      case 'error':
        return <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getNotificationTitle = () => {
    switch (notification.type) {
      case 'success':
        return 'Demoted Successfully';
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
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-full">
              <ArrowDown className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Demote to Member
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
              {notification.type === 'success' && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  Redirecting back to group...
                </p>
              )}
            </div>
          ) : (
            // Confirmation state
            <>
              {/* Warning message */}
              <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-4 mb-4">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-orange-800 dark:text-orange-300 mb-1">
                      Important Notice
                    </h4>
                    <p className="text-sm text-orange-700 dark:text-orange-300">
                      This action will permanently remove your admin privileges in this group.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Are you sure you want to demote yourself from{" "}
                <span className="font-semibold text-orange-600 dark:text-orange-400">Admin</span>{" "}
                to{" "}
                <span className="font-semibold text-gray-600 dark:text-gray-400">Member</span>{" "}
                in{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {groupName}
                </span>
                ?
              </p>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  <strong>What happens after demotion:</strong>
                </p>
                <ul className="text-sm text-gray-600 dark:text-gray-300 mt-1 space-y-1">
                  <li>• You will lose admin privileges immediately</li>
                  <li>• You cannot manage other members</li>
                  <li>• You will be redirected back to the group</li>
                  <li>• Only group creator can promote you back to admin</li>
                </ul>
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
              className="flex-1 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Demoting...</span>
                </div>
              ) : (
                "Demote Myself"
              )}
            </button>
          </div>
        )}

        {/* Close button for notification state */}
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

export default DemoteSelfModal;