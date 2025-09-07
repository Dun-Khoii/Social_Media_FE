import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { getAdById, deleteAd } from "../api/ads";
import { createCheckoutSession, paymentHelpers } from "../api/payment";

interface AdData {
  _id: string;
  campaign_name: string;
  target_location: string;
  target_age: string;
  target_gender: string;
  status: string;
  start_date: string;
  end_date: string;
  created_at: string;
}

const PaymentCancelPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string>("");
  const [adData, setAdData] = useState<AdData | null>(null);

  const adsId = searchParams.get("ads_id");

  useEffect(() => {
    if (!adsId) {
      setError("No ad ID found in URL");
      setIsLoading(false);
      return;
    }

    const fetchAdData = async () => {
      try {
        const response = await getAdById(adsId);
        
        if (response.data?.success && response.data?.data) {
          setAdData(response.data.data);
        } else {
          throw new Error(response.data?.message || "Failed to fetch ad data");
        }
      } catch (error: any) {
        console.error("Error fetching ad data:", error);
        setError(error.response?.data?.message || error.message || "Failed to fetch ad data");
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdData();
  }, [adsId]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleRetryPayment = async () => {
    if (!adData) return;

    setIsRetrying(true);
    setError("");

    try {
      // Calculate the amount based on campaign duration
      // This is a simplified calculation - you might want to store the original amount
      const startDate = new Date(adData.start_date);
      const endDate = new Date(adData.end_date);
      const daysDiff = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
      
      let amount = 20; // Default 15 days price
      if (daysDiff >= 90) amount = 80;
      else if (daysDiff >= 60) amount = 60;
      else if (daysDiff >= 30) amount = 35;
      
      const checkoutData = {
        adsId: adData._id,
        amount: paymentHelpers.dollarsToCents(amount),
      };

      const checkoutResponse = await createCheckoutSession(checkoutData);

      if (!checkoutResponse.data?.success || !checkoutResponse.data?.data?.url) {
        throw new Error(checkoutResponse.data?.message || "Failed to create checkout session");
      }

      paymentHelpers.redirectToCheckout(checkoutResponse.data.data.url);
    } catch (error: any) {
      console.error("Retry payment error:", error);
      setError(error.response?.data?.message || error.message || "Failed to retry payment");
    } finally {
      setIsRetrying(false);
    }
  };

  const handleDeleteAd = async () => {
    if (!adData) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete the campaign "${adData.campaign_name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setIsDeleting(true);
    setError("");

    try {
      const response = await deleteAd(adData._id);
      
      if (response.data?.success) {
        // Redirect to ads list or create new ad page
        navigate("/ads", { 
          state: { 
            message: `Campaign "${adData.campaign_name}" has been deleted successfully.` 
          } 
        });
      } else {
        throw new Error(response.data?.message || "Failed to delete ad");
      }
    } catch (error: any) {
      console.error("Delete ad error:", error);
      setError(error.response?.data?.message || error.message || "Failed to delete ad");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleGoToAds = () => {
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
          <p className="text-gray-600 dark:text-gray-400">Loading ad details...</p>
        </div>
      </div>
    );
  }

  if (error && !adData) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Error Loading Ad
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 mb-8">
            {error}
          </p>

          <div className="space-y-3">
            <button
              onClick={handleGoToAds}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Go to My Ads
            </button>
            <button
              onClick={handleCreateNewAd}
              className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Create New Ad
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Cancel Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center mb-8">
          <div className="w-20 h-20 bg-orange-100 dark:bg-orange-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-orange-600 dark:text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 15.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Payment Cancelled
          </h1>
          
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
            Your payment was cancelled. Your ad campaign has been saved but is not active yet.
          </p>

          <div className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Status: Waiting for Payment
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-8">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Campaign Details */}
        {adData && (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Campaign Details
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Campaign Name
                </h3>
                <p className="text-gray-900 dark:text-white">
                  {adData.campaign_name}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Current Status
                </h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400">
                  {adData.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Target Location
                </h3>
                <p className="text-gray-900 dark:text-white">
                  {adData.target_location}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Target Audience
                </h3>
                <p className="text-gray-900 dark:text-white">
                  {adData.target_age} • {adData.target_gender}
                </p>
              </div>

              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
                  Scheduled Campaign Period
                </h3>
                <p className="text-gray-900 dark:text-white">
                  {formatDate(adData.start_date)} - {formatDate(adData.end_date)}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* What You Can Do */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl p-8 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            What would you like to do?
          </h2>
          
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Your campaign is saved and ready to go. You can complete the payment to activate it, 
            or delete it if you no longer want to proceed.
          </p>

          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-green-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✓
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Complete Payment</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Retry the payment process to activate your campaign immediately.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                ✕
              </div>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">Delete Campaign</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Remove this campaign entirely if you no longer want to proceed.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
          <button
            onClick={handleRetryPayment}
            disabled={isRetrying}
            className={`
              flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-medium transition-all duration-200
              ${isRetrying 
                ? 'bg-gray-400 cursor-not-allowed text-white' 
                : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white hover:shadow-lg'
              }
            `}
          >
            {isRetrying ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                Complete Payment
              </>
            )}
          </button>

          <button
            onClick={handleDeleteAd}
            disabled={isDeleting}
            className={`
              flex items-center justify-center gap-2 py-3 px-6 rounded-lg font-medium transition-all duration-200
              ${isDeleting 
                ? 'bg-gray-400 cursor-not-allowed text-white' 
                : 'bg-red-600 hover:bg-red-700 text-white hover:shadow-lg'
              }
            `}
          >
            {isDeleting ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Deleting...
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Delete Campaign
              </>
            )}
          </button>
        </div>

        {/* Secondary Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={handleGoToAds}
            className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            View All Ads
          </button>
          
          <button
            onClick={handleCreateNewAd}
            className="flex-1 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 font-medium py-3 px-6 rounded-lg transition-all duration-200 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create New Ad
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancelPage;