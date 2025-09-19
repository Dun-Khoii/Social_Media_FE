import React from "react";
import {
  Play,
  Pause,
  X,
  AlertTriangle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { Ad } from "../../../api/ads";
import { motion, AnimatePresence } from "framer-motion";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  campaign: Ad;
  action: "pause" | "play";
  loading: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  campaign,
  action,
  loading,
}) => {
  const isPause = action === "pause";

  const getActionEffects = () => {
    if (isPause) {
      return {
        title: "Pause Campaign",
        description: "Are you sure you want to pause this campaign?",
        icon: <Pause className="w-6 h-6 text-yellow-500" />,
        color: "yellow",
        effects: [
          "Campaign will stop showing to users immediately",
          "Current progress will be saved",
          "You can resume anytime later",
          "Views count will remain unchanged",
        ],
      };
    } else {
      return {
        title: "Resume Campaign",
        description: "Are you sure you want to resume this campaign?",
        icon: <Play className="w-6 h-6 text-green-500" />,
        color: "green",
        effects: [
          "Campaign will resume showing to users",
          "Continue from current progress",
          "Target audience will see your ads again",
          "Views will continue to accumulate",
        ],
      };
    }
  };

  const actionData = getActionEffects();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", duration: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-3xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center bg-${actionData.color}-100 dark:bg-${actionData.color}-900/30`}
                >
                  {actionData.icon}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {actionData.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {campaign.campaign_name}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors duration-200"
                disabled={loading}
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Campaign Info */}
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 mb-6">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400 mb-1">
                    Current Views
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {campaign.current_views.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400 mb-1">
                    Target Views
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {campaign.target_views.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400 mb-1">
                    Progress
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    {(
                      (campaign.current_views / campaign.target_views) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 dark:text-gray-400 mb-1">
                    Budget
                  </p>
                  <p className="font-semibold text-gray-900 dark:text-white">
                    $
                    {campaign.payment?.amount
                      ? (campaign.payment.amount / 100).toFixed(2)
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* What will happen */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
                <AlertTriangle className="w-4 h-4 mr-2 text-amber-500" />
                What will happen:
              </h4>
              <ul className="space-y-2">
                {actionData.effects.map((effect, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start space-x-2 text-sm text-gray-600 dark:text-gray-400"
                  >
                    <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span>{effect}</span>
                  </motion.li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                disabled={loading}
                className="flex-1 px-4 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors duration-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                disabled={loading}
                className={`flex-1 px-4 py-3 text-white rounded-xl font-medium transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 ${
                  isPause
                    ? "bg-gradient-to-r from-yellow-500 to-orange-500 hover:shadow-lg"
                    : "bg-gradient-to-r from-green-500 to-emerald-500 hover:shadow-lg"
                }`}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-center">
                      {isPause ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </div>
                    <span>{isPause ? "Pause" : "Resume"}</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmModal;
