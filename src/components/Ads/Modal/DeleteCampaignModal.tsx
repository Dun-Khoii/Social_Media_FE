import React, { useState, useEffect } from "react";
import { X, AlertTriangle, Trash2, CheckCircle } from "lucide-react";
import { Ad } from "../../../api/ads";
import { motion, AnimatePresence } from "framer-motion";

interface DeleteCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  campaign: Ad | null;
  loading?: boolean;
}

const DeleteCampaignModal: React.FC<DeleteCampaignModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  campaign,
  loading = false,
}) => {
  const [confirmText, setConfirmText] = useState<string>("");
  const [error, setError] = useState<string>("");

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setConfirmText("");
      setError("");
    }
  }, [isOpen]);

  if (!campaign) return null;

  // Format currency function
  const formatCurrency = (amount: number, currency: string) => {
    switch (currency) {
      case "VND":
        return `${amount.toLocaleString("vi-VN")} ₫`;
      case "USD":
        return `$${(amount / 100).toFixed(2)}`;
      default:
        return `${amount.toLocaleString()} ${currency}`;
    }
  };

  const handleConfirm = () => {
    if (confirmText.trim() !== campaign.campaign_name) {
      setError("Campaign name does not match. Please type the exact campaign name.");
      return;
    }
    setError("");
    onConfirm();
  };

  const handleClose = () => {
    if (loading) return;
    onClose();
  };

  const isConfirmDisabled = confirmText.trim() !== campaign.campaign_name || loading;

  const warningEffects = [
    "Stop all active advertising immediately",
    "Remove all campaign data and statistics", 
    "Cannot be recovered after deletion"
  ];

  const noRefundPolicies = [
    "No refunds will be provided for deleted campaigns",
    "We are not responsible for any losses incurred",
    "All payments made are non-recoverable",
    "This action is your sole responsibility"
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", duration: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-red-600 rounded-full flex items-center justify-center mr-3">
                  <AlertTriangle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Delete Campaign
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    This action cannot be undone
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                disabled={loading}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
              {/* Warning */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05, duration: 0.15 }}
                className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-600 rounded-lg p-4"
              >
                <div className="flex">
                  <AlertTriangle className="w-5 h-5 text-red-500 dark:text-red-400 mr-3 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="text-sm font-medium text-red-800 dark:text-red-200 mb-2">
                      Permanent Deletion Warning
                    </h4>
                    <p className="text-sm text-red-700 dark:text-red-300 mb-3">
                      You are about to permanently delete this campaign. This will:
                    </p>
                    <ul className="text-sm text-red-700 dark:text-red-300 list-disc list-inside space-y-1 mb-4">
                      {warningEffects.map((effect, index) => (
                        <motion.li
                          key={index}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.1 + index * 0.03, duration: 0.1 }}
                        >
                          {effect}
                        </motion.li>
                      ))}
                    </ul>
                    
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2, duration: 0.12 }}
                      className="bg-red-100 dark:bg-red-800/30 border border-red-300 dark:border-red-500 rounded-lg p-3 mt-3"
                    >
                      <div className="flex items-start">
                        <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 mr-2 mt-0.5 flex-shrink-0" />
                        <div>
                          <h5 className="text-sm font-bold text-red-800 dark:text-red-200 mb-1">
                            Important Notice
                          </h5>
                          <ul className="text-xs text-red-800 dark:text-red-200 space-y-1">
                            {noRefundPolicies.map((policy, index) => (
                              <motion.li
                                key={index}
                                initial={{ opacity: 0, x: -8 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.25 + index * 0.02, duration: 0.08 }}
                              >
                                • <strong>{policy.split(' ')[0]} {policy.split(' ')[1]}</strong> {policy.split(' ').slice(2).join(' ')}
                              </motion.li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </motion.div>

              {/* Campaign Info */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.15 }}
                className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3"
              >
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Campaign Details:
                </h4>
                <div className="space-y-1.5">
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4, duration: 0.1 }}
                    className="flex justify-between items-center"
                  >
                    <span className="text-xs text-gray-600 dark:text-gray-400">Name:</span>
                    <span className="text-xs font-medium text-gray-900 dark:text-white bg-white dark:bg-gray-800 px-2 py-1 rounded text-right max-w-[200px] truncate">
                      {campaign.campaign_name}
                    </span>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.42, duration: 0.1 }}
                    className="flex justify-between items-center"
                  >
                    <span className="text-xs text-gray-600 dark:text-gray-400">Status:</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      campaign.status === "active" 
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        : campaign.status === "paused"
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-400"
                    }`}>
                      {campaign.status.charAt(0).toUpperCase() + campaign.status.slice(1)}
                    </span>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.44, duration: 0.1 }}
                    className="flex justify-between items-center"
                  >
                    <span className="text-xs text-gray-600 dark:text-gray-400">Views:</span>
                    <span className="text-xs font-medium text-gray-900 dark:text-white">
                      {campaign.current_views.toLocaleString()} / {campaign.target_views.toLocaleString()}
                    </span>
                  </motion.div>
                  {campaign.payment && campaign.payment.amount && campaign.payment.currency && (
                    <motion.div
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.46, duration: 0.1 }}
                      className="flex justify-between items-center"
                    >
                      <span className="text-xs text-gray-600 dark:text-gray-400">Amount Paid:</span>
                      <span className="text-xs font-medium text-red-600 dark:text-red-400">
                        {formatCurrency(campaign.payment.amount, campaign.payment.currency)} (Non-refundable)
                      </span>
                    </motion.div>
                  )}
                </div>
              </motion.div>

              {/* Confirmation Input */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.15 }}
              >
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Type campaign name to confirm deletion:{" "}
                  <span className="font-bold text-red-600 dark:text-red-400 block mt-1 text-xs bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded">
                    {campaign.campaign_name}
                  </span>
                </label>
                <input
                  type="text"
                  value={confirmText}
                  onChange={(e) => {
                    setConfirmText(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Type campaign name here..."
                  className={`w-full px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-colors duration-200 ${
                    error 
                      ? "border-red-300 dark:border-red-600" 
                      : "border-gray-300 dark:border-gray-600"
                  }`}
                  disabled={loading}
                  required
                />
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.1 }}
                    className="mt-1 text-xs text-red-600 dark:text-red-400 flex items-center"
                  >
                    <AlertTriangle className="w-3 h-3 mr-1 flex-shrink-0" />
                    {error}
                  </motion.p>
                )}
              </motion.div>

              {/* Confirmation Status */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.55, duration: 0.12 }}
              >
                {confirmText.trim() === campaign.campaign_name ? (
                  <div className="flex items-center text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-2 rounded-lg border border-green-200 dark:border-green-700">
                    <CheckCircle className="w-3 h-3 mr-2" />
                    Ready to delete campaign (No refunds available)
                  </div>
                ) : (
                  <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-600">
                    <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    Type exact campaign name to continue
                  </div>
                )}
              </motion.div>
            </div>

            {/* Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.15 }}
              className="flex justify-end space-x-3 p-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0"
            >
              <button
                onClick={handleClose}
                disabled={loading}
                className="px-4 py-2 rounded-xl font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={isConfirmDisabled}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 text-sm ${
                  isConfirmDisabled
                    ? "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-red-500 to-red-600 text-white hover:shadow-lg hover:scale-105 hover:from-red-600 hover:to-red-700"
                }`}
              >
                {loading && (
                  <svg
                    className="animate-spin h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                )}
                <Trash2 className="w-4 h-4" />
                {loading ? "Deleting..." : "Delete Campaign"}
              </button>
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default DeleteCampaignModal;