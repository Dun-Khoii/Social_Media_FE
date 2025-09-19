import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyPaymentSuccess } from "../api/payment";

interface PaymentVerificationData {
  session_status?: string;
  payment_status?: string;
  ads: {
    _id: string;
    campaign_name: string;
    target_location: string[];
    target_age: string | { min: number; max: number; _id?: string };
    target_gender: string;
    target_views: number;
    current_views: number;
    status: string;
    created_at: string;
    started_at?: string;
  };
  payment: {
    _id: string;
    amount: number;
    currency: string;
    status: string;
    method: "stripe" | "momo";
    created_at: string;
    completed_at?: string;
  };
  method: "stripe" | "momo";
}

const PaymentSuccessPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [verificationData, setVerificationData] =
    useState<PaymentVerificationData | null>(null);

  const sessionId = searchParams.get("session_id");
  const orderId = searchParams.get("order_id");
  const method = searchParams.get("method") as "stripe" | "momo" | null;

  useEffect(() => {
    if (!sessionId && !orderId) {
      setError("No payment session or order ID found in URL");
      setIsLoading(false);
      return;
    }

    if (!method) {
      setError("Payment method not specified");
      setIsLoading(false);
      return;
    }

    const verifyPayment = async () => {
      try {
        const response = await verifyPaymentSuccess(
          sessionId || undefined,
          orderId || undefined,
          method
        );

        if (response.data?.success && response.data?.data) {
          setVerificationData(response.data.data);
        } else {
          throw new Error(response.data?.message || "Failed to verify payment");
        }
      } catch (error: any) {
        console.error("Payment verification error:", error);
        setError(
          error.response?.data?.message ||
            error.message ||
            "Failed to verify payment"
        );
      } finally {
        setIsLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId, orderId, method]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatAmount = (amount: number, currency: string = "USD") => {
    if (currency === "VND") {
      return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND",
      }).format(amount);
    } else {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency,
      }).format(amount / 100); // Convert cents to dollars for USD
    }
  };

  const calculatePricePerView = (
    amount: number,
    views: number,
    currency: string
  ) => {
    const actualAmount = currency === "VND" ? amount : amount / 100;
    return (actualAmount / views).toFixed(currency === "VND" ? 0 : 4);
  };

  const formatTargetAge = (
    target_age: string | { min: number; max: number; _id?: string }
  ) => {
    if (typeof target_age === "string") {
      return target_age;
    } else if (
      target_age &&
      typeof target_age === "object" &&
      "min" in target_age &&
      "max" in target_age
    ) {
      return `${target_age.min}-${target_age.max} years`;
    }
    return "Not specified";
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "pending_review":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getPaymentMethodInfo = (method: "stripe" | "momo") => {
    switch (method) {
      case "stripe":
        return {
          name: "Stripe",
          icon: "💳",
          color:
            "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
        };
      case "momo":
        return {
          name: "MoMo",
          icon: "📱",
          color:
            "bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400",
        };
      default:
        return {
          name: "Unknown",
          icon: "❓",
          color:
            "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
        };
    }
  };

  const handleViewAds = () => {
    navigate("/ads");
  };

  const handleCreateNewAd = () => {
    navigate("/ads/create");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Verifying your payment...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-red-600 dark:text-red-400"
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
            Verification Failed
          </h1>

          <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>

          <div className="space-y-3">
            <button
              onClick={() => navigate("/ads/campaigns")}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Go to My Ads
            </button>
            <button
              onClick={() => navigate("/ads/create")}
              className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Create New Ad
            </button>
          </div>
        </div>
      </div>
    );
  }

  const paymentMethodInfo = verificationData
    ? getPaymentMethodInfo(verificationData.method)
    : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Success Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center mb-8">
          <div className="w-20 h-20 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-10 h-10 text-green-600 dark:text-green-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Payment Successful!
          </h1>

          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Your advertisement campaign has been created and activated
            successfully.
          </p>

          {/* Payment Status and Method Badges */}
          <div className="flex flex-wrap justify-center gap-3">
            <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400">
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
              Payment:{" "}
              {verificationData?.session_status === "paid" ||
              verificationData?.payment_status === "paid"
                ? "Paid"
                : "Completed"}
            </div>

            {paymentMethodInfo && (
              <div
                className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${paymentMethodInfo.color}`}
              >
                <span className="mr-2">{paymentMethodInfo.icon}</span>
                {paymentMethodInfo.name}
              </div>
            )}
          </div>
        </div>

        {/* Campaign Details */}
        {verificationData && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                Campaign Details
              </h2>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(
                  verificationData.ads.status
                )}`}
              >
                {verificationData.ads.status
                  .replace("_", " ")
                  .replace(/\b\w/g, (l) => l.toUpperCase())}
              </span>
            </div>

            {/* Campaign Name */}
            <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 rounded-xl border border-purple-100 dark:border-purple-800">
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                Campaign Name
              </h3>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {verificationData.ads.campaign_name}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Target Views */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Target Views
                </h3>
                <p className="text-gray-900 dark:text-white font-semibold">
                  {verificationData.ads.target_views.toLocaleString()} views
                </p>
              </div>

              {/* Current Progress */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Current Progress
                </h3>
                <div className="flex items-center space-x-2">
                  <p className="text-gray-900 dark:text-white">
                    {verificationData.ads.current_views.toLocaleString()} views
                  </p>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          (verificationData.ads.current_views /
                            verificationData.ads.target_views) *
                            100,
                          100
                        )}%`,
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {Math.round(
                      (verificationData.ads.current_views /
                        verificationData.ads.target_views) *
                        100
                    )}
                    %
                  </span>
                </div>
              </div>

              {/* Target Audience */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Target Audience
                </h3>
                <p className="text-gray-900 dark:text-white">
                  {formatTargetAge(verificationData.ads.target_age)} • {Array.isArray(verificationData.ads.target_gender)
                    ? verificationData.ads.target_gender.join(", ")
                    : verificationData.ads.target_gender}
                </p>
              </div>

              {/* Target Location */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Target Location
                </h3>
                <p className="text-gray-900 dark:text-white">
                  {Array.isArray(verificationData.ads.target_location)
                    ? verificationData.ads.target_location.join(", ")
                    : verificationData.ads.target_location}
                </p>
              </div>

              {/* Amount Paid */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Amount Paid
                </h3>
                <p className="text-gray-900 dark:text-white font-semibold">
                  {formatAmount(
                    verificationData.payment.amount,
                    verificationData.payment.currency
                  )}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {calculatePricePerView(
                    verificationData.payment.amount,
                    verificationData.ads.target_views,
                    verificationData.payment.currency
                  )}{" "}
                  {verificationData.payment.currency === "VND" ? "VND" : "$"}{" "}
                  per view
                </p>
              </div>

              {/* Payment Method */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Payment Method
                </h3>
                <div className="flex items-center space-x-2">
                  {paymentMethodInfo && (
                    <>
                      <span>{paymentMethodInfo.icon}</span>
                      <span className="text-gray-900 dark:text-white font-medium">
                        {paymentMethodInfo.name}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${paymentMethodInfo.color}`}
                      >
                        {verificationData.payment.currency}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Campaign Started */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Campaign Started
                </h3>
                <p className="text-gray-900 dark:text-white text-sm">
                  {verificationData.ads.started_at
                    ? formatDate(verificationData.ads.started_at)
                    : formatDate(verificationData.ads.created_at)}
                </p>
              </div>

              {/* Payment Completed */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Payment Completed
                </h3>
                <p className="text-gray-900 dark:text-white text-sm">
                  {verificationData.payment.completed_at
                    ? formatDate(verificationData.payment.completed_at)
                    : formatDate(verificationData.payment.created_at)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* What's Next Section */}
        <div className="bg-gradient-to-r from-purple-100 to-pink-200 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            What happens next?
          </h2>

          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                1
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Campaign is Now Live
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your ad is actively being shown to your target audience and
                  accumulating views.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Real-time Tracking
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Monitor your campaign's progress in real-time through your ads
                  dashboard.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Auto-Completion
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Your campaign will automatically complete once it reaches the
                  target view count.
                </p>
              </div>
            </div>
          </div>

          {/* Payment Method Specific Info */}
          {verificationData && (
            <div className="mt-6 p-4 bg-white dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-white">
                    Payment Method Used
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {verificationData.method === "stripe"
                      ? "Your card was charged via Stripe payment gateway"
                      : "Your MoMo e-wallet was charged successfully"}
                  </p>
                </div>
                <div className="text-2xl">
                  {verificationData.method === "stripe" ? "💳" : "📱"}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleViewAds}
            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium py-3 px-6 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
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
            View Campaign Dashboard
          </button>

          <button
            onClick={handleCreateNewAd}
            className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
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
            Create Another Campaign
          </button>
        </div>

        {/* Help Section */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Need help? Contact our support team at{" "}
            <a
              href="mailto:support@test.com"
              className="text-purple-600 dark:text-purple-400 hover:underline"
            >
              support@test.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;
