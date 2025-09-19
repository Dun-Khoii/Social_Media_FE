import React, { useState } from "react";
import { X, AlertCircle, CheckCircle, FileText, Shield, CreditCard } from "lucide-react";

interface CampaignData {
  campaignName: string;
  targetViews: number;
  totalCost: string;
  paymentMethod: "stripe" | "momo";
}

interface TermsConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  campaignData: CampaignData;
}

// 🔹 Component for checkbox item
const AgreementItem: React.FC<{
  id: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  label: React.ReactNode;
  children: React.ReactNode;
}> = ({ id, checked, onChange, label, children }) => (
  <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
    <div className="flex items-start space-x-3">
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
      />
      <div className="flex-1">
        <label
          htmlFor={id}
          className="text-sm font-medium text-gray-900 dark:text-white cursor-pointer"
        >
          {label}
        </label>
        <div className="mt-2 text-xs text-gray-600 dark:text-gray-400 space-y-1.5 leading-relaxed">
          {children}
        </div>
      </div>
    </div>
  </div>
);

const TermsConfirmationModal: React.FC<TermsConfirmationModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  loading,
  campaignData,
}) => {
  const [agreements, setAgreements] = useState({
    terms: false,
    privacy: false,
    payment: false,
  });

  const canProceed = Object.values(agreements).every(Boolean);

  const handleReset = () => {
    setAgreements({ terms: false, privacy: false, payment: false });
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const handleConfirm = () => {
    if (canProceed) onConfirm();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-3xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Terms & Conditions
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Please read and accept to continue
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Campaign Summary */}
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-700">
            <h4 className="text-lg font-semibold text-purple-800 dark:text-purple-200 mb-3">
              Campaign Summary
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Campaign name:</span>
                <p className="font-medium text-gray-900 dark:text-white">{campaignData.campaignName}</p>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Target views:</span>
                <p className="font-medium text-gray-900 dark:text-white">
                  {campaignData.targetViews >= 1_000_000
                    ? `${(campaignData.targetViews / 1_000_000).toFixed(1)}M`
                    : campaignData.targetViews >= 1_000
                    ? `${(campaignData.targetViews / 1000).toFixed(0)}K`
                    : campaignData.targetViews.toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Payment method:</span>
                <p className="font-medium text-gray-900 dark:text-white">
                  {campaignData.paymentMethod === "stripe"
                    ? "Stripe (Card)"
                    : "MoMo (E-wallet)"}
                </p>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Total cost:</span>
                <p className="font-bold text-purple-600 dark:text-purple-400 text-lg">
                  {campaignData.totalCost}
                </p>
              </div>
            </div>
          </div>

          {/* Agreements */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
              <Shield className="w-5 h-5 mr-2 text-blue-600 dark:text-blue-400" />
              Terms of Service
            </h4>

            <AgreementItem
              id="terms"
              checked={agreements.terms}
              onChange={(v) => setAgreements({ ...agreements, terms: v })}
              label="I agree to the Advertising Service Terms"
            >
              <p><strong>Content compliance:</strong></p>
              <p>• No pornographic, violent, hateful content</p>
              <p>• No copyright or trademark violations</p>
              <p>• No advertising illegal products (drugs, weapons, etc.)</p>
              <p>• No misleading or fraudulent information</p>
              <p>• Must comply with Vietnamese & international law</p>
            </AgreementItem>

            <AgreementItem
              id="privacy"
              checked={agreements.privacy}
              onChange={(v) => setAgreements({ ...agreements, privacy: v })}
              label="I agree to the Privacy Policy and Data Usage"
            >
              <p><strong>Data collection:</strong> campaign information, performance data, payments</p>
              <p><strong>Usage:</strong> ad optimization, statistical reports, status notifications</p>
              <p>Data is secured according to ISO 27001 standards</p>
            </AgreementItem>

            <AgreementItem
              id="payment"
              checked={agreements.payment}
              onChange={(v) => setAgreements({ ...agreements, payment: v })}
              label={
                <span className="flex items-center">
                  <CreditCard className="w-4 h-4 mr-1" /> I agree to the Payment Terms
                </span>
              }
            >
              <p><strong>Payment:</strong></p>
              <p>• I confirm payment of <strong className="text-purple-600 dark:text-purple-400">{campaignData.totalCost}</strong> for this campaign</p>
              <p>• Payment is securely processed through Stripe/MoMo partners</p>
              <p>• Campaign starts after successful payment and approval</p>
              <p>• Cost is calculated based on CPM (cost per 1000 impressions)</p>
              
              <p className="pt-2"><strong className="text-red-600 dark:text-red-400">Refund policy (IMPORTANT):</strong></p>
              <p>• <strong>NO REFUNDS</strong> after campaign has started running</p>
              <p>• No refunds due to change of mind or unsatisfactory results</p>
              <p>• Disputes will be resolved within 7 business days</p>
            </AgreementItem>
          </div>

          {/* Important Notice */}
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-600 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-red-800 dark:text-red-200">
                  ⚠️ IMPORTANT NOTICE
                </p>
                <p className="text-xs text-red-700 dark:text-red-300 mt-2">
                  By clicking "Accept", you agree to all terms. Payment will not be refunded after the campaign starts.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex space-x-3 p-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
          <button
            onClick={handleClose}
            disabled={loading}
            className="flex-1 px-4 py-3 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={!canProceed || loading}
            className={[
              "flex-2 px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2",
              canProceed && !loading
                ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105"
                : "bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed",
            ].join(" ")}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Processing...</span>
              </>
            ) : canProceed ? (
              <>
                <CheckCircle className="w-5 h-5" />
                <span>Accept & Create Campaign</span>
              </>
            ) : (
              <span>Please Accept Terms</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsConfirmationModal;