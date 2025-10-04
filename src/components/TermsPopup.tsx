import React from 'react';
import { Dialog } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Shield, Eye, UserCheck, AlertTriangle, Scale, Mail } from 'lucide-react';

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
                      <Dialog.Title className="text-lg font-bold font-poppins">
                        Terms of Service
                      </Dialog.Title>
                      <p className="text-white/80 text-xs">Last updated: January 15, 2025</p>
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
                  
                  {/* Introduction */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <UserCheck className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">1. Acceptance of Terms</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      By accessing and using DailyVibe ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. 
                      If you do not agree to abide by the above, please do not use this service.
                    </p>
                  </section>

                  {/* User Accounts */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Shield className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">2. User Accounts</h2>
                    </div>
                    <div className="space-y-4 text-gray-700 dark:text-gray-300">
                      <p>When you create an account with us, you must provide information that is accurate, complete, and current at all times.</p>
                      <p>You are responsible for safeguarding the password and for all activities that occur under your account.</p>
                      <p>You must not use as a username the name of another person or entity or that is not lawfully available for use.</p>
                    </div>
                  </section>

                  {/* Content Guidelines */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Eye className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">3. Content Guidelines</h2>
                    </div>
                    <div className="space-y-4 text-gray-700 dark:text-gray-300">
                      <p>Our Service allows you to post, link, store, share and otherwise make available certain information, text, graphics, videos, or other material.</p>
                      <p>You are responsible for the content that you post to the Service, including its legality, reliability, and appropriateness.</p>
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

                  {/* Privacy */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Shield className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">4. Privacy Policy</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your information when you use our Service. 
                      By using our Service, you agree to the collection and use of information in accordance with our Privacy Policy.
                    </p>
                  </section>

                  {/* Intellectual Property */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Scale className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">5. Intellectual Property Rights</h2>
                    </div>
                    <div className="space-y-4 text-gray-700 dark:text-gray-300">
                      <p>The Service and its original content, features, and functionality are and will remain the exclusive property of DailyVibe and its licensors.</p>
                      <p>The Service is protected by copyright, trademark, and other laws. Our trademarks and trade dress may not be used in connection with any product or service without our prior written consent.</p>
                    </div>
                  </section>

                  {/* Termination */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <AlertTriangle className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">6. Termination</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, 
                      including without limitation if you breach the Terms. Upon termination, your right to use the Service will cease immediately.
                    </p>
                  </section>

                  {/* Disclaimer */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Shield className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">7. Disclaimer</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      The information on this Service is provided on an "as is" basis. To the fullest extent permitted by law, 
                      this Company excludes all representations, warranties, conditions and terms.
                    </p>
                  </section>

                  {/* Limitation of Liability */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Scale className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">8. Limitation of Liability</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      In no event shall DailyVibe, nor its directors, employees, partners, agents, suppliers, or affiliates, 
                      be liable for any indirect, incidental, special, consequential, or punitive damages.
                    </p>
                  </section>

                  {/* Governing Law */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Scale className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">9. Governing Law</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      These Terms shall be interpreted and governed by the laws of the State of California, without regard to its conflict of law provisions.
                    </p>
                  </section>

                  {/* Changes to Terms */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <FileText className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">10. Changes to Terms</h2>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm">
                      We reserve the right, at our sole discretion, to modify or replace these Terms at any time. 
                      If a revision is material, we will try to provide at least 30 days notice prior to any new terms taking effect.
                    </p>
                  </section>

                  {/* Contact Information */}
                  <section className="mb-6">
                    <div className="flex items-center mb-2">
                      <Mail className="w-5 h-5 mr-2 text-purple-600" />
                      <h2 className="text-lg font-semibold text-gray-900 dark:text-white">11. Contact Us</h2>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <p className="text-gray-700 dark:text-gray-300 mb-2">
                        If you have any questions about these Terms of Service, please contact us:
                      </p>
                      <div className="space-y-1 text-gray-600 dark:text-gray-400">
                        <p>Email: legal@dailyvibe.com</p>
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
                  By using DailyVibe, you acknowledge that you have read and understood these Terms of Service.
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