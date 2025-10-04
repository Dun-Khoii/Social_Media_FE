import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, Calendar, Mail, Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import Header from '../components/Header';

const TermsOfServicePage: React.FC = () => {
  const navigate = useNavigate();

  const sections = [
    {
      id: 'acceptance',
      title: '1. Acceptance of Terms',
      content: `By accessing and using DailyVibe ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.`
    },
    {
      id: 'description',
      title: '2. Service Description',
      content: `DailyVibe is a social networking platform that allows users to create profiles, share content, connect with friends, join groups, and engage with a community of like-minded individuals. The service includes features such as posting updates, sharing photos and videos, messaging, and participating in group discussions.`
    },
    {
      id: 'user-accounts',
      title: '3. User Accounts',
      content: `To use certain features of the Service, you must register for an account. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate, current, and complete. You are responsible for safeguarding your password and for all activities that occur under your account.`
    },
    {
      id: 'user-conduct',
      title: '4. User Conduct',
      content: `You agree not to use the Service to:
      • Post content that is unlawful, harmful, threatening, abusive, harassing, defamatory, vulgar, obscene, or otherwise objectionable
      • Impersonate any person or entity or falsely state or misrepresent your affiliation with a person or entity
      • Upload, post, or transmit any content that infringes any patent, trademark, trade secret, copyright, or other proprietary rights
      • Engage in any activity that disrupts or interferes with the Service or servers and networks connected to the Service
      • Attempt to gain unauthorized access to other user accounts, computer systems, or networks`
    },
    {
      id: 'content',
      title: '5. Content and Intellectual Property',
      content: `You retain ownership of content you post on DailyVibe. However, by posting content, you grant DailyVibe a non-exclusive, royalty-free, worldwide license to use, modify, publicly perform, publicly display, reproduce, and distribute such content on and through the Service. You represent and warrant that you own or have the necessary rights to grant this license.`
    },
    {
      id: 'privacy',
      title: '6. Privacy Policy',
      content: `Your privacy is important to us. Our Privacy Policy explains how we collect, use, and protect your information when you use the Service. By using the Service, you agree to the collection and use of information in accordance with our Privacy Policy.`
    },
    {
      id: 'prohibited-content',
      title: '7. Prohibited Content',
      content: `The following types of content are strictly prohibited on DailyVibe:
      • Spam, commercial solicitations, or promotional content without permission
      • Content that promotes violence, hatred, or discrimination
      • Adult content or sexually explicit material
      • Content that violates intellectual property rights
      • Malicious software, viruses, or harmful code
      • False or misleading information intended to deceive users`
    },
    {
      id: 'termination',
      title: '8. Termination',
      content: `We may terminate or suspend your account and access to the Service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms. Upon termination, your right to use the Service will cease immediately.`
    },
    {
      id: 'disclaimers',
      title: '9. Disclaimers',
      content: `The Service is provided on an "AS IS" and "AS AVAILABLE" basis. DailyVibe makes no representations or warranties of any kind, express or implied, as to the operation of the Service or the information, content, materials, or products included on the Service.`
    },
    {
      id: 'limitation-liability',
      title: '10. Limitation of Liability',
      content: `In no event shall DailyVibe, its directors, employees, partners, agents, suppliers, or affiliates be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the Service.`
    },
    {
      id: 'governing-law',
      title: '11. Governing Law',
      content: `These Terms shall be interpreted and governed by the laws of the jurisdiction in which DailyVibe operates, without regard to its conflict of law provisions. Any disputes arising from these Terms will be resolved in the courts of that jurisdiction.`
    },
    {
      id: 'changes',
      title: '12. Changes to Terms',
      content: `We reserve the right to modify or replace these Terms at any time. If a revision is material, we will try to provide at least 30 days notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.`
    },
    {
      id: 'contact',
      title: '13. Contact Information',
      content: `If you have any questions about these Terms of Service, please contact us at legal@dailyvibe.com or through our support channels within the application.`
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Header />
      
      {/* Page Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/')}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                Terms of Service
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 lg:p-6">
        {/* Introduction */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-6"
        >
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins mb-2">
              DailyVibe Terms of Service
            </h2>
            <div className="flex items-center justify-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center space-x-1">
                <Calendar className="w-4 h-4" />
                <span>Last updated: January 15, 2025</span>
              </div>
              <div className="flex items-center space-x-1">
                <FileText className="w-4 h-4" />
                <span>Version 2.1</span>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl p-4 border border-purple-200 dark:border-purple-700">
            <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
              <strong>Important:</strong> Please read these Terms of Service carefully before using DailyVibe. 
              These terms constitute a legally binding agreement between you and DailyVibe. By using our service, 
              you acknowledge that you have read, understood, and agree to be bound by these terms.
            </p>
          </div>
        </motion.div>

        {/* Terms Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
        >
          {/* Table of Contents */}
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-poppins">
              Table of Contents
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {sections.map((section, index) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="text-sm text-purple-500 hover:text-purple-600 dark:text-purple-400 dark:hover:text-purple-300 transition-colors hover:underline"
                >
                  {section.title}
                </a>
              ))}
            </div>
          </div>

          {/* Terms Sections */}
          <div className="max-h-[70vh] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
            <div className="p-6 space-y-8">
              {sections.map((section, index) => (
                <motion.div
                  key={section.id}
                  id={section.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="scroll-mt-4"
                >
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 font-poppins">
                    {section.title}
                  </h3>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                      {section.content}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Contact Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mt-6"
        >
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-poppins">
            Need Help?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">Email Support</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">legal@dailyvibe.com</p>
              </div>
            </div>
            <div className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">Phone Support</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">+1 (555) 123-4567</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="text-center mt-8 text-gray-500 dark:text-gray-400">
          <p className="text-sm">
            © 2025 DailyVibe. All rights reserved. | 
            <button 
              onClick={() => navigate('/privacy-policy')}
              className="text-purple-500 hover:text-purple-600 ml-1 hover:underline"
            >
              Privacy Policy
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsOfServicePage;