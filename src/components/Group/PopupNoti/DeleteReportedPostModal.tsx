import React, { useState, useEffect } from "react";
import { CheckCircle, X, AlertTriangle } from "lucide-react";

interface DeleteReportedPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (action: "delete_only" | "delete_restrict" | "delete_ban") => Promise<void>;
  loading: boolean;
  memberName: string;
  postContent: string;
}

const DeleteReportedPostModal: React.FC<DeleteReportedPostModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  memberName,
  postContent,
}) => {
  const [selectedAction, setSelectedAction] = useState<"delete_only" | "delete_restrict" | "delete_ban">("delete_only");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSuccess(false);
      setSelectedAction("delete_only");
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    try {
      await onConfirm(selectedAction);
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch {
      setSuccess(false);
    }
  };

  if (!isOpen) return null;

  const getActionDescription = () => {
    switch (selectedAction) {
      case "delete_only":
        return "Delete the post and mark as violation (default)";
      case "delete_restrict":
        return "Delete the post, mark as violation, and restrict user from posting";
      case "delete_ban":
        return "Delete the post, mark as violation, and ban the user from the group";
      default:
        return "";
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-red-600 dark:text-red-400 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Delete Reported Post
          </h3>
          <button 
            onClick={onClose} 
            disabled={loading} 
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {success ? (
            <div className="text-center">
              <CheckCircle className="w-10 h-10 mx-auto text-green-600 mb-2" />
              <div className="text-green-700 dark:text-green-300 font-semibold mb-2">
                Post deleted successfully!
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                This modal will close automatically...
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Post info */}
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                <div className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                  Post by: {memberName}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2">
                  {postContent.length > 100 ? `${postContent.substring(0, 100)}...` : postContent}
                </div>
              </div>

              {/* Action selection */}
              <div className="space-y-3">
                <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Choose action:
                </div>

                {/* Delete only */}
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="deleteAction"
                    value="delete_only"
                    checked={selectedAction === "delete_only"}
                    onChange={(e) => setSelectedAction(e.target.value as "delete_only")}
                    className="mt-0.5 text-purple-600 focus:ring-purple-500"
                  />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      Delete & Mark Violation
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Remove the post and add a violation to the user's record
                    </div>
                  </div>
                </label>

                {/* Delete and restrict */}
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="deleteAction"
                    value="delete_restrict"
                    checked={selectedAction === "delete_restrict"}
                    onChange={(e) => setSelectedAction(e.target.value as "delete_restrict")}
                    className="mt-0.5 text-orange-600 focus:ring-orange-500"
                  />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      Delete & Restrict User
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Remove the post, mark violation, and restrict user from posting
                    </div>
                  </div>
                </label>

                {/* Delete and ban */}
                <label className="flex items-start space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="deleteAction"
                    value="delete_ban"
                    checked={selectedAction === "delete_ban"}
                    onChange={(e) => setSelectedAction(e.target.value as "delete_ban")}
                    className="mt-0.5 text-red-600 focus:ring-red-500"
                  />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      Delete & Ban User
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      Remove the post, mark violation, and ban user from the group
                    </div>
                  </div>
                </label>
              </div>

              {/* Selected action description */}
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
                <div className="text-sm text-blue-800 dark:text-blue-300">
                  <strong>Selected action:</strong> {getActionDescription()}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex space-x-3 justify-end pt-4">
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={loading}
                  className="px-4 py-2 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Processing..." : "Delete Post"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeleteReportedPostModal;