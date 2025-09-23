import { useParams } from "react-router-dom";
import Header from "../components/Header";
import ProfileHeader from "../components/Profile/ProfileHeader";
import ProfileTabs from "../components/Profile/ProfileTabs";
import TabContent from "../components/Profile/TabContent";
import ProfileSidebar from "../components/Profile/ProfileSidebar";
import { useProfileData } from "../hooks/useProfileData";
import { formatDate } from "../utils/ConvertDate";
import CommentPopup from "../components/CommentPopup";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";

const ProfilePage = () => {
  const { userId } = useParams<{ userId?: string }>();
  const { user: currentUser } = useAuth();

  const {
      showPostPopup,
      setShowPostPopup,
      showCommentPopup,
      selectedPost,
      setShowCommentPopup,
    } = useApp();

  // Determine if viewing own profile or another user's profile
  const isOwnProfile = !userId || userId === currentUser?._id;
  const profileUserId = userId || currentUser?._id;

  const {
    user,
    activeTab,
    handleTabChange,
    tabLoading,
    friends,
    friendRequests,
    userPosts,
    userPhotos,
    userVideos,
    followers,
    following,
    setUserPosts,
    suggestions,
    joinedGroups,
    groups,
    handleCommentClick,
    respondToFriendRequest,
    loading,
    error,
    privacyFlags,
  } = useProfileData(profileUserId, isOwnProfile);

  const userInfo = {
    name: user?.fullName || "User Name",
    email: user?.email || "",
    username: user?.email?.split("@")[0] || "username",
    bio: user?.bio || "",
    location: "HCM CITY",
    joinDate: formatDate(user?.createdAt || new Date().toISOString()),
    posts: userPosts?.length || 0,
    followers: followers?.length || 0,
    following: following?.length || 0,
  };

  // Loading state
  if (loading) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300'>
        {/* Header */}
        <div className='fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4'>
          <div className='lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)] xl:ml-[calc(300px+1.5rem)] xl:mr-[calc(300px+1.5rem)]'>
            <Header />
          </div>
        </div>

        {/* Loading Content */}
        <div className='max-w-7xl mx-auto flex flex-col lg:flex-row gap-7 px-4 lg:px-12 pt-24 sm:pt-28 md:pt-32 pb-4 lg:pb-12'>
          <div className='flex-1 order-1'>
            <div className='space-y-6'>
              {/* Profile Header Skeleton */}
              <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
                <div className='flex flex-col sm:flex-row items-center sm:items-start gap-6'>
                  <div className='w-32 h-32 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse'></div>
                  <div className='flex-1 space-y-4'>
                    <div className='h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                    <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                    <div className='flex gap-4'>
                      <div className='h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                      <div className='h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                      <div className='h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content Skeleton */}
              <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
                <div className='space-y-4'>
                  <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                  <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                  <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar Skeleton */}
          <div className='w-full lg:w-80 xl:w-96 order-2'>
            <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6'>
              <div className='space-y-4'>
                <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
                <div className='h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse'></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className='min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 flex items-center justify-center'>
        <div className='text-center'>
          <div className='text-6xl mb-4'>😕</div>
          <h1 className='text-2xl font-bold text-gray-900 dark:text-white mb-2'>
            Không tìm thấy người dùng
          </h1>
          <p className='text-gray-600 dark:text-gray-400 mb-4'>
            Người dùng này có thể đã bị xóa hoặc không tồn tại.
          </p>
          <button
            onClick={() => window.history.back()}
            className='bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors'
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-[#FCCBF0] to-[#FF5A57]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38]via-gray-900 transition-all duration-300">
        {/* Header */}
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4">
          <div className="lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)] xl:ml-[calc(300px+1.5rem)] xl:mr-[calc(300px+1.5rem)]">
            <Header />
          </div>
        </div>

        {/* Main Content with proper top spacing */}
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-7 px-4 lg:px-12 pt-20 sm:pt-20 md:pt-24 pb-4 lg:pb-12">
          {/* Main Content */}
          <div className="flex-1 order-1">
            <div className="space-y-6">
              {/* Profile Header */}
              <ProfileHeader
                user={user}
                userInfo={userInfo}
                isOwnProfile={isOwnProfile}
              />

              {/* Tabs */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
                {/* Mobile: Horizontal Scroll Tabs */}
                <ProfileTabs
                  activeTab={activeTab}
                  handleTabChange={handleTabChange}
                  tabLoading={tabLoading}
                  isOwnProfile={isOwnProfile}
                  canViewPosts={privacyFlags.canViewPosts}
                  canViewPhotos={privacyFlags.canViewPhotos}
                  canViewVideos={privacyFlags.canViewVideos}
                  canViewFriends={privacyFlags.canViewFriends}
                  canViewGroups={privacyFlags.canViewGroups}
                  privacyFlags={privacyFlags}
                />

                {/* Tab Content */}
                <div className="p-4 sm:p-6">
                  <TabContent
                    activeTab={activeTab}
                    tabLoading={tabLoading}
                    userPosts={userPosts}
                    userPhotos={userPhotos}
                    userVideos={userVideos}
                    friends={friends}
                    friendRequests={friendRequests}
                    groups={groups}
                    handleCommentClick={handleCommentClick}
                    respondToFriendRequest={respondToFriendRequest}
                    privacyFlags={
                      privacyFlags || {
                        canViewPosts: false,
                        canViewPhotos: false,
                        canViewVideos: false,
                        canViewFriends: false,
                        canViewGroups: false,
                      }
                    }
                    setUserPosts={setUserPosts}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showCommentPopup && (
        <CommentPopup
          isOpen={showCommentPopup}
          onClose={() => setShowCommentPopup(false)}
          post={selectedPost}
        />
      )}
    </>
  );
};

export default ProfilePage;