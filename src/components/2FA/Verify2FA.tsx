import React, { useState, useEffect, useRef } from "react";
import { Shield, X, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { verifyTwoFA } from "../../api/auth";
import { useAuth } from "../../contexts/AuthContext";

interface Verify2FAProps {
  isOpen: boolean;
  onClose: () => void;
  onVerifySuccess?: (token: string) => void;
  onVerifyError?: (error: string) => void;
  title?: string;
  description?: string;
  actionType:
    | "login"
    | "changePassword"
    | "enableTwoFA"
    | "disableTwoFA"
    | "general";
  userId?: string; // Required for login verification
  autoFocus?: boolean;
}
// Default titles and descriptions based on action type
const getDefaultContent = (type: string) => {
  switch (type) {
    case "login":
      return {
        title: "Login Verification",
        description:
          "Please enter the 2FA code from your authentication app to complete the login.",
      };
    case "changePassword":
      return {
        title: "Change Password Verification",
        description:
          "Please enter the 2FA code to confirm the password change.",
      };
    default:
      return {
        title: "2FA Verification",
        description: "Please enter the verification code from your app.",
      };
  }
};
const Verify2FA: React.FC<Verify2FAProps> = ({
  isOpen,
  onClose,
  actionType,
  userId,
  autoFocus = true,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { loading, handleVerifyOtpLogin } = useAuth();
  const [input2FACode, setInput2FACode] = useState<string>("");
  const defaultContent = getDefaultContent(actionType);
  const displayTitle = defaultContent.title;
  const displayDescription = defaultContent.description;

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setError("");
      setSuccess(false);
      setIsLoading(false);
      // Auto focus first input
      if (autoFocus) {
        setTimeout(() => {
          inputRefs.current[0]?.focus();
        }, 100);
      }
    }
  }, [isOpen, autoFocus]);

  // Verify the code
  const handleVerify = async () => {

    if (input2FACode.length !== 6) {
      setError("Vui lòng nhập đầy đủ 6 chữ số");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      let response;

      if (actionType === "login" && userId) {
        await handleVerifyOtpLogin(userId, input2FACode);
      } else {
        response = await verifyTwoFA(input2FACode);
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || error.message || "Xác thực thất bại";
      setError(errorMessage);
      // Clear the code on error
      setInput2FACode("");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle manual verify button click
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify();
  };

  // Close modal
  const handleClose = () => {
    if (!isLoading) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md mx-auto transform transition-all">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-full">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-lg font-semibold text-gray-900">
              {displayTitle}
            </h2>
          </div>
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 text-sm mb-6">{displayDescription}</p>

          <form onSubmit={handleSubmit}>
            {/* Verification Code Input */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Enter Verification Code (6 digits)
              </label>
              <div className="flex space-x-2 justify-center">
                <input
                  type="text"
                  value={input2FACode}
                  onChange={(e) =>
                    setInput2FACode(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  placeholder="000000"
                  maxLength={6}
                  autoFocus
                  disabled={loading}
                  className="w-full p-3 text-center text-xl font-mono tracking-widest border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                <p className="text-sm text-green-700">
                  Verification successful!
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading || success}
              className={`w-full py-3 px-4 rounded-lg font-medium text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                success
                  ? "bg-green-600 focus:ring-green-500"
                  : "bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 disabled:bg-gray-300 disabled:cursor-not-allowed"
              }`}
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying...</span>
                </div>
              ) : success ? (
                <div className="flex items-center justify-center space-x-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Success</span>
                </div>
              ) : (
                "Verify"
              )}
            </button>
          </form>

          {/* Help Text */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <p className="text-xs text-gray-500 text-center">
              Please open your authentication app (Google Authenticator, Authy,
              etc.) and enter the 6-digit code displayed.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Verify2FA;
