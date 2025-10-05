import React from "react";
import { X, AlertTriangle } from "lucide-react";
import { Ad } from "../../../api/ads";
import { EditCampaignData } from "./EditCampaignModal";

interface EditConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  campaign: Ad | null;
  updatedData: EditCampaignData | null;
  loading?: boolean;
}

const EditConfirmModal: React.FC<EditConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  campaign,
  updatedData,
  loading = false,
}) => {
  if (!isOpen || !campaign || !updatedData) return null;

  const formatGenders = (genders: ("male" | "female" | "other")[]) => {
    if (genders.length === 3) return "All genders";
    if (genders.length === 0) return "No gender selected";
    return genders
      .map((g) => g.charAt(0).toUpperCase() + g.slice(1))
      .join(", ");
  };

  const formatAge = (ageRange: { min: number; max: number }) => {
    if (ageRange.min === ageRange.max) {
      return `${ageRange.min} years old`;
    }
    return `${ageRange.min}-${ageRange.max} years old`;
  };

  const formatLocations = (locations: string[]) => {
    if (locations.length === 0) return "None selected";
    return locations
      .map((location) => (location === "nationwide" ? "Nationwide" : location))
      .join(", ");
  };

  // Check what has changed
  const hasChanges = 
    campaign.campaign_name !== updatedData.campaign_name ||
    JSON.stringify(campaign.target_age) !== JSON.stringify(updatedData.target_age) ||
    JSON.stringify(campaign.target_gender.sort()) !== JSON.stringify(updatedData.target_gender.sort()) ||
    JSON.stringify(campaign.target_location.sort()) !== JSON.stringify(updatedData.target_location.sort());

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-lg w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center mr-3">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Confirm Campaign Changes
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Review and confirm your updates
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Warning */}
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-600 rounded-lg p-4 mb-6">
            <div className="flex">
              <AlertTriangle className="w-5 h-5 text-orange-500 dark:text-orange-400 mr-3 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="text-sm font-medium text-orange-800 dark:text-orange-200 mb-1">
                  Important Notice
                </h4>
                <p className="text-sm text-orange-700 dark:text-orange-300">
                  These changes will update your active campaign settings. Please review carefully before confirming.
                </p>
              </div>
            </div>
          </div>

          {/* Changes Summary */}
          {hasChanges ? (
            <div className="space-y-4">
              <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-3">
                Changes Summary:
              </h4>

              {/* Campaign Name Change */}
              {campaign.campaign_name !== updatedData.campaign_name && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                    Campaign Name
                  </div>
                  <div className="text-sm">
                    <span className="text-red-600 dark:text-red-400 line-through">
                      {campaign.campaign_name}
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      {updatedData.campaign_name}
                    </span>
                  </div>
                </div>
              )}

              {/* Age Range Change */}
              {JSON.stringify(campaign.target_age) !== JSON.stringify(updatedData.target_age) && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                    Target Age
                  </div>
                  <div className="text-sm">
                    <span className="text-red-600 dark:text-red-400 line-through">
                      {formatAge(campaign.target_age)}
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      {formatAge(updatedData.target_age)}
                    </span>
                  </div>
                </div>
              )}

              {/* Gender Change */}
              {JSON.stringify(campaign.target_gender.sort()) !== JSON.stringify(updatedData.target_gender.sort()) && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                    Target Gender
                  </div>
                  <div className="text-sm">
                    <span className="text-red-600 dark:text-red-400 line-through">
                      {formatGenders(campaign.target_gender)}
                    </span>
                    <span className="mx-2">→</span>
                    <span className="text-green-600 dark:text-green-400 font-medium">
                      {formatGenders(updatedData.target_gender)}
                    </span>
                  </div>
                </div>
              )}

              {/* Location Change */}
              {JSON.stringify(campaign.target_location.sort()) !== JSON.stringify(updatedData.target_location.sort()) && (
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
                  <div className="text-xs font-medium text-blue-600 dark:text-blue-400 mb-1">
                    Target Locations
                  </div>
                  <div className="text-sm">
                    <div className="text-red-600 dark:text-red-400 line-through mb-1">
                      {formatLocations(campaign.target_location)}
                    </div>
                    <div className="flex items-center">
                      <span className="mx-2">→</span>
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        {formatLocations(updatedData.target_location)}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-gray-500 dark:text-gray-400">No changes detected.</p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            disabled={loading}
            className="px-6 py-3 rounded-xl font-medium border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading || !hasChanges}
            className={[
              "px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2",
              hasChanges && !loading
                ? "bg-gradient-to-r from-orange-500 to-red-500 text-white hover:shadow-lg hover:scale-105"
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
            {loading ? "Updating..." : "Confirm Changes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditConfirmModal;