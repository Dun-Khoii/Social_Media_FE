import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Users,
  MessageCircle,
  Heart,
  Share2,
  Eye,
  UserPlus,
  Crown,
  Shield,
  Globe,
  Lock,
  Filter,
} from "lucide-react";
import { motion } from "framer-motion";
import Header from "../components/Header";
import DefaultAvatar from "../components/DefaultAvatar";
import { useTheme } from "../contexts/ThemeContext";

const SearchResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const query = "design";
  type TabType = "all" | "posts" | "users" | "groups";
  const [activeTab, setActiveTab] = useState<TabType>("all");

  const searchInput = "design";

  const searchResults = {
    posts: [
      {
        id: 1,
        author: "Sarah Chen",
        content:
          "Just finished a comprehensive user research study for a fintech app. The insights about user behavior patterns were fascinating!",
        image: "./asset/image.png",
        time: "2 hours ago",
        likes: 45,
        comments: 12,
        shares: 8,
        groupName: "UX Designers Community",
      },
      {
        id: 2,
        author: "Mike Rodriguez",
        content:
          "New React 19 features are amazing! The concurrent rendering improvements are game-changing for performance.",
        time: "4 hours ago",
        likes: 67,
        comments: 23,
        shares: 15,
        groupName: "Frontend Developers",
      },
      {
        id: 3,
        author: "Emily Davis",
        content:
          "Working on a new brand identity project. The color psychology research phase is always my favorite part!",
        image:
          "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=600",
        time: "6 hours ago",
        likes: 34,
        comments: 8,
        shares: 5,
        groupName: "Creative Minds",
      },
    ],
    users: [
      {
        id: 1,
        name: "Sarah Chen",
        username: "@sarahchen",
        bio: "UX Designer passionate about creating meaningful user experiences",
        followers: 1250,
        following: 890,
        isVerified: true,
        isFollowing: false,
      },
      {
        id: 2,
        name: "Mike Rodriguez",
        username: "@mikedev",
        bio: "Frontend Developer | React enthusiast | Coffee lover",
        followers: 890,
        following: 567,
        isVerified: false,
        isFollowing: true,
      },
      {
        id: 3,
        name: "Emily Davis",
        username: "@emilydesigns",
        bio: "Brand Designer | Visual storyteller | Creative director",
        followers: 2100,
        following: 1200,
        isVerified: true,
        isFollowing: false,
      },
    ],
    groups: [
      {
        id: 1,
        name: "UX Designers Community",
        description:
          "A community for UX designers to share knowledge and connect",
        members: 1250,
        posts: 342,
        isPrivate: false,
        coverImage: "./asset/image.png",
        isJoined: true,
      },
      {
        id: 2,
        name: "Frontend Developers",
        description:
          "Share tips, tricks, and latest trends in frontend development",
        members: 890,
        posts: 156,
        isPrivate: true,
        coverImage:
          "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=400",
        isJoined: false,
      },
      {
        id: 3,
        name: "Creative Minds",
        description:
          "A space for creative professionals to showcase their work",
        members: 456,
        posts: 89,
        isPrivate: false,
        coverImage:
          "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=400",
        isJoined: true,
      },
    ],
  };

  //   thay biến BE vào chỗ searchResults
  const tabs = [
    {
      id: "all",
      label: "All",
      count:
        searchResults.posts.length +
        searchResults.users.length +
        searchResults.groups.length,
    },
    { id: "posts", label: "Posts", count: searchResults.posts.length },
    { id: "users", label: "People", count: searchResults.users.length },
    { id: "groups", label: "Groups", count: searchResults.groups.length },
  ];

  const renderPosts = () => (
    <div className="space-y-6">
      {searchResults.posts.map((post) => (
        <div
          key={post.id}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        >
          {/* Group Badge */}
          <div className="flex items-center space-x-2 mb-4">
            <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Users className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-medium text-purple-500">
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
                <h3
                  onClick={() =>
                    navigate(
                      `/user/${post.author.toLowerCase().replace(" ", "")}`
                    )
                  }
                  className="font-semibold text-gray-900 dark:text-white hover:text-purple-500 cursor-pointer"
                >
                  {post.author}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {post.time}
                </p>
              </div>
            </div>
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
                className="w-auto h-auto object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
              />
              <img
                src={post.image}
                alt="Post content"
                className="w-auto h-auto object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
              />
              <img
                src={post.image}
                alt="Post content"
                className="w-auto h-auto object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
              />
              <img
                src={post.image}
                alt="Post content"
                className="w-auto h-auto object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
              />
            </div>
          )}

          {/* Post Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center space-x-6">
              <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors">
                <Heart className="w-5 h-5" />
                <span className="font-medium">{post.likes}</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors">
                <MessageCircle className="w-5 h-5" />
                <span className="font-medium">{post.comments}</span>
              </button>
              <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-colors">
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
  );

  const renderUsers = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {searchResults.users.map((user) => (
        <div
          key={user.id}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
        >
          <div className="text-center">
            <div className="relative inline-block mb-4">
              <img
                src="./asset/image.png"
                className="w-16 h-16 rounded-full mx-auto"
              />
              {user.isVerified && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs">✓</span>
                </div>
              )}
            </div>
            <h3
              onClick={() =>
                navigate(`/user/${user.name.toLowerCase().replace(" ", "")}`)
              }
              className="font-bold text-gray-900 dark:text-white text-lg mb-1 hover:text-purple-500 cursor-pointer"
            >
              {user.name}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">
              {user.username}
            </p>
            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
              {user.bio}
            </p>

            <div className="flex items-center justify-center space-x-6 mb-4">
              <div className="text-center">
                <div className="font-bold text-gray-900 dark:text-white">
                  {user.followers}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Followers
                </div>
              </div>
              <div className="text-center">
                <div className="font-bold text-gray-900 dark:text-white">
                  {user.following}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Following
                </div>
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                  user.isFollowing
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
                }`}
              >
                {user.isFollowing ? "Following" : "Follow"}
              </button>
              <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                Message
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderGroups = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {searchResults.groups.map((group) => (
        <div
          key={group.id}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden"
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
                {group.isPrivate ? (
                  <Lock className="w-4 h-4" />
                ) : (
                  <Globe className="w-4 h-4" />
                )}
              </div>
              <p className="text-sm text-white/80">
                {group.members} members • {group.posts} posts
              </p>
            </div>
          </div>
          <div className="p-4">
            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
              {group.description}
            </p>
            <div className="flex space-x-2">
              <button
                onClick={() => navigate(`/group/${group.id}`)}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
              >
                {group.isJoined ? "View Group" : "Join Group"}
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "posts":
        return renderPosts();
      case "users":
        return renderUsers();
      case "groups":
        return renderGroups();
      default:
        return (
          <div className="space-y-8">
            <div>
              <h3 className="h-full text-lg font-bold text-gray-900 dark:text-white mb-4">
                Posts
              </h3>
              {renderPosts()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                People
              </h3>
              {renderUsers()}
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Groups
              </h3>
              {renderGroups()}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Header />

      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center space-x-4 mb-4">
            <button
              onClick={() => navigate("/home")}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
              Search Results
            </h1>
          </div>

          {/* Search Bar */}
          <form className="mb-4">
            <div className="relative max-w-2xl">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={() => {}}
                placeholder="Search for posts, people, groups..."
                className="w-full pl-12 pr-4 py-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
          </form>

          {query && (
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Showing results for "<span className="font-medium">{query}</span>"
            </p>
          )}
        </div>
      </div>
      {/* // tabs chuyển đổi dữ liệu thật */}
      <div className="max-w-7xl mx-auto p-4 lg:p-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
          <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                <span className="text-sm">{tab.label}</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    activeTab === tab.id
                      ? "bg-white/20"
                      : "bg-gray-200 dark:bg-gray-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <div className="p-6">{renderTabContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;
