import React, { useMemo, useState } from "react";
import { VIETNAM_PROVINCES } from "../../constants/vietnamProvinces";
import CustomSelect from "./CustomSelect/CustomSelect";
import PostPreview from "./PostPreView";
import SelectedPostPreview from "./SelectedPostPreview";
import { useAuth } from "../../contexts/AuthContext";
import { createAd } from "../../api/ads";
import { createCheckoutSession, paymentHelpers } from "../../api/payment";

type Step = 1 | 2;

const CreateAd: React.FC = () => {
  // State
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [campaignName, setCampaignName] = useState<string>("");
  const [ageRange, setAgeRange] = useState("18-24");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");
  const [targetViews, setTargetViews] = useState<number>(1000); // Default to 1000 views
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const { user } = useAuth();

  // Pricing calculation function with discounts for higher volumes (max 30% discount)
  const calculatePrice = (views: number): number => {
    const basePrice = 0.01; // $0.01 per view as base price

    // Apply discount tiers (maximum 30% discount)
    if (views >= 8000) return views * 0.007; // 30% discount for 8000+ views
    if (views >= 5000) return views * 0.0075; // 25% discount for 5000+ views
    if (views >= 3000) return views * 0.008; // 20% discount for 3000+ views
    if (views >= 2000) return views * 0.0085; // 15% discount for 2000+ views
    if (views >= 1000) return views * 0.009; // 10% discount for 1000+ views
    if (views >= 500) return views * 0.0095; // 5% discount for 500+ views

    return views * basePrice; // No discount for under 500 views
  };

  // Calculate current price and price per view
  const currentPrice = useMemo(() => {
    return Math.round(calculatePrice(targetViews) * 100) / 100; // Round to 2 decimal places
  }, [targetViews]);

  const pricePerView = useMemo(() => {
    return (currentPrice / targetViews).toFixed(4);
  }, [currentPrice, targetViews]);

  // Get discount percentage for display
  const getDiscountPercentage = (views: number): number => {
    const basePrice = views * 0.01;
    const discountedPrice = calculatePrice(views);
    return Math.round(((basePrice - discountedPrice) / basePrice) * 100);
  };

  const currentDiscount = getDiscountPercentage(targetViews);

  const ageOptions = [
    { value: "18-24", label: "18-24 years old" },
    { value: "25-34", label: "25-34 years old" },
    { value: "35-44", label: "35-44 years old" },
    { value: "45-54", label: "45-54 years old" },
    { value: "55+", label: "55+ years old" },
  ];

  const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
  ];

  const locationOptions = [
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
    const value = parseInt(e.target.value);
    setTargetViews(value);
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!campaignName.trim()) {
      setError("Please enter a campaign name.");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Step 1: Create ads with waiting_payment status
      const adData = {
        post_id: selectedPostId,
        campaign_name: campaignName.trim(),
        target_age: ageRange,
        target_gender: (gender === "all" ? "other" : gender) as
          | "male"
          | "female"
          | "other",
        target_location: location,
        target_views: targetViews,
      };

      console.log("Creating ad with data:", adData);
      const adResponse = await createAd(adData);

      if (!adResponse.data?.success || !adResponse.data?.data?._id) {
        throw new Error(adResponse.data?.message || "Failed to create ad");
      }

      const adsId = adResponse.data.data._id;
      console.log("Ad created with ID:", adsId);

      // Step 2: Create Stripe checkout session
      const checkoutData = {
        adsId: adsId,
        amount: paymentHelpers.dollarsToCents(currentPrice), // Convert to cents
      };

      console.log("Creating checkout session with data:", checkoutData);
      const checkoutResponse = await createCheckoutSession(checkoutData);

      if (
        !checkoutResponse.data?.success ||
        !checkoutResponse.data?.data?.url
      ) {
        throw new Error(
          checkoutResponse.data?.message || "Failed to create checkout session"
        );
      }

      // Step 3: Redirect to Stripe checkout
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
          <form onSubmit={handlePayment} className="space-y-6">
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
                    placeholder="Enter campaign name (e.g., Summer Sale 2024)"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    required
                  />
                </div>

                {/* Target Views Slider */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Target Views
                  </label>
                  <div className="space-y-4">
                    {/* Slider */}
                    <div className="relative">
                      <input
                        type="range"
                        min="500"
                        max="10000"
                        step="100"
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
                            ((targetViews - 500) / (10000 - 500)) * 100
                          }%, #e5e7eb ${
                            ((targetViews - 500) / (10000 - 500)) * 100
                          }%, #e5e7eb 100%)`,
                        }}
                      />
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>500</span>
                        <span>5,250</span>
                        <span>10,000</span>
                      </div>
                    </div>

                    {/* Current Selection Display */}
                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-700">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                            {targetViews.toLocaleString()} views
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            ${pricePerView} per view
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-gray-900 dark:text-white">
                            ${currentPrice}
                          </div>
                          {currentDiscount > 0 && (
                            <div className="text-sm font-medium text-green-600 dark:text-green-400">
                              {currentDiscount}% discount applied!
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Discount Tiers Info */}
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
                      <h4 className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
                        Volume Discounts Available:
                      </h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-xs text-blue-700 dark:text-blue-300">
                        <div>500+ views: 5% off</div>
                        <div>1000+ views: 10% off</div>
                        <div>2000+ views: 15% off</div>
                        <div>3000+ views: 20% off</div>
                        <div>5000+ views: 25% off</div>
                        <div>8000+ views: 30% off</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Target Audience */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Target Audience
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className={labelSm}>Age Range</label>
                      <CustomSelect
                        options={ageOptions}
                        value={ageRange}
                        onChange={setAgeRange}
                        placeholder="Select age range"
                      />
                    </div>

                    <div>
                      <label className={labelSm}>Gender</label>
                      <CustomSelect
                        options={genderOptions}
                        value={gender}
                        onChange={setGender}
                        placeholder="Select gender"
                      />
                    </div>
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Location (Vietnam)
                  </label>
                  <CustomSelect
                    options={locationOptions}
                    value={location}
                    onChange={setLocation}
                    placeholder="Select location"
                    searchable={true}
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
                        {targetViews.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        Audience:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {ageRange}, {gender === "all" ? "All genders" : gender}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">
                        Location:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {location === "nationwide" ? "Nationwide" : location}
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
                          ${currentPrice}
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
                disabled={!campaignName.trim() || !location || !gender || isLoading}
                className={[
                  "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2",
                  campaignName.trim() && location && gender && !isLoading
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
                  : `Proceed to Payment ($${currentPrice})`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CreateAd;
