import React, { useEffect, useRef, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { CheckCircle, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { verifyEmail } from "../api/auth";

const EmailVerificationSuccess: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    "verifying"
  );
  const hasRequested = useRef(false);
  const [message, setMessage] = useState("");

  const token = searchParams.get("token");

  useEffect(() => {
    if (hasRequested.current) return;
    hasRequested.current = true;
    const verifyEmailToken = async () => {
      if (!token) {
        setStatus("error");
        setMessage("Invalid or missing token");
        return;
      }

      try {
        const response = await verifyEmail(token);
        if (response.status === 200) {
          setStatus("success");
          setMessage("Email verified successfully!");
        } else {
          setStatus("error");
          setMessage(response.data.message || "Email verification failed");
        }
      } catch (error: any) {
        setStatus("error");
        setMessage(
          error.response?.data?.message ||
            "An error occurred during email verification"
        );
      }
    };

    verifyEmailToken();
  }, [token]);

  const handleContinue = () => {
    navigate("/login");
  };

  const handleBackToLogin = () => {
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 text-center">
        {/* Status Icon */}
        <div className="mb-6">
          {status === "verifying" && (
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          )}
          {status === "success" && (
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          )}
          {status === "error" && (
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
          )}
        </div>

        {/* Title and Message */}
        <div className="mb-8">
          {status === "verifying" && (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Verifying...
              </h1>
              <p className="text-gray-600">Please wait a moment</p>
            </>
          )}
          {status === "success" && (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Email Verified Successfully!
              </h1>
              <p className="text-gray-600 mb-4">{message}</p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-green-800 text-sm">
                  Your account has been activated. You can now log in and
                  complete your profile.
                </p>
              </div>
            </>
          )}
          {status === "error" && (
            <>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Verify Email Failed
              </h1>
              <p className="text-red-600 mb-4">{message}</p>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-red-800 text-sm">
                  The verification link may have expired or is invalid. Please
                  try again or contact support.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {status === "success" && (
            <button
              onClick={handleContinue}
              className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors flex items-center justify-center space-x-2"
            >
              <span>Login to your account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {status === "error" && (
            <button
              onClick={handleBackToLogin}
              className="w-full py-3 px-4 bg-gray-600 text-white rounded-lg hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
            >
              Back to Login
            </button>
          )}
        </div>

        {/* Help Text */}
        <div className="mt-6 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Need help?{" "}
            <a href="/contact" className="text-purple-600 hover:underline">
              Contact us
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationSuccess;
