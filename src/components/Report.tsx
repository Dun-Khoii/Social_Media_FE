import React, { useState, useRef } from "react";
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
  Upload,
  Image,
  Link as LinkIcon,
  Trash2,
  Send,
  Loader,
} from "lucide-react";
import {
  createReport,
  type CreateReportData,
  type ReportEvidence,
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

const ReportPopup: React.FC<ReportPopupProps> = ({
  isOpen,
  onClose,
  postId,
  postAuthor,
}) => {
  const [step, setStep] = useState<"select" | "details" | "success">("select");
  const [selectedType, setSelectedType] = useState<string>("");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [evidence, setEvidence] = useState<ReportEvidence[]>([]);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setStep("select");
    setSelectedType("");
    setReason("");
    setDescription("");
    setEvidence([]);
    setLoading(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    const reportType = reportTypes.find((t) => t.id === typeId);
    if (reportType) {
      setReason(reportType.label);
      setStep("details");
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;

        let evidenceType: ReportEvidence["type"] = "document";
        if (file.type.startsWith("image/")) {
          evidenceType = "image";
        } else if (file.type.startsWith("video/")) {
          evidenceType = "video";
        }

        const newEvidence: ReportEvidence = {
          type: evidenceType,
          url: result,
          description: file.name,
        };

        setEvidence((prev) => [...prev, newEvidence]);
      };
      reader.readAsDataURL(file);
    });

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const addLinkEvidence = () => {
    const url = prompt("Enter URL for evidence:");
    if (url && url.trim()) {
      const newEvidence: ReportEvidence = {
        type: "link",
        url: url.trim(),
        description: "Supporting link",
      };
      setEvidence((prev) => [...prev, newEvidence]);
    }
  };

  const removeEvidence = (index: number) => {
    setEvidence((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!selectedType || !reason.trim() || !description.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setLoading(true);

      const reportData: CreateReportData = {
        reportedPost: postId,
        reportType: selectedType as any,
        reason: reason.trim(),
        description: description.trim(),
        evidence: evidence.length > 0 ? evidence : undefined,
      };

      const response = await createReport(reportData);

      if (response.data.success) {
        setStep("success");
        toast.success("Report submitted successfully");

        // Auto close after success
        setTimeout(() => {
          handleClose();
        }, 2000);
      } else {
        throw new Error(response.data.message || "Failed to submit report");
      }
    } catch (error: any) {
      console.error("Report submission error:", error);
      toast.error(error.response?.data?.message || "Failed to submit report");
    } finally {
      setLoading(false);
    }
  };

  const selectedTypeInfo = reportTypes.find((t) => t.id === selectedType);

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
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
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

                  {/* Reason Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Brief Reason <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Summarize the issue in a few words"
                      className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      maxLength={200}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {reason.length}/200 characters
                    </p>
                  </div>

                  {/* Description Input */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Detailed Description{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Please provide more details about why this post violates community guidelines..."
                      rows={4}
                      className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                      maxLength={1000}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {description.length}/1000 characters
                    </p>
                  </div>

                  {/* Evidence Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Evidence (Optional)
                    </label>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
                      You can upload screenshots, images, or provide links to
                      support your report
                    </p>

                    {/* Evidence Upload Buttons */}
                    <div className="flex space-x-2 mb-4">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center space-x-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Upload className="w-4 h-4" />
                        <span className="text-sm">Upload File</span>
                      </button>
                      <button
                        type="button"
                        onClick={addLinkEvidence}
                        className="flex items-center space-x-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <LinkIcon className="w-4 h-4" />
                        <span className="text-sm">Add Link</span>
                      </button>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*,video/*,.pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                    />

                    {/* Evidence List */}
                    {evidence.length > 0 && (
                      <div className="space-y-2">
                        {evidence.map((item, index) => (
                          <div
                            key={index}
                            className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                          >
                            <div className="flex items-center space-x-3">
                              {item.type === "image" && (
                                <Image className="w-5 h-5 text-blue-600" />
                              )}
                              {item.type === "video" && (
                                <FileText className="w-5 h-5 text-green-600" />
                              )}
                              {item.type === "link" && (
                                <LinkIcon className="w-5 h-5 text-purple-600" />
                              )}
                              {item.type === "document" && (
                                <FileText className="w-5 h-5 text-gray-600" />
                              )}
                              <div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {item.description || "Evidence"}
                                </p>
                                <p className="text-xs text-gray-500 capitalize">
                                  {item.type}
                                </p>
                              </div>
                            </div>
                            <button
                              onClick={() => removeEvidence(index)}
                              className="p-1 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <button
                      onClick={() => setStep("select")}
                      className="flex-1 px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={
                        loading || !reason.trim() || !description.trim()
                      }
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

              {step === "success" && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2 }}
                    >
                      <Shield className="w-8 h-8 text-green-600 dark:text-green-400" />
                    </motion.div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    Report Submitted
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Thank you for helping keep our community safe. We'll review
                    your report and take appropriate action.
                  </p>
                  <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                    <p className="text-sm text-blue-800 dark:text-blue-300">
                      We typically review reports within 24-48 hours. You may
                      receive an update about the status of your report.
                    </p>
                  </div>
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
