import { useCallback, useEffect, useState, useRef } from "react";
import {
  getFriendsList,
  getIncomingFriendRequests,
  getUserImages,
  getUserVideos,
  MediaItem,
  respondFriendRequest,
  User,
  Post as PostType,
  getUserById,
  getPostsByUserId,
  getGroupByUserId,
  getCountFriends,
} from "../api";
import { useAuth } from "../contexts/AuthContext";
import { useApp } from "../contexts/AppContext";

// 🎯 Types
interface PrivacyFlags {
  canViewPosts: boolean;
  canViewPhotos: boolean;
  canViewVideos: boolean;
  canViewFriends: boolean;
  canViewGroups: boolean;
}

interface TabLoadingState {
  [key: string]: boolean;
}

type TabType = "posts" | "photos" | "videos" | "friends" | "invites" | "groups";

// 🎯 Constants
const DEFAULT_PRIVACY_FLAGS: PrivacyFlags = {
  canViewPosts: true,
  canViewPhotos: true,
  canViewVideos: true,
  canViewFriends: true,
  canViewGroups: true,
};

const INITIAL_TAB_LOADING: TabLoadingState = {
  posts: false,
  photos: false,
  videos: false,
  friends: false,
  invites: false,
  groups: false,
};

export const useProfileData = (
  userId: string,
  isOwnProfile: boolean = true
) => {
  const { user: currentUser } = useAuth();
  const { setSelectedPost, setShowCommentPopup } = useApp();

  // 🔍 Refs for tracking
  const fetchedUserIdRef = useRef<string | undefined>(undefined);
  const abortControllerRef = useRef<AbortController | null>(null);

  // 🎯 Core state
  const [activeTab, setActiveTab] = useState<TabType>("posts");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [privacyFlags, setPrivacyFlags] = useState<PrivacyFlags>(
    DEFAULT_PRIVACY_FLAGS
  );

  // 🎯 Content state
  const [friends, setFriends] = useState<User[]>([]);
  const [friendRequests, setFriendRequests] = useState<any[]>([]);
  const [userPosts, setUserPosts] = useState<PostType[]>([]);
  const [userPhotos, setUserPhotos] = useState<MediaItem[]>([]);
  const [userVideos, setUserVideos] = useState<MediaItem[]>([]);
  const [countFriends, setCountFriends] = useState<number>(0);
  const [groups, setGroups] = useState([]);

  // 🎯 Loading states
  const [tabLoading, setTabLoading] =
    useState<TabLoadingState>(INITIAL_TAB_LOADING);
  const [loadedTabs, setLoadedTabs] = useState<Set<string>>(new Set());

  // 🎯 Helper: Check tab permission
  const canAccessTab = useCallback(
    (tab: TabType): boolean => {
      if (isOwnProfile) return true;

      const permissionMap: Record<TabType, keyof PrivacyFlags> = {
        posts: "canViewPosts",
        photos: "canViewPhotos",
        videos: "canViewVideos",
        friends: "canViewFriends",
        groups: "canViewGroups",
        invites: "canViewFriends", // Invites use same permission as friends
      };

      return privacyFlags[permissionMap[tab]] ?? false;
    },
    [isOwnProfile, privacyFlags]
  );

  // 🎯 Action handlers
  const handleCommentClick = useCallback(
    (post: PostType) => {
      setSelectedPost(post);
      setShowCommentPopup(true);
    },
    [setSelectedPost, setShowCommentPopup]
  );

  const respondToFriendRequest = useCallback(
    async (requestUserId: string, action: "accept" | "decline") => {
      try {
        await respondFriendRequest(requestUserId, { action });

        // Update local state optimistically
        setFriendRequests((prev) =>
          prev.filter((request) => request.user_id_1 !== requestUserId)
        );

        // Refresh friends list if accepted
        if (action === "accept" && currentUser?._id) {
          const friendsResponse = await getFriendsList(currentUser._id);
          if (friendsResponse.status === 200) {
            setFriends(friendsResponse.data || []);
            setCountFriends((prev) => prev + 1);
          }
        }

        return { success: true };
      } catch (error) {
        console.error(`Error ${action}ing friend request:`, error);
        throw error;
      }
    },
    [currentUser?._id]
  );

  // 🎯 Fetch user profile
  const fetchUserProfile = useCallback(async () => {
    // Prevent duplicate fetches
    if (fetchedUserIdRef.current === userId) return;

    try {
      setLoading(true);
      setError(null);

      let userData: User | null = null;
      let flags = DEFAULT_PRIVACY_FLAGS;

      if (isOwnProfile) {
        userData = currentUser || null;
      } else {
        if (!userId) {
          throw new Error("User ID is required to fetch profile");
        }
        const response = await getUserById(userId);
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

      const resCountFriends = await getCountFriends(userId);
      setCountFriends(resCountFriends.data || 0);

      setUser(userData);
      setPrivacyFlags(flags);
      fetchedUserIdRef.current = userId;
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to load profile");
      console.error("Error fetching user profile:", error);
    } finally {
      setLoading(false);
    }
  }, [userId, isOwnProfile, currentUser]);

  // 🎯 Fetch tab-specific data
  const fetchTabData = useCallback(
    async (tab: TabType) => {
      if (!user?._id || loadedTabs.has(tab) || !canAccessTab(tab)) return;

      // Cancel previous request if exists
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setTabLoading((prev) => ({ ...prev, [tab]: true }));

      try {
        const targetUserId = userId || currentUser?._id;
        if (!targetUserId) throw new Error("No user ID available");

        switch (tab) {
          case "posts": {
            const response = await getPostsByUserId(targetUserId);
            setUserPosts(response.data || []);
            break;
          }

          case "photos": {
            const response = await getUserImages(targetUserId);
            setUserPhotos(response.data.data || []);
            break;
          }

          case "videos": {
            const response = await getUserVideos(targetUserId);
            setUserVideos(response.data.data || []);
            break;
          }

          case "friends": {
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
          }

          case "groups": {
            const response = await getGroupByUserId(targetUserId);
            setGroups(response.data.groups || []);
            break;
          }
        }

        setLoadedTabs((prev) => new Set([...prev, tab]));
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error(`Error fetching ${tab} data:`, error);
        }
      } finally {
        setTabLoading((prev) => ({ ...prev, [tab]: false }));
        abortControllerRef.current = null;
      }
    },
    [
      user?._id,
      userId,
      isOwnProfile,
      currentUser?._id,
      loadedTabs,
      canAccessTab,
    ]
  );

  // 🎯 Handle tab change
  const handleTabChange = useCallback(
    (tab: TabType) => {
      setActiveTab(tab);
      if (user?._id && !loadedTabs.has(tab) && canAccessTab(tab)) {
        fetchTabData(tab);
      }
    },
    [user?._id, loadedTabs, canAccessTab, fetchTabData]
  );

  // 🎯 Effects

  // Reset state when userId changes
  useEffect(() => {
    setLoadedTabs(new Set());
    setActiveTab("posts");
    fetchedUserIdRef.current = undefined;
  }, [userId]);

  // Fetch user profile
  useEffect(() => {
    fetchUserProfile();
  }, [fetchUserProfile]);

  // Auto-load posts tab
  useEffect(() => {
    if (user?._id && !loadedTabs.has("posts") && canAccessTab("posts")) {
      fetchTabData("posts");
    }
  }, [user?._id, loadedTabs, canAccessTab, fetchTabData]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    // User data
    userId,
    user,
    error,
    privacyFlags,

    // Tab management
    activeTab,
    handleTabChange,
    tabLoading,
    canAccessTab,

    // Content data
    friends,
    friendRequests,
    userPosts,
    setUserPosts,
    userPhotos,
    userVideos,
    countFriends,
    groups,

    // Loading states
    loading,

    // Actions
    handleCommentClick,
    respondToFriendRequest,
  };
};
