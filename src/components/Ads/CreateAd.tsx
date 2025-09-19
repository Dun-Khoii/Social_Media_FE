import React, { useMemo, useState } from "react";
import { VIETNAM_PROVINCES } from "../../constants/vietnamProvinces";
import CustomSelect from "./CustomSelect/CustomSelect";
import CustomMultiSelect from "./CustomSelect/CustomMultiSeclect";
import PostPreview from "./PostPreView";
import SelectedPostPreview from "./SelectedPostPreview";
import TermsConfirmationModal from "./Modal/TermsConfirmationModal";
import { useAuth } from "../../contexts/AuthContext";
import { createAd } from "../../api/ads";
import {
  createCheckoutSession,
  paymentHelpers,
  handlePaymentCancel,
} from "../../api/payment";

type Step = 1 | 2;
type PaymentMethod = "stripe" | "momo";

const CreateAd: React.FC = () => {
  // State
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [campaignName, setCampaignName] = useState<string>("");
  const [minAge, setMinAge] = useState<number>(18);
  const [maxAge, setMaxAge] = useState<number>(24);
  const [genders, setGenders] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [targetViews, setTargetViews] = useState<number>(1000); // Default to 1000 views
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe"); // New payment method state
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [displayValue, setDisplayValue] = useState<string>("");
  const [showTermsModal, setShowTermsModal] = useState(false);
  const { user } = useAuth();

  // Exchange rate for MoMo (VND)
  const USD_TO_VND_RATE = 26385;
  const MAX_AMOUNT_VND = 50000000;

  // Format number with commas
  const formatNumberWithCommas = (num: number): string => {
    return num.toLocaleString("en-US");
  };

  // Pricing calculation function
  const calculatePrice = (views: number): number => {
    const basePrice = 0.0015;
    if (views < 5000) return views * basePrice;
    if (views >= 2500000) return views * 0.0015 * 0.65; // 35% discount for 2.5M+ views
    if (views >= 1500000) return views * 0.0015 * 0.7; // 30% discount for 1.5M+ views
    if (views >= 1000000) return views * 0.0015 * 0.75; // 25% discount for 1M+ views
    if (views >= 500000) return views * 0.0015 * 0.8; // 20% discount for 500k+ views
    if (views >= 250000) return views * 0.0015 * 0.85; // 15% discount for 250k+ views
    if (views >= 100000) return views * 0.0015 * 0.88; // 12% discount for 100k+ views
    if (views >= 50000) return views * 0.0015 * 0.9; // 10% discount for 50k+ views
    if (views >= 25000) return views * 0.0015 * 0.93; // 7% discount for 25k+ views
    if (views >= 10000) return views * 0.0015 * 0.95; // 5% discount for 10k+ views
    if (views >= 5000) return views * 0.0015 * 0.97; // 3% discount for 5k+ views

    return views * basePrice;
  };

  // Calculate current price and price per view
  const currentPrice = useMemo(() => {
    return Math.round(calculatePrice(targetViews) * 100) / 100; // Round to 2 decimal places
  }, [targetViews]);

  const pricePerView = useMemo(() => {
    return (currentPrice / targetViews).toFixed(4);
  }, [currentPrice, targetViews]);

  // Calculate prices in different currencies
  const priceInVND = useMemo(() => {
    return Math.round(currentPrice * USD_TO_VND_RATE);
  }, [currentPrice]);

  // Check if price exceeds maximum limit
  const isMoMoDisabled = useMemo(() => {
    return priceInVND > MAX_AMOUNT_VND;
  }, [priceInVND]);

  React.useEffect(() => {
    if (isMoMoDisabled && paymentMethod === "momo") {
      setPaymentMethod("stripe");
    }
  }, [isMoMoDisabled, paymentMethod]);

  // Updated discount percentage calculation
  const getDiscountPercentage = (views: number): number => {
    if (views < 5000) return 0;
    const basePrice = views * 0.0015;
    const discountedPrice = calculatePrice(views);
    return Math.round(((basePrice - discountedPrice) / basePrice) * 100);
  };

  const currentDiscount = getDiscountPercentage(targetViews);

  // Age range options for min and max age
  const ageOptions = Array.from({ length: 73 }, (_, i) => {
    const age = i + 13;
    return { value: age.toString(), label: `${age} years old` };
  });

  const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
  ];
  // Gender multi-select handler
  const handleGenderChange = (selectedGenders: string[]) => {
    setGenders(selectedGenders);
  };

  // Updated location options for multi-select
  const locationOptions = [
    { value: "nationwide", label: "Nationwide" },
    ...VIETNAM_PROVINCES.map((province) => ({
      value: province,
      label: province,
    })),
  ];

  const handleSelectPost = (postId: string) => {
    setSelectedPostId(postId);
  };

  const handleNext = () => {
    if (!selectedPostId) {
      setError("Please select a post to promote.");
      return;
    }
    setError("");
    setCurrentStep(2);
  };

  const handleBack = () => {
    setCurrentStep(1);
    setError("");
  };

  const handleViewsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value) || 1000;
    const clampedValue = Math.max(1000, Math.min(5000000, value));
    setTargetViews(clampedValue);
    setDisplayValue(formatNumberWithCommas(clampedValue));
  };

  const handleViewsInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/,/g, "");
    const numValue = parseInt(rawValue) || 0;

    if (numValue >= 1000 && numValue <= 5000000) {
      setTargetViews(numValue);
      setDisplayValue(formatNumberWithCommas(numValue));
    } else {
      setDisplayValue(e.target.value);
    }
  };

  const handleViewsInputBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/,/g, "");
    const numValue = parseInt(rawValue) || 1000;
    const clampedValue = Math.max(1000, Math.min(5000000, numValue));
    setTargetViews(clampedValue);
    setDisplayValue(formatNumberWithCommas(clampedValue));
  };

  React.useEffect(() => {
    setDisplayValue(formatNumberWithCommas(targetViews));
  }, []);

  // Handle age validation
  const handleMinAgeChange = (value: string) => {
    const newMinAge = parseInt(value);
    setMinAge(newMinAge);
    // Ensure max age is not less than min age
    if (maxAge < newMinAge) {
      setMaxAge(newMinAge);
    }
  };

  const handleMaxAgeChange = (value: string) => {
    const newMaxAge = parseInt(value);
    // Only update if max age is not less than min age
    if (newMaxAge >= minAge) {
      setMaxAge(newMaxAge);
    }
  };

  // Location multi-select handler
  const handleLocationChange = (selectedLocations: string[]) => {
    setLocations(selectedLocations);
  };

  const handlePaymentClick = (e: React.FormEvent) => {
    e.preventDefault();

    if (!campaignName.trim()) {
      setError("Please enter a campaign name.");
      return;
    }

    if (locations.length === 0) {
      setError("Please select at least one location.");
      return;
    }
    if (genders.length === 0) {
      setError("Please select at least one gender.");
      return;
    }

    if (minAge > maxAge) {
      setError("Minimum age cannot be greater than maximum age.");
      return;
    }

    // Check if price exceeds limit
    if (paymentMethod === "momo" && isMoMoDisabled) {
      setError(
        `MoMo payment cannot exceed ${paymentHelpers.formatPaymentAmount(
          MAX_AMOUNT_VND,
          "VND"
        )}. Please use Stripe for larger amounts.`
      );
      return;
    }

    setError("");
    // Show terms modal instead of proceeding directly to payment
    setShowTermsModal(true);
  };

  const handlePayment = async () => {
    setIsLoading(true);
    setShowTermsModal(false);

    try {
      // Step 1: Create ads with waiting_payment status
      const adData = {
        post_id: selectedPostId,
        campaign_name: campaignName.trim(),
        target_age: { min: minAge, max: maxAge }, // Changed to object
        target_gender: genders as ("male" | "female" | "other")[],
        target_location: locations,
        target_views: targetViews,
      };

      console.log("Creating ad with data:", adData);
      const adResponse = await createAd(adData);

      if (!adResponse.data?.success || !adResponse.data?.data?._id) {
        throw new Error(adResponse.data?.message || "Failed to create ad");
      }

      const adsId = adResponse.data.data._id;
      console.log("Ad created with ID:", adsId);

      // Step 2: Create checkout session with selected payment method
      const checkoutData = {
        adsId: adsId,
        amount:
          paymentMethod === "stripe"
            ? paymentHelpers.dollarsToCents(currentPrice) // Convert to cents for Stripe
            : priceInVND, // Use VND for MoMo
        paymentMethod: paymentMethod,
      };

      const checkoutResponse = await createCheckoutSession(checkoutData);

      if (
        !checkoutResponse.data?.success ||
        !checkoutResponse.data?.data?.url
      ) {
        throw new Error(
          checkoutResponse.data?.message || "Failed to create checkout session"
        );
      }

      // Step 3: Redirect to checkout
      console.log("Redirecting to checkout:", checkoutResponse.data.data.url);
      paymentHelpers.redirectToCheckout(checkoutResponse.data.data.url);
    } catch (error: any) {
      console.error("Payment error:", error);
      setError(
        error.response?.data?.message ||
          error.message ||
          "An error occurred during payment setup"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCloseTermsModal = () => {
    setShowTermsModal(false);
  };

  const labelSm = "block text-sm text-gray-600 dark:text-gray-400 mb-2";

  // Step Indicator
  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      <div className="flex items-center space-x-4">
        {/* Step 1 */}
        <div className="flex items-center">
          <div
            className={[
              "flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium",
              currentStep >= 1
                ? "bg-purple-500 text-white"
                : "bg-gray-200 dark:bg-gray-600 text-gray-500",
            ].join(" ")}
          >
            1
          </div>
          <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
            Select Post
          </span>
        </div>

        {/* Connector */}
        <div className="w-16 h-0.5 bg-gray-200 dark:bg-gray-600" />

        {/* Step 2 */}
        <div className="flex items-center">
          <div
            className={[
              "flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium",
              currentStep >= 2
                ? "bg-purple-500 text-white"
                : "bg-gray-200 dark:bg-gray-600 text-gray-500",
            ].join(" ")}
          >
            2
          </div>
          <span className="ml-2 text-sm font-medium text-gray-900 dark:text-white">
            Configure Ad
          </span>
        </div>
      </div>
    </div>
  );

  // Error Alert Component
  const ErrorAlert = ({ message }: { message: string }) => (
    <div className="mb-4 p-4 border border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-600 rounded-lg">
      <div className="flex">
        <div className="flex-shrink-0">
          <svg
            className="h-5 w-5 text-red-400"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm text-red-800 dark:text-red-200">{message}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <StepIndicator />

      {error && <ErrorAlert message={error} />}

      {currentStep === 1 && (
        <div className="space-y-6">
          {/* Step 1: Post Selection */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Choose a Post to Promote
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Select one of your available posts to create an advertisement
              campaign
            </p>
          </div>

          <PostPreview
            onSelectPost={handleSelectPost}
            selectedPostId={selectedPostId}
          />

          {/* Next Button */}
          <div className="flex justify-end">
            <button
              onClick={handleNext}
              disabled={!selectedPostId}
              className={[
                "px-6 py-3 rounded-xl font-medium transition-all duration-200",
                selectedPostId
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105"
                  : "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed",
              ].join(" ")}
            >
              Next: Configure Ad
            </button>
          </div>
        </div>
      )}

      {currentStep === 2 && (
        <div className="space-y-6">
          {/* Step 2: Ad Configuration */}
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Configure Your Advertisement
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Set up your target audience and view package
            </p>
          </div>

          {/* Selected Post Preview */}
          <SelectedPostPreview postId={selectedPostId} />

          {/* Ad Configuration Form */}
          <form onSubmit={handlePaymentClick} className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="space-y-8">
                {/* Campaign Name */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Campaign Name
                  </label>
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="Enter campaign name (e.g., Capstone Project 2025)"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    required
                  />
                </div>

                {/* Payment Method Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Payment Method
                  </label>
                  {isMoMoDisabled && (
                    <div className="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-600 rounded-lg">
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        <strong>Note:</strong> MoMo payments are limited to{" "}
                        {paymentHelpers.formatPaymentAmount(
                          MAX_AMOUNT_VND,
                          "VND"
                        )}
                        . For amounts above this limit, please use Stripe.
                      </p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Stripe Option */}
                    <div
                      onClick={() => setPaymentMethod("stripe")}
                      className={`cursor-pointer border-2 rounded-xl p-4 transition-all duration-200 ${
                        paymentMethod === "stripe"
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20 dark:border-purple-400"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-4 h-4 rounded-full border-2 ${
                            paymentMethod === "stripe"
                              ? "border-purple-500 bg-purple-500"
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                        >
                          {paymentMethod === "stripe" && (
                            <div className="w-full h-full rounded-full bg-white scale-50"></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900 dark:text-white">
                              Stripe
                            </span>
                            <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 px-2 py-1 rounded-full">
                              International
                            </span>
                            {isMoMoDisabled && (
                              <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 px-2 py-1 rounded-full">
                                Recommended
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Credit/Debit Cards
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            ${currentPrice}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* MoMo Option */}
                    <div
                      onClick={() =>
                        !isMoMoDisabled && setPaymentMethod("momo")
                      }
                      className={`cursor-pointer border-2 rounded-xl p-4 transition-all duration-200 ${
                        isMoMoDisabled
                          ? "border-gray-200 dark:border-gray-600 opacity-50 cursor-not-allowed"
                          : paymentMethod === "momo"
                          ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20 dark:border-purple-400"
                          : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-4 h-4 rounded-full border-2 ${
                            paymentMethod === "momo" && !isMoMoDisabled
                              ? "border-purple-500 bg-purple-500"
                              : "border-gray-300 dark:border-gray-600"
                          }`}
                        >
                          {paymentMethod === "momo" && !isMoMoDisabled && (
                            <div className="w-full h-full rounded-full bg-white scale-50"></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900 dark:text-white">
                              MoMo
                            </span>
                            <span className="text-xs bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400 px-2 py-1 rounded-full">
                              Vietnam
                            </span>
                            {isMoMoDisabled && (
                              <span className="text-xs bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 px-2 py-1 rounded-full">
                                Limit Exceeded
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            E-Wallet{" "}
                            {isMoMoDisabled && (
                              <span className="text-red-500">
                                (Max:{" "}
                                {paymentHelpers.formatPaymentAmount(
                                  MAX_AMOUNT_VND,
                                  "VND"
                                )}
                                )
                              </span>
                            )}
                          </p>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            {paymentHelpers.formatPaymentAmount(
                              priceInVND,
                              "VND"
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Target Views Slider */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Target Views
                  </label>
                  <div className="space-y-4">
                    {/* Input Field */}
                    <div className="flex justify-center">
                      <div className="w-full max-w-md">
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2 text-center">
                          Enter exact number:
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg
                              className="w-4 h-4 text-gray-400 dark:text-gray-500"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                          </div>
                          <input
                            type="text"
                            value={displayValue}
                            onChange={handleViewsInputChange}
                            onBlur={handleViewsInputBlur}
                            placeholder="1,000,000"
                            className="w-full pl-10 pr-12 py-3 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 font-medium text-center text-base shadow-sm hover:shadow-md focus:shadow-lg"
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                            <span className="text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/30 px-2 py-1 rounded-md">
                              views
                            </span>
                          </div>
                        </div>
                        <div className="flex justify-center mt-2">
                          <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                            Range: 1,000 - 5,000,000 views
                          </p>
                        </div>
                      </div>
                    </div>
                    {/* Slider */}
                    <div className="relative">
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-2">
                        Or use slider:
                      </label>
                      <input
                        type="range"
                        min="1000"
                        max="5000000"
                        step="1000"
                        value={targetViews}
                        onChange={handleViewsChange}
                        className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer
                          [&::-webkit-slider-thumb]:appearance-none
                          [&::-webkit-slider-thumb]:h-5
                          [&::-webkit-slider-thumb]:w-5
                          [&::-webkit-slider-thumb]:rounded-full
                          [&::-webkit-slider-thumb]:bg-purple-500
                          [&::-webkit-slider-thumb]:cursor-pointer
                          [&::-webkit-slider-thumb]:border-2
                          [&::-webkit-slider-thumb]:border-white
                          [&::-webkit-slider-thumb]:shadow-lg
                          [&::-moz-range-thumb]:h-5
                          [&::-moz-range-thumb]:w-5
                          [&::-moz-range-thumb]:rounded-full
                          [&::-moz-range-thumb]:bg-purple-500
                          [&::-moz-range-thumb]:cursor-pointer
                          [&::-moz-range-thumb]:border-2
                          [&::-moz-range-thumb]:border-white
                          [&::-moz-range-thumb]:shadow-lg
                          [&::-moz-range-thumb]:border-none"
                        style={{
                          background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${
                            ((targetViews - 1000) / (5000000 - 1000)) * 100
                          }%, #e5e7eb ${
                            ((targetViews - 1000) / (5000000 - 1000)) * 100
                          }%, #e5e7eb 100%)`,
                        }}
                      />
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>1K</span>
                        <span>2.5M</span>
                        <span>5M</span>
                      </div>
                    </div>

                    {/* Current Selection Display */}
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-700">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                            {targetViews >= 1000000
                              ? `${(targetViews / 1000000).toFixed(1)}M views`
                              : targetViews >= 1000
                              ? `${(targetViews / 1000).toFixed(0)}K views`
                              : `${targetViews.toLocaleString()} views`}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            ${pricePerView} per view
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-gray-900 dark:text-white">
                            {paymentMethod === "stripe"
                              ? `${currentPrice}`
                              : paymentHelpers.formatPaymentAmount(
                                  priceInVND,
                                  "VND"
                                )}
                          </div>
                          {currentDiscount > 0 && (
                            <div className="text-sm font-medium text-green-600 dark:text-green-400">
                              {currentDiscount}% discount applied!
                            </div>
                          )}
                          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {paymentMethod === "stripe"
                              ? `≈ ${paymentHelpers.formatPaymentAmount(
                                  priceInVND,
                                  "VND"
                                )}`
                              : `≈ ${currentPrice}`}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Updated Discount Tiers Info */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                      <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                        Volume Discounts Available:
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-blue-700 dark:text-blue-300">
                        <div>5K+ views: 3% off</div>
                        <div>10K+ views: 5% off</div>
                        <div>25K+ views: 7% off</div>
                        <div>50K+ views: 10% off</div>
                        <div>100K+ views: 12% off</div>
                        <div>250K+ views: 15% off</div>
                        <div>500K+ views: 20% off</div>
                        <div>1M+ views: 25% off</div>
                        <div>1.5M+ views: 30% off</div>
                        <div>2.5M+ views: 35% off</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Target Audience */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Target Audience
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className={labelSm}>Min Age</label>
                      <CustomSelect
                        options={ageOptions}
                        value={minAge.toString()}
                        onChange={handleMinAgeChange}
                        placeholder="Select min age"
                        searchable={true}
                      />
                    </div>

                    <div>
                      <label className={labelSm}>Max Age</label>
                      <CustomSelect
                        options={ageOptions.filter(
                          (age) => parseInt(age.value) >= minAge
                        )}
                        value={maxAge.toString()}
                        onChange={handleMaxAgeChange}
                        placeholder="Select max age"
                        searchable={true}
                      />
                    </div>

                    <div>
                      <label className={labelSm}>Gender</label>
                      <CustomMultiSelect
                        options={genderOptions}
                        values={genders}
                        onChange={handleGenderChange}
                        placeholder="Select target genders"
                        maxDisplay={2}
                      />
                    </div>
                  </div>
                </div>

                {/* Location Multi-Select */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Target Locations (Vietnam)
                  </label>
                  <CustomMultiSelect
                    options={locationOptions}
                    values={locations}
                    onChange={handleLocationChange}
                    placeholder="Select target locations"
                    maxDisplay={3}
                  />
                </div>

                {/* Campaign Summary */}
                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                  <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Campaign Summary
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        Target Views:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {targetViews >= 1000000
                          ? `${(targetViews / 1000000).toFixed(1)}M`
                          : targetViews >= 1000
                          ? `${(targetViews / 1000).toFixed(0)}K`
                          : targetViews.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        Audience:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {minAge}-{maxAge} years,{" "}
                        {genders.length === 0
                          ? "No gender selected"
                          : genders.length === 3
                          ? "All genders"
                          : genders.map((g, i) => (
                              <span key={g}>
                                {g.charAt(0).toUpperCase() + g.slice(1)}
                                {i < genders.length - 1 && ", "}
                              </span>
                            ))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        Locations:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white text-right">
                        {locations.length === 0
                          ? "None selected"
                          : locations.length === 1
                          ? locations[0] === "nationwide"
                            ? "Nationwide"
                            : locations[0]
                          : locations.map((location, index) => (
                              <span key={location}>
                                {location === "nationwide"
                                  ? "Nationwide"
                                  : location}
                                {index < locations.length - 1 && ", "}
                              </span>
                            ))}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        Payment Method:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {paymentMethod === "stripe"
                          ? "Stripe (Card)"
                          : "MoMo (E-Wallet)"}
                      </span>
                    </div>
                    {currentDiscount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">
                          Discount:
                        </span>
                        <span className="font-medium text-green-600 dark:text-green-400">
                          -{currentDiscount}%
                        </span>
                      </div>
                    )}
                    <div className="border-t pt-2 mt-3">
                      <div className="flex justify-between text-lg">
                        <span className="font-medium text-gray-900 dark:text-white">
                          Total Cost:
                        </span>
                        <span className="font-bold text-purple-600 dark:text-purple-400">
                          {paymentMethod === "stripe"
                            ? `${currentPrice}`
                            : paymentHelpers.formatPaymentAmount(
                                priceInVND,
                                "VND"
                              )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between pt-6">
              <button
                type="button"
                onClick={handleBack}
                disabled={isLoading}
                className="px-6 py-3 rounded-xl font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Back
              </button>

              <button
                type="submit"
                disabled={
                  !campaignName.trim() ||
                  locations.length === 0 ||
                  genders.length === 0 ||
                  isLoading ||
                  minAge > maxAge ||
                  (paymentMethod === "momo" && isMoMoDisabled)
                }
                className={[
                  "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2",
                  campaignName.trim() &&
                  locations.length > 0 &&
                  genders.length > 0 &&
                  !isLoading &&
                  minAge <= maxAge &&
                  !(paymentMethod === "momo" && isMoMoDisabled)
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105"
                    : "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed",
                ].join(" ")}
              >
                {isLoading && (
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                )}
                {isLoading
                  ? "Processing..."
                  : paymentMethod === "momo" && isMoMoDisabled
                  ? "MoMo Limit Exceeded - Use Stripe"
                  : "Review & Confirm"}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Terms Confirmation Modal */}
      <TermsConfirmationModal
        isOpen={showTermsModal}
        onClose={handleCloseTermsModal}
        onConfirm={handlePayment}
        loading={isLoading}
        campaignData={{
          campaignName,
          targetViews,
          totalCost:
            paymentMethod === "stripe"
              ? `$${currentPrice}`
              : paymentHelpers.formatPaymentAmount(priceInVND, "VND"),
          paymentMethod,
        }}
      />
    </div>
  );
};

export default CreateAd;
