import React, { useState, useEffect } from "react";
import { AlertTriangle, X, CheckCircle, XCircle } from "lucide-react";

interface LeaveGroupModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  groupName: string;
}

type NotificationType = 'success' | 'error' | null;

const LeaveGroupModal: React.FC<LeaveGroupModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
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
        message: 'You have successfully left the group.'
      });
      
      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      let errorMessage = "Failed to leave group. Please try again.";
      
      if (error.response?.status === 400) {
        errorMessage = "You are not a member of this group.";
      } else if (error.response?.status === 403) {
        errorMessage = "Admins cannot leave the group. Please transfer admin rights to someone else first.";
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-full">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Leave Group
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
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                notification.type === 'success' 
                  ? 'bg-green-100 dark:bg-green-900/30' 
                  : 'bg-red-100 dark:bg-red-900/30'
              }`}>
                {notification.type === 'success' ? (
                  <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                ) : (
                  <XCircle className="w-8 h-8 text-red-600 dark:text-red-400" />
                )}
              </div>
              <h4 className={`text-lg font-semibold mb-2 ${
                notification.type === 'success' 
                  ? 'text-green-900 dark:text-green-100' 
                  : 'text-red-900 dark:text-red-100'
              }`}>
                {notification.type === 'success' ? 'Success!' : 'Error'}
              </h4>
              <p className="text-gray-700 dark:text-gray-300">
                {notification.message}
              </p>
              {notification.type === 'success' && (
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  This modal will close automatically...
                </p>
              )}
            </div>
          ) : (
            // Confirmation state
            <>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Are you sure you want to leave{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  {groupName}
                </span>
                ?
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                You'll need to request to join again if you want to rejoin this group.
              </p>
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
              className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Leaving...</span>
                </div>
              ) : (
                "Leave Group"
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

export default LeaveGroupModal;