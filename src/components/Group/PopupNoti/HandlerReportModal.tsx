import React, { useState, useEffect } from "react";
import { CheckCircle, X, XCircle } from "lucide-react";

interface HandlerReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  loading: boolean;
  title: string;
  description: string;
  confirmText?: string;
  successMessage?: string;
}

const HandlerReportModal: React.FC<HandlerReportModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  title,
  description,
  confirmText = "Confirm",
  successMessage = "Action completed successfully!",
}) => {
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) setSuccess(false);
  }, [isOpen]);

  const handleConfirm = async () => {
    try {
      await onConfirm();
      setSuccess(true);
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch {
      setSuccess(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
          <button onClick={onClose} disabled={loading} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 text-center">
          {success ? (
            <>
              <CheckCircle className="w-10 h-10 mx-auto text-green-600 mb-2" />
              <div className="text-green-700 dark:text-green-300 font-semibold mb-2">{successMessage}</div>
              <div className="text-sm text-gray-500 dark:text-gray-400">This modal will close automatically...</div>
            </>
          ) : (
            <>
              <div className="mb-4 text-gray-700 dark:text-gray-300">{description}</div>
              <div className="flex space-x-3 justify-center">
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
                  className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {loading ? "Processing..." : confirmText}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HandlerReportModal;