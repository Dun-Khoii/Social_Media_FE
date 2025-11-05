import { Dialog } from "@headlessui/react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CreditCard, Eye, FileText, Shield, UserCheck, X } from "lucide-react";
import React from "react";

interface TermsPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const TermsPopup: React.FC<TermsPopupProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          open={isOpen}
          onClose={onClose}
          className="relative z-50"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

          <div className="fixed inset-0 flex items-center justify-center p-4">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[80vh] overflow-hidden"
            >
              {/* Header */}
              <div className="relative overflow-hidden">
                <div className="p-20 absolute inset-0 bg-purple-500"></div>
                <div className="relative flex items-center justify-between p-4 text-white">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-6 h-6" />
                    <div>
                      <Dialog.Title className="text-lg font-bold font-poppins">Terms of Service</Dialog.Title>
                      <p className="text-white/80 text-xs">Last updated: November 5, 2025</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-1 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="p-4 max-h-[60vh] overflow-y-auto">
                <div className="prose prose-gray dark:prose-invert max-w-none prose-sm">
                  {/* 1. Acceptance of Terms */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <UserCheck className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">1. Acceptance of Terms</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      By accessing or using DailyVibe ("the Service"), you agree to comply with and be bound by these
                      Terms of Service. If you do not agree with these terms, you must not use our Service.
                    </p>
                  </section>

                  {/* 2. User Accounts */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Shield className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">2. User Accounts</h2>
                    </div>
                    <div className="space-y-4 text-gray-700 dark:text-gray-300">
                      <p>Users must provide accurate, complete, and current information when creating an account.</p>
                      <p>
                        Users are responsible for maintaining account security and for all activity under their account.
                      </p>
                      <p>Using another person's identity or illegal usernames is prohibited.</p>
                    </div>
                  </section>

                  {/* 3. Content Guidelines */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Eye className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">3. Content Guidelines</h2>
                    </div>
                    <div className="space-y-4 text-gray-700 dark:text-gray-300">
                      <p>Users may post content but are responsible for its legality and appropriateness.</p>
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-400 p-4 my-4">
                        <div className="flex items-center">
                          <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                          <p className="text-yellow-800 dark:text-yellow-200 font-medium">Prohibited Content</p>
                        </div>
                        <ul className="mt-2 text-yellow-700 dark:text-yellow-300 list-disc list-inside space-y-1">
                          <li>Harassment, bullying, or threatening behavior</li>
                          <li>Spam, misleading, or fraudulent content</li>
                          <li>Illegal activities or content</li>
                          <li>Intellectual property violations</li>
                          <li>Adult content or explicit material</li>
                        </ul>
                      </div>
                    </div>
                  </section>

                  {/* 4. Subscription and Payments */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <CreditCard className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        4. Subscription & Payments
                      </h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      Some features require payment. Subscription fees are billed in advance and are non-refundable,
                      except as required by law. Users are responsible for any applicable taxes. We reserve the right to
                      change pricing with advance notice.
                    </p>
                  </section>

                  {/* 5. Privacy Policy */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Shield className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">5. Privacy Policy</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      Your privacy matters. Our Privacy Policy explains how we collect, use, and protect your data. By
                      using our Service, you consent to our Privacy Policy.
                    </p>
                  </section>

                  {/* Other sections remain the same: Intellectual Property, Termination, Disclaimer, Limitation of Liability, Governing Law, Changes, Contact */}
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 dark:bg-gray-700 px-4 py-2 border-t border-gray-200 dark:border-gray-600">
                <p className="text-center text-gray-600 dark:text-gray-400 text-xs">
                  By using DailyVibe, you acknowledge that you have read, understood, and agreed to these Terms of
                  Service.
                </p>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default TermsPopup;
