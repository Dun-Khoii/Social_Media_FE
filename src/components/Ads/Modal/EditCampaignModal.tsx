import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { VIETNAM_PROVINCES } from "../../../constants/vietnamProvinces";
import CustomSelect from "../CustomSelect/CustomSelect";
import CustomMultiSelect from "../CustomSelect/CustomMultiSeclect";
import { Ad } from "../../../api/ads";
import { motion, AnimatePresence } from "framer-motion";

interface EditCampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (updatedData: EditCampaignData) => void;
  campaign: Ad | null;
  loading?: boolean;
}

export interface EditCampaignData {
  campaign_name: string;
  target_location: string[];
  target_age: { min: number; max: number };
  target_gender: ("male" | "female" | "other")[];
}

const EditCampaignModal: React.FC<EditCampaignModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  campaign,
  loading = false,
}) => {
  const [campaignName, setCampaignName] = useState<string>("");
  const [minAge, setMinAge] = useState<number>(18);
  const [maxAge, setMaxAge] = useState<number>(24);
  const [genders, setGenders] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [error, setError] = useState<string>("");

  // Initialize form data when campaign or modal opens
  useEffect(() => {
    if (isOpen && campaign) {
      setCampaignName(campaign.campaign_name);
      setMinAge(campaign.target_age.min);
      setMaxAge(campaign.target_age.max);
      setGenders([...campaign.target_gender]);
      setLocations([...campaign.target_location]);
      setError("");
    }
  }, [isOpen, campaign]);

  // Age range options
  const ageOptions = Array.from({ length: 73 }, (_, i) => {
    const age = i + 13;
    return { value: age.toString(), label: `${age} years old` };
  });

  const genderOptions = [
    { value: "male", label: "Male" },
    { value: "female", label: "Female" },
    { value: "other", label: "Other" },
  ];

  // Location options
  const locationOptions = [
    { value: "nationwide", label: "Nationwide" },
    ...VIETNAM_PROVINCES.map((province) => ({
      value: province,
      label: province,
    })),
  ];

  // Handle age validation
  const handleMinAgeChange = (value: string) => {
    const newMinAge = parseInt(value);
    setMinAge(newMinAge);
    if (maxAge < newMinAge) {
      setMaxAge(newMinAge);
    }
  };

  const handleMaxAgeChange = (value: string) => {
    const newMaxAge = parseInt(value);
    if (newMaxAge >= minAge) {
      setMaxAge(newMaxAge);
    }
  };

  const handleGenderChange = (selectedGenders: string[]) => {
    setGenders(selectedGenders);
  };

  const handleLocationChange = (selectedLocations: string[]) => {
    setLocations(selectedLocations);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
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

    setError("");

    const updatedData: EditCampaignData = {
      campaign_name: campaignName.trim(),
      target_location: locations,
      target_age: { min: minAge, max: maxAge },
      target_gender: genders as ("male" | "female" | "other")[],
    };

    onConfirm(updatedData);
  };

  const handleClose = () => {
    if (loading) return;
    onClose();
  };

  const labelSm = "block text-sm text-gray-600 dark:text-gray-400 mb-2";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ type: "spring", duration: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
              <div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  Edit Campaign
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  Update your campaign settings
                </p>
              </div>
              <button
                onClick={handleClose}
                disabled={loading}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Error Alert */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 border border-red-300 bg-red-50 dark:bg-red-900/20 dark:border-red-600 rounded-lg"
                  >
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
                        <p className="text-sm text-red-800 dark:text-red-200">
                          {error}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Campaign Name */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                >
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Campaign Name
                  </label>
                  <input
                    type="text"
                    value={campaignName}
                    onChange={(e) => setCampaignName(e.target.value)}
                    placeholder="Enter campaign name"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    disabled={loading}
                    required
                  />
                </motion.div>

                {/* Target Audience */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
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
                        disabled={loading}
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
                        disabled={loading}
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
                        disabled={loading}
                      />
                    </div>
                  </div>
                </motion.div>

                {/* Location Multi-Select */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Target Locations (Vietnam)
                  </label>
                  <CustomMultiSelect
                    options={locationOptions}
                    values={locations}
                    onChange={handleLocationChange}
                    placeholder="Select target locations"
                    maxDisplay={3}
                    disabled={loading}
                  />
                </motion.div>

                {/* Summary */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4"
                >
                  <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Updated Campaign Summary
                  </h4>
                  <div className="space-y-2 text-sm">
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.5 }}
                      className="flex justify-between"
                    >
                      <span className="text-gray-600 dark:text-gray-400">
                        Campaign Name:
                      </span>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {campaignName || "Not set"}
                      </span>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 }}
                      className="flex justify-between"
                    >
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
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.7 }}
                      className="flex justify-between"
                    >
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
                    </motion.div>
                  </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700"
                >
                  <button
                    type="button"
                    onClick={handleClose}
                    disabled={loading}
                    className="px-6 py-3 rounded-xl font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      !campaignName.trim() ||
                      locations.length === 0 ||
                      genders.length === 0 ||
                      loading ||
                      minAge > maxAge
                    }
                    className={[
                      "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2",
                      campaignName.trim() &&
                      locations.length > 0 &&
                      genders.length > 0 &&
                      !loading &&
                      minAge <= maxAge
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105"
                        : "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed",
                    ].join(" ")}
                  >
                    {loading && (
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
                    {loading ? "Updating..." : "Save Changes"}
                  </button>
                </motion.div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default EditCampaignModal;