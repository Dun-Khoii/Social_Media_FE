import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, Outlet, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  MoreHorizontal,
  Image,
  Globe,
  Lock,
  Users as UsersIcon,
  Newspaper,
  Crown,
  Home,
  Flag,
  Shield,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import MediaTab from "../components/Group/Tabs/MediaTab";
import MembersTab from "../components/Group/Tabs/MembersTab";
import PostsTab from "../components/Group/Tabs/PostsTab";
import AboutTab from "../components/Group/Tabs/AboutTab";
import { useTheme } from "../contexts/ThemeContext";
import {
  getGroupDetail,
  leaveGroup,
  requestJoinGroup,
  reportGroup,
} from "../api/groups";
import { getAllPostsInGroup } from "../api/groupPosts";
import { getGroupPostCommentCount } from "../api/comments";
import GroupCommentPopup from "../components/Group/GroupCommentPopup";
import LeaveGroupModal from "../components/Group/PopupNoti/LeaveGroupModal";
import JoinGroupModal from "../components/Group/PopupNoti/JoinGroupModal";
import ReportGroupModal from "../components/Group/PopupNoti/ReportGroupModal";
import WarningHistoryModal from "../components/Group/PopupNoti/WarningHistoryModal";

const GroupPage: React.FC = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { groupId } = useParams();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("posts");
  // Check if we're on admin route
  const isAdminRoute = location.pathname.endsWith("/admin");

  const [groupInfo, setGroupInfo] = useState<any>(null);
  const [groupPosts, setGroupPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaveLoading, setLeaveLoading] = useState(false);
  const [joinLoading, setJoinLoading] = useState(false);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);

  const [selectedGroupPost, setSelectedGroupPost] = useState<any>(null);
  const [showGroupCommentPopup, setShowGroupCommentPopup] = useState(false);

  const [showReportModal, setShowReportModal] = useState(false);
  const [showWarningHistoryModal, setShowWarningHistoryModal] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);

  const currentUser = user
    ? {
        avatar_url: user.avatar_url || "",
        fullName: user.fullName || "Unknown User",
      }
    : undefined;

  // Function to fetch group details
  const fetchGroupDetail = async () => {
    if (!groupId) {
      setError("Group ID not found");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await getGroupDetail(groupId);
      const group = response.data.group;

      // Map API data to component state
      setGroupInfo({
        id: group._id,
        name: group.name,
        description: group.description,
        members: group.totalMembers,
        posts: group.totalPosts,
        isJoined: group.isJoined,
        isAdmin: group.isAdmin,
        coverImage: group.cover_url,
        privacy: group.privacy,
        postApproval: group.post_approval,
        creator: group.creator,
        createdAt: group.created_at,
        severity: group.severity,
        warningCount: group.warningCount,
        warnings: group.warnings,
      });
    } catch (err) {
      console.error("Failed to fetch group details:", err);
      setError("Failed to load group details");
    } finally {
      setLoading(false);
    }
  };

  // Function to refresh group data (for admin role updates)
  const refreshGroupData = async () => {
    if (!groupId) return;

    try {
      console.log("Refreshing group data...");
      const response = await getGroupDetail(groupId);
      const group = response.data.group;

      // Update group info with fresh data
      setGroupInfo({
        id: group._id,
        name: group.name,
        description: group.description,
        members: group.totalMembers,
        posts: group.totalPosts,
        isJoined: group.isJoined,
        isAdmin: group.isAdmin,
        coverImage: group.cover_url,
        privacy: group.privacy,
        postApproval: group.post_approval,
        creator: group.creator,
        createdAt: group.created_at,
        severity: group.severity,
        warningCount: group.warningCount,
        warnings: group.warnings,
      });

      console.log("Group data refreshed successfully");
    } catch (err) {
      console.error("Failed to refresh group data:", err);
    }
  };

  // Function to map posts data
  const mapPostsData = async (postsData: any[]): Promise<any[]> => {
    if (!Array.isArray(postsData)) {
      console.error("Posts data is not an array:", postsData);
      return [];
    }

    const mappedPosts = await Promise.all(
      postsData.map(async (post: any) => {
        let commentsCount = 0;

        try {
          const countRes = await getGroupPostCommentCount(post._id);
          commentsCount = countRes.data.count || 0;
        } catch (error) {
          console.error(
            `Error fetching comment count for post ${post._id}:`,
            error
          );
        }

        return {
          id: post._id,
          groupId: post.group_id?._id || post.group_id,
          groupName: post.group_id?.name || groupInfo?.name || "Unknown Group",
          author: post.user_id?._id || "",
          author_name: post.user_id?.fullName || "Unknown User",
          avatar: post.user_id?.avatar_url || "",
          content: post.content || "",
          viewCount: post.viewCount || 0,
          media:
            post.media?.map((item: any) => ({
              url: item.url,
              type: item.type,
            })) || [],
          time: new Date(post.created_at).toLocaleString(),
          likes: Math.floor(Math.random() * 100),
          shares: Math.floor(Math.random() * 10),
          reactions: post.reactions || [],
          reactions_count: post.reactions_count || 0,
          comments_count: commentsCount,
          shares_count: post.shares_count || 0,
        };
      })
    );

    return mappedPosts;
  };

  // Check if user can view group content
  const canViewContent = () => {
    // If group is public, everyone can view
    if (groupInfo?.privacy === "Public") {
      return true;
    }

    // If group is private, only joined members can view
    if (groupInfo?.privacy === "Private") {
      return groupInfo?.isJoined;
    }

    return false;
  };

  // Handle join group
  const handleJoinGroup = async () => {
    if (!groupId || joinLoading) return;

    setJoinLoading(true);
    try {
      await requestJoinGroup({ group_id: groupId });

      // For public groups, update state immediately
      if (groupInfo.privacy === "Public") {
        setGroupInfo((prev: any) => ({
          ...prev,
          isJoined: true,
          members: prev.members + 1,
        }));
      }
      // For private groups, the state will remain the same until approved

      setShowJoinModal(false);
    } catch (error: any) {
      // Error will be handled by the modal component
      throw error;
    } finally {
      setJoinLoading(false);
    }
  };

  // Handle leave group
  const handleLeaveGroup = async () => {
    if (!groupId || leaveLoading) return;

    setLeaveLoading(true);
    try {
      await leaveGroup({ group_id: groupId });

      setGroupInfo((prev: any) => ({
        ...prev,
        isJoined: false,
        members: prev.members - 1,
      }));

      setShowLeaveModal(false);
    } catch (error: any) {
      throw error;
    } finally {
      setLeaveLoading(false);
    }
  };

  const handleBackFromAdmin = () => {
    navigate(`/group/${groupId}`);
  };

  //Refresh group posts when needed
  const refreshGroupPosts = useCallback(async () => {
    if (!groupId) return;

    setPostsLoading(true);
    try {
      const response = await getAllPostsInGroup(groupId);
      const postsData = response.data.posts || response.data || [];

      const mappedPosts = await mapPostsData(postsData);
      setGroupPosts(mappedPosts);
    } catch (err) {
      console.error("Error refreshing group posts:", err);
      setGroupPosts([]);
    } finally {
      setPostsLoading(false);
    }
  }, [groupId]);

  useEffect(() => {
    fetchGroupDetail();
  }, [groupId]);

  // Fetch group posts - only if user can view content
  useEffect(() => {
    const fetchGroupPosts = async () => {
      if (!groupId || !canViewContent()) return;

      try {
        setPostsLoading(true);
        const response = await getAllPostsInGroup(groupId);
        const postsData = response.data.posts || response.data || [];

        // Sử dụng mapping logic
        const mappedPosts = await mapPostsData(postsData);
        setGroupPosts(mappedPosts);
      } catch (err) {
        setGroupPosts([]);
      } finally {
        setPostsLoading(false);
      }
    };

    if (groupId && groupInfo) {
      fetchGroupPosts();
    }
  }, [groupId, groupInfo]);

  // Handle comment click
  const handleGroupCommentClick = (post: any) => {
    setSelectedGroupPost(post);
    setShowGroupCommentPopup(true);
  };

  //Handle report group
  const handleReportGroup = async (reportType: string, reason: string) => {
    if (!groupId || reportLoading) return;

    setReportLoading(true);

    try {
      await reportGroup({
        group_id: groupId,
        reportType: reportType as any,
        reason: reason,
      });
      
    } catch (error: any) {
      throw error;
    } finally {
      setReportLoading(false);
    }
  };

  const allGroupMedia = groupPosts.flatMap((post) =>
    (post.media || []).map((item: any, idx: number) => ({
      id: `${post.id}_${idx}`,
      type: item.type,
      url: item.url,
      title: post.content?.slice(0, 30) || "Media",
      duration: item.type === "video" ? item.duration || undefined : undefined,
    }))
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Loading group details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !groupInfo) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-lg mb-4">Error loading group</div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          <button
            onClick={() => navigate("/group")}
            className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
          >
            Back to Groups
          </button>
        </div>
      </div>
    );
  }

  // Component for restricted content message
  const RestrictedContentMessage = () => (
    <div className="text-center py-12">
      <div className="mb-6">
        <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          Private Group Content
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          Join the Group to see the content inside
        </p>
      </div>
      <button
        onClick={() => setShowJoinModal(true)}
        className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
      >
        Join Group
      </button>
    </div>
  );

  // If on admin route, render nested admin view
  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-[#FCCBF0] to-[#FF5A57]/10 dark:from-black dark:via-gray-800 dark:to-white/50 transition-all duration-300">
        {/* Header for Admin View*/}
        <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 border-b border-white/20 dark:border-gray-700/50 px-4 lg:px-6 py-4 shadow-lg">
          <div className="max-w-4xl mx-auto flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={handleBackFromAdmin}
                className="p-2 text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                Admin Panel - {groupInfo?.name}
              </h1>
            </div>
            <div className="flex mr-6 items-center space-x-3">
              {/* Warning History Button */}
              <button
                onClick={() => setShowWarningHistoryModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-200 dark:hover:bg-purple-900/50 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                title="View Warning History"
              >
                <Shield className="w-4 h-4" />
                <span className="text-sm font-medium">
                  Warnings ({groupInfo?.warningCount || 0}/5)
                </span>
              </button>
              
              <Crown className="w-5 h-5 text-yellow-500" />
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Admin
              </span>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto p-4 lg:p-6">
          <Outlet
            context={{
              group: groupInfo,
              onBack: handleBackFromAdmin,
              onRefreshGroup: refreshGroupData,
            }}
          />
        </div>
        {/* Warning History Modal */}
        <WarningHistoryModal
          isOpen={showWarningHistoryModal}
          onClose={() => setShowWarningHistoryModal(false)}
          groupName={groupInfo?.name || ""}
          severity={groupInfo?.severity || "low"}
          warningCount={groupInfo?.warningCount || 0}
          warnings={groupInfo?.warnings || []}
        />

      </div>
    );
  }

  const tabs = [
    { id: "posts", label: "Posts", icon: Newspaper },
    { id: "members", label: "Members", icon: Users },
    { id: "media", label: "Media", icon: Image },
    { id: "about", label: "About", icon: MoreHorizontal },
  ];

  const renderTabContent = () => {
    if (!canViewContent() && activeTab !== "about") {
      return <RestrictedContentMessage />;
    }
    switch (activeTab) {
      case "members":
        return <MembersTab groupId={groupId!} />;
      case "media":
        return <MediaTab media={allGroupMedia} />;
      case "about":
        return <AboutTab groupInfo={groupInfo} />;
      default:
        return (
          <PostsTab
            posts={groupPosts}
            onCommentClick={handleGroupCommentClick}
            loading={postsLoading}
            currentUser={currentUser}
            groupName={groupInfo?.name}
            onRefreshPosts={refreshGroupPosts} //callback
            onPostDeleted={(id) =>
              setGroupPosts((prev) =>
                prev.filter((p) => (p.id || p._id) !== id)
              )
            }
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-[#FCCBF0] to-[#FF5A57]/10 dark:from-black dark:via-gray-800 dark:to-white/50 transition-all duration-300">
      {/* Header */}
      <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 border-b border-white/20 dark:border-gray-700/50 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 lg:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => navigate("/")}
              className="p-2 text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
              title="Home"
            >
              <Home className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate("/group")}
              className="p-2 text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
              title="Back to Groups"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 ml-1"></div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
              {groupInfo?.name}
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowReportModal(true)}
              className="p-2 text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 rounded-lg transition-colors"
              title="Report Group"
            >
              <Flag className="w-5 h-5" />
            </button>
            {/* Admin Panel Button */}
            {groupInfo?.isAdmin && (
              <button
                onClick={() => navigate("admin")}
                className="flex items-center space-x-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
              >
                <Crown className="w-4 h-4" />
                <span className="hidden sm:inline">Admin Panel</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 lg:p-6">
        {/* Group Cover & Info */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
          {/* Cover Image */}
          <div className="relative h-48 md:h-72">
            <img
              src={groupInfo.coverImage}
              alt="Group cover"
              loading="lazy"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute bottom-6 left-6 text-white">
              <h2 className="text-2xl md:text-3xl font-bold font-poppins mb-2">
                {groupInfo.name}
              </h2>
              <div className="flex items-center space-x-4 text-sm">
                <span className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{groupInfo.members.toLocaleString()} members</span>
                </span>
                <span>•</span>
                <span>{groupInfo.posts} posts</span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  {groupInfo.privacy === "Private" ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                  <span>{groupInfo.privacy}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Group Actions */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-start justify-between space-y-4 md:space-y-0 gap-4">
              <div className="flex-1 max-w-2xl">
                <p className="text-gray-700 dark:text-gray-300 leading-relaxed line-clamp-2">
                  {groupInfo.description}
                </p>
                {groupInfo.description &&
                  groupInfo.description.length > 100 && (
                    <button
                      onClick={() => setActiveTab("about")}
                      className="text-purple-500 hover:text-purple-600 dark:text-purple-400 dark:hover:text-purple-300 text-sm font-medium mt-2 transition-colors"
                    >
                      Show more
                    </button>
                  )}
              </div>
              <div className="flex space-x-3 flex-shrink-0">
                {groupInfo.isJoined ? (
                  <>
                    <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 whitespace-nowrap">
                      Joined
                    </button>
                    <button
                      onClick={() => setShowLeaveModal(true)}
                      className="px-6 py-2 rounded-xl font-medium transition-colors bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 whitespace-nowrap"
                    >
                      Leave Group
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => setShowJoinModal(true)}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 whitespace-nowrap"
                  >
                    Join Group
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>

          <div className="p-6">{renderTabContent()}</div>
        </div>
      </div>

      {/* GroupCommentPopup */}
      <GroupCommentPopup
        isOpen={showGroupCommentPopup}
        onClose={() => {
          setShowGroupCommentPopup(false);
          setSelectedGroupPost(null);
        }}
        post={selectedGroupPost}
      />

      {/* Join Group Modal */}
      <JoinGroupModal
        isOpen={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onConfirm={handleJoinGroup}
        loading={joinLoading}
        groupName={groupInfo?.name || ""}
        isPrivate={groupInfo?.privacy === "Private"}
      />

      {/* Leave Group Modal */}
      <LeaveGroupModal
        isOpen={showLeaveModal}
        onClose={() => setShowLeaveModal(false)}
        onConfirm={handleLeaveGroup}
        loading={leaveLoading}
        groupName={groupInfo?.name || ""}
      />

      {/* Report Group Modal */}
      <ReportGroupModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        onConfirm={handleReportGroup}
        loading={reportLoading}
        groupName={groupInfo?.name || ""}
      />

    </div>
  );
};

export default GroupPage;