import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Mail,
  Send,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  Clock,
  RefreshCw,
} from "lucide-react";
import { resendVerificationEmail } from "../api/auth";
import { validateEmail } from "../utils/validation";

const ResendVerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Get email from location state or empty string
  const initialEmail = location.state?.email || "";

  const [email, setEmail] = useState(initialEmail);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(0);

  // Countdown timer for rate limiting
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setEmail(value);
    setError("");
    setIsSuccess(false);
  };

  const validateForm = () => {
    if (!email.trim()) {
      setError("Please enter your email address");
      return false;
    }

    if (!validateEmail(email)) {
      setError("Invalid email format");
      return false;
    }

    return true;
  };

  const handleResendEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;
    if (countdown > 0) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await resendVerificationEmail(email);

      if (response.data.success) {
        setIsSuccess(true);
        setCountdown(60); // 60 seconds cooldown
      } else {
        setError(response.data.message || "Failed to send email");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "An error occurred while sending email";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  const handleBackToRegister = () => {
    navigate("/register");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-purple-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            Resend Email Verification
          </h1>
          <p className="text-gray-600">
            Please enter your email address to resend the verification link
          </p>
        </div>

        {/* Success State */}
        {isSuccess && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start space-x-3">
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-green-900">
                  Email sent successfully!
                </h4>
                <p className="text-sm text-green-700 mt-1">
                  We have sent a confirmation link to <strong>{email}</strong>.
                  Please check your inbox and click the link to confirm your
                  account.
                </p>
                <p className="text-xs text-green-600 mt-2">
                  💡 If you don't see the email, please check your spam/junk
                  folder.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleResendEmail} className="space-y-6">
          {/* Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={handleEmailChange}
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 transition-colors ${
                  error
                    ? "border-red-300 focus:ring-red-500 bg-red-50"
                    : isSuccess
                    ? "border-green-300 focus:ring-green-500 bg-green-50"
                    : "border-gray-300 focus:ring-purple-500 focus:border-transparent"
                }`}
                placeholder="Enter your email address"
                disabled={isLoading}
                autoComplete="email"
                autoFocus
              />
            </div>
            {error && (
              <div className="mt-2 flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || countdown > 0 || !email.trim()}
            className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Sending...</span>
              </>
            ) : countdown > 0 ? (
              <>
                <Clock className="w-4 h-4" />
                <span>Resend after {formatTime(countdown)}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Verification Email</span>
              </>
            )}
          </button>
        </form>

        {/* Help Section */}
        <div className="mt-8 space-y-4">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">
              Email Verification Instructions:
            </h4>
            <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
              <li>Check your email inbox</li>
              <li>Look for an email from our platform</li>
              <li>Click on the "Confirm Account" link</li>
              <li>Complete the registration process</li>
            </ol>
          </div>

          {/* Alternative Actions */}
          <div className="flex flex-col space-y-3">
            <button
              onClick={handleBackToLogin}
              className="flex items-center justify-center space-x-2 w-full py-2 px-4 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Login</span>
            </button>

            <button
              onClick={handleBackToRegister}
              className="text-sm text-purple-600 hover:text-purple-700 hover:underline focus:outline-none"
            >
              Use a different email? Register again
            </button>
          </div>
        </div>

        {/* Footer Help */}
        <div className="mt-6 pt-4 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-500">
            Need help?
            <a href="/contact" className="text-purple-600 hover:underline ml-1">
              Contact us
            </a>
          </p>
        </div>

        {/* Email Tips */}
        {isSuccess && (
          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-xs text-yellow-800">
              <strong>Tip:</strong> The confirmation email may take a few minutes to arrive.
              Please check your spam and promotions folders.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResendVerificationPage;
