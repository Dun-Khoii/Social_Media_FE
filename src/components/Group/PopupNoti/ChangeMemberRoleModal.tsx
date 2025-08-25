import React, { useState, useEffect } from "react";
import {
  Crown,
  X,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Shield,
} from "lucide-react";

interface ChangeMemberRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  memberName: string;
  currentRole: string;
  newRole: string;
}

type NotificationType = "success" | "error" | null;

const ChangeMemberRoleModal: React.FC<ChangeMemberRoleModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  memberName,
  currentRole,
  newRole,
}) => {
  const [notification, setNotification] = useState<{
    type: NotificationType;
    message: string;
  }>({ type: null, message: "" });

  // Reset notification when modal opens
  useEffect(() => {
    setNotification({ type: null, message: "" });
  }, []);

  const handleConfirm = async () => {
    try {
      await onConfirm();

      const action =
        newRole === "admin" ? "promoted to Admin" : "demoted to Member";
      setNotification({
        type: "success",
        message: `${memberName} has been successfully ${action}.`,
      });

      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error: any) {
      let errorMessage = "Failed to change member role. Please try again.";

      if (error.response?.status === 403) {
        if (error.response.data.error.includes("Chỉ người tạo nhóm")) {
          errorMessage = "Only the group creator can change member roles.";
        } else {
          errorMessage = "You don't have permission to perform this action.";
        }
      } else if (error.response?.status === 400) {
        if (error.response.data.error.includes("Cannot demote creator")) {
          errorMessage = "The group creator cannot be demoted.";
        } else if (error.response.data.error.includes("Invalid role")) {
          errorMessage = "Invalid role specified.";
        }
      } else if (error.response?.status === 404) {
        if (error.response.data.error.includes("Group not found")) {
          errorMessage = "Group not found.";
        } else if (error.response.data.error.includes("Member not found")) {
          errorMessage = "Member not found in this group.";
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

  const getActionIcon = () => {
    if (newRole === "admin") {
      return <Crown className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />;
    } else {
      return <Shield className="w-6 h-6 text-blue-600 dark:text-blue-400" />;
    }
  };

  const getActionColor = () => {
    if (newRole === "admin") {
      return "bg-yellow-100 dark:bg-yellow-900/30";
    } else {
      return "bg-blue-100 dark:bg-blue-900/30";
    }
  };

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
        return "Role Changed Successfully";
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

  const getActionText = () => {
    return newRole === "admin" ? "Promote to Admin" : "Demote to Member";
  };

  const getActionDescription = () => {
    if (newRole === "admin") {
      return `${memberName} will become an admin and gain access to group management features.`;
    } else {
      return `${memberName} will become a regular member and lose admin privileges.`;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${getActionColor()}`}>
              {getActionIcon()}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Change Member Role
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
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                  This modal will close automatically...
                </p>
              )}
            </div>
          ) : (
            // Confirmation state
            <>
              <div className="text-center mb-4">
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-3 ${getActionColor()}`}
                >
                  {getActionIcon()}
                </div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {getActionText()}
                </h4>
              </div>

              <p className="text-gray-700 dark:text-gray-300 mb-4 text-center">
                {getActionDescription()}
              </p>

              {/* Member Info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {memberName}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Current role:{" "}
                      {currentRole.charAt(0).toUpperCase() +
                        currentRole.slice(1)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      New role:
                    </p>
                    <p
                      className={`font-medium ${
                        newRole === "admin"
                          ? "text-yellow-600 dark:text-yellow-400"
                          : "text-blue-600 dark:text-blue-400"
                      }`}
                    >
                      {newRole.charAt(0).toUpperCase() + newRole.slice(1)}
                    </p>
                  </div>
                </div>
              </div>

              {/* Warning for demotion */}
              {newRole === "member" && (
                <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 mb-4">
                  <div className="flex items-start space-x-2">
                    <AlertTriangle className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-orange-800 dark:text-orange-200">
                        Warning
                      </p>
                      <p className="text-sm text-orange-700 dark:text-orange-300">
                        This user will lose all admin privileges and won't be
                        able to manage the group anymore.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Info for promotion */}
              {newRole === "admin" && (
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-4">
                  <div className="flex items-start space-x-2">
                    <Crown className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        Admin Privileges
                      </p>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        This user will gain access to manage members, approve
                        requests, and moderate content.
                      </p>
                    </div>
                  </div>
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
              className={`flex-1 px-4 py-2 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 ${
                newRole === "admin"
                  ? "bg-gradient-to-r from-yellow-500 to-orange-500"
                  : "bg-gradient-to-r from-blue-500 to-indigo-500"
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processing...</span>
                </div>
              ) : (
                getActionText()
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

export default ChangeMemberRoleModal;
