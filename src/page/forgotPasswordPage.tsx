import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ArrowLeft, Send, Loader2, CheckCircle } from "lucide-react";
import { motion } from "framer-motion";
import PekodaLogo from "../components/PekodaLogo";
import { validateEmail } from "../utils/validation";
import { forgotPassword } from "../api";

const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setError("Email is required");
      return;
    }

    if (!validateEmail(email)) {
      setError("Please enter a valid email address");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const res = await forgotPassword({ email });
      if (res.status === 200) {
        setIsSuccess(true);
      }
    } catch (error) {
      setError("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (error) {
      setError("");
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#431c66] to-[#a83279] relative overflow-hidden">
        <div className="w-full max-w-md">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl p-8 text-center"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 font-poppins">
              Email Sent!
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              We have sent password reset instructions to{" "}
              <strong>{email}</strong>. Please check your inbox.
            </p>
            <div className="space-y-3">
              <button
                onClick={() => navigate("/auth")}
                className="w-full bg-gradient-to-r from-[#6a0dad] to-[#4b0082] text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
              >
                Back to Login
              </button>
              <button
                onClick={() => {
                  setIsSuccess(false);
                  setEmail("");
                }}
                className="w-full text-gray-600 hover:text-gray-800 py-2 text-sm transition-colors"
              >
                Resend Email
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-[#431c66] to-[#a83279] relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 text-white/10 animate-pulse-slow">
          <Mail size={20} />
        </div>
        <div className="absolute top-40 right-20 text-white/10 animate-pulse-slow delay-1000">
          <Send size={16} />
        </div>
        <div className="absolute bottom-32 left-20 text-white/10 animate-pulse-slow delay-2000">
          <Mail size={24} />
        </div>
        <div className="absolute bottom-20 right-10 text-white/10 animate-pulse-slow delay-500">
          <Send size={14} />
        </div>
      </div>

      <div className="w-full max-w-md z-10">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#431c66] via-[#6a0dad] to-[#a83279] p-6 text-center relative">
            <button
              onClick={() => navigate("/auth")}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="mb-4">
              <PekodaLogo
                size="md"
                showText={false}
                className="animate-pulse-slow"
              />
            </div>
            <h1 className="text-2xl font-bold text-white mb-2 font-poppins">
              Forgot Password?
            </h1>
            <p className="text-white/90 text-sm">
              Enter your email to receive password reset instructions
            </p>
          </div>

          {/* Form */}
          <div className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-red-600 text-sm mb-4 animate-slide-up">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-3 border rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md ${
                      error
                        ? "border-red-300 bg-red-50 focus:ring-red-500"
                        : "border-gray-300 focus:ring-[#6a0dad]"
                    }`}
                    placeholder="Enter your email"
                    disabled={isLoading}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading || !email.trim()}
                className="w-full flex justify-center items-center px-4 py-3 border border-transparent rounded-xl shadow-xl text-sm font-medium text-white bg-[#6a0dad] hover:bg-[#4b0082] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6a0dad] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ease-in-out hover:scale-105 hover:shadow-2xl transform"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    <span>Send Instructions</span>
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Remember your password?{" "}
                <button
                  onClick={() => navigate("/login")}
                  className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
                >
                  Back to Login
                </button>
              </p>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="text-center mt-4 text-white/70">
          <p className="text-xs">© 2025 Pekoda.</p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
