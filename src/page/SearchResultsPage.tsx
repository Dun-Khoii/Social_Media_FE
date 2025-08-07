import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  Users,
  MessageCircle,
  Heart,
  Share2,
  Eye,
  Globe,
  Lock,
} from "lucide-react";
import Header from "../components/Header";
import { searchFriends, searchPostQuery } from "../api";
import Avatar from "../components/Avatar";
import { motion } from "framer-motion";
import Post from "../components/Post";
console.log("SearchResultsPage loaded");
const SearchResultsPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get("query");
  const [query, setQuery] = useState(queryFromUrl || "");
  type TabType = "all" | "posts" | "users" | "groups";
  const [activeTab, setActiveTab] = useState<TabType>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState({
    posts: [],
    users: [],
    groups: [],
  });

  useEffect(() => {
    setQuery(queryFromUrl || "");
    if (queryFromUrl) {
      console.log("Search query:", queryFromUrl);
      const fetchResults = async () => {
        setIsLoading(true);
        try {
          const [resPost, resUser] = await Promise.all([
            searchPostQuery(queryFromUrl),
            searchFriends(queryFromUrl),
          ]);
          setSearchResults({
            posts: resPost.data || [],
            users: resUser.data || [],
            groups: [],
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

  console.log("Search Results:", searchResults);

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

  const renderPosts = () => {
    if (searchResults.posts.length === 0) {
      return (
        <div className='text-center py-12'>
          <div className='text-6xl mb-4'>📝</div>
          <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-2'>
            No posts found
          </h3>
          <p className='text-gray-500 dark:text-gray-400'>
            Try searching with different keywords
          </p>
        </div>
      );
    }

    return (
      <div className='space-y-6'>
        {searchResults.posts.map((post) => (
          // <motion.div
          //   key={post._id || post.id}
          //   initial={{ opacity: 0, y: 20 }}
          //   animate={{ opacity: 1, y: 0 }}
          //   className='bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700'
          // >
          //   {/* Post Header */}
          //   <div className='flex items-center justify-between mb-4'>
          //     <div className='flex items-center space-x-3'>
          //       <Avatar
          //         src={post.author?.avatar_url}
          //         name={post.author?.fullName}
          //         size='md'
          //       />
          //       <div>
          //         <Link
          //           to={`/profile/${post.author?._id}`}
          //           className='font-semibold text-gray-900 dark:text-white hover:text-purple-500 cursor-pointer transition-colors'
          //         >
          //           {post.author?.fullName}
          //         </Link>
          //         <p className='text-sm text-gray-500 dark:text-gray-400'>
          //           {post.createdAt
          //             ? new Date(post.createdAt).toLocaleDateString()
          //             : post.time}
          //         </p>
          //       </div>
          //     </div>
          //   </div>

          //   {/* Post Content */}
          //   <p className='text-gray-900 dark:text-white mb-4 leading-relaxed'>
          //     {post.content}
          //   </p>

          //   {/* Post Media */}
          //   {post.media && post.media.length > 0 && (
          //     <div className='grid grid-cols-2 gap-2 mb-4 rounded-xl overflow-hidden'>
          //       {post.media.slice(0, 4).map((mediaItem, index) => (
          //         <div key={index} className='relative'>
          //           {mediaItem.type?.startsWith("image") ? (
          //             <img
          //               src={mediaItem.url}
          //               alt='Post content'
          //               className='w-full h-32 object-cover hover:scale-105 transition-transform duration-200 cursor-pointer rounded-lg'
          //             />
          //           ) : (
          //             <video
          //               src={mediaItem.url}
          //               className='w-full h-32 object-cover rounded-lg'
          //               controls
          //             />
          //           )}
          //           {index === 3 && post.media.length > 4 && (
          //             <div className='absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg'>
          //               <span className='text-white font-semibold'>
          //                 +{post.media.length - 4}
          //               </span>
          //             </div>
          //           )}
          //         </div>
          //       ))}
          //     </div>
          //   )}

          //   {/* Post Actions */}
          //   <div className='flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700'>
          //     <div className='flex items-center space-x-6'>
          //       <button className='flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors'>
          //         <Heart className='w-5 h-5' />
          //         <span className='font-medium'>
          //           {post.likes_count || post.likes || 0}
          //         </span>
          //       </button>
          //       <button className='flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors'>
          //         <MessageCircle className='w-5 h-5' />
          //         <span className='font-medium'>
          //           {post.comments_count || post.comments || 0}
          //         </span>
          //       </button>
          //       <button className='flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-colors'>
          //         <Share2 className='w-5 h-5' />
          //         <span className='font-medium'>
          //           {post.shares_count || post.shares || 0}
          //         </span>
          //       </button>
          //     </div>
          //     <div className='flex items-center space-x-2 text-gray-400'>
          //       <Eye className='w-4 h-4' />
          //       <span className='text-sm'>
          //         {post.views_count || post.likes * 3 || 0}
          //       </span>
          //     </div>
          //   </div>
          // </motion.div>
          <Post
            key={post._id || post.id}
            post={post}
            onClick={() => navigate(`/posts/${post._id || post.id}`)}
          />
        ))}
      </div>
    );
  };

  const renderUsers = () => {
    if (isLoading) {
      return (
        <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className='bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse'
            >
              <div className='w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-4'></div>
              <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2'></div>
              <div className='h-3 bg-gray-200 dark:bg-gray-700 rounded'></div>
            </div>
          ))}
        </div>
      );
    }

    if (searchResults.users.length === 0) {
      return (
        <div className='text-center py-12'>
          <div className='text-6xl mb-4'>👥</div>
          <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-2'>
            No people found
          </h3>
          <p className='text-gray-500 dark:text-gray-400'>
            Try searching with different names
          </p>
        </div>
      );
    }

    return (
      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
        {searchResults.users.map((user) => (
          <motion.div
            key={user._id || user.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700'
          >
            <div className='text-center'>
              <div className='relative inline-block mb-4'>
                <Avatar src={user.avatar_url} name={user.fullName} size='lg' />
                {user.isVerified && (
                  <div className='absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center'>
                    <span className='text-white text-xs'>✓</span>
                  </div>
                )}
              </div>

              <Link
                to={`/profile/${user._id}`}
                className='font-bold text-gray-900 dark:text-white text-lg mb-1 hover:text-purple-500 cursor-pointer transition-colors block'
              >
                {user.fullName}
              </Link>

              <p className='text-gray-500 dark:text-gray-400 text-sm mb-3'>
                @{user.email?.split("@")[0] || user.username}
              </p>

              {user.bio && (
                <p className='text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2'>
                  {user.bio}
                </p>
              )}

              <div className='flex items-center justify-center space-x-6 mb-4'>
                <div className='text-center'>
                  <div className='font-bold text-gray-900 dark:text-white'>
                    {user.followers_count || user.followers || 0}
                  </div>
                  <div className='text-xs text-gray-500 dark:text-gray-400'>
                    Followers
                  </div>
                </div>
                <div className='text-center'>
                  <div className='font-bold text-gray-900 dark:text-white'>
                    {user.following_count || user.following || 0}
                  </div>
                  <div className='text-xs text-gray-500 dark:text-gray-400'>
                    Following
                  </div>
                </div>
              </div>

              <div className='flex space-x-2'>
                <button
                  className={`flex-1 px-4 py-2 rounded-lg font-medium text-sm transition-colors ${
                    user.isFollowing
                      ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                      : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
                  }`}
                >
                  {user.isFollowing ? "Following" : "Follow"}
                </button>
                <button className='px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-medium text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors'>
                  Message
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderGroups = () => {
    if (searchResults.groups.length === 0) {
      return (
        <div className='text-center py-12'>
          <div className='text-6xl mb-4'>👥</div>
          <h3 className='text-lg font-semibold text-gray-900 dark:text-white mb-2'>
            No groups found
          </h3>
          <p className='text-gray-500 dark:text-gray-400'>
            Try searching with different group names
          </p>
        </div>
      );
    }

    return (
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        {searchResults.groups.map((group) => (
          <motion.div
            key={group._id || group.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden'
          >
            <div className='relative h-32'>
              <img
                src={group.coverImage || "/asset/default-cover.jpg"}
                alt={group.name}
                className='w-full h-full object-cover'
              />
              <div className='absolute inset-0 bg-gradient-to-t from-black/60 to-transparent'></div>
              <div className='absolute bottom-3 left-3 text-white'>
                <div className='flex items-center space-x-2 mb-1'>
                  <h3 className='font-bold text-lg'>{group.name}</h3>
                  {group.privacy === "private" ? (
                    <Lock className='w-4 h-4' />
                  ) : (
                    <Globe className='w-4 h-4' />
                  )}
                </div>
                <p className='text-sm text-white/80'>
                  {group.members_count || group.members || 0} members •{" "}
                  {group.posts_count || group.posts || 0} posts
                </p>
              </div>
            </div>
            <div className='p-4'>
              <p className='text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2'>
                {group.description}
              </p>
              <div className='flex space-x-2'>
                <button
                  onClick={() => navigate(`/groups/${group._id || group.id}`)}
                  className='flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105'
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
        return (
          <div className='space-y-8'>
            {renderPosts()}

            {searchResults.users.length > 0 && (
              <div>
                <h3 className='text-lg font-bold text-gray-900 dark:text-white mb-4'>
                  People ({searchResults.users.length})
                </h3>
                <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                  {searchResults.users.slice(0, 6).map((user) => (
                    <motion.div
                      key={user._id || user.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className='bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700'
                    >
                      <div className='flex items-center space-x-3'>
                        <Avatar
                          src={user.avatar_url}
                          name={user.fullName || user.name}
                          size='md'
                        />
                        <div>
                          <Link
                            to={`/profile/${user._id}`}
                            className='font-medium text-gray-900 dark:text-white hover:text-purple-500 block'
                          >
                            {user.fullName || user.name}
                          </Link>
                          <p className='text-sm text-gray-500 dark:text-gray-400'>
                            @{user.email?.split("@")[0] || user.username}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-[#431c66] to-[#a83279] transition-colors duration-300'>
      <div className='fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4'>
        <div className='lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)] xl:ml-[calc(300px+1.5rem)] xl:mr-[calc(300px+1.5rem)]'>
          <Header />
        </div>
      </div>

      {/* <div className='dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4 pt-24'>
        <div className='max-w-7xl mx-auto'>
          <div className='flex items-center space-x-4 mb-4 bg-slate-300'>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/home")}
              className='p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors'
            >
              <ArrowLeft className='w-5 h-5' />
            </motion.button>
            <h1 className='text-xl font-bold text-gray-900 dark:text-white font-poppins'>
              Search Results
            </h1>
          </div>

          {query && (
            <p className='text-gray-600 dark:text-gray-400 text-sm'>
              Showing results for "<span className='font-medium'>{query}</span>"
            </p>
          )}
        </div>
      </div> */}

      <div className='max-w-7xl mx-auto pt-24 px-4 pb-4 lg:px-6 lg:pb-6'>
        <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6'>
          <div className='flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto'>
            {tabs.map((tab) => (
              <motion.button
                key={tab.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                <span className='text-sm'>{tab.label}</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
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

          <div className='p-6'>{renderTabContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;
