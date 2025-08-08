import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Link as LinkIcon,
  MoreHorizontal,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  UserPlus,
  UserMinus,
  Send,
  Flag,
  Blocks as Block,
  Settings,
} from "lucide-react";
import { motion } from "framer-motion";
import Header from "./Header";
import { useTheme } from "../contexts/ThemeContext";
import Avatar from "./Avatar";

const OtherUserProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const userId = "sarahchen";
  const isFollowing = false;
  type TabType = "posts" | "photos";
  const [activeTab, setActiveTab] = useState<TabType>("posts");

  // này là dữ liệu cứng của phần profile người khác khi nhấn vào, sẽ được thay thế bằng API call sau này, những chỗ có biến này sẽ được thay thế bằng dữ liệu thật
  const getUserData = (userId: string) => {
    const users: { [key: string]: any } = {
      sarahchen: {
        name: "Sarah Chen",
        username: "@sarahchen",
        email: "sarah@example.com",
        bio: "UX Designer passionate about creating meaningful user experiences. Always learning, always growing. 🎨✨",
        location: "San Francisco, CA",
        joinDate: "Joined March 2023",
        followers: 1250,
        following: 890,
        posts: 89,
        isVerified: true,
        coverImage:
          "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200",
      },
      mikerodriguez: {
        name: "Mike Rodriguez",
        username: "@mikedev",
        email: "mike@example.com",
        bio: "Frontend Developer | React enthusiast | Coffee lover ☕ Building amazing web experiences one component at a time.",
        location: "Austin, TX",
        joinDate: "Joined January 2023",
        followers: 890,
        following: 567,
        posts: 124,
        isVerified: false,
        coverImage:
          "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=1200",
      },
      emilydavis: {
        name: "Emily Davis",
        username: "@emilydesigns",
        email: "emily@example.com",
        bio: "Brand Designer | Visual storyteller | Creative director 🎭 Helping brands tell their stories through design.",
        location: "New York, NY",

        joinDate: "Joined February 2023",
        followers: 2100,
        following: 1200,
        posts: 156,
        isVerified: true,
        coverImage:
          "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=1200",
      },
    };

    return users[userId || ""] || users["sarahchen"];
  };

  const userInfo = getUserData(userId || "");
  // dữ liệu cứng
  const userPosts = [
    {
      id: 1,
      content:
        "Just wrapped up an amazing user research session! The insights we gathered will definitely shape our next design iteration. Love seeing how users interact with our prototypes! 🎨",
      image:
        "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=600",
      time: "2 hours ago",
      likes: 156,
      comments: 23,
      shares: 12,
    },
    {
      id: 2,
      content:
        "Sharing some thoughts on the importance of accessibility in design. It's not just about compliance - it's about creating inclusive experiences for everyone. 🌟",
      time: "1 day ago",
      likes: 89,
      comments: 15,
      shares: 8,
    },
    {
      id: 3,
      content:
        "Working on a new design system for our team. The component library is coming together nicely! Can't wait to see how it improves our workflow. 🚀",
      image:
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=600",
      time: "3 days ago",
      likes: 234,
      comments: 45,
      shares: 28,
    },
    {
      id: 4,
      content:
        "Coffee shop design session today! Sometimes the best ideas come when you're away from your usual workspace. ☕",
      time: "1 week ago",
      likes: 67,
      comments: 12,
      shares: 5,
    },
  ];
  // dữ liệu cứng
  const userPhotos = [
    {
      id: 1,
      url: "https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400",
      title: "Design Workshop",
    },
    {
      id: 2,
      url: "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400",
      title: "Team Meeting",
    },
    {
      id: 3,
      url: "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=400",
      title: "Project Showcase",
    },
    {
      id: 4,
      url: "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=400",
      title: "Design Process",
    },
  ];
  // biến này để chuyển đổi 2 tab khi có dữ liệu thật
  const tabs = [
    { id: "posts", label: "Posts", icon: MessageCircle },
    { id: "photos", label: "Photos", icon: Eye },
  ];

  const handleFollow = () => {
    // UI của nút follow khi đã follow và chưa follow, dự kiến sẽ có popup hiện ra khi nhấn vào nút follow
  };

  const handleMessage = () => {
    // UI của nút nhắn khi đã nhắn và chưa nhắn, hoặc nhấn vào sẽ hiện popup nhắn tin
  };
  // phần này là để render nội dung của từng tab
  const renderTabContent = () => {
    switch (activeTab) {
      case "photos":
        // phần FE của Photos
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {userPhotos.map((photo) => (
              <div key={photo.id} className="group cursor-pointer">
                <div className="relative rounded-xl overflow-hidden bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200">
                  <img
                    src={photo.url}
                    alt={photo.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200"></div>
                  <div className="p-3">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-1">
                      {photo.title}
                    </h4>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      // phần FE của Post mặc định sẽ hiện trước khi vào profile
      default:
        return (
          <div className="space-y-6">
            {userPosts.map((post) => (
              <div
                key={post.id}
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
              >
                {/* Post Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <img
                      src="./asset/image.png"
                      className="w-10 h-10 rounded-full"
                    />
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {userInfo.name}
                        </h3>
                        {userInfo.isVerified && (
                          <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs">✓</span>
                          </div>
                        )}
                      </div>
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
                  <div className="mb-4 rounded-xl overflow-hidden">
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
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <Header />

      <div className="max-w-4xl mx-auto p-4 lg:p-6 pt-20 sm:pt-18">
        {/* Back Button */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back</span>
          </button>
        </div>

        {/* Profile Header */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
          {/* Cover Photo */}
          <div className="relative h-48 md:h-64">
            <img
              src={userInfo.coverImage}
              alt="Cover"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          </div>

          {/* Profile Info */}
          <div className="relative px-6 pb-6">
            {/* Avatar */}
            <div className="flex justify-center -mt-16 mb-4">
              <div className="relative">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-white dark:bg-gray-800 rounded-2xl p-1 shadow-xl border-4 border-white dark:border-gray-800">
                  <Avatar
                    src="./asset/image.png"
                    name={userInfo.name}
                    size="xl"
                    className="w-full h-full rounded-xl"
                  />
                </div>
                {userInfo.isVerified && (
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center border-4 border-white dark:border-gray-800">
                    <span className="text-white text-sm">✓</span>
                  </div>
                )}
              </div>
            </div>

            {/* User Info */}
            <div className="text-center mb-6">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white font-poppins mb-2">
                {userInfo.name}
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mb-3">
                {userInfo.username}
              </p>
              <p className="text-gray-600 dark:text-gray-300 mb-4 max-w-md mx-auto leading-relaxed">
                {userInfo.bio}
              </p>

              {/* Location and Website */}
              {/* <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{userInfo.location}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <LinkIcon className="w-4 h-4" />
                  <a
                    href={userInfo.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-500 hover:text-purple-600 transition-colors"
                  >
                    {userInfo.website}
                  </a>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{userInfo.joinDate}</span>
                </div>
              </div> */}
            </div>

            {/* Stats */}
            <div className="flex items-center justify-center space-x-8 mb-6">
              <div className="text-center">
                <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                  {userInfo.posts}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Posts
                </div>
              </div>
              <div className="text-center">
                <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                  {userInfo.followers.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Followers
                </div>
              </div>
              <div className="text-center">
                <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                  {userInfo.following.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Following
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleFollow}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 ${
                  isFollowing
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
                }`}
              >
                {isFollowing ? (
                  <UserMinus className="w-4 h-4" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>{isFollowing ? "Unfollow" : "Follow"}</span>
              </button>
              <button
                onClick={handleMessage}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Message</span>
              </button>
              <div className="relative">
                <button className="p-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs này là UI tổng cho phần nội dung chính, sẽ có 2 tab là Posts và Photos */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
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
    </div>
  );
};

export default OtherUserProfilePage;
