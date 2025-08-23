import React from "react";
import { Check, Trash2, AlertTriangle, X } from "lucide-react";

type NotificationType = "success" | "error" | "warning" | "confirm";
type ActionType = "edit" | "delete" | "general";

interface UpdateDeletePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  type: NotificationType;
  action: ActionType;
  title?: string;
  message: string;
  buttonText?: string;
  confirmButtonText?: string;
  cancelButtonText?: string;
  loading?: boolean;
}

const UpdateDeletePostModal: React.FC<UpdateDeletePostModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  type,
  action,
  title,
  message,
  buttonText = "OK",
  confirmButtonText = "Delete",
  cancelButtonText = "Cancel",
  loading = false,
}) => {
  if (!isOpen) return null;

  const getIcon = () => {
    if (type === "success") {
      return <Check className="w-6 h-6 text-green-600 dark:text-green-400" />;
    }
    if (type === "error") {
      return <X className="w-6 h-6 text-red-600 dark:text-red-400" />;
    }
    if (type === "warning" || type === "confirm") {
      return <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />;
    }
    return <Check className="w-6 h-6 text-green-600 dark:text-green-400" />;
  };

  const getIconBgColor = () => {
    if (type === "success") {
      return "bg-green-100 dark:bg-green-900/30";
    }
    if (type === "error") {
      return "bg-red-100 dark:bg-red-900/30";
    }
    if (type === "warning" || type === "confirm") {
      return "bg-yellow-100 dark:bg-yellow-900/30";
    }
    return "bg-green-100 dark:bg-green-900/30";
  };

  const getButtonColor = () => {
    if (type === "success") {
      return "bg-green-600 hover:bg-green-700";
    }
    if (type === "error") {
      return "bg-red-600 hover:bg-red-700";
    }
    if (type === "warning") {
      return "bg-yellow-600 hover:bg-yellow-700";
    }
    if (type === "confirm" && action === "delete") {
      return "bg-red-600 hover:bg-red-700";
    }
    return "bg-green-600 hover:bg-green-700";
  };

  const getDefaultTitle = () => {
    if (title) return title;
    
    if (type === "confirm" && action === "delete") {
      return "Delete Post";
    }
    if (type === "success" && action === "edit") {
      return "Post Updated Successfully";
    }
    if (type === "success" && action === "delete") {
      return "Post Deleted Successfully";
    }
    if (type === "error" && action === "edit") {
      return "Failed to Update Post";
    }
    if (type === "error" && action === "delete") {
      return "Failed to Delete Post";
    }
    if (type === "warning") {
      return "Warning";
    }
    return "Notification";
  };

  const isConfirmModal = type === "confirm";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full mx-4 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`p-2 rounded-full ${getIconBgColor()}`}>
              {getIcon()}
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {getDefaultTitle()}
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
          {message}
        </p>
        
        <div className={`flex ${isConfirmModal ? 'justify-end space-x-3' : 'justify-end'}`}>
          {isConfirmModal ? (
            <>
              <button
                onClick={onClose}
                disabled={loading}
                className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                {cancelButtonText}
              </button>
              <button
                onClick={onConfirm}
                disabled={loading}
                className={`${getButtonColor()} text-white px-6 py-2 rounded-xl font-medium transition-colors duration-200 disabled:opacity-50 flex items-center space-x-2`}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    {action === "delete" && <Trash2 className="w-4 h-4" />}
                    <span>{confirmButtonText}</span>
                  </>
                )}
              </button>
            </>
          ) : (
            <button
              onClick={onClose}
              className={`${getButtonColor()} text-white px-6 py-2 rounded-xl font-medium transition-colors duration-200`}
            >
              {buttonText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UpdateDeletePostModal;