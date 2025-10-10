import React, { useMemo, useState } from "react";
import { VIETNAM_PROVINCES } from "../../constants/vietnamProvinces";
import CustomSelect from "./CustomSelect/CustomSelect";
import CustomMultiSelect from "./CustomSelect/CustomMultiSeclect";
import PostPreview from "./PostPreView";
import SelectedPostPreview from "./SelectedPostPreview";
import TermsConfirmationModal from "./Modal/TermsConfirmationModal";
import { useAuth } from "../../contexts/AuthContext";
import { createAd } from "../../api/ads";
import { createCheckoutSession, paymentHelpers } from "../../api/payment";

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
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("stripe");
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

      const adResponse = await createAd(adData);

      if (!adResponse.data?.success || !adResponse.data?.data?._id) {
        throw new Error(adResponse.data?.message || "Failed to create ad");
      }

      const adsId = adResponse.data.data._id;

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900/20 dark:to-indigo-900/20 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4 mb-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-400/5 via-blue-400/5 to-indigo-400/5"></div>

          <div className="relative z-10">
            {/* Title Section */}
            <div className="text-center mb-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                  Create Ad Campaign
                </h1>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Boost your content reach
              </p>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-center gap-2">
              <div className="flex items-center gap-1">
                <div
                  className={`w-6 h-6 rounded-full text-xs font-medium flex items-center justify-center ${
                    currentStep >= 1
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white"
                      : "bg-gray-200 dark:bg-gray-600 text-gray-500"
                  }`}
                >
                  1
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Select
                </span>
              </div>

              <div className="w-8 h-0.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500 ${
                    currentStep >= 2 ? "w-full" : "w-0"
                  }`}
                ></div>
              </div>

              <div className="flex items-center gap-1">
                <div
                  className={`w-6 h-6 rounded-full text-xs font-medium flex items-center justify-center ${
                    currentStep >= 2
                      ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white"
                      : "bg-gray-200 dark:bg-gray-600 text-gray-500"
                  }`}
                >
                  2
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">
                  Configure
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 border-2 border-red-200 bg-gradient-to-r from-red-50 to-pink-50 dark:bg-gradient-to-r dark:from-red-900/20 dark:to-pink-900/20 dark:border-red-600 rounded-xl shadow-md">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center">
                  <svg
                    className="h-4 w-4 text-white"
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
              </div>
              <div className="ml-3">
                <p className="text-red-800 dark:text-red-200 font-medium text-sm">
                  {error}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Post Selection */}
        {currentStep === 1 && (
          <div className="space-y-8">
            <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8">
              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                      />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Choose Your Content
                  </h2>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Select a post to promote
                </p>
              </div>

              <PostPreview
                onSelectPost={handleSelectPost}
                selectedPostId={selectedPostId}
              />

              <div className="flex justify-end mt-8">
                <button
                  onClick={handleNext}
                  disabled={!selectedPostId}
                  className={[
                    "px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform shadow-lg flex items-center gap-3",
                    selectedPostId
                      ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white hover:shadow-xl hover:scale-105"
                      : "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed opacity-60",
                  ].join(" ")}
                >
                  Next: Configure Campaign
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
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Campaign Configuration */}
        {currentStep === 2 && (
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
            {/* Main Configuration Panel */}
            <div className="xl:col-span-3 space-y-8">
              {/* Selected Post Preview */}
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8">
                <div className="flex items-center mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl flex items-center justify-center mr-4">
                    <svg
                      className="w-6 h-6 text-green-600 dark:text-green-400"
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
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                      Selected Content
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      This post will be promoted to your target audience
                    </p>
                  </div>
                </div>
                <SelectedPostPreview postId={selectedPostId} />
              </div>

              {/* Configuration Form */}
              <form
                onSubmit={handlePaymentClick}
                className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8"
              >
                <div className="space-y-10">
                  {/* Campaign Name Section */}
                  <div className="bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-2xl p-6 border border-purple-100 dark:border-purple-800/50">
                    <div className="flex items-center mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Campaign Identity
                      </h3>
                    </div>
                    <input
                      type="text"
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      placeholder="Enter your campaign name (e.g., Capstone Project 2025)"
                      className="w-full px-6 py-4 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 text-lg font-medium shadow-sm transition-all duration-200"
                      required
                    />
                  </div>

                  {/* Payment Method Section */}
                  <div>
                    <div className="flex items-center mb-6">
                      <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Payment Method
                      </h3>
                    </div>

                    {isMoMoDisabled && (
                      <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-600 rounded-xl">
                        <div className="flex items-center">
                          <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center mr-3">
                            <svg
                              className="w-4 h-4 text-white"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.732 15.5c-.77.833.192 2.5 1.732 2.5z"
                              />
                            </svg>
                          </div>
                          <p className="text-yellow-800 dark:text-yellow-200 font-medium">
                            MoMo payments are limited to{" "}
                            {paymentHelpers.formatPaymentAmount(
                              MAX_AMOUNT_VND,
                              "VND"
                            )}
                            . For larger amounts, please use Stripe.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Stripe Option */}
                      <div
                        onClick={() => setPaymentMethod("stripe")}
                        className={`cursor-pointer border-2 rounded-2xl p-6 transition-all duration-300 transform hover:scale-105 ${
                          paymentMethod === "stripe"
                            ? "border-purple-500 bg-gradient-to-br from-purple-50 to-blue-50 dark:bg-gradient-to-br dark:from-purple-900/20 dark:to-blue-900/20 dark:border-purple-400 shadow-lg"
                            : "border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-500 hover:shadow-lg"
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                              paymentMethod === "stripe"
                                ? "border-purple-500 bg-purple-500"
                                : "border-gray-300 dark:border-gray-600"
                            }`}
                          >
                            {paymentMethod === "stripe" && (
                              <div className="w-3 h-3 rounded-full bg-white"></div>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="font-bold text-lg text-gray-900 dark:text-white">
                                Stripe
                              </span>
                              <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 px-2 py-1 rounded-full font-medium">
                                International
                              </span>
                              {isMoMoDisabled && (
                                <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 px-2 py-1 rounded-full font-medium">
                                  Recommended
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                              Credit/Debit Cards
                            </p>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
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
                        className={`cursor-pointer border-2 rounded-2xl p-6 transition-all duration-300 transform ${
                          !isMoMoDisabled ? "hover:scale-105" : ""
                        } ${
                          isMoMoDisabled
                            ? "border-gray-200 dark:border-gray-600 opacity-50 cursor-not-allowed"
                            : paymentMethod === "momo"
                            ? "border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 dark:bg-gradient-to-br dark:from-purple-900/20 dark:to-pink-900/20 dark:border-purple-400 shadow-lg"
                            : "border-gray-200 dark:border-gray-600 hover:border-purple-300 dark:hover:border-purple-500 hover:shadow-lg"
                        }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                              paymentMethod === "momo" && !isMoMoDisabled
                                ? "border-purple-500 bg-purple-500"
                                : "border-gray-300 dark:border-gray-600"
                            }`}
                          >
                            {paymentMethod === "momo" && !isMoMoDisabled && (
                              <div className="w-3 h-3 rounded-full bg-white"></div>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <span className="font-bold text-lg text-gray-900 dark:text-white">
                                MoMo
                              </span>
                              <span className="text-xs bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400 px-2 py-1 rounded-full font-medium">
                                Vietnam
                              </span>
                              {isMoMoDisabled && (
                                <span className="text-xs bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400 px-2 py-1 rounded-full font-medium">
                                  Limit Exceeded
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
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
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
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

                  {/* Target Views Section */}
                  <div>
                    <div className="flex items-center mb-6">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Target Reach
                      </h3>
                    </div>

                    <div className="space-y-8">
                      {/* Input Field */}
                      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl p-6 border border-blue-100 dark:border-blue-800/50">
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-3 text-center">
                          Enter exact number of views:
                        </label>
                        <div className="relative max-w-md mx-auto">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <svg
                              className="w-5 h-5 text-gray-400 dark:text-gray-500"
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
                            </svg>
                          </div>
                          <input
                            type="text"
                            value={displayValue}
                            onChange={handleViewsInputChange}
                            onBlur={handleViewsInputBlur}
                            placeholder="1,000,000"
                            className="w-full pl-12 pr-16 py-4 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 font-bold text-center text-xl shadow-lg"
                          />
                          <div className="absolute inset-y-0 right-0 pr-4 flex items-center">
                            <span className="text-sm font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-lg">
                              views
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center mt-3">
                          Range: 1,000 - 5,000,000 views
                        </p>
                      </div>

                      {/* Slider */}
                      <div>
                        <label className="block text-sm text-gray-500 dark:text-gray-400 mb-4">
                          Or use the slider:
                        </label>
                        <div className="relative px-4">
                          <input
                            type="range"
                            min="1000"
                            max="5000000"
                            step="1000"
                            value={targetViews}
                            onChange={handleViewsChange}
                            className="w-full h-3 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer slider"
                            style={{
                              background: `linear-gradient(to right, #8b5cf6 0%, #8b5cf6 ${
                                ((targetViews - 1000) / (5000000 - 1000)) * 100
                              }%, #e5e7eb ${
                                ((targetViews - 1000) / (5000000 - 1000)) * 100
                              }%, #e5e7eb 100%)`,
                            }}
                          />
                          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mt-2 px-2">
                            <span className="font-medium">1K</span>
                            <span className="font-medium">2.5M</span>
                            <span className="font-medium">5M</span>
                          </div>
                        </div>
                      </div>

                      {/* Current Selection Display */}
                      <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-2xl p-8 border border-purple-200 dark:border-purple-700 shadow-lg">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 mb-2">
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
                            <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                              {paymentMethod === "stripe"
                                ? `$${currentPrice}`
                                : paymentHelpers.formatPaymentAmount(
                                    priceInVND,
                                    "VND"
                                  )}
                            </div>
                            {currentDiscount > 0 && (
                              <div className="text-sm font-bold text-green-600 dark:text-green-400 mb-2">
                                🎉 {currentDiscount}% discount applied!
                              </div>
                            )}
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                              {paymentMethod === "stripe"
                                ? `≈ ${paymentHelpers.formatPaymentAmount(
                                    priceInVND,
                                    "VND"
                                  )}`
                                : `≈ $${currentPrice}`}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Discount Tiers Info */}
                      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl px-6 py-4 border border-blue-200 dark:border-blue-700">
                        <div className="flex items-center mb-2">
                          <h4 className="text-lg font-bold text-blue-800 dark:text-blue-200">
                            Volume Discounts Available
                          </h4>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm text-blue-700 dark:text-blue-300">
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            5K+: 3% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            10K+: 5% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            25K+: 7% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            50K+: 10% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            100K+: 12% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            250K+: 15% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            500K+: 20% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            1M+: 25% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            1.5M+: 30% off
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-2 text-center font-medium shadow-sm">
                            2.5M+: 35% off
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Target Audience Section */}
                  <div>
                    <div className="flex items-center mb-6">
                      <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-rose-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Target Audience
                      </h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-7 gap-6">
                      <div className="lg:col-span-2 bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-600">
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">
                          Min Age
                        </label>
                        <CustomSelect
                          options={ageOptions}
                          value={minAge.toString()}
                          onChange={handleMinAgeChange}
                          placeholder="Select min age"
                          searchable={true}
                        />
                      </div>

                      <div className="lg:col-span-2 bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-600">
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">
                          Max Age
                        </label>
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

                      <div className="lg:col-span-3 bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-600">
                        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">
                          Gender
                        </label>
                        <CustomMultiSelect
                          options={genderOptions}
                          values={genders}
                          onChange={handleGenderChange}
                          placeholder="Select"
                          maxDisplay={2}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Location Section */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-600">
                    <div className="flex items-center mb-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-3">
                        <svg
                          className="w-4 h-4 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                        </svg>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        Target Locations (Vietnam)
                      </h3>
                    </div>
                    <CustomMultiSelect
                      options={locationOptions}
                      values={locations}
                      onChange={handleLocationChange}
                      placeholder="Select target locations"
                      maxDisplay={3}
                    />
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex flex-col sm:flex-row justify-between gap-4 pt-8">
                    <button
                      type="button"
                      onClick={handleBack}
                      disabled={isLoading}
                      className="px-8 py-4 rounded-2xl font-semibold text-lg border-2 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-purple-400 dark:hover:border-purple-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 flex items-center justify-center gap-3 shadow-lg"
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
                          d="M11 17l-5-5m0 0l5-5m-5 5h12"
                        />
                      </svg>
                      Back to Post Selection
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
                        "px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 transform shadow-xl flex items-center justify-center gap-3",
                        campaignName.trim() &&
                        locations.length > 0 &&
                        genders.length > 0 &&
                        !isLoading &&
                        minAge <= maxAge &&
                        !(paymentMethod === "momo" && isMoMoDisabled)
                          ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white hover:shadow-2xl hover:scale-105"
                          : "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed opacity-60",
                      ].join(" ")}
                    >
                      {isLoading && (
                        <svg
                          className="animate-spin w-5 h-5 text-white"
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
                        ? "Processing Campaign..."
                        : paymentMethod === "momo" && isMoMoDisabled
                        ? "MoMo Limit Exceeded - Use Stripe"
                        : "Review & Launch Campaign"}
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Summary Sidebar */}
            <div className="xl:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 sticky top-8">
                <div className="flex items-center mb-6">
                  <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center mr-3">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Campaign Summary
                  </h2>
                </div>

                <div className="space-y-6">
                  {/* Cost Display */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-6 text-center border border-gray-200 dark:border-gray-600">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Total Investment
                    </p>
                    <p className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-2 leading-tight break-words">
                      {paymentMethod === "stripe"
                        ? `$${
                            currentPrice >= 1000
                              ? (currentPrice / 1000).toFixed(1) + "K"
                              : currentPrice
                          }`
                        : (() => {
                            const vnd = priceInVND;
                            if (vnd >= 1000000) {
                              return `${(vnd / 1000000).toFixed(1)}M ₫`;
                            } else if (vnd >= 1000) {
                              return `${(vnd / 1000).toFixed(0)}K ₫`;
                            } else {
                              return `${vnd.toLocaleString()} ₫`;
                            }
                          })()}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      ${pricePerView} per view
                    </p>
                    {currentDiscount > 0 && (
                      <div className="mt-3 inline-block px-3 py-1 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-400 rounded-full text-sm font-medium">
                        🎉 {currentDiscount}% discount
                      </div>
                    )}
                  </div>

                  {/* Campaign Details */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center py-2 border-b border-gray-200 dark:border-gray-700">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Target Views
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {targetViews >= 1000000
                          ? `${(targetViews / 1000000).toFixed(1)}M`
                          : targetViews >= 1000
                          ? `${(targetViews / 1000).toFixed(0)}K`
                          : targetViews.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex justify-between items-start py-2 border-b border-gray-200 dark:border-gray-700">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Audience
                      </span>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">
                          {minAge}-{maxAge} years
                        </div>
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">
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
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between items-start py-2 border-b border-gray-200 dark:border-gray-700">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Locations
                      </span>
                      <span className="font-semibold text-gray-900 dark:text-white text-right text-sm max-w-32">
                        {locations.length === 0
                          ? "None selected"
                          : locations.length === 1
                          ? locations[0] === "nationwide"
                            ? "Nationwide"
                            : locations[0]
                          : locations.length <= 2
                          ? locations.map((location, index) => (
                              <span key={location}>
                                {location === "nationwide"
                                  ? "Nationwide"
                                  : location}
                                {index < locations.length - 1 && ", "}
                              </span>
                            ))
                          : `${locations.length} locations`}
                      </span>
                    </div>

                    <div className="flex justify-between items-center py-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Payment
                      </span>
                      <div className="text-right">
                        <div className="font-semibold text-gray-900 dark:text-white text-sm">
                          {paymentMethod === "stripe" ? "Stripe" : "MoMo"}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {paymentMethod === "stripe"
                            ? `≈ ${paymentHelpers.formatPaymentAmount(
                                priceInVND,
                                "VND"
                              )}`
                            : `≈ $${currentPrice}`}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Progress Indicator */}
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Campaign Setup
                      </span>
                      <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                        {campaignName &&
                        locations.length > 0 &&
                        genders.length > 0
                          ? "95%"
                          : "75%"}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-500"
                        style={{
                          width:
                            campaignName &&
                            locations.length > 0 &&
                            genders.length > 0
                              ? "95%"
                              : "75%",
                        }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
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
    </div>
  );
};

export default CreateAd;
