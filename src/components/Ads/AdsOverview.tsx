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
import RecentActivity from "./RecentActivity";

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
  if (!analytics) return <span className="text-3xl font-extrabold">0</span>;

  const { totalSpendVND = 0, totalSpendUSD = 0 } = analytics;

  // Nếu chỉ có VND
  if (totalSpendVND > 0 && totalSpendUSD === 0) {
    return (
      <span className="text-3xl font-extrabold">
        {totalSpendVND.toLocaleString("vi-VN")} ₫
      </span>
    );
  }

  // Nếu chỉ có USD
  if (totalSpendUSD > 0 && totalSpendVND === 0) {
    return (
      <span className="text-3xl font-extrabold">
        ${(totalSpendUSD / 100).toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })}
      </span>
    );
  }

  // Nếu có cả VND và USD
  if (totalSpendVND > 0 && totalSpendUSD > 0) {
    return (
      <div className="flex flex-col gap-0">
        <span className="text-xl font-extrabold leading-tight">
          ${(totalSpendUSD / 100).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </span>
        <span className="text-base font-bold text-gray-600 dark:text-gray-400 leading-tight">
          {totalSpendVND.toLocaleString("vi-VN")} ₫
        </span>
      </div>
    );
  }

  return <span className="text-3xl font-extrabold">0</span>;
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
              <p className=" mt-1 break-words">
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
      <RecentActivity />
    </div>
  );
};

export default AdsOverview;
