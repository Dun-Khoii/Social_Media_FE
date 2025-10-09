import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Globe, Lock } from "lucide-react";
import { Post as PostType } from "../api/types";
import Header from "../components/Header";
import { searchFriends, searchGroupsQuery, searchPostQuery } from "../api";
import Avatar from "../components/Avatar";
import { motion } from "framer-motion";
import Post from "../components/Post";
import { useApp } from "../contexts/AppContext";
import Sidebar from "../components/Sidebar";
import DrawerSidebar from "../components/DrawerSidebar";
const SearchResultsPage = () => {
  const { setSelectedPost, setShowCommentPopup } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("query");
  type TabType = "all" | "posts" | "users" | "groups";
  const [activeTab, setActiveTab] = useState<TabType>("posts");
  const [isLoading, setIsLoading] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [searchResults, setSearchResults] = useState({
    posts: [],
    users: [],
    groups: [],
  });
  const handleCommentClick = (post: PostType) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
  };
  const handleMenuClick = () => {
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };
  useEffect(() => {
    if (queryFromUrl) {
      const fetchResults = async () => {
        setIsLoading(true);
        try {
          const [resPost, resUser, resGroup] = await Promise.all([
            searchPostQuery(queryFromUrl),
            searchFriends(queryFromUrl),
            searchGroupsQuery(queryFromUrl),
          ]);
          setSearchResults({
            posts: resPost.data || [],
            users: resUser.data || [],
            groups: resGroup.data || [],
          });
        } catch (error) {
          console.error("❌ Search error:", error);
          // Set empty results on error
          setSearchResults({
            posts: [],
            users: [],
            groups: [],
          });
        } finally {
          setIsLoading(false);
        }
      };
      fetchResults();
    }
  }, [queryFromUrl]);

  const tabs = [
    { id: "posts", label: "Posts", count: searchResults.posts.length },
    { id: "users", label: "People", count: searchResults.users.length },
    { id: "groups", label: "Groups", count: searchResults.groups.length },
  ];

  const renderPosts = () => {
    if (searchResults.posts.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No posts found
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Try searching with different keywords
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {searchResults.posts.map((post: any) => (
          <Post
            key={post._id}
            post={post}
            onCommentClick={() => handleCommentClick(post)}
          />
        ))}
      </div>
    );
  };

  const renderUsers = () => {
    if (isLoading) {
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse"
            >
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4"></div>
              <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          ))}
        </div>
      );
    }

    if (searchResults.users.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No people found
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Try searching with different names
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {searchResults.users.map((user: any) => (
          <motion.div
            key={user._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="text-center">
              <div className="relative inline-block mb-4">
                <Avatar src={user.avatar_url} name={user.fullName} size="lg" />
              </div>

              <Link
                to={`/profile/${user._id}`}
                className="font-bold text-gray-900 dark:text-white text-lg mb-1 hover:text-purple-500 cursor-pointer transition-colors block"
              >
                {user.fullName}
              </Link>

              <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">
                @{user.email?.split("@")[0] || user.username}
              </p>

              {user.bio && (
                <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                  {user.bio}
                </p>
              )}

              <div className="flex items-center justify-center space-x-6 mb-4">
                <div className="text-center">
                  <div className="font-bold text-gray-900 dark:text-white">
                    {user.postsCount || 0}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Posts
                  </div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-gray-900 dark:text-white">
                    {user.friendsCount || 0}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Friends
                  </div>
                </div>
              </div>

              <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                Message
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderGroups = () => {
    if (searchResults.groups.length === 0) {
      return (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">👥</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No groups found
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            Try searching with different group names
          </p>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {searchResults.groups.map((group: any) => (
          <motion.div
            key={group._id || group.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => navigate(`/group/${group._id}`)}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border cursor-pointer border-gray-200 dark:border-gray-700 overflow-hidden"
          >
            <div className="relative h-32">
              <img
                src={group.cover_url || "/asset/default-cover.jpg"}
                alt={group.name}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-3 left-3 text-white">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="font-bold text-lg">{group.name}</h3>
                  {group.privacy === "Private" ? (
                    <Lock className="w-4 h-4" />
                  ) : (
                    <Globe className="w-4 h-4" />
                  )}
                </div>
                <p className="text-sm text-white/80">
                  {group.totalMembers || 0} members •{" "}
                  {group.totalPosts || 0} posts
                </p>
              </div>
            </div>
            <div className="p-4">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                {group.description}
              </p>
              <div className="flex space-x-2">
                <button
                  onClick={() => navigate(`/group/${group._id}`)}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
                >
                  {group.isJoined ? "View Group" : "Join Group"}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "posts":
        return renderPosts();
      case "users":
        return renderUsers();
      case "groups":
        return renderGroups();
      default:
        return renderPosts();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-[#FCCBF0] to-[#FF5A57]/10 dark:from-black dark:to-gray-700 transition-colors duration-300">
      <DrawerSidebar isOpen={isDrawerOpen} onClose={handleDrawerClose} />
      {/* Header */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4">
        <div className="lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)] xl:ml-[calc(300px+1.5rem)] xl:mr-[calc(300px+1.5rem)]">
          <Header onMenuClick={handleMenuClick} />
        </div>
      </div>

      {/* Layout chính */}
      <div className="max-w-screen-2xl mx-auto pt-20 px-4 lg:px-8 relative h-full">
        <div className="grid lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr] gap-6">
          {/* Sidebar (desktop) */}
          <div className="hidden lg:block sticky top-0 h-[calc(100vh-8rem)] rounded-2xl shadow-md overflow-hidden">
            <div className="pt-2 lg:pt-4 w-full h-full">
              <Sidebar />
            </div>
          </div>

          {/* Main Content */}
          <div className="bg-transparent h-[calc(100vh-5rem)] relative">
            <div className="mx-auto p-2 lg:p-4 pb-0 lg:pb-0 h-full">
              <div className="bg-white dark:bg-gray-800 rounded-t-2xl shadow-sm border border-gray-200 dark:border-gray-700 h-full flex flex-col">
                {/* Tabs - Fixed header */}
                <div className="flex space-x-2 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto flex-shrink-0">
                  {tabs.map((tab) => (
                    <motion.button
                      key={tab.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveTab(tab.id as TabType)}
                      className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-200 text-sm ${
                        activeTab === tab.id
                          ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs ${
                          activeTab === tab.id
                            ? "bg-white/20"
                            : "bg-gray-200 dark:bg-gray-600"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </motion.button>
                  ))}
                </div>

                {/* Tab content - Scrollable */}
                <div className="p-4 lg:p-6 overflow-y-auto flex-1 scrollbar-thin">
                  {renderTabContent()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;
