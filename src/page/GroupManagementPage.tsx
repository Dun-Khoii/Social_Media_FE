import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Crown,
  Shield,
  Lock,
} from "lucide-react";
import Header from "../components/Header";
import SidebarOutsideGroup from "../components/Group/SidebarOutsideGroup";
import GroupCardGrid from "../components/Group/GroupCardGrid";
import GroupPostCard from "../components/Group/GroupPostCard";
import GroupCommentPopup from "../components/Group/GroupCommentPopup";
import GroupForm from "../components/Group/GroupForm";
import { getMyGroups } from "../api/groups";
import { getGroupFeed } from "../api/groupPosts";
import { getGroupPostCommentCount } from "../api/comments";
// import InfinityScrollContainer from "../components/InfinityScrollContainer";
// import { useInfinityScroll } from "../hooks/useInfinityScroll";

import { motion } from "framer-motion";
import AppHeaderLayout from "../components/AppHeaderLayout";
import GroupSidebar from "../components/GroupSidebar";
import GroupAdminView from "../components/GroupAdminView";

const GroupManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  

  // State bộ lọc và tìm kiếm
  const [searchQuery, setSearchQuery] = useState("");
  type TabType = "all" | "admin" | "member";
  const [activeFilter, setActiveFilter] = useState<TabType>("all");
  const [userGroups, setUserGroups] = useState<any[]>([]);
  const [groupPosts, setGroupPosts] = useState<any[]>([]);

  const [selectedGroupPost, setSelectedGroupPost] = useState<any>(null);
  const [showGroupCommentPopup, setShowGroupCommentPopup] = useState(false);

  const [loading, setLoading] = useState(false);

  // Logic để xác định có hiển thị form tạo nhóm không
  const showCreateForm = location.pathname.includes("/create");

  // Hàm xử lý chuyển trang tạo nhóm
  const handleCreateGroup = () => {
    navigate("/groups/create");
  };

  // Hàm xử lý khi tạo nhóm thành công
  const handleGroupCreated = (groupData: any) => {
    console.log("Creating group with data:", groupData);
    // Sau khi tạo thành công, quay lại trang chính
    navigate("/group");
    fetchGroups();
  };

  const handleGroupCommentClick = (post: any) => {
    setSelectedGroupPost(post);
    setShowGroupCommentPopup(true);
  };

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await getMyGroups();
      setUserGroups(res.data.groups);
    } catch (err) {
      console.error("Failed to fetch user groups", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  useEffect(() => {
    const fetchGroupPosts = async () => {
      try {
        const res = await getGroupFeed();
        const mappedPosts = await Promise.all(
          res.data.posts.map(async (post: any) => {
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
              groupId: post.group_id._id,
              groupName: post.group_id.name,
              author: post.user_id?._id || "",
              author_name: post.user_id?.fullName || "Unknown",
              avatar: post.user_id?.avatar_url || "",
              content: post.content,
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

        setGroupPosts(mappedPosts);
      } catch (err) {
        console.error("Failed to fetch group feed", err);
      }
    };

    fetchGroupPosts();
  }, []);

  // Map lại dữ liệu
  const mappedGroups = userGroups.map((group) => ({
    id: group._id,
    name: group.name,
    description: group.description,
    members: group.totalMembers || 0,
    posts: group.totalPosts || 0,
    role: group.role || "Member",
    isPrivate: group.privacy === "Private",
    coverImage: group.cover_url,
    lastActivity: group.lastActivity,
    unreadPosts: group.unreadPosts || 0,
  }));

  const adminCount = mappedGroups.filter(
    (g) => g.role.toLowerCase() === "admin"
  ).length;
  const memberCount = mappedGroups.filter(
    (g) => g.role.toLowerCase() === "member"
  ).length;

  const filters = [
    { id: "all", label: "All Groups", count: mappedGroups.length },
    { id: "admin", label: "Admin", count: adminCount },
    { id: "member", label: "Member", count: memberCount },
  ];

  const filteredGroups = mappedGroups.filter((group) => {
    const matchesFilter =
      activeFilter === "all" || group.role.toLowerCase() === activeFilter;
    const matchesSearch =
      group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // TODO: Sửa lại icon nếu BE có thêm role mới
  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Crown className="w-3 h-3 text-yellow-400" />;
      case "member":
        return <Shield className="w-3 h-3 text-blue-400" />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38]via-gray-900 transition-all duration-300">
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4">
        <div className="lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)] xl:ml-[calc(300px+1.5rem)] xl:mr-[calc(300px+1.5rem)]">
          <Header />
        </div>
      </div>
      <div className="max-w-7xl mx-auto flex gap-6 p-4 lg:p-4 lg:pt-[5.25rem] sm:pt-18">
        {/* Left Sidebar */}
        <SidebarOutsideGroup
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          filters={filters}
          filteredGroups={filteredGroups}
          getRoleIcon={getRoleIcon}
          handleCreateGroup={handleCreateGroup} // Thêm prop này
        />

        {/* Main Content */}
        <div className="flex-1 ml-[28%]">
          {showCreateForm ? (
            /* Hiển thị form tạo nhóm */
            <GroupForm
              onSubmit={handleGroupCreated}
              onCancel={() => navigate("/group")}
            />
          ) : (
            /* Hiển thị nội dung chính */
            <div className="space-y-6">
              {/* GroupsCard Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {filteredGroups.slice(0, 4).map((group) => (
                  <GroupCardGrid
                    key={group.id}
                    group={group}
                    onClick={() => navigate(`/group/${group.id}`)}
                    getRoleIcon={getRoleIcon}
                  />
                ))}
              </div>

              {/* Combined Feed */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 font-poppins">
                  Recent Group Activity
                </h2>
                <div className="space-y-6">
                  {groupPosts.slice(0, 10).map((post) => (
                    <GroupPostCard
                      key={post.id}
                      post={post}
                      onCommentClick={() => handleGroupCommentClick(post)}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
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
    </div>
  );
};

export default GroupManagementPage;