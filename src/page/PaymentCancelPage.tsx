import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { handlePaymentCancel } from "../api/payment";

const PaymentCancelPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const hasCalledCancel = useRef(false);

  const adsId = searchParams.get("ads_id");
  const method = searchParams.get("method") as "stripe" | "momo" | null;

  useEffect(() => {
    if (!adsId || !method) {
      setError("Missing payment information in URL");
      setIsLoading(false);
      return;
    }

    // Only call API for Stripe, MoMo is handled by webhook
    if (method === "momo") {
      setSuccess(true);
      setIsLoading(false);
      return;
    }
    if (hasCalledCancel.current) {
      return;
    }

    // Handle Stripe cancellation
    const cancelPayment = async () => {
      hasCalledCancel.current = true;

      try {
        console.log("Canceling payment for ads:", adsId, "method:", method);

        const response = await handlePaymentCancel({
          ads_id: adsId,
          method: method,
        });

        if (response.data?.success) {
          setSuccess(true);
          console.log("Payment canceled successfully:", response.data.message);
        } else {
          throw new Error(response.data?.message || "Failed to cancel payment");
        }
      } catch (error: any) {
        console.error("Payment cancellation error:", error);

        const errorMessage =
          error.response?.data?.message ||
          error.message ||
          "Failed to cancel payment";

        if (
          errorMessage.toLowerCase().includes("already") ||
          errorMessage.toLowerCase().includes("cancel") ||
          errorMessage.toLowerCase().includes("not found")
        ) {
          console.log("Ad already canceled or not found, treating as success");
          setSuccess(true);
        } else {
          setError(errorMessage);
        }
      } finally {
        setIsLoading(false);
      }
    };

    cancelPayment();
  }, [adsId, method]);

  const getPaymentMethodInfo = (method: "stripe" | "momo") => {
    switch (method) {
      case "stripe":
        return {
          name: "Stripe",
          icon: "💳",
          description: "Credit/Debit Card",
          color:
            "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
        };
      case "momo":
        return {
          name: "MoMo",
          icon: "📱",
          description: "E-Wallet",
          color:
            "bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400",
        };
      default:
        return {
          name: "Unknown",
          icon: "❓",
          description: "Payment Method",
          color:
            "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
        };
    }
  };

  const handleCreateNewAd = () => {
    navigate("/ads/create");
  };

  const handleViewAds = () => {
    navigate("/ads");
  };

  const handleGoHome = () => {
    navigate("/");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-100 dark:from-gray-900 dark:via-orange-900/20 dark:to-red-900/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-orange-200 border-t-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {method === "stripe"
              ? "Processing payment cancellation..."
              : "Loading..."}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-pink-50 to-orange-100 dark:from-gray-900 dark:via-red-900/20 dark:to-pink-900/20 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 text-center">
          <div className="w-20 h-20 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-red-600 dark:text-red-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Cancellation Error
          </h1>

          <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>

          <div className="space-y-3">
            <button
              onClick={handleCreateNewAd}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              Try Creating Ad Again
            </button>
            <button
              onClick={handleGoHome}
              className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              Go to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const paymentMethodInfo = method ? getPaymentMethodInfo(method) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-100 dark:from-gray-900 dark:via-orange-900/20 dark:to-red-900/20 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Cancel Header with Warning Theme */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 text-center mb-8 relative overflow-hidden">
          {/* Decorative Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-orange-400/10 via-red-400/10 to-pink-400/10"></div>

          <div className="relative z-10">
            <div className="w-24 h-24 bg-gradient-to-r from-orange-400 to-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={3}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>

            <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent mb-4">
              Payment Canceled 😔
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
              Your payment was canceled and no charges were made to your account
            </p>

            {/* Payment Status Badges */}
            <div className="flex flex-wrap justify-center gap-4">
              <div className="inline-flex items-center px-6 py-3 rounded-full text-sm font-medium bg-gradient-to-r from-orange-100 to-red-200 text-orange-800 dark:from-orange-900/20 dark:to-red-800/20 dark:text-orange-400 shadow-md">
                <svg
                  className="w-5 h-5 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
                Payment Canceled
              </div>

              {paymentMethodInfo && (
                <div
                  className={`inline-flex items-center px-6 py-3 rounded-full text-sm font-medium shadow-md ${paymentMethodInfo.color}`}
                >
                  <span className="mr-2 text-lg">{paymentMethodInfo.icon}</span>
                  {paymentMethodInfo.name} • {paymentMethodInfo.description}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* What Happened Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main What Happened Info */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
                What happened? 🤔
              </h2>

              <div className="space-y-6 my-10">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                    <span className="text-white font-bold text-lg">1</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Payment Process Interrupted
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      The payment process was canceled before completion. This
                      could happen if you closed the payment window, clicked the
                      back button, or decided not to proceed.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <span className="text-white font-bold text-lg">2</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      Ad Campaign Removed
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      The advertisement campaign has been automatically deleted
                      since payment was not completed. Don't worry - your
                      campaign data is safe and you can recreate it anytime.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-500 rounded-xl flex items-center justify-center">
                    <span className="text-white font-bold text-lg">3</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                      No Charges Applied
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {method === "stripe"
                        ? "Your card was not charged for this transaction. You can safely try again with the same or different payment method."
                        : "No amount was deducted from your MoMo wallet. Your balance remains unchanged."}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Helpful Tips Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-7 sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                💡 Helpful Tips
              </h2>

              <div className="space-y-6">
                <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/50">
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">🔄</span>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      Easy Retry
                    </h3>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Creating a new campaign takes just a few minutes. All your
                    previous settings can be reused.
                  </p>
                </div>

                <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-100 dark:border-green-800/50">
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">💳</span>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      Payment Options
                    </h3>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {method === "stripe"
                      ? "Try MoMo e-wallet for faster local payments, or check your card details."
                      : "Try Stripe for international card payments, or check your MoMo balance."}
                  </p>
                </div>

                <div className="p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl border border-purple-100 dark:border-purple-800/50">
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">📞</span>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm">
                      Need Help?
                    </h3>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Our support team is available 24/7 to help with payment
                    issues or campaign setup.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps Section */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            What would you like to do next? 🚀
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div
              className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/50 hover:shadow-lg transition-all duration-300 cursor-pointer group"
              onClick={handleCreateNewAd}
            >
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Create New Campaign
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Start over with a fresh campaign. Your previous settings are
                saved for quick setup.
              </p>
            </div>

            <div
              className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-100 dark:border-green-800/50 hover:shadow-lg transition-all duration-300 cursor-pointer group"
              onClick={handleViewAds}
            >
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                View Existing Campaigns
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Check your active campaigns and monitor their performance
                through the dashboard.
              </p>
            </div>

            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl border border-purple-100 dark:border-purple-800/50 hover:shadow-lg transition-all duration-300 cursor-pointer group">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <span className="text-2xl">💡</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Try Different Payment
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {method === "stripe"
                  ? "Consider using MoMo e-wallet for faster local payments and better conversion rates."
                  : "Consider using Stripe for international card payments with broader acceptance."}
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 mb-8">
          <button
            onClick={handleCreateNewAd}
            className="flex-1 bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 hover:from-blue-700 hover:via-purple-700 hover:to-indigo-700 text-white font-semibold py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            Create New Campaign
          </button>

          <button
            onClick={handleViewAds}
            className="flex-1 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-purple-300 dark:hover:border-purple-600 font-semibold py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            View My Campaigns
          </button>
        </div>

        {/* Help Section */}
        <div className="text-center bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Having trouble with payments? Our support team is here to help! 💬
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="mailto:support@test.com"
              className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium hover:underline transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              support@test.com
            </a>
            <span className="hidden sm:block text-gray-300 dark:text-gray-600">
              •
            </span>
            <a
              href="/help/payment"
              className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium hover:underline transition-colors"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Payment Help
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelPage;
