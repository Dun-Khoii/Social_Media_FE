import { motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { searchFriends, searchGroupsQuery, searchPostQuery } from "../api";
import { Post as PostType } from "../api/types";
import Avatar from "../components/Avatar";
import DrawerSidebar from "../components/DrawerSidebar";
import GroupCard from "../components/Group/GroupCardGrid";
import Header from "../components/Header";
import Post from "../components/Post";
import Sidebar from "../components/Sidebar";
import { useApp } from "../contexts/AppContext";
import { useSearchInfinite } from "../hooks/useSearchInfinite";

type TabType = "posts" | "users" | "groups";

const SearchResultsPage = () => {
  const { setSelectedPost, setShowCommentPopup } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("query") || "";
  const [activeTab, setActiveTab] = useState<TabType>("posts");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleCommentClick = (post: PostType) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
  };

  const handleMenuClick = () => setIsDrawerOpen(true);
  const handleDrawerClose = () => setIsDrawerOpen(false);

  // === INFINITE SEARCH HOOKS ===
  const {
    data: posts,
    search: searchPosts,
    loading: loadingPosts,
    loadMore: loadMorePosts,
    hasMore: hasMorePosts,
  } = useSearchInfinite({
    searchFunction: async ({ query, page, limit }) => {
      const res = await searchPostQuery(query, page, limit);
      return { items: res.data.data || [], total: res.data.total || 0, page, limit };
    },
    limit: 10,
    initialQuery: queryFromUrl,
  });

  const {
    data: users,
    search: searchUsers,
    loading: loadingUsers,
    loadMore: loadMoreUsers,
    hasMore: hasMoreUsers,
  } = useSearchInfinite({
    searchFunction: async ({ query, page, limit }) => {
      const res = await searchFriends(query, page, limit);
      return { items: res.data.data || [], total: res.data.total || 0, page, limit };
    },
    limit: 15,
    initialQuery: queryFromUrl,
  });

  const {
    data: groups,
    search: searchGroups,
    loading: loadingGroups,
    loadMore: loadMoreGroups,
    hasMore: hasMoreGroups,
  } = useSearchInfinite({
    searchFunction: async ({ query, page, limit }) => {
      const res = await searchGroupsQuery(query, page, limit);
      return { items: res.data.data || [], total: res.data.total || 0, page, limit };
    },
    limit: 12,
    initialQuery: queryFromUrl,
  });

  // === INFINITE SCROLL OBSERVER ===
  const observer = useRef<IntersectionObserver | null>(null);

  const lastItemRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      const loading = activeTab === "posts" ? loadingPosts : activeTab === "users" ? loadingUsers : loadingGroups;
      const hasMore = activeTab === "posts" ? hasMorePosts : activeTab === "users" ? hasMoreUsers : hasMoreGroups;
      const loadMore = activeTab === "posts" ? loadMorePosts : activeTab === "users" ? loadMoreUsers : loadMoreGroups;

      if (loading || !hasMore) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      });

      observer.current.observe(node);
    },
    [
      activeTab,
      loadingPosts,
      loadingUsers,
      loadingGroups,
      hasMorePosts,
      hasMoreUsers,
      hasMoreGroups,
      loadMorePosts,
      loadMoreUsers,
      loadMoreGroups,
    ]
  );

  // Thêm cleanup trong useEffect
  useEffect(() => {
    return () => {
      if (observer.current) {
        observer.current.disconnect();
      }
    };
  }, []);

  useEffect(() => {
    // Scroll to top when tab changes
    document.querySelector(".overflow-y-auto")?.scrollTo(0, 0);
  }, [activeTab]);

  // === CHỈ TÌM KHI queryFromUrl THAY ĐỔI ===
  useEffect(() => {
    if (!queryFromUrl) return;

    const searchAll = () => {
      searchPosts(queryFromUrl);
      searchUsers(queryFromUrl);
      searchGroups(queryFromUrl);
    };

    searchAll();
  }, [queryFromUrl]);

  // === TABS ===
  const tabs = [
    { id: "posts", label: "Posts", count: posts.length },
    { id: "users", label: "People", count: users.length },
    { id: "groups", label: "Groups", count: groups.length },
  ] as const;

  // === RENDER HELPERS ===
  const renderEmpty = (title: string, subtitle: string) => (
    <div className="text-center py-12">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{title}</h3>
      <p className="text-gray-500 dark:text-gray-400">{subtitle}</p>
    </div>
  );

  const renderPosts = () => {
    if (loadingPosts && posts.length === 0) {
      return <div className="text-center py-12">Searching...</div>;
    }
    if (posts.length === 0 && !loadingPosts) {
      return renderEmpty("No posts found", "Try different keywords");
    }
    return (
      <div className="space-y-6">
        {posts.map((post, i) => (
          <div key={post._id} ref={i === posts.length - 1 ? lastItemRef : null}>
            <Post post={post} onCommentClick={() => handleCommentClick(post)} />
          </div>
        ))}
        {loadingPosts && <div className="py-4 text-center text-sm">Loading more...</div>}
      </div>
    );
  };

  const renderUsers = () => {
    if (users.length === 0 && !loadingUsers) return renderEmpty("No people found", "Try different names");
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {users.map((user, i) => (
          <motion.div
            key={user._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            ref={i === users.length - 1 ? lastItemRef : null}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="text-center">
              <div className="relative inline-block mb-4">
                <Avatar src={user.avatar_url} name={user.fullName} size="lg" />
              </div>
              <Link to={`/profile/${user._id}`} className="font-bold text-lg hover:text-purple-500 block">
                {user.fullName}
              </Link>
              <p className="text-sm text-gray-500">@{user.username || user.email?.split("@")[0]}</p>
              {user.bio && <p className="text-sm text-gray-600 line-clamp-2 mt-2">{user.bio}</p>}
              <div className="flex justify-center gap-6 mt-4 text-sm">
                <div>
                  <strong>{user.postsCount || 0}</strong> Posts
                </div>
                <div>
                  <strong>{user.friendsCount || 0}</strong> Friends
                </div>
              </div>
            </div>
          </motion.div>
        ))}
        {loadingUsers && <div className="col-span-full text-center py-4 text-sm">Loading...</div>}
      </div>
    );
  };

  const renderGroups = () => {
    if (groups.length === 0 && !loadingGroups) return renderEmpty("No groups found", "Try different names");
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {groups.map((group, i) => {
          const data = {
            id: group._id,
            name: group.name,
            description: group.description || "",
            members: group.totalMembers || 0,
            posts: group.totalPosts || 0,
            role: group.role || "member",
            isPrivate: group.privacy === "Private",
            coverImage: group.cover_url || "/asset/default-cover.jpg",
            lastActivity: group.lastActivity || new Date().toISOString(),
            unreadPosts: 0,
            isJoined: group.isJoined || false,
          };
          return (
            <div key={group._id} ref={i === groups.length - 1 ? lastItemRef : null}>
              <GroupCard group={data} onClick={() => navigate(`/group/${group._id}`)} getRoleIcon={() => null} />
            </div>
          );
        })}
        {loadingGroups && <div className="col-span-full text-center py-4 text-sm">Loading...</div>}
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
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-[#FCCBF0] to-[#FF5A57]/10 dark:from-black dark:to-gray-700">
      <DrawerSidebar isOpen={isDrawerOpen} onClose={handleDrawerClose} />

      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4">
        <div className="lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)]">
          <Header onMenuClick={handleMenuClick} />
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto pt-20 px-4 lg:px-8">
        <div className="grid lg:grid-cols-[280px_1fr] xl:grid-cols-[300px_1fr] gap-6">
          <div className="hidden lg:block sticky top-20 h-[calc(100vh-6rem)]">
            <Sidebar />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 h-[calc(100vh-6rem)] flex flex-col">
            <div className="flex space-x-2 p-4 border-b overflow-x-auto">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium ${
                    activeTab === tab.id
                      ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white"
                      : "text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  {tab.label}
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      activeTab === tab.id ? "bg-white/20" : "bg-gray-200"
                    }`}
                  >
                    {tab.count}
                  </span>
                </motion.button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-4 lg:p-6 scrollbar-thin">{renderTabContent()}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;
