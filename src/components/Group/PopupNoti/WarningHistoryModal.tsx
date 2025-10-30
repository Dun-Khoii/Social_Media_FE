import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Shield,
  AlertTriangle,
  Clock,
  FileText,
  User,
  TrendingUp,
  AlertCircle,
} from "lucide-react";

interface Warning {
  _id: string;
  reason: string;
  issuedAt: string;
  violationType: string;
  adminNote: string;
}

interface WarningHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  groupName: string;
  severity: string;
  warningCount: number;
  warnings: Warning[];
}

const WarningHistoryModal: React.FC<WarningHistoryModalProps> = ({
  isOpen,
  onClose,
  groupName,
  severity,
  warningCount,
  warnings,
}) => {
  if (!isOpen) return null;

  // Severity colors and labels
  const severityConfig = {
    low: {
      color: "text-green-700 dark:text-green-300",
      bg: "bg-green-100 dark:bg-green-900/30",
      border: "border-green-600",
      label: "Low Risk",
      icon: "✓",
      shadow: "shadow-green-500/20",
    },
    medium: {
      color: "text-yellow-800 dark:text-yellow-200",
      bg: "bg-yellow-100 dark:bg-yellow-900/30",
      border: "border-yellow-600",
      label: "Medium Risk",
      icon: "⚠️",
      shadow: "shadow-yellow-500/30",
    },
    high: {
      color: "text-orange-800 dark:text-orange-200",
      bg: "bg-orange-100 dark:bg-orange-900/30",
      border: "border-orange-600",
      label: "High Risk",
      icon: "⚠️",
      shadow: "shadow-orange-500/30",
    },
    critical: {
      color: "text-red-900 dark:text-red-100",
      bg: "bg-red-100 dark:bg-red-900/30",
      border: "border-red-600",
      label: "Critical Risk",
      icon: "🚨",
      shadow: "shadow-red-500/40",
    },
  };

  const currentSeverity =
    severityConfig[severity as keyof typeof severityConfig] ||
    severityConfig.low;

  const getRiskAlertStyle = () => {
    if (warningCount >= 5) {
      return {
        bg: "bg-red-100 dark:bg-red-900/30",
        border: "border-red-600",
        color: "text-red-900 dark:text-red-100",
        shadow: "shadow-red-500/40",
      };
    } else if (warningCount === 4) {
      return {
        bg: "bg-orange-100 dark:bg-orange-900/30",
        border: "border-orange-600",
        color: "text-orange-800 dark:text-orange-200",
        shadow: "shadow-orange-500/30",
      };
    } else {
      return {
        bg: "bg-yellow-100 dark:bg-yellow-900/30",
        border: "border-yellow-600",
        color: "text-yellow-800 dark:text-yellow-200",
        shadow: "shadow-yellow-500/30",
      };
    }
  };

  const riskAlertStyle = getRiskAlertStyle();

  // Violation type labels
  const violationLabels: { [key: string]: string } = {
    spam: "🔁 Spam",
    harassment: "😡 Harassment",
    hate_speech: "💢 Hate Speech",
    misinformation: "⚠️ Misinformation",
    inappropriate_content: "🚫 Inappropriate Content",
    violence: "⚔️ Violence",
    other: "📌 Other",
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const sortedWarnings = [...warnings].sort(
    (a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
  );

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: "spring", duration: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="relative px-6 py-4 bg-gradient-to-r from-purple-600 to-pink-600">
            <div className="absolute inset-0 opacity-10">
              <div
                className="absolute inset-0"
                style={{
                  backgroundImage:
                    'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="1"%3E%3Cpath d="M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
                }}
              ></div>
            </div>

            <div className="relative">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white/20 backdrop-blur-sm rounded-2xl">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">
                      Warning History
                    </h2>
                    <p className="text-sm text-white/80 mt-0.5">{groupName}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/20 rounded-xl transition-all duration-200 backdrop-blur-sm group"
                >
                  <X className="w-6 h-6 text-white group-hover:rotate-90 transition-transform duration-200" />
                </button>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-2 gap-3">
                {/* Warning Count */}
                <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white/25 rounded-lg">
                      <AlertTriangle className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-white/70 uppercase tracking-wide">
                        Total Warnings
                      </p>
                      <p className="text-2xl font-bold text-white">
                        {warningCount}/5
                      </p>
                    </div>
                  </div>
                </div>

                {/* Severity */}
                <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white/25 rounded-lg">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-white/70 uppercase tracking-wide">
                        Severity Level
                      </p>
                      <p className="text-lg font-bold text-white">
                        {currentSeverity.icon} {currentSeverity.label}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Warning List */}
          <div className="px-6 pb-4 pt-2 overflow-y-auto max-h-[calc(90vh-280px)]">
            {/* Risk Alert */}
            {warningCount >= 3 && (
              <div
                className={`mt-3 ${riskAlertStyle.bg} border-2 ${riskAlertStyle.border} rounded-xl p-3 mb-6 shadow-lg ${riskAlertStyle.shadow}`}
              >
                <div className="flex items-start space-x-2">
                  <AlertCircle
                    className={`w-5 h-5 ${
                      riskAlertStyle.color
                    } flex-shrink-0 mt-0.5 ${
                      warningCount >= 5 ? "animate-pulse" : ""
                    }`}
                  />
                  <p className={`text-sm ${riskAlertStyle.color} font-bold`}>
                    {warningCount >= 5 ? (
                      <>
                        🚨 CRITICAL: Next warning will result in{" "}
                        <span className="underline decoration-2">
                          permanent group deletion
                        </span>
                      </>
                    ) : warningCount === 4 ? (
                      <>🔥 DANGER: Only 1 more warning until group deletion!</>
                    ) : (
                      <>
                        ⚠️ WARNING: {5 - warningCount} more warning
                        {5 - warningCount !== 1 ? "s" : ""} until group deletion
                      </>
                    )}
                  </p>
                </div>
              </div>
            )}

            {warnings.length === 0 ? (
              <div className="text-center py-12">
                <Shield className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                <p className="text-gray-500 dark:text-gray-400 text-lg font-medium">
                  No warnings issued yet
                </p>
                <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
                  This group has a clean record
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {sortedWarnings.map((warning, index) => (
                  <motion.div
                    key={warning._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all duration-200"
                  >
                    {/* Warning Header */}
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                          <span className="text-2xl">
                            {violationLabels[warning.violationType]?.split(
                              " "
                            )[0] || "⚠️"}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {violationLabels[warning.violationType]?.substring(
                              2
                            ) || warning.violationType}
                          </h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {formatDate(warning.issuedAt)}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="px-3 py-1 bg-red-100 dark:bg-red-900/30 rounded-full">
                        <span className="text-xs font-semibold text-red-700 dark:text-red-300">
                          Warning #{warnings.length - index}
                        </span>
                      </div>
                    </div>

                    {/* Warning Reason */}
                    {warning.reason && (
                      <div className="mb-3 pl-14">
                        <div className="flex items-start space-x-2">
                          <User className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                              Message to Group Creator:
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                              {warning.reason}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Admin Note */}
                    <div className="pl-14">
                      <div className="flex items-start space-x-2">
                        <FileText className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                            Admin Internal Note:
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400 bg-purple-50 dark:bg-purple-900/10 rounded-lg p-3 border border-purple-200 dark:border-purple-800/30">
                            {warning.adminNote}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                <span className="font-medium">Total Records:</span>{" "}
                {warnings.length}
              </p>
              <button
                onClick={onClose}
                className="px-6 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 shadow-sm hover:shadow"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default WarningHistoryModal;
