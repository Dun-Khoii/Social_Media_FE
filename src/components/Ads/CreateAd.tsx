import React, { useMemo, useState } from "react";
import { VIETNAM_PROVINCES } from "../../constants/vietnamProvinces";
import CustomSelect from "./CustomSelect/CustomSelect";
import CustomDatePicker from "./CustomSelect/CustomDatePicker";
import PostPreview from "./PostPreView";
import SelectedPostPreview from "./SelectedPostPreview";
import { useAuth } from "../../contexts/AuthContext";
import { createAd } from "../../api/ads";
import { createCheckoutSession, paymentHelpers } from "../../api/payment";

type DurationKey = "15d" | "1m" | "2m" | "3m";
type Step = 1 | 2;

const DURATIONS: Record<DurationKey, { label: string; days: number; price: number }> = {
  "15d": { label: "15 Days", days: 15, price: 20 },
  "1m": { label: "1 Month", days: 30, price: 35 },
  "2m": { label: "2 Months", days: 60, price: 60 },
  "3m": { label: "3 Months", days: 90, price: 80 },
};

const CreateAd: React.FC = () => {
  // State
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [selectedPostId, setSelectedPostId] = useState<string>("");
  const [campaignName, setCampaignName] = useState<string>("");
  const [ageRange, setAgeRange] = useState("18-24");
  const [gender, setGender] = useState("all");
  const [location, setLocation] = useState("nationwide");
  const [startDate, setStartDate] = useState<string>("");
  const [duration, setDuration] = useState<DurationKey>("15d");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const { user } = useAuth();

  // Get today's date for minDate
  const today = new Date().toISOString().split("T")[0];

  const ageOptions = [
    { value: "18-24", label: "18-24 years old" },
    { value: "25-34", label: "25-34 years old" },
    { value: "35-44", label: "35-44 years old" },
    { value: "45-54", label: "45-54 years old" },
    { value: "55+", label: "55+ years old" },
  ];

  const genderOptions = [
    { value: "all", label: "All genders" },
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
  ];

  const locationOptions = [
    { value: "nationwide", label: "Nationwide" },
    ...VIETNAM_PROVINCES.map((province) => ({
      value: province,
      label: province,
    })),
  ];

  // Calculate end date + total days
  const { endDateStr, totalDays, totalPrice } = useMemo(() => {
    if (!startDate)
      return { 
        endDateStr: "", 
        totalDays: DURATIONS[duration].days,
        totalPrice: DURATIONS[duration].price 
      };
    const s = new Date(startDate + "T00:00:00");
    const d = DURATIONS[duration].days;
    const e = new Date(s);
    e.setDate(s.getDate() + d - 1);
    const fmt = (dt: Date) =>
      `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(dt.getDate()).padStart(2, "0")}`;
    return { 
      endDateStr: fmt(e), 
      totalDays: d,
      totalPrice: DURATIONS[duration].price 
    };
  }, [startDate, duration]);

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

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!startDate) {
      setError("Please select a start date.");
      return;
    }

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
        target_gender: (gender === "all" ? "other" : gender) as "male" | "female" | "other",
        target_location: location,
        start_date: startDate,
        end_date: endDateStr,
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
        amount: paymentHelpers.dollarsToCents(totalPrice), // Convert to cents
      };

      console.log("Creating checkout session with data:", checkoutData);
      const checkoutResponse = await createCheckoutSession(checkoutData);

      if (!checkoutResponse.data?.success || !checkoutResponse.data?.data?.url) {
        throw new Error(checkoutResponse.data?.message || "Failed to create checkout session");
      }

      // Step 3: Redirect to Stripe checkout
      console.log("Redirecting to checkout:", checkoutResponse.data.data.url);
      paymentHelpers.redirectToCheckout(checkoutResponse.data.data.url);

    } catch (error: any) {
      console.error("Payment error:", error);
      setError(error.response?.data?.message || error.message || "An error occurred during payment setup");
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
          <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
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
              Set up your target audience and campaign duration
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

                {/* Campaign Duration */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Campaign Duration
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Start Date */}
                    <div>
                      <label className={labelSm}>Start Date</label>
                      <CustomDatePicker
                        value={startDate}
                        onChange={setStartDate}
                        placeholder="Select start date"
                        minDate={today}
                        dropDirection="up"
                      />
                    </div>

                    {/* Duration */}
                    <div>
                      <label className={labelSm}>Duration</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {(Object.keys(DURATIONS) as DurationKey[]).map(
                          (key) => {
                            const active = duration === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                onClick={() => setDuration(key)}
                                className={[
                                  "px-3 py-2 rounded-lg border text-sm transition-all relative",
                                  active
                                    ? "border-purple-500 bg-purple-50 text-purple-700 dark:bg-purple-500/10 dark:text-purple-300"
                                    : "border-gray-200 dark:border-gray-600 hover:border-purple-400 hover:bg-purple-50/50 dark:hover:bg-gray-700",
                                ].join(" ")}
                                aria-pressed={active}
                              >
                                <div className="text-center">
                                  <div className="font-medium">{DURATIONS[key].label}</div>
                                  <div className="text-xs opacity-75">${DURATIONS[key].price}</div>
                                </div>
                              </button>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Preview end-date & days */}
                  <div className="mt-4 text-sm text-gray-700 dark:text-gray-300">
                    {startDate ? (
                      <div className="flex flex-wrap items-center gap-3">
                        <span>
                          Total duration: <strong>{totalDays} days</strong>
                        </span>
                        <span className="opacity-60">•</span>
                        <span>
                          Expected end date: <strong>{endDateStr}</strong>
                        </span>
                        <span className="opacity-60">•</span>
                        <span>
                          Total cost: <strong>${totalPrice}</strong>
                        </span>
                      </div>
                    ) : (
                      <span className="opacity-70">
                        Select start date to calculate end date and cost.
                      </span>
                    )}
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
                disabled={!startDate || !campaignName.trim() || isLoading}
                className={[
                  "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2",
                  startDate && campaignName.trim() && !isLoading
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105"
                    : "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed",
                ].join(" ")}
              >
                {isLoading && (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                )}
                {isLoading ? "Processing..." : `Proceed to Payment ($${totalPrice})`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CreateAd;