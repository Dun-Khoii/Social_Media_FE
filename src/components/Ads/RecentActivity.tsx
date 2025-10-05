import React, { useEffect, useState } from "react";
import {
  Play,
  Pause,
  CheckCircle,
  Trash2,
  XCircle,
  AlertTriangle,
  TrendingUp,
  RotateCcw,
  Search,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { getActivitiesByUserId, Activity, ActivitiesResponse } from "../../api/ads";
import { formatActivityTime } from "../../utils/ConvertDate";

interface RecentActivityProps {
  limit?: number;
  showPagination?: boolean;
  showSearch?: boolean;
}

const RecentActivity: React.FC<RecentActivityProps> = ({ 
  limit = 10,
  showPagination = true,
  showSearch = true 
}) => {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDocs, setTotalDocs] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPrevPage, setHasPrevPage] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to first page on search
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchActivities();
  }, [currentPage, limit, debouncedSearch]);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getActivitiesByUserId({
        page: currentPage,
        limit: limit,
        search: debouncedSearch || undefined,
      });

      if (response.data.success) {
        const data: ActivitiesResponse = response.data.data;
        setActivities(data.docs);
        setTotalPages(data.totalPages);
        setTotalDocs(data.totalDocs);
        setHasNextPage(data.hasNextPage);
        setHasPrevPage(data.hasPrevPage);
      }
    } catch (err: any) {
      console.error("Error fetching activities:", err);
      setError(err.response?.data?.message || "Failed to load activities");
    } finally {
      setLoading(false);
    }
  };

  const handlePrevPage = () => {
    if (hasPrevPage) {
      setCurrentPage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (hasNextPage) {
      setCurrentPage(prev => prev + 1);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const getActivityIcon = (type: string) => {
    const iconClass = "w-5 h-5";

    switch (type) {
      case "campaign_started":
        return <Play className={`${iconClass} text-green-600 dark:text-green-400`} />;
      case "campaign_paused":
        return <Pause className={`${iconClass} text-yellow-600 dark:text-yellow-400`} />;
      case "campaign_resumed":
        return <RotateCcw className={`${iconClass} text-blue-600 dark:text-blue-400`} />;
      case "campaign_completed":
        return <CheckCircle className={`${iconClass} text-green-600 dark:text-green-400`} />;
      case "campaign_deleted":
        return <Trash2 className={`${iconClass} text-red-600 dark:text-red-400`} />;
      case "campaign_rejected":
        return <XCircle className={`${iconClass} text-red-600 dark:text-red-400`} />;
      case "campaign_violated":
        return <AlertTriangle className={`${iconClass} text-orange-600 dark:text-orange-400`} />;
      case "progress_25":
      case "progress_50":
      case "progress_75":
        return <TrendingUp className={`${iconClass} text-blue-600 dark:text-blue-400`} />;
      default:
        return <Play className={`${iconClass} text-gray-600 dark:text-gray-400`} />;
    }
  };

  const getActivityBgColor = (type: string) => {
    switch (type) {
      case "campaign_started":
      case "campaign_completed":
        return "bg-green-100 dark:bg-green-900/20";
      case "campaign_paused":
        return "bg-yellow-100 dark:bg-yellow-900/20";
      case "campaign_resumed":
      case "progress_25":
      case "progress_50":
      case "progress_75":
        return "bg-blue-100 dark:bg-blue-900/20";
      case "campaign_deleted":
      case "campaign_rejected":
        return "bg-red-100 dark:bg-red-900/20";
      case "campaign_violated":
        return "bg-orange-100 dark:bg-orange-900/20";
      default:
        return "bg-gray-100 dark:bg-gray-900/20";
    }
  };

  const getActivityTitle = (activity: Activity) => {
    const campaignName = activity.campaign?.campaign_name || activity.metadata?.campaign_name || "Campaign";

    switch (activity.type) {
      case "campaign_started":
        return `Campaign "${campaignName}" has started`;
      case "campaign_paused":
        return `Campaign "${campaignName}" has been paused`;
      case "campaign_resumed":
        return `Campaign "${campaignName}" has been resumed`;
      case "campaign_completed":
        return `Campaign "${campaignName}" has been completed`;
      case "campaign_deleted":
        return `Campaign "${campaignName}" has been deleted`;
      case "campaign_rejected":
        return `Campaign "${campaignName}" has been rejected`;
      case "campaign_violated":
        return `Campaign "${campaignName}" violated policies`;
      case "progress_25":
        return `Campaign "${campaignName}" reached 25% progress`;
      case "progress_50":
        return `Campaign "${campaignName}" reached 50% progress`;
      case "progress_75":
        return `Campaign "${campaignName}" reached 75% progress`;
      default:
        return `Campaign "${campaignName}" activity`;
    }
  };

  const getActivityDescription = (activity: Activity) => {
    const timeFormatted = formatActivityTime(activity.created_at);

    if (activity.metadata?.reason) {
      return `${activity.metadata.reason} • ${timeFormatted}`;
    }

    if (activity.metadata?.views_count !== undefined) {
      return `${activity.metadata.views_count.toLocaleString()} views • ${timeFormatted}`;
    }

    return timeFormatted;
  };

  if (loading && activities.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-poppins">
          Recent Activity
        </h3>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl animate-pulse"
            >
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-lg"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-1/2"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-poppins">
          Recent Activity
        </h3>
        <div className="text-center py-8">
          <p className="text-red-500 dark:text-red-400 mb-2">{error}</p>
          <button
            onClick={fetchActivities}
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">
          Recent Activity
        </h3>
        {totalDocs > 0 && (
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {totalDocs} {totalDocs === 1 ? 'activity' : 'activities'}
          </span>
        )}
      </div>

      {/* Search Input */}
      {showSearch && (
        <div className="mb-4 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by campaign name..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
          />
        </div>
      )}

      {/* Activities List */}
      <div className="space-y-4 mb-4">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div>
          </div>
        ) : activities.length > 0 ? (
          activities.map((activity) => (
            <div
              key={activity._id}
              className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors duration-200"
            >
              <div
                className={`w-10 h-10 ${getActivityBgColor(
                  activity.type
                )} rounded-lg flex items-center justify-center flex-shrink-0`}
              >
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 dark:text-white truncate">
                  {getActivityTitle(activity)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {getActivityDescription(activity)}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm ? 'No activities found for this search' : 'No recent activity'}
            </p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {showPagination && totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={handlePrevPage}
            disabled={!hasPrevPage}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              hasPrevPage
                ? "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600"
                : "bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="text-sm text-gray-600 dark:text-gray-400">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={handleNextPage}
            disabled={!hasNextPage}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              hasNextPage
                ? "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white hover:bg-gray-200 dark:hover:bg-gray-600"
                : "bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed"
            }`}
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default RecentActivity;