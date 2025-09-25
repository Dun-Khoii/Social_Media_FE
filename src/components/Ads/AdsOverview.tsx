import React, { useEffect, useState } from "react";
import {
  DollarSign,
  Users,
  Heart,
  Target,
  TrendingUp,
  Play,
} from "lucide-react";
import { getAdAnalyticsForCurrentUser } from "../../api/ads";

const AdsOverview: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await getAdAnalyticsForCurrentUser();
        setAnalytics(response.data.data);
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    };

    fetchAnalytics();
  }, []);

  const formatTotalSpend = () => {
    if (!analytics) return "0";

    const { totalSpendVND = 0, totalSpendUSD = 0 } = analytics;

    // Nếu chỉ có 1 loại currency
    if (totalSpendVND > 0 && totalSpendUSD === 0) {
      return `${totalSpendVND.toLocaleString("vi-VN")} ₫`;
    }

    if (totalSpendUSD > 0 && totalSpendVND === 0) {
      return `$${(totalSpendUSD / 100).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }

    // Nếu có cả 2 loại currency
    if (totalSpendVND > 0 && totalSpendUSD > 0) {
      const vndPart = `${totalSpendVND.toLocaleString("vi-VN")} ₫`;
      const usdPart = `$${(totalSpendUSD / 100).toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
      return `${vndPart} + ${usdPart}`;
    }

    return "0";
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Spend */}
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Spend
              </p>
              <p className="text-2xl font-extrabold text-gray-900 dark:text-white mt-1 break-words">
                {formatTotalSpend()}
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform ml-3 flex-shrink-0">
              <DollarSign className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Total Reach */}
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Reach
              </p>
              <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">
                {analytics?.totalReach?.toLocaleString() || "0"}
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Users className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Total Interactions */}
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Total Interactions
              </p>
              <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">
                {analytics?.totalInteractions || "0"}
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-r from-rose-500 to-rose-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <svg
                className="w-7 h-7 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </div>
          </div>
        </div>

        {/* Active Campaigns */}
        <div className="group bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-lg hover:scale-[1.02] transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Active Campaigns
              </p>
              <p className="text-3xl font-extrabold text-gray-900 dark:text-white mt-1">
                {analytics?.activeAdsCount || "0"}
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
              <Target className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-poppins">
          Recent Activity
        </h3>
        <div className="space-y-4">
          <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
              <Play className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-white">
                The "UX Design Workshop" campaign has started
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                2 hours ago
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-gray-900 dark:text-white">
                Click rate increased by 15% compared to last week
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                1 day ago
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdsOverview;
