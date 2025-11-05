import React from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Shield, Mail, Eye, Lock, UserCheck } from "lucide-react";

interface PrivacyPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyPopup: React.FC<PrivacyPopupProps> = ({ isOpen, onClose }) => {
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
                    <Shield className="w-6 h-6" />
                    <div>
                      <Dialog.Title className="text-lg font-bold font-poppins">Privacy Policy</Dialog.Title>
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
                  {/* 1. Information We Collect */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Eye className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">1. Information We Collect</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      We collect information you provide directly to us, such as when you create an account, post
                      content, or communicate with other users. We also collect information automatically, including
                      usage data, device information, and cookies.
                    </p>
                  </section>

                  {/* 2. How We Use Information */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Lock className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">2. How We Use Information</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      We use the information we collect to:
                    </p>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                      <li>Provide and maintain the Service</li>
                      <li>Personalize user experience and content</li>
                      <li>Communicate with users about updates and promotions</li>
                      <li>Ensure safety, security, and compliance with our policies</li>
                      <li>Analyze usage and improve our platform</li>
                    </ul>
                  </section>

                  {/* 3. Sharing of Information */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Shield className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">3. Sharing of Information</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      We do not sell your personal information. We may share information:
                    </p>
                    <ul className="list-disc list-inside text-gray-700 dark:text-gray-300 space-y-1">
                      <li>With service providers who perform services on our behalf</li>
                      <li>When required by law or legal processes</li>
                      <li>To protect rights, safety, or property of users or others</li>
                      <li>In connection with a merger, acquisition, or sale of assets</li>
                    </ul>
                  </section>

                  {/* 4. Cookies and Tracking */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Eye className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">4. Cookies and Tracking</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      We use cookies and similar technologies to enhance user experience, analyze usage, and serve
                      personalized content. You can manage cookie preferences through your browser settings.
                    </p>
                  </section>

                  {/* 5. Data Security */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Lock className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">5. Data Security</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      We implement reasonable administrative, technical, and physical safeguards to protect your data
                      from unauthorized access, use, or disclosure. However, no system is completely secure, and we
                      cannot guarantee absolute security.
                    </p>
                  </section>

                  {/* 6. User Rights */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <UserCheck className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">6. User Rights</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      You may access, update, or delete your personal information by contacting us or using available
                      account settings. You may also object to certain processing or request data portability, subject
                      to applicable law.
                    </p>
                  </section>

                  {/* 7. Contact Information */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Mail className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">7. Contact Us</h2>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <p className="text-gray-700 dark:text-gray-300 mb-2">
                        If you have any questions about our Privacy Policy, please contact us:
                      </p>
                      <div className="space-y-1 text-gray-600 dark:text-gray-400">
                        <p>Email: privacy@dailyvibe.com</p>
                        <p>Address: 123 Tech Street, San Francisco, CA 94105</p>
                        <p>Phone: +1 (555) 123-4567</p>
                      </div>
                    </div>
                  </section>
                </div>
              </div>

              {/* Footer */}
              <div className="bg-gray-50 dark:bg-gray-700 px-4 py-2 border-t border-gray-200 dark:border-gray-600">
                <p className="text-center text-gray-600 dark:text-gray-400 text-xs">
                  By using DailyVibe, you acknowledge that you have read and understood this Privacy Policy.
                </p>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default PrivacyPopup;
