import React, { useEffect, useState, useCallback } from "react";
import { useOutletContext, useParams } from "react-router-dom";
import { Users, UserPlus, Settings, Shield, Newspaper } from "lucide-react";
import { getPendingRequests } from "../../../api/groups";
import JoinRequestList from "./JoinRequestList";
import AdminPostList from "./AdminPostList";
import ReportedPostList from "./ReportedPostList";
import MemberList from "./MemberList";
import GroupSettings from "./GroupSettings";
import { useAuth } from "../../../contexts/AuthContext";

// Make all props optional since we'll get them from context
interface GroupAdminViewProps {
  group?: {
    id: number | string;
    name: string;
    description: string;
    members: number;
    posts: number;
    coverImage: string;
    creator: {
      _id: string;
    };
  };
  onBack?: () => void;
  onRefreshGroup?: () => void;
}

type TabId = "members" | "requests" | "posts" | "settings" | "reported";

const GroupAdminView: React.FC<GroupAdminViewProps> = (props = {}) => {

  // Get context from parent route if props not provided
  const outletContext = useOutletContext<{
    group: any;
    onBack: () => void;
    onRefreshGroup: () => void;
  }>();

  const group = props.group || outletContext?.group;
  const onBack = props.onBack || outletContext?.onBack;
  const onRefreshGroup = props.onRefreshGroup || outletContext?.onRefreshGroup;

  const { user } = useAuth();
  const [activeTab, setActiveTab] = React.useState<TabId>("members");
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  // Add safety check for group
  if (!group) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading group data...</p>
        </div>
      </div>
    );
  }

  // Fetch pending requests count
  const fetchPendingRequestsCount = useCallback(async () => {
    try {
      const response = await getPendingRequests(group.id.toString());
      const requests = response.data.requests || response.data || [];
      setPendingRequestsCount(requests.length);
    } catch (error) {
      console.error("Failed to fetch pending requests count:", error);
      setPendingRequestsCount(0);
    }
  }, [group.id]);

  useEffect(() => {
    if (group) {
      fetchPendingRequestsCount();
    }
  }, [fetchPendingRequestsCount, group]);

  // Handle requests count change
  const handleRequestsChange = useCallback(() => {
    fetchPendingRequestsCount();
  }, [fetchPendingRequestsCount]);

  // Handle group settings save
  const handleGroupSettingsSave = useCallback(
    async (updatedGroup: {
      name: string;
      description: string;
      coverImage: string;
    }) => {
      try {
        // TODO: Implement API call to update group settings
        console.log("Saving group settings:", updatedGroup);
        // Refresh group data if needed
        if (onRefreshGroup) {
          onRefreshGroup();
        }
      } catch (error) {
        console.error("Failed to save group settings:", error);
        alert("Failed to save group settings. Please try again.");
      }
    },
    [group.id, onRefreshGroup]
  );

  // Handle back to group - called when admin demotes themselves
  const handleBackToGroup = useCallback(() => {
    console.log("Admin demoted themselves, returning to main group view");

    // Refresh group data to update user's role
    if (onRefreshGroup) {
      onRefreshGroup();
    }

    // Then navigate back
    if (onBack) {
      onBack();
    }
  }, [onBack, onRefreshGroup]);

  const tabs: {
    id: TabId;
    label: string;
    icon: React.ElementType;
    count: number | null;
  }[] = [
    { id: "members", label: "Members", icon: Users, count: 0 },
    {
      id: "requests",
      label: "Join Requests",
      icon: UserPlus,
      count: pendingRequestsCount,
    },
    { id: "posts", label: "Posts", icon: Newspaper, count: null },
    { id: "settings", label: "Settings", icon: Settings, count: null },
    { id: "reported", label: "Reported", icon: Shield, count: null },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "requests":
        return (
          <JoinRequestList
            groupId={group.id.toString()}
            onRequestsChange={handleRequestsChange}
          />
        );
      case "posts":
        return (
          <AdminPostList
            groupId={group.id.toString()}
            onPostsChange={fetchPendingRequestsCount}
          />
        );
      case "settings":
        return <GroupSettings group={group} onSave={handleGroupSettingsSave} />;
      case "reported":
        return <ReportedPostList groupId={group.id.toString()} />;
      default:
        return (
          <MemberList
            groupId={group.id.toString()}
            creatorId={group.creator.toString()}
            currentUserId={user?._id || ""}
            groupName={group.name}
            onBackToGroup={handleBackToGroup}
          />
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white shadow-lg"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <tab.icon className="w-4 h-4 " />
              <span className="text-sm">{tab.label}</span>
              {tab.count !== null && tab.count > 0 && (
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    activeTab === tab.id
                      ? "bg-white/20"
                      : "bg-gray-200 dark:bg-gray-600"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">{renderTabContent()}</div>
      </div>
    </div>
  );
};

export default GroupAdminView;