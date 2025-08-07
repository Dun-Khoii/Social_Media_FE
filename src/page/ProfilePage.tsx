import React, { useState, useEffect } from "react";
import {
  Edit3,
  MapPin,
  Calendar,
  Link as LinkIcon,
  MoreHorizontal,
  Heart,
  MessageCircle,
  Share2,
  Image,
  Video,
  Camera,
  Settings,
  Users,
  UserPlus,
  UserMinus,
  Send,
  Check,
  X,
  LogOut,
  Eye,
  Play,
  Crown,
  Shield,
} from "lucide-react";
import { motion } from "framer-motion";
import Header from "../components/Header";
import ProfileHeader from "../components/Profile/ProfileHeader";
import ProfileTabs from "../components/Profile/ProfileTabs";
import TabContent from "../components/Profile/TabContent";
import ProfileSidebar from "../components/Profile/ProfileSidebar";
import { useProfileData } from "../hooks/useProfileData";
import FloatingChatButton from "../components/FloatingChatButton";
import SettingsPopup from "../components/SettingsPopup";
import {
  Friendship,
  getFriendsList,
  getIncomingFriendRequests,
  getAllPosts,
  Post as PostType,
  getPostById,
  getUserPosts,
  User,
  getUserImages,
  getUserVideos,
  getUserMediaStats,
  MediaItem,
  MediaStatsResponse,
  getUnfriendedUsers,
  respondFriendRequest,
  RespondFriendRequestData,
} from "../api";
import Avatar from "../components/Avatar";
import Post from "../components/Post";
import { formatDate } from "../utils/ConvertDate";
import CommentPopup from "../components/CommentPopup";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";
import Suggestions from "../components/Suggestions";

const ProfilePage = () => {
  const { setSelectedPost, setShowCommentPopup } = useApp();

  const handleCommentClick = (post: PostType) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
  };

  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("posts");
  const [showSettings, setShowSettings] = useState(false);

  // State for API data
  const [friends, setFriends] = useState<User[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [userPosts, setUserPosts] = useState<PostType[]>([]);
  const [userPhotos, setUserPhotos] = useState<MediaItem[]>([]);
  const [userVideos, setUserVideos] = useState<MediaItem[]>([]);
  const [userGroups, setUserGroups] = useState<any[]>([]);
  const [mediaStats, setMediaStats] = useState<MediaStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Loading states for each tab
  const [tabLoading, setTabLoading] = useState<{ [key: string]: boolean }>({
    posts: false,
    photos: false,
    videos: false,
    friends: false,
    invites: false,
    groups: false,
  });

  // Track which tabs have been loaded
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set(["posts"]));

  // Mock data for features not yet implemented in API
  const joinedGroups = [] as any[];
  const groups = [] as any[];

  // Function to load data for specific tab
  const loadTabData = async (tabId: string) => {
    if (loadedTabs.has(tabId) || !user?._id) return;

    setTabLoading((prev) => ({ ...prev, [tabId]: true }));

    try {
      switch (tabId) {
        case "friends":
          const friendsResponse = await getFriendsList();
          if (friendsResponse.status === 200) {
            setFriends(friendsResponse.data);
          }
          break;

        case "invites":
          const requestsResponse = await getIncomingFriendRequests();
          if (requestsResponse.status === 200) {
            setFriendRequests(requestsResponse.data);
          }
          break;

        case "photos":
          const imagesResponse = await getUserImages(user._id);
          if (imagesResponse.data.success) {
            setUserPhotos(imagesResponse.data.data);
          }
          break;

        case "videos":
          const videosResponse = await getUserVideos(user._id);
          if (videosResponse.data.success) {
            setUserVideos(videosResponse.data.data);
          }
          break;
      }

      setLoadedTabs((prev) => new Set([...prev, tabId]));
    } catch (error) {
      console.error(`Error loading ${tabId} data:`, error);
    } finally {
      setTabLoading((prev) => ({ ...prev, [tabId]: false }));
    }
  };

  // Handle tab change
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    loadTabData(tabId);
  };
  
  const tabs = [
    { id: "posts", label: "Posts", icon: MessageCircle },
    { id: "photos", label: "Photos", icon: Image },
    { id: "videos", label: "Videos", icon: Video },
    { id: "friends", label: "Friends", icon: Users },
    { id: "invites", label: "Invites", icon: UserPlus },
    { id: "groups", label: "Groups", icon: Users },
  ];

  const [suggestions, setSuggestions] = useState([] as any[]);

  const respondToFriendRequest = async (
    userId: string,
    action: "accept" | "decline"
  ) => {
    // Call API to accept friend request
    await respondFriendRequest(userId, { action });
    // Update local state
    setFriendRequests((prev) =>
      prev.filter((request) => request.user_id_1 !== userId)
    );
  };

  const renderTabContent = () => {
    const isTabLoading = tabLoading[activeTab] || false;

    switch (activeTab) {
      case "photos":
        return <TabPhotos loading={isTabLoading} userPhotos={userPhotos} />;
      case "videos":
        return <TabVideos loading={isTabLoading} userVideos={userVideos} />;
      case "friends":
        return <TabFriends loading={isTabLoading} friends={friends} />;
      case "invites":
        return (
          <TabInvites
            loading={isTabLoading}
            friendRequests={friendRequests}
            respondToFriendRequest={respondToFriendRequest}
          />
        );
      case "groups":
        return <TabGroups loading={isTabLoading} groups={groups} />;

      default:
        if (isTabLoading) {
          return (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
            </div>
          );
        }
        return (
          <div className="space-y-6">
            {userPosts && userPosts.length > 0 ? (
              userPosts.map((post: PostType) => (
                <Post
                  key={post._id}
                  post={post}
                  onCommentClick={() => {
                    handleCommentClick(post);
                  }}
                />
              ))
            ) : (
              <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                <div className="mb-4">
                  <MessageCircle className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                <p className="text-sm">Start sharing your thoughts and experiences!</p>
              </div>
            )}
          </div>
        );
    }
  };

  const userInfo = {
    name: user?.fullName || "User Name",
    email: user?.email || "email@example.com",
    username: user?.username || user?.email?.split("@")[0] || "username",
    bio: user?.bio || "Software Developer passionate about creating amazing user experiences",
    location: user?.location || "San Francisco, CA",
    joinDate: "Joined December 2020",
    posts: userPosts.length,
    followers: 1250, // TODO: Implement followers API
    following: 890, // TODO: Implement following API
  };

  // Fetch data from APIs
  useEffect(() => {
    const fetchInitialData = async () => {
      if (!user?._id) return;

      try {
        setLoading(true);

        // Only fetch posts data initially (default tab)
        try {
          const postsResponse = await getUserPosts();
          if (postsResponse.status === 200) {
            setUserPosts(postsResponse.data);
          }
        } catch (error) {
          console.warn("Error fetching posts:", error);
          setUserPosts([]);
        }

        // Fetch media stats for sidebar (always needed)
        try {
          const statsResponse = await getUserMediaStats(user._id);
          if (statsResponse.data.success) {
            setMediaStats(statsResponse.data.data);
          }
        } catch (error) {
          console.warn("Error fetching media stats:", error);
        }

        // Fetch suggestions for sidebar (always needed)
        try {
          const suggestionsResponse = await getUnfriendedUsers();
          if (suggestionsResponse.status === 200) {
            setSuggestions(suggestionsResponse.data);
          }
        } catch (error) {
          console.warn("Error fetching suggestions:", error);
          setSuggestions([]);
        }

        setLoadedTabs((prev) => new Set([...prev, "posts"]));
      } catch (error) {
        console.error("Error fetching initial profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchInitialData();
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <Header />
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-7 p-4 lg:p-12 pt-20 sm:pt-18">
          <div className="flex-1 order-1">
            <div className="space-y-6">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <Header />

      {/* Main Content with proper top spacing */}
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-7 p-4 lg:p-12 pt-20 sm:pt-18">
        {/* Main Content */}
        <div className="flex-1 order-1">
          <div className="space-y-6">
            {/* Profile Header */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Cover Photo with Blur Overlay */}
              <div className="relative h-48 md:h-64 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 overflow-hidden">
                {/* Blur overlay to reduce confusion */}
                <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]"></div>
                <div className="absolute inset-0">
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                    <div className="w-32 h-32 md:w-40 md:h-40 border-4 border-white/30 rounded-full opacity-80 animate-pulse"></div>
                    <div className="absolute inset-2 w-28 h-28 md:w-36 md:h-36 border-4 border-white/20 rounded-full opacity-60 animate-pulse delay-300"></div>
                  </div>
                  <div className="absolute top-4 right-4 w-2 h-2 bg-white/40 rounded-full animate-pulse"></div>
                  <div className="absolute bottom-4 left-4 w-2 h-2 bg-white/40 rounded-full animate-pulse delay-1000"></div>
                </div>
                <button className="absolute top-4 right-4 p-2 bg-black/20 text-white rounded-lg hover:bg-black/40 transition-colors">
                  <Camera className="w-5 h-5" />
                </button>
              </div>

              {/* Profile Info */}
              <div className="relative px-4 sm:px-6 pb-6">
                {/* Avatar - Separated from background with better mobile spacing */}
                <div className="flex justify-center -mt-12 sm:-mt-16 mb-4">
                  <div className="relative">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32 bg-white dark:bg-gray-800 rounded-2xl p-1 shadow-xl border-4 border-white dark:border-gray-800">
                      <Avatar
                        src={user?.avatar_url}
                        name={user?.fullName}
                        size="xl"
                        className="w-full h-full rounded-xl"
                      />
                    </div>
                    <button className="absolute bottom-0 right-0 p-1.5 sm:p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                      <Camera className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                </div>

                {/* User Info */}
                <div className="text-center mb-6">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white font-poppins">
                      {userInfo.name}
                    </h1>
                    <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs">✓</span>
                    </div>
                  </div>
                  {/* Reduced font size for username */}
                  <p className="text-gray-500 dark:text-gray-400 mb-2 text-sm">
                    {userInfo.username}
                  </p>
                  <p className="text-gray-600 dark:text-gray-300 mb-3 text-sm sm:text-base">
                    {userInfo.email}
                  </p>

                  {/* Increased padding for bio description */}
                  <div className="px-4 sm:px-8 mb-4">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed max-w-md mx-auto">
                      {userInfo.bio}
                    </p>
                  </div>

                  {/* Location and Join Date */}
                  <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>{userInfo.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>{userInfo.joinDate}</span>
                    </div>
                  </div>
                </div>

                {/* Stats */}
                <div className="flex items-center justify-center space-x-6 sm:space-x-8 mb-6">
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                      {userInfo.posts}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      Posts
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                      {userInfo.followers.toLocaleString()}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      Followers
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                      {userInfo.following.toLocaleString()}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      Following
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm sm:text-base">
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                  <button 
                    onClick={() => setShowSettings(true)}
                    className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              {/* Mobile: Horizontal Scroll Tabs */}
              <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                {tabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="text-xs sm:text-sm">{tab.label}</span>
                    {tabLoading[tab.id] && (
                      <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"></div>
                    )}
                  </motion.button>
                ))}
              </div>

              <div className="p-4 sm:p-6">{renderTabContent()}</div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Enhanced with new content */}
        <div className="w-full lg:w-80 order-2 space-y-6">
          {/* Suggested Friends */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <Suggestions suggestions={suggestions} />
          </div>

          {/* Joined Groups */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">
                Joined Groups
              </h3>
              <button className="text-purple-500 hover:text-purple-600 text-sm font-medium">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {joinedGroups.map((group) => (
                <div
                  key={group.id}
                  className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={group.avatar}
                      alt={group.name}
                      className="w-10 h-10 rounded-lg object-cover"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {group.name}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {group.members.toLocaleString()} members
                      </p>
                    </div>
                  </div>
                </div>
              ))}

                {/* Stats */}
                <div className="flex items-center justify-center space-x-6 sm:space-x-8 mb-6">
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                      {userInfo.posts}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      Posts
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                      {userInfo.followers.toLocaleString()}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      Followers
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                      {userInfo.following.toLocaleString()}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                      Following
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm sm:text-base">
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Profile</span>
                  </button>
                  <button className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base">
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
              {/* Mobile: Horizontal Scroll Tabs */}
              <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                {tabs.map((tab) => (
                  <motion.button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                      activeTab === tab.id
                        ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span className="text-xs sm:text-sm">{tab.label}</span>
                    {tabLoading[tab.id] && (
                      <div className="w-3 h-3 border border-current border-t-transparent rounded-full animate-spin"></div>
                    )}
                  </motion.button>
                ))}
              </div>

              <div className="p-4 sm:p-6">{renderTabContent()}</div>
            </div>
          </div>
        </div>

      {/* Settings Popup */}
      <SettingsPopup 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)} 
      />

      {/* Floating Chat Button */}
      <FloatingChatButton />
    </div>
  );
};

export default ProfilePage;