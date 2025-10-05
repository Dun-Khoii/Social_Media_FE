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
      }).format(amount / 100);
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

  const formatTargetLocation = (locations: string | string[]) => {
    const locationArray = Array.isArray(locations) ? locations : [locations];
    if (locationArray.length <= 3) {
      return locationArray.join(", ");
    }
    return `${locationArray.slice(0, 3).join(", ")} +${locationArray.length - 3} more`;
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
          description: "Credit/Debit Card",
          color: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
        };
      case "momo":
        return {
          name: "MoMo",
          icon: "📱",
          description: "E-Wallet",
          color: "bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400",
        };
      default:
        return {
          name: "Unknown",
          icon: "❓",
          description: "Payment Method",
          color: "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400",
        };
    }
  };

  const handleViewAds = () => {
    navigate("/ads/campaigns");
  };

  const handleCreateNewAd = () => {
    navigate("/ads/create");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-purple-200 border-t-purple-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Verifying your payment...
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
            Verification Failed
          </h1>

          <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>

          <div className="space-y-3">
            <button
              onClick={() => navigate("/ads")}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 text-white font-medium py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105"
            >
              Go to My Ads
            </button>
            <button
              onClick={() => navigate("/ads/create")}
              className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-4 rounded-xl transition-all duration-200 transform hover:scale-105"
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
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Success Header*/}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 text-center mb-8 relative overflow-hidden">
          {/* Decorative Background */}
          <div className="absolute inset-0 bg-gradient-to-r from-green-400/10 via-blue-400/10 to-purple-400/10"></div>
          
          <div className="relative z-10">
            <div className="w-24 h-24 bg-gradient-to-r from-green-400 to-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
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
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>

            <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent mb-4">
              Payment Successful! 🎉
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
              Your advertisement campaign is now live and reaching your target audience
            </p>

            {/* Payment Status Badges */}
            <div className="flex flex-wrap justify-center gap-4">
              <div className="inline-flex items-center px-6 py-3 rounded-full text-sm font-medium bg-gradient-to-r from-green-100 to-green-200 text-green-800 dark:from-green-900/20 dark:to-green-800/20 dark:text-green-400 shadow-md">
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
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Payment Completed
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

        {/* Campaign Details*/}
        {verificationData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            {/* Main Campaign Info */}
            <div className="lg:col-span-2">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Campaign Overview
                  </h2>
                  <span
                    className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium shadow-sm ${getStatusBadgeColor(
                      verificationData.ads.status
                    )}`}
                  >
                    <div className="w-2 h-2 bg-current rounded-full mr-2 animate-pulse"></div>
                    {verificationData.ads.status
                      .replace("_", " ")
                      .replace(/\b\w/g, (l) => l.toUpperCase())}
                  </span>
                </div>

                {/* Campaign Name*/}
                <div className="mb-8 p-6 bg-gradient-to-r from-purple-50 via-blue-50 to-indigo-50 dark:from-purple-900/20 dark:via-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-purple-100 dark:border-purple-800/50">
                  <div className="flex items-center mb-3">
                    <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center mr-3">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                      Campaign Name
                    </h3>
                  </div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {verificationData.ads.campaign_name}
                  </p>
                </div>

                {/* Target Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Target Views */}
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl p-6 border border-blue-100 dark:border-blue-800/50">
                    <div className="flex items-center mb-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center mr-3">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </div>
                      <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Target Views
                      </h3>
                    </div>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">
                      {verificationData.ads.target_views.toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Expected reach
                    </p>
                  </div>

                  {/* Target Audience */}
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-6 border border-purple-100 dark:border-purple-800/50">
                    <div className="flex items-center mb-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center mr-3">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                      </div>
                      <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Target Audience
                      </h3>
                    </div>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {formatTargetAge(verificationData.ads.target_age)}
                    </p>
                    <p className="text-lg font-semibold text-gray-900 dark:text-white">
                      {Array.isArray(verificationData.ads.target_gender)
                        ? verificationData.ads.target_gender.join(", ")
                        : verificationData.ads.target_gender}
                    </p>
                  </div>

                  {/* Target Location */}
                  <div className="md:col-span-2 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 rounded-2xl p-6 border border-emerald-100 dark:border-emerald-800/50">
                    <div className="flex items-center mb-3">
                      <div className="w-10 h-10 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center mr-3">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                      </div>
                      <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        Target Locations
                      </h3>
                    </div>
                    <div className="text-gray-900 dark:text-white">
                      {Array.isArray(verificationData.ads.target_location) && verificationData.ads.target_location.length > 4 ? (
                        <div>
                          <p className="text-lg font-semibold mb-2">
                            {formatTargetLocation(verificationData.ads.target_location)}
                          </p>
                          <details className="cursor-pointer">
                            <summary className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium">
                              View all {verificationData.ads.target_location.length} locations
                            </summary>
                            <div className="mt-3 max-h-32 overflow-y-auto">
                              <div className="flex flex-wrap gap-2">
                                {verificationData.ads.target_location.map((location, index) => (
                                  <span key={index} className="inline-block px-3 py-1 bg-white dark:bg-gray-700 rounded-full text-sm border border-emerald-200 dark:border-emerald-700">
                                    {location}
                                  </span>
                                ))}
                              </div>
                            </div>
                          </details>
                        </div>
                      ) : (
                        <p className="text-lg font-semibold">
                          {Array.isArray(verificationData.ads.target_location)
                            ? verificationData.ads.target_location.join(", ")
                            : verificationData.ads.target_location}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Payment Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 sticky top-8">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Payment Summary
                </h2>

                {/* Amount Paid */}
                <div className="mb-6 p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-100 dark:border-green-800/50 text-center">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Amount Paid</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {formatAmount(
                      verificationData.payment.amount,
                      verificationData.payment.currency
                    )}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {calculatePricePerView(
                      verificationData.payment.amount,
                      verificationData.ads.target_views,
                      verificationData.payment.currency
                    )}{" "}
                    {verificationData.payment.currency === "VND" ? "VND" : "$"} per view
                  </p>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
                    Payment Method
                  </h3>
                  {paymentMethodInfo && (
                    <div className="flex items-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <span className="text-2xl mr-3">{paymentMethodInfo.icon}</span>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {paymentMethodInfo.name}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {paymentMethodInfo.description}
                        </p>
                      </div>
                      <span
                        className={`ml-auto px-3 py-1 rounded-full text-xs font-medium ${paymentMethodInfo.color}`}
                      >
                        {verificationData.payment.currency}
                      </span>
                    </div>
                  )}
                </div>

                {/* Timeline */}
                <div className="space-y-4">
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    Timeline
                  </h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center text-sm">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Campaign Started</p>
                        <p className="text-gray-500 dark:text-gray-400 text-xs">
                          {formatDate(verificationData.ads.started_at || verificationData.ads.created_at)}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center text-sm">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Payment Completed</p>
                        <p className="text-gray-500 dark:text-gray-400 text-xs">
                          {formatDate(verificationData.payment.completed_at || verificationData.payment.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* What's Next Section */}
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            What happens next? 🚀
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl border border-blue-100 dark:border-blue-800/50">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Campaign is Live
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Your ad is now actively being shown to your target audience
              </p>
            </div>

            <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl border border-purple-100 dark:border-purple-800/50">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Real-time Tracking
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Monitor your campaign's progress through the dashboard
              </p>
            </div>

            <div className="text-center p-6 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-100 dark:border-green-800/50">
              <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✅</span>
              </div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                Auto-Completion
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Campaign completes automatically when target is reached
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-6 mb-8">
          <button
            onClick={handleViewAds}
            className="flex-1 bg-gradient-to-r from-purple-600 via-purple-600 to-blue-600 hover:from-purple-700 hover:via-purple-700 hover:to-blue-700 text-white font-semibold py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            View Campaign Dashboard
          </button>

          <button
            onClick={handleCreateNewAd}
            className="flex-1 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-purple-300 dark:hover:border-purple-600 font-semibold py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-3"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Another Campaign
          </button>
        </div>

        {/* Help Section */}
        <div className="text-center bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            Need help with your campaign? Our support team is here to assist you! 💬
          </p>
          <a
            href="mailto:support@test.com"
            className="inline-flex items-center gap-2 text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 font-medium hover:underline transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            support@test.com
          </a>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage;