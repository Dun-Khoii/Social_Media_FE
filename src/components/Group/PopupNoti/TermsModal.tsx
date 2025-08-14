import React, { useState, useEffect, useRef } from "react";
import { FileText, X, CheckCircle, Loader2 } from "lucide-react";

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => Promise<void>;
  loading: boolean;
  groupName: string;
}

const TermsModal: React.FC<TermsModalProps> = ({
  isOpen,
  onClose,
  onAccept,
  loading,
  groupName,
}) => {
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const termsContentRef = useRef<HTMLDivElement>(null);

  // Reset states when modal opens
  useEffect(() => {
    if (isOpen) {
      setHasScrolledToBottom(false);
      setIsAccepted(false);
      setShowSuccess(false);
    }
  }, [isOpen]);

  // Check if user has scrolled to bottom
  const handleScroll = () => {
    if (termsContentRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = termsContentRef.current;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10; // 10px tolerance
      setHasScrolledToBottom(isAtBottom);
    }
  };

  const handleAccept = async () => {
    try {
      await onAccept();
      setShowSuccess(true);

      // Auto close after 2 seconds
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      // Error handling is done in parent component
      console.error("Error creating group:", error);
    }
  };

  if (!isOpen) return null;

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full mx-4">
          <div className="p-6 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 mb-4">
              <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h4 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-2">
              Group Created Successfully!
            </h4>
            <p className="text-gray-700 dark:text-gray-300">
              Your group "{groupName}" has been created and you can start
              inviting members.
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              This modal will close automatically...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Terms and Conditions
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Terms Content - Scrollable */}
        <div
          ref={termsContentRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-6 space-y-4"
        >
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Group Creation Terms & Guidelines
            </h4>

            <div className="space-y-4 text-gray-700 dark:text-gray-300">
              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  1. Group Purpose and Content
                </h5>
                <p>By creating a group, you agree that:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Your group will be used for legitimate purposes only</li>
                  <li>Content shared must comply with community guidelines</li>
                  <li>
                    No harassment, hate speech, or illegal content is allowed
                  </li>
                  <li>
                    Respect all members and maintain a positive environment
                  </li>
                </ul>
              </section>

              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  2. Admin Responsibilities
                </h5>
                <p>As a group admin, you are responsible for:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Moderating group content and member behavior</li>
                  <li>Ensuring group activities comply with platform rules</li>
                  <li>Handling member disputes fairly and professionally</li>
                  <li>Keeping group information accurate and up-to-date</li>
                </ul>
              </section>

              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  3. Content Moderation
                </h5>
                <p>We reserve the right to:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Review and moderate group content</li>
                  <li>Remove groups that violate terms of service</li>
                  <li>Suspend or ban users who break community guidelines</li>
                  <li>Take action without prior notice if necessary</li>
                </ul>
              </section>

              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  4. Privacy and Data
                </h5>
                <p>Group data handling:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>
                    Group information may be visible to other users based on
                    privacy settings
                  </li>
                  <li>
                    We collect and process data according to our Privacy Policy
                  </li>
                  <li>
                    Members' personal information should be protected and
                    respected
                  </li>
                  <li>Do not share private information without consent</li>
                </ul>
              </section>

              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  5. Intellectual Property
                </h5>
                <p>Content ownership and usage:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>You retain ownership of content you post</li>
                  <li>Do not post copyrighted material without permission</li>
                  <li>Respect intellectual property rights of others</li>
                  <li>
                    Platform may use group content for service improvement
                  </li>
                </ul>
              </section>

              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  6. Prohibited Activities
                </h5>
                <p>The following activities are strictly prohibited:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Spam, scams, or fraudulent activities</li>
                  <li>Selling illegal products or services</li>
                  <li>Promoting violence or harmful behavior</li>
                  <li>Impersonating others or creating fake profiles</li>
                  <li>Attempting to hack or disrupt the platform</li>
                  <li>
                    Using language or sharing content with reactionary,
                    anti-government, or politically sensitive intentions
                  </li>
                  <li>
                    Harassment, personal attacks, or inciting
                    discrimination/hostility towards individuals or
                    organizations
                  </li>
                  <li>
                    Sharing pornography, obscene content, or any material
                    harmful to minors
                  </li>
                </ul>
              </section>

              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  7. Group Deletion and Suspension
                </h5>
                <p>Groups may be deleted or suspended if:</p>
                <ul className="list-disc list-inside ml-4 space-y-1">
                  <li>Terms of service are violated</li>
                  <li>Group becomes inactive for extended periods</li>
                  <li>Multiple reports of misconduct are received</li>
                  <li>Legal issues arise related to group content</li>
                </ul>
              </section>

              <section>
                <h5 className="font-semibold text-gray-900 dark:text-white mb-2">
                  8. Amendments
                </h5>
                <p>
                  These terms may be updated periodically. Continued use of the
                  group feature constitutes acceptance of any changes.
                </p>
              </section>

              <section className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                <h5 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  Important Notice
                </h5>
                <p className="text-blue-700 dark:text-blue-300">
                  By accepting these terms, you acknowledge that you have read,
                  understood, and agree to comply with all the guidelines and
                  conditions outlined above. Violation of these terms may result
                  in group removal and account suspension.
                </p>
              </section>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        {!hasScrolledToBottom && (
          <div className="px-6 py-2 border-t border-gray-200 dark:border-gray-700 bg-yellow-50 dark:bg-yellow-900/20">
            <p className="text-sm text-yellow-700 dark:text-yellow-300 text-center">
              Please scroll down to read all terms and conditions
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex space-x-3 p-6 pt-3 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAccept}
            disabled={loading || !hasScrolledToBottom}
            className={`flex-1 px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
              hasScrolledToBottom && !loading
                ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg hover:scale-105"
                : "bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
            } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100`}
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating...</span>
              </div>
            ) : (
              `Accept & Create Group`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;
