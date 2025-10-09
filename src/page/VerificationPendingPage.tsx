import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Mail, CheckCircle, ArrowLeft, RefreshCw } from "lucide-react";
import VerificationPrompt from "../components/VerificationPrompt";

interface LocationState {
  email?: string;
  message?: string;
}

const VerificationPendingPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;

  const [email] = useState(state?.email || "");
  const [message] = useState(
    state?.message || "We've sent a verification link to your email."
  );

  // Redirect if no email provided
  useEffect(() => {
    if (!email) {
      navigate("/login", { replace: true });
    }
  }, [email, navigate]);

  const handleBackToLogin = () => {
    navigate("/login");
  };

  const handleChangeEmail = () => {
    navigate("/resend-verification", { state: { email } });
  };

  if (!email) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg lg:max-w-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Mail className="w-10 h-10 text-purple-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            Confirm your email
          </h1>
          <p className="text-gray-600 text-lg">{message}</p>
        </div>

        {/* Email Display */}
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex items-center justify-center space-x-3">
            <Mail className="w-5 h-5 text-gray-500" />
            <span className="font-medium text-gray-900">{email}</span>
          </div>
        </div>

        {/* Instructions */}
        <div className="mb-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-3 flex items-center">
            <CheckCircle className="w-4 h-4 mr-2" />5 Easy Steps to Verify Your
            Email
          </h3>
          <ol className="text-sm text-blue-800 space-y-2 list-decimal list-inside">
            <li>Open your email app</li>
            <li>Find the email from our platform</li>
            <li>Click on the "Confirm Account" button</li>
            <li>Login to your account</li>
            <li>Start using the platform</li>
          </ol>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <button
            onClick={handleChangeEmail}
            className="w-full py-3 px-4 bg-purple-600 text-white rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors flex items-center justify-center space-x-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Change email or resend</span>
          </button>

          <button
            onClick={handleBackToLogin}
            className="w-full py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors flex items-center justify-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to login</span>
          </button>
        </div>

        {/* Tips */}
        <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h4 className="text-sm font-medium text-yellow-900 mb-2">
            💡 Tip:
          </h4>
          <ul className="text-sm text-yellow-800 space-y-1">
            <li>• Email may take 2-5 minutes to arrive</li>
            <li>• Check your spam/junk mail folder</li>
            <li>• Search for emails from our domain</li>
            <li>• Ensure a stable internet connection</li>
          </ul>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-500">
            Having issues?
            <a href="/contact" className="text-purple-600 hover:underline ml-1">
              Contact support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerificationPendingPage;
