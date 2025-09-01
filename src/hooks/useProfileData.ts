import { useCallback, useEffect, useState, useRef } from "react";
import {
  getFollowers,
  getFollowings,
  getFriendsList,
  getIncomingFriendRequests,
  getUnfriendedUsers,
  getUserImages,
  getUserMediaStats,
  getUserPosts,
  getUserVideos,
  MediaItem,
  MediaStatsResponse,
  respondFriendRequest,
  User,
  Post as PostType,
  getPostById,
  getMyGroups,
  getUserById,
  getPostsByUserId,
  getGroupByUserId,
} from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";

export const useProfileData = (
  userId?: string,
  isOwnProfile: boolean = true
) => {
  const { user: currentUser } = useAuth();
  const { setSelectedPost, setShowCommentPopup } = useApp();

  // 🔍 Track if initial load is complete
  const initialLoadRef = useRef(false);
  const fetchedUserIdRef = useRef<string | undefined>(undefined);

  const handleCommentClick = (post: PostType) => {
    setSelectedPost(post);
    setShowCommentPopup(true);
  };

  const [activeTab, setActiveTab] = useState("posts");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // State for API data
  const [friends, setFriends] = useState<User[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [userPosts, setUserPosts] = useState<PostType[]>([]);
  const [userPhotos, setUserPhotos] = useState<MediaItem[]>([]);
  const [userVideos, setUserVideos] = useState<MediaItem[]>([]);
  const [userGroups, setUserGroups] = useState<any[]>([]);
  const [mediaStats, setMediaStats] = useState<MediaStatsResponse | null>(null);
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [joinedGroups, setJoinedGroups] = useState([]);
  const [groups, setGroups] = useState([]);
  const [privacyFlags, setPrivacyFlags] = useState({
    canViewPosts: false,
    canViewPhotos: false,
    canViewVideos: false,
    canViewFriends: false,
    canViewGroups: false,
  });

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
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set());

  const fetchUserProfile = useCallback(async () => {
    // if (fetchedUserIdRef.current === userId) {
    //   return;
    // }

    try {
      setLoading(true);
      setError(null);
      let userData;
      let flags = {
        canViewPosts: true,
        canViewPhotos: true,
        canViewVideos: true,
        canViewFriends: true,
        canViewGroups: true,
      };
      if (isOwnProfile) {
        userData = currentUser;
      } else {
        // Gọi API getProfileWithPrivacy
        if (!userId) {
          throw new Error("User ID is required to fetch profile");
        }
        const response = await getUserById(userId); // response.data phải có các trường flag
        userData = response.data.profile;
        flags = {
          canViewPosts: response.data.canViewPosts,
          canViewPhotos: response.data.canViewPhotos,
          canViewVideos: response.data.canViewVideos,
          canViewFriends: response.data.canViewFriends,
          canViewGroups: response.data.canViewGroups,
        };
      }
      if (!userData) {
        throw new Error("User not found");
      }

      setUser(userData);
      setPrivacyFlags(flags);
      fetchedUserIdRef.current = userId;
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to load profile");
    } finally {
      setLoading(false);
    }
  }, [userId, isOwnProfile, currentUser?._id]);

  // ✅ Fetch tab-specific data - memoized properly
  const fetchTabData = useCallback(
    async (tab: string) => {
      if (!user?._id) return;
      if (loadedTabs.has(tab)) return;

      // Kiểm tra quyền trước khi gọi API
      if (!isOwnProfile) {
        if (tab === "posts" && !privacyFlags.canViewPosts) return;
        if (tab === "photos" && !privacyFlags.canViewPhotos) return;
        if (tab === "videos" && !privacyFlags.canViewVideos) return;
        if (tab === "friends" && !privacyFlags.canViewFriends) return;
        if (tab === "groups" && !privacyFlags.canViewGroups) return;
      }

      setTabLoading((prev) => ({ ...prev, [tab]: true }));

      try {
        const targetUserId = userId || currentUser?._id;

        switch (tab) {
          case "posts":
            const postsResponse = await getPostsByUserId(targetUserId);
            setUserPosts(postsResponse.data || []);
            break;

          case "photos":
            const photosResponse = await getUserImages(targetUserId);
            setUserPhotos(photosResponse.data.data || []);
            break;

          case "videos":
            const videosResponse = await getUserVideos(targetUserId);
            setUserVideos(videosResponse.data.data || []);
            break;

          case "friends":
            if (isOwnProfile) {
              const [friendsRes, requestsRes] = await Promise.all([
                getFriendsList(currentUser?._id),
                getIncomingFriendRequests(),
              ]);
              setFriends(friendsRes.data || []);
              setFriendRequests(requestsRes.data || []);
            } else {
              const friendsRes = await getFriendsList(targetUserId);
              setFriends(friendsRes.data || []);
            }
            break;

          case "groups":
            const groupsResponse = await getGroupByUserId(targetUserId);
            setGroups(groupsResponse.data.groups || []);
            break;

          default:
            break;
        }

        setLoadedTabs((prev) => new Set([...prev, tab]));
      } catch (error: any) {
        console.error(`❌ Error fetching ${tab} data:`, error);
      } finally {
        setTabLoading((prev) => ({ ...prev, [tab]: false }));
      }
    },
    [user?._id, userId, isOwnProfile, currentUser?._id, privacyFlags, loadedTabs]
  );

  const loadSidebarData = useCallback(async () => {
    if (!user?._id || !isOwnProfile) return;

    try {
      const [suggestionsRes, joinedGroupsRes, followersRes, followingRes] =
        await Promise.all([
          getUnfriendedUsers(),
          getMyGroups(),
          getFollowers(),
          getFollowings(),
        ]);

      setSuggestions(suggestionsRes.data || []);
      setJoinedGroups(joinedGroupsRes.data || []);
      setFollowers(followersRes.data || []);
      setFollowing(followingRes.data || []);
    } catch (error) {
      console.error("❌ Error loading sidebar data:", error);
    }
  }, [user?._id, isOwnProfile]);

  // ✅ Initial user profile load - only once per userId change
  useEffect(() => {
    console.log("🎯 Effect: Initial user profile load", {
      userId,
      isOwnProfile,
    });
    fetchUserProfile();
  }, [userId, isOwnProfile]);

  // ✅ Load posts when user changes - only once
  useEffect(() => {
    if (user?._id && !loadedTabs.has("posts")) {
      fetchTabData("posts");
    }
  }, [user?._id]);

  // ✅ Load sidebar data when user loads - only once
  useEffect(() => {
    if (user?._id && isOwnProfile) {
      loadSidebarData();
    }
  }, [user?._id, isOwnProfile]);

  // ✅ Handle tab change - clear loaded tabs when user changes
  useEffect(() => {
    setLoadedTabs(new Set());
    setActiveTab("posts");
  }, [userId]);

  // ✅ Handle tab change
  const handleTabChange = (tab: string) => {
    setActiveTab(tab);

    // Load data for new tab if not already loaded
    if (user?._id && !loadedTabs.has(tab)) {
      fetchTabData(tab);
    }
  };

  // ✅ Respond to friend request function
  const respondToFriendRequest = async (
    userId: string,
    action: "accept" | "decline"
  ) => {
    try {
      await respondFriendRequest(userId, { action });
      alert(
        action === "accept"
          ? "Friend request accepted successfully"
          : "Friend request declined successfully"
      );

      // Update local state
      setFriendRequests((prev) =>
        prev.filter((request) => request.user_id_1 !== userId)
      );

      // If accepted, optionally refresh friends list
      if (action === "accept") {
        const friendsResponse = await getFriendsList(currentUser?._id);
        if (friendsResponse.status === 200) {
          setFriends(friendsResponse.data);
        }
      }
    } catch (error) {
      console.error(`Error ${action}ing friend request:`, error);
      alert(`Failed to ${action} friend request. Please try again.`);
    }
  };

  return {
    // User data
    userId,
    user,
    error,

    // Tab management
    activeTab,
    setActiveTab,
    handleTabChange,
    tabLoading,

    // Content data
    friends,
    friendRequests,
    userPosts,
    userPhotos,
    userVideos,
    userGroups,
    mediaStats,
    followers,
    following,
    suggestions,

    // Mock data (for features not yet implemented)
    joinedGroups,
    groups,

    // Loading states
    loading,

    // Actions
    handleCommentClick,
    respondToFriendRequest,
    privacyFlags,
  };
};
