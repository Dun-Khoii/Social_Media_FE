import React from 'react';
import { BarChart3 } from 'lucide-react';

const AdsAnalytics: React.FC = () => {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">Performance Analytics</h3>
      
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Detailed Analytics</h4>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The detailed analytics feature will be updated in the next version
          </p>
          <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105">
            Subscribe for Notifications
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdsAnalytics;