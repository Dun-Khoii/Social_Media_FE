import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Flag,
  AlertTriangle,
  Shield,
  Ban,
  UserX,
  AlertCircle,
  FileText,
  Send,
  Loader,
  CheckCircle,
  XCircle,
} from "lucide-react";
import {
  createReport,
  type CreateReportData,
} from "../api/report";
import { toast } from "react-hot-toast";

interface ReportPopupProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string;
  postAuthor?: {
    _id: string;
    username?: string;
    fullName?: string;
  };
}

const reportTypes = [
  {
    id: "spam",
    label: "Spam",
    description: "Unwanted commercial content or repetitive posts",
    icon: Ban,
    color: "text-orange-600 bg-orange-100",
  },
  {
    id: "harassment",
    label: "Harassment",
    description: "Bullying, threats, or targeted harassment",
    icon: UserX,
    color: "text-red-600 bg-red-100",
  },
  {
    id: "inappropriate_content",
    label: "Inappropriate Content",
    description: "NSFW content, nudity, or inappropriate material",
    icon: AlertTriangle,
    color: "text-yellow-600 bg-yellow-100",
  },
  {
    id: "fake_news",
    label: "False Information",
    description: "Misinformation, fake news, or misleading content",
    icon: AlertCircle,
    color: "text-blue-600 bg-blue-100",
  },
  {
    id: "hate_speech",
    label: "Hate Speech",
    description: "Content promoting hatred against groups or individuals",
    icon: Shield,
    color: "text-purple-600 bg-purple-100",
  },
  {
    id: "violence",
    label: "Violence",
    description: "Graphic violence, threats, or dangerous content",
    icon: AlertTriangle,
    color: "text-red-700 bg-red-100",
  },
  {
    id: "copyright",
    label: "Copyright Violation",
    description: "Unauthorized use of copyrighted material",
    icon: FileText,
    color: "text-indigo-600 bg-indigo-100",
  },
  {
    id: "scam",
    label: "Scam or Fraud",
    description: "Fraudulent schemes, phishing, or financial scams",
    icon: AlertCircle,
    color: "text-red-600 bg-red-100",
  },
  {
    id: "impersonation",
    label: "Impersonation",
    description: "Pretending to be someone else or fake accounts",
    icon: UserX,
    color: "text-gray-600 bg-gray-100",
  },
  {
    id: "self_harm",
    label: "Self-Harm",
    description: "Content promoting self-harm or suicide",
    icon: AlertTriangle,
    color: "text-red-800 bg-red-100",
  },
  {
    id: "other",
    label: "Other",
    description: "Other violations not listed above",
    icon: Flag,
    color: "text-gray-600 bg-gray-100",
  },
];

type NotificationState = {
  type: "success" | "error" | null;
  message: string;
};

const ReportPopup: React.FC<ReportPopupProps> = ({
  isOpen,
  onClose,
  postId,
  postAuthor,
}) => {
  const [step, setStep] = useState<"select" | "details" | "notification">("select");
  const [selectedType, setSelectedType] = useState<string>("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<NotificationState>({
    type: null,
    message: "",
  });

  const resetForm = () => {
    setStep("select");
    setSelectedType("");
    setReason("");
    setLoading(false);
    setNotification({ type: null, message: "" });
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    setStep("details");
  };

  const handleBack = () => {
    setStep("select");
    setSelectedType("");
    setReason("");
  };

  const handleSubmit = async () => {
    if (!selectedType || !reason.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);

      const reportData: CreateReportData = {
        reportedPost: postId,
        reportType: selectedType as any,
        reason: reason.trim(),
      };

      const response = await createReport(reportData);

      if (response.data.success) {
        setNotification({
          type: "success",
          message: "Report has been submitted successfully. We will review and handle it as soon as possible.",
        });
        setStep("notification");

        // Auto close after 3 seconds
        setTimeout(() => {
          handleClose();
        }, 3000);
      } else {
        throw new Error(response.data.message || "Failed to submit report");
      }
    } catch (error: any) {
      console.error("Report submission error:", error);
      
      let errorMessage = "Unable to submit report. Please try again.";

      if (error.response?.status === 400) {
        if (
          error.response.data.message?.includes("already reported") ||
          error.response.data.message?.includes("đã báo cáo")
        ) {
          errorMessage = "You have already reported this post.";
        } else if (
          error.response.data.message?.includes("cannot report") ||
          error.response.data.message?.includes("không thể report")
        ) {
          errorMessage = "You cannot report your own post.";
        } else if (error.response.data.message) {
          errorMessage = error.response.data.message;
        }
      } else if (error.response?.status === 403) {
        errorMessage = "You don't have permission to report this post.";
      } else if (error.response?.status === 404) {
        errorMessage = "Post not found.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      setNotification({
        type: "error",
        message: errorMessage,
      });
      setStep("notification");
    } finally {
      setLoading(false);
    }
  };

  const selectedTypeInfo = reportTypes.find((t) => t.id === selectedType);

  const getNotificationIcon = () => {
    if (notification.type === "success") {
      return <CheckCircle className="w-16 h-16 text-green-600 dark:text-green-400" />;
    }
    return <XCircle className="w-16 h-16 text-red-600 dark:text-red-400" />;
  };

  const getNotificationTitle = () => {
    return notification.type === "success" ? "Report Submitted" : "Error";
  };

  const getNotificationBgColor = () => {
    return notification.type === "success"
      ? "bg-green-100 dark:bg-green-900/30"
      : "bg-red-100 dark:bg-red-900/30";
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-full">
                  <Flag className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Report Post
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Help us keep the community safe
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                disabled={loading}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors disabled:opacity-50"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
              {step === "select" && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Why are you reporting this post?
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">
                      Your report helps us maintain community standards. Select
                      the most appropriate reason.
                    </p>
                  </div>

                  <div className="grid gap-3">
                    {reportTypes.map((type) => {
                      const Icon = type.icon;
                      return (
                        <motion.button
                          key={type.id}
                          onClick={() => handleTypeSelect(type.id)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-start space-x-4 p-4 border-2 border-gray-200 dark:border-gray-700 rounded-xl hover:border-red-300 dark:hover:border-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-all duration-200 text-left"
                        >
                          <div className={`p-2 rounded-lg ${type.color}`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              {type.label}
                            </h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {type.description}
                            </p>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {step === "details" && selectedTypeInfo && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  {/* Selected Type Summary */}
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <div className={`p-2 rounded-lg ${selectedTypeInfo.color}`}>
                      <selectedTypeInfo.icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {selectedTypeInfo.label}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedTypeInfo.description}
                      </p>
                    </div>
                  </div>

                  {/* Warning */}
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                      <p className="text-sm text-yellow-700 dark:text-yellow-300">
                        Only report if the post violates community guidelines
                      </p>
                    </div>
                  </div>

                  {/* Reason Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Reason for reporting <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Please describe why this post violates community guidelines..."
                      rows={4}
                      className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                      maxLength={500}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {reason.length}/500 characters
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={handleBack}
                      disabled={loading}
                      className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={loading || !reason.trim()}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {loading ? (
                        <Loader className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>{loading ? "Submitting..." : "Submit Report"}</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {step === "notification" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${getNotificationBgColor()}`}>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      {getNotificationIcon()}
                    </motion.div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {getNotificationTitle()}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4 max-w-md mx-auto">
                    {notification.message}
                  </p>
                  
                  {notification.type === "success" ? (
                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <p className="text-sm text-blue-800 dark:text-blue-300">
                        We typically review reports within 24-48 hours. Modal will close automatically in 3 seconds...
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={handleClose}
                      className="mt-4 px-6 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                      Close
                    </button>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ReportPopup;