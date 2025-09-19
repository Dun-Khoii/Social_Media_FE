import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { handlePaymentCancel } from "../api/payment";

const PaymentCancelPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  const adsId = searchParams.get("ads_id");
  const method = searchParams.get("method") as 'stripe' | 'momo' | null;

  useEffect(() => {
    if (!adsId || !method) {
      setError("Missing payment information in URL");
      setIsLoading(false);
      return;
    }

    const cancelPayment = async () => {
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
        setError(error.response?.data?.message || error.message || "Failed to cancel payment");
      } finally {
        setIsLoading(false);
      }
    };

    cancelPayment();
  }, [adsId, method]);

  const getPaymentMethodInfo = (method: 'stripe' | 'momo') => {
    switch (method) {
      case 'stripe':
        return {
          name: 'Stripe',
          icon: '💳',
          description: 'Credit/Debit Card Payment'
        };
      case 'momo':
        return {
          name: 'MoMo',
          icon: '📱',
          description: 'E-Wallet Payment'
        };
      default:
        return {
          name: 'Unknown',
          icon: '❓',
          description: 'Payment Method'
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
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Processing payment cancellation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Cancellation Error
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            {error}
          </p>

          <div className="space-y-3">
            <button
              onClick={handleCreateNewAd}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Try Creating Ad Again
            </button>
            <button
              onClick={handleGoHome}
              className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-4 rounded-lg transition-colors"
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Cancel Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center mb-8">
          <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Payment Canceled
          </h1>
          
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Your payment was canceled and no charges were made to your account.
          </p>

          {/* Payment Method Info */}
          {paymentMethodInfo && (
            <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
              <span className="mr-2">{paymentMethodInfo.icon}</span>
              {paymentMethodInfo.name} - {paymentMethodInfo.description}
            </div>
          )}
        </div>

        {/* What happened section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
            What happened?
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                1
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Payment Process Interrupted</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  The payment process was canceled before completion.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                2
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Ad Campaign Removed</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  The advertisement campaign has been automatically deleted since payment was not completed.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-orange-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                3
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">No Charges Applied</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {method === 'stripe' 
                    ? 'Your card was not charged for this transaction.'
                    : 'No amount was deducted from your MoMo wallet.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Next Steps */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            What would you like to do next?
          </h2>
          
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Create a New Campaign</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Start over with a new advertisement campaign with the same or different settings.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Review Your Existing Ads</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Check the performance of your current active campaigns.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Try a Different Payment Method</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {method === 'stripe' 
                    ? 'Consider using MoMo e-wallet for faster local payments.'
                    : 'Consider using Stripe for international card payments.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleCreateNewAd}
            className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-medium py-3 px-6 rounded-lg hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Campaign
          </button>
          
          <button
            onClick={handleViewAds}
            className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            View My Campaigns
          </button>
        </div>

        {/* Help Section */}
        <div className="text-center mt-8">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            Having trouble with payments? We're here to help!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center text-sm">
            <a 
              href="mailto:support@test.com" 
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              Email Support
            </a>
            <span className="hidden sm:block text-gray-300 dark:text-gray-600">•</span>
            <a 
              href="/help/payment" 
              className="text-blue-600 dark:text-blue-400 hover:underline flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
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