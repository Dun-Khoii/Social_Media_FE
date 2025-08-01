import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Search,
  Plus,
  Settings,
  Crown,
  Shield,
  Lock,
  MessageCircle,
  Heart,
  Share2,
  Eye,
  MoreHorizontal,
} from "lucide-react";
import { motion } from "framer-motion";
import AppHeaderLayout from "../components/AppHeaderLayout";
import GroupSidebar from "../components/GroupSidebar";
import GroupForm from "../components/GroupForm";
import GroupAdminView from "../components/GroupAdminView";

const GroupManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // State bộ lọc và tìm kiếm
  const [searchQuery, setSearchQuery] = useState("");
  type TabType = "all" | "admin" | "member";
  const [activeFilter, setActiveFilter] = useState<TabType>("all");

  // Logic route
  const showCreateForm = location.pathname.includes("/create");
  const showAdminView = location.pathname.includes("/admin");
  const adminGroupId = location.pathname.split("/admin/")[1];

  // Hàm xử lý chuyển trang tạo nhóm
  const handleCreateGroup = () => {
    navigate("/groups/create");
  };

  // TODO: Gọi API tạo nhóm khi merge BE
  const handleGroupCreated = (groupData: any) => {
    // Gọi API tạo nhóm ở đây
    navigate(`/groups/admin/${Date.now()}`);
  };

  // TODO: Thay thế bằng dữ liệu động từ BE khi merge
  const userGroups = [
    {
      id: 1,
      name: "UX Designers Community",
      description:
        "A community for UX designers to share knowledge and connect",
      members: 1250,
      posts: 342,
      role: "Admin",
      isPrivate: false,
      coverImage:
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400",
      lastActivity: "2 hours ago",
      unreadPosts: 5,
    },
    {
      id: 2,
      name: "Frontend Developers",
      description:
        "Share tips, tricks, and latest trends in frontend development",
      members: 890,
      posts: 156,
      role: "Member",
      isPrivate: true,
      coverImage:
        "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=400",
      lastActivity: "5 hours ago",
      unreadPosts: 12,
    },
    {
      id: 3,
      name: "Creative Minds",
      description: "A space for creative professionals to showcase their work",
      members: 456,
      posts: 89,
      role: "Member",
      isPrivate: false,
      coverImage:
        "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=400",
      lastActivity: "1 day ago",
      unreadPosts: 3,
    },
    {
      id: 4,
      name: "Tech Innovators",
      description: "Discussing the latest in technology and innovation",
      members: 2100,
      posts: 567,
      role: "Member",
      isPrivate: false,
      coverImage:
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400",
      lastActivity: "3 hours ago",
      unreadPosts: 8,
    },
  ];

  // TODO: Thay thế bằng dữ liệu động từ BE khi merge
  const groupPosts = [
    {
      id: 1,
      groupName: "UX Designers Community",
      groupId: 1,
      author: "Sarah Chen",
      content:
        "Just finished a comprehensive user research study for a fintech app. The insights about user behavior patterns were fascinating!",
      image:
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=600",
      time: "2 hours ago",
      likes: 45,
      comments: 12,
      shares: 8,
    },
    {
      id: 2,
      groupName: "Frontend Developers",
      groupId: 2,
      author: "Mike Rodriguez",
      content:
        "New React 19 features are amazing! The concurrent rendering improvements are game-changing for performance.",
      time: "4 hours ago",
      likes: 67,
      comments: 23,
      shares: 15,
    },
  ];

  // TODO: Thay thế bằng dữ liệu filter động từ BE khi merge
  const filters = [
    { id: "all", label: "All Groups", count: userGroups.length },
    {
      id: "admin",
      label: "Admin",
      count: userGroups.filter((g) => g.role === "Admin").length,
    },
    {
      id: "member",
      label: "Member",
      count: userGroups.filter((g) => g.role === "Member").length,
    },
  ];

  // TODO: Thay bằng logic BE khi tích hợp
  const filteredGroups = userGroups.filter((group) => {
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
      case "Admin":
        return <Crown className="w-3 h-3 text-yellow-400" />;
      case "Member":
        return <Shield className="w-3 h-3 text-blue-400" />;
      default:
        return null;
    }
  };

  return (
    <AppHeaderLayout>
      <div className="max-w-8xl mx-auto flex gap-12 p-2 lg:p-4 mb-4">
        {/* Sidebar */}
        <div className="sticky top-28 h-[calc(100vh-8rem)] w-80">
          <GroupSidebar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            filters={filters}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            handleCreateGroup={handleCreateGroup}
            filteredGroups={filteredGroups}
            getRoleIcon={getRoleIcon}
            navigate={navigate}
          />
        </div>
        {/* Main Content */}
        <div className="flex-1 mt-1">
          {showCreateForm ? (
            <GroupForm
              onSubmit={handleGroupCreated}
              onCancel={() => navigate("/groups")}
            />
          ) : showAdminView ? (
            <GroupAdminView
              group={
                userGroups.find((g) => g.id.toString() === adminGroupId) ||
                userGroups[0]
              }
              onBack={() => navigate("/groups")}
            />
          ) : (
            <div className="space-y-6">
              {/* Groups Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {filteredGroups.map((group) => (
                  <motion.div
                    key={group.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer"
                    onClick={() => navigate(`/group/${group.id}`)}
                  >
                    {/* Card nhóm */}
                    <div className="relative h-32">
                      <img
                        src={group.coverImage}
                        alt={group.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                      <div className="absolute bottom-3 left-3 text-white">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className="font-bold text-lg">{group.name}</h3>
                          {getRoleIcon(group.role)}
                          {group.isPrivate && <Lock className="w-4 h-4" />}
                        </div>
                        <p className="text-sm text-white/80">
                          {group.members} members • {group.posts} posts
                        </p>
                      </div>
                      <div className="absolute top-3 right-3">
                        <button className="p-2 bg-black/20 text-white rounded-lg hover:bg-black/40 transition-colors">
                          <Settings className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              group.role === "Admin"
                                ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400"
                                : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {group.role}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {group.lastActivity}
                          </span>
                        </div>
                        {group.unreadPosts > 0 && (
                          <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                            {group.unreadPosts} new
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
              {/* Recent Activity */}
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 font-poppins">
                  Recent Group Activity
                </h2>
                <div className="space-y-6">
                  {groupPosts.map((post) => (
                    <div
                      key={post.id}
                      className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                    >
                      {/* Group Badge */}
                      <div className="flex items-center space-x-2 mb-4">
                        <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                          <Users className="w-4 h-4 text-white" />
                        </div>
                        <span
                          onClick={() => navigate(`/group/${post.groupId}`)}
                          className="text-sm font-medium text-purple-500 hover:text-purple-600 cursor-pointer"
                        >
                          {post.groupName}
                        </span>
                      </div>
                      {/* Post Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <img
                            src="./asset/image.png"
                            alt={post.author}
                            className="w-10 h-10 rounded-full"
                          />
                          <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                              {post.author}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              {post.time}
                            </p>
                          </div>
                        </div>
                        {/* <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                          <MoreHorizontal className="w-5 h-5" />
                        </button> */}
                      </div>
                      {/* Post Content */}
                      <p className="text-gray-900 dark:text-white mb-4 leading-relaxed">
                        {post.content}
                      </p>
                      {/* Post Image */}
                      {post.image && (
                        <div className="grid grid-cols-2 gap-4 p-4 mb-4 rounded-xl overflow-hidden">
                          <img
                            src={post.image}
                            alt="Post content"
                            className="w-full h-64 object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
                          />
                          <img
                            src={post.image}
                            alt="Post content"
                            className="w-full h-64 object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
                          />
                          <img
                            src={post.image}
                            alt="Post content"
                            className="w-full h-64 object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
                          />
                          <img
                            src={post.image}
                            alt="Post content"
                            className="w-full h-64 object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
                          />
                        </div>
                      )}
                      {/* Post Actions */}
                      <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                        <div className="flex items-center space-x-6">
                          <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-all duration-200 hover:scale-105">
                            <Heart className="w-5 h-5" />
                            <span className="font-medium">{post.likes}</span>
                          </button>
                          <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-all duration-200 hover:scale-105">
                            <MessageCircle className="w-5 h-5" />
                            <span className="font-medium">{post.comments}</span>
                          </button>
                          <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-all duration-200 hover:scale-105">
                            <Share2 className="w-5 h-5" />
                            <span className="font-medium">{post.shares}</span>
                          </button>
                        </div>
                        <div className="flex items-center space-x-2 text-gray-400">
                          <Eye className="w-4 h-4" />
                          <span className="text-sm">{post.likes * 3}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppHeaderLayout>
  );
};

export default GroupManagementPage;
