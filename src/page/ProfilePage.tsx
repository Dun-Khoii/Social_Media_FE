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
import FloatingChatButton from "../components/FloatingChatButton";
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
} from "../api";
import Avatar from "../components/Avatar";
import { useAuth } from "../contexts/AuthContext";
import Post from "../components/Post";
import { useApp } from "../contexts/AppContext";

const ProfilePage = () => {
  const { setSelectedPost, setShowCommentPopup } = useApp();

  const handleCommentClick = (post: PostType) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
  };

  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("posts");

  // State for API data
  const [friends, setFriends] = useState<User[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [userPosts, setUserPosts] = useState<PostType[]>([]);
  const [userPhotos, setUserPhotos] = useState<MediaItem[]>([]);
  const [userVideos, setUserVideos] = useState<MediaItem[]>([]);
  const [mediaStats, setMediaStats] = useState<MediaStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);

  // Mock data for features not yet implemented in API
  const suggestedFriends = [] as any[];
  const joinedGroups = [] as any[];
  const groups = [] as any[];
  const tabs = [
    { id: "posts", label: "Posts", icon: MessageCircle },
    { id: "photos", label: "Photos", icon: Image },
    { id: "videos", label: "Videos", icon: Video },
    { id: "friends", label: "Friends", icon: Users },
    { id: "invites", label: "Invites", icon: UserPlus },
    { id: "groups", label: "Groups", icon: Users },
  ];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Administrator":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "Moderator":
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "photos":
        return (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {loading ? (
              <div className="col-span-full flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
              </div>
            ) : userPhotos.length > 0 ? (
              userPhotos.map((photo) => (
                <motion.div
                  key={photo._id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group cursor-pointer"
                >
                  <div className="relative rounded-xl overflow-hidden bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200">
                    <img
                      src={photo.url}
                      alt={`Photo from ${photo.post.user.fullName}`}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200"></div>
                    <div className="p-3">
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-1 mb-2">
                        {photo.post.content || "Photo"}
                      </h4>
                      <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <span>
                          {new Date(photo.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
                No photos yet
              </div>
            )}
          </div>
        );

      case "videos":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {userVideos.map((video) => (
              <motion.div
                key={video._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="group cursor-pointer"
              >
                <div className="relative rounded-xl overflow-hidden mb-3">
                  <img
                    src={video.url}
                    alt={video.post.content}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Play className="w-6 h-6 text-gray-800 ml-1" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs font-medium">
                    {/* {video.duration} */}
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 group-hover:text-purple-500 transition-colors">
                    {/* {video.title} */}
                  </h4>
                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center space-x-1">
                        <Eye className="w-3 h-3" />
                        {/* <span>{video.views.toLocaleString()}</span> */}
                      </span>
                      <span className="flex items-center space-x-1">
                        <Heart className="w-3 h-3" />
                        {/* <span>{video.likes}</span> */}
                      </span>
                    </div>
                    {/* <span>{video.uploadTime}</span> */}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        );

      case "friends":
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {loading ? (
              <div className="col-span-full flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
              </div>
            ) : friends.length > 0 ? (
              friends.map((friend: User) => {
                return (
                  <div
                    key={friend._id}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <Avatar
                          src={friend.avatar_url}
                          name={friend.fullName}
                          size="md"
                        />
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                          {friend.fullName}
                        </h4>
                        {/* <p className="text-xs text-gray-500 dark:text-gray-400">
                          {friend.email}
                        </p> */}
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 hover:scale-105">
                        <Send className="w-4 h-4" />
                      </button>
                      <button className="p-2 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors">
                        <UserMinus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
                No friends yet
              </div>
            )}
          </div>
        );

      case "invites":
        return (
          <div className="space-y-4">
            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
              </div>
            ) : friendRequests.length > 0 ? (
              friendRequests.map((invite) => (
                <div
                  key={invite.id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl"
                >
                  <div className="flex items-center space-x-3">
                    <Avatar
                      src={invite.requester?.avatar_url}
                      name={invite.requester?.fullName || "User"}
                      size="md"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {invite.requester?.fullName || "Unknown User"}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(invite.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-1">
                      <Check className="w-4 h-4" />
                      <span>Accept</span>
                    </button>
                    <button className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors flex items-center space-x-1">
                      <X className="w-4 h-4" />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No friend requests
              </div>
            )}
          </div>
        );

      case "groups":
        return (
          <div className="space-y-4">
            {groups.map((group) => (
              <div
                key={group.id}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar
                      src={group.cover_url}
                      name={group.name}
                      size="md"
                      className="rounded-xl"
                    />
                    {group.isPrivate && (
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">🔒</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                      {group.name}
                    </h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                      <span>{group.members.toLocaleString()} members</span>
                      <span>•</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${
                          group.role === "Administrator"
                            ? "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400"
                            : group.role === "Moderator"
                            ? "bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                            : "bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300"
                        }`}
                      >
                        {getRoleIcon(group.role)}
                        <span>{group.role}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>Access</span>
                  </button>
                  <button className="p-2 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
              </div>
            ) : userPosts.length > 0 ? (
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
              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No posts yet
              </div>
            )}
          </div>
        );
    }
  };

  const userInfo = {
    name: user?.fullName || "User Name",
    email: user?.email || "email@example.com",
    username: user?.email?.split("@")[0] || "username",
    bio: "Software Developer passionate about creating amazing user experiences",
    location: "San Francisco, CA",
    website: "https://example.com",
    joinDate: "Joined December 2020",
    posts: userPosts.length,
    followers: 1250, // TODO: Implement followers API
    following: 890, // TODO: Implement following API
  };

  // Fetch data from APIs
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        if (!user?._id) return;

        // Fetch friends list
        const friendsResponse = await getFriendsList();
        if (friendsResponse.status === 200) {
          setFriends(friendsResponse.data);
        }

        // Fetch friend requests
        const requestsResponse = await getIncomingFriendRequests();
        if (requestsResponse.status === 200) {
          setFriendRequests(requestsResponse.data);
        }

        // Fetch user posts
        const postsResponse = await getUserPosts();
        if (postsResponse.status === 200) {
          setUserPosts(postsResponse.data);
        }

        // Fetch user images
        const imagesResponse = await getUserImages(user._id);
        console.log("Images Response:", imagesResponse);
        if (imagesResponse.data.success) {
          setUserPhotos(imagesResponse.data.data);
        }

        // Fetch user videos
        const videosResponse = await getUserVideos(user._id);
        if (videosResponse.data.success) {
          setUserVideos(videosResponse.data.data);
        }

        // Fetch media stats for sidebar
        const statsResponse = await getUserMediaStats(user._id);
        if (statsResponse.data.success) {
          setMediaStats(statsResponse.data.data);
        }
      } catch (error) {
        console.error("Error fetching profile data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchData();
    }
  }, [user]);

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

                  {/* Location and Website */}
                  <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span>{userInfo.location}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <LinkIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                      <a
                        href={userInfo.website}
                        className="text-purple-500 hover:text-purple-600 transition-colors truncate max-w-32 sm:max-w-none"
                      >
                        {userInfo.website}
                      </a>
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
                    onClick={() => setActiveTab(tab.id)}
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
                  </motion.button>
                ))}
              </div>

              <div className="p-4 sm:p-6">{renderTabContent()}</div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Enhanced with new content */}
        <div className="w-full lg:w-80 order-2 space-y-6">
          {/* Recent Photos & Videos */}
          {/* <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">
                Recent Photos & Videos
              </h3>
              <button className="text-purple-500 hover:text-purple-600 text-sm font-medium flex items-center space-x-1">
                <span>View All</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {recentMedia.slice(0, 6).map((media) => (
                <div
                  key={media.id}
                  className="relative group cursor-pointer rounded-lg overflow-hidden"
                >
                  <img
                    src={media.url}
                    alt={media.title}
                    className="w-full h-20 object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  {media.type === "video" && (
                    <>
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
                        <div className="w-6 h-6 bg-white/90 rounded-full flex items-center justify-center">
                          <Play className="w-3 h-3 text-gray-800 ml-0.5" />
                        </div>
                      </div>
                      {media.duration && (
                        <div className="absolute bottom-1 right-1 bg-black/80 text-white px-1 py-0.5 rounded text-xs">
                          {media.duration}
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </div> */}
          {/* Suggested Friends */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">
                Friend Suggestions
              </h3>
              <button className="text-purple-500 hover:text-purple-600 text-sm font-medium">
                View All
              </button>
            </div>
            <div className="space-y-3">
              {suggestedFriends.map((friend) => (
                <div
                  key={friend.id}
                  className="flex items-center justify-between"
                >
                  <div className="flex items-center space-x-3">
                    <img
                      src={friend.avatar}
                      alt={friend.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                        {friend.name}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {friend.title}
                      </p>
                    </div>
                  </div>
                  <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1.5 rounded-lg text-xs font-medium hover:shadow-lg transition-all duration-200 hover:scale-105">
                    Add Friend
                  </button>
                </div>
              ))}
            </div>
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
                  <div
                    className={`w-2 h-2 rounded-full ${
                      group.isActive
                        ? "bg-green-500"
                        : "bg-gray-300 dark:bg-gray-600"
                    }`}
                  ></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating Chat Button */}
      <FloatingChatButton />
    </div>
  );
};

export default ProfilePage;
