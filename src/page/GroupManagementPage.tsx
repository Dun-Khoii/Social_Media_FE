import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  Search,
  Filter,
  Plus,
  Settings,
  Crown,
  Shield,
  Globe,
  Lock,
  MessageCircle,
  Heart,
  Share2,
  Eye,
  MoreHorizontal,
} from "lucide-react";
import { motion } from "framer-motion";
import Header from "../components/Header";
import DefaultAvatar from "../components/DefaultAvatar";
import { useTheme } from "../contexts/ThemeContext";

const GroupManagementPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  type TabType = "all" | "admin" | "member";
  const [activeFilter, setActiveFilter] = useState<TabType>("all");

  // thay thế userGroups bằng dữ liệu từ BE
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

  // Thay thế groupPosts bằng dữ liệu bài viết nhóm từ BE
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
    {
      id: 3,
      groupName: "Creative Minds",
      groupId: 3,
      author: "Emily Davis",
      content:
        "Working on a new brand identity project. The color psychology research phase is always my favorite part!",
      image:
        "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=600",
      time: "6 hours ago",
      likes: 34,
      comments: 8,
      shares: 5,
    },
    {
      id: 4,
      groupName: "Tech Innovators",
      groupId: 4,
      author: "David Wilson",
      content:
        "AI integration in web development is evolving rapidly. What tools are you using for your projects?",
      time: "8 hours ago",
      likes: 89,
      comments: 34,
      shares: 22,
    },
  ];

  // Thay thế filters bằng dữ liệu filter động từ BE nếu có
  const filters = [
    { id: "all", label: "All Groups", count: userGroups.length },
    { id: "admin", label: "Admin", count: 1 },
    { id: "member", label: "Member", count: 2 },
  ];

  // Thay filteredGroups này bằng logic BE khi tích hợp
  const filteredGroups = userGroups.filter((group) => {
    const matchesFilter =
      activeFilter === "all" || group.role.toLowerCase() === activeFilter;
    const matchesSearch =
      group.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      group.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });
  // này là biến lọc role của nhóm, có thể là Admin hoặc Member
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
    <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38]via-gray-900 transition-all duration-300">
        <Header />
      <div className="max-w-7xl mx-auto flex gap-6 p-4 lg:p-6 pt-20 sm:pt-18">
        {/* Left Sidebar */}
        <div className="hidden lg:block w-80">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            {/* Search */}
            <div className="mb-6 flex items-center space-x-4">
              <button
                onClick={() => navigate("/home")}
                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                  My Groups
                </h1>
              </div>
            </div>
            <div className="mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search groups..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
              </div>
            </div>

            {/* Filters */}
            <div className="mb-6">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
                Filter by Role
              </h3>
              <div className="space-y-2">
                {filters.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id as TabType)}
                    className={`w-full flex items-center justify-between p-3 rounded-lg text-sm transition-colors ${
                      activeFilter === filter.id
                        ? "bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white"
                        : "font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <span>{filter.label}</span>
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        activeFilter === filter.id
                          ? "bg-white/20"
                          : "bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
                      }`}
                    >
                      {filter.count}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div className="mb-6">
              <button className="bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white px-4 sm:px-6 py-2 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 text-sm sm:text-base w-full sm:w-auto shadow-lg hover:shadow-purple-500/25 hover:scale-105 flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Create Group</span>
              </button>
            </div>

            {/* Groups List */}
            <div>
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
                Your Groups
              </h3>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredGroups.map((group) => (
                  <div
                    key={group.id}
                    onClick={() => navigate(`/group/${group.id}`)}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                  >
                    <img
                      src={group.coverImage}
                      alt={group.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <h4 className="font-medium text-gray-900 dark:text-white text-sm truncate">
                          {group.name}
                        </h4>
                        {getRoleIcon(group.role)}
                        {group.isPrivate && (
                          <Lock className="w-3 h-3 text-gray-400" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {group.members} members
                      </p>
                    </div>
                    {group.unreadPosts > 0 && (
                      <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center">
                        {group.unreadPosts}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1">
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
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                      {group.description}
                    </p>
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

            {/* Combined Feed */}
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
                        <DefaultAvatar name={post.author} size="md" />
                        <div>
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {post.author}
                          </h3>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {post.time}
                          </p>
                        </div>
                      </div>
                      <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                        <MoreHorizontal className="w-5 h-5" />
                      </button>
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
                        />   <img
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
        </div>
      </div>
    </div>
  );
};

export default GroupManagementPage;
