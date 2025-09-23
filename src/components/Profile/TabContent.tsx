import React from "react";
import { Post as PostType, MediaItem, User } from "../../api";
import Post from "../Post";
import TabVideos from "../TabsInProfile/TabVideos";
import TabFriends from "../TabsInProfile/TabFriends";
import TabPhotos from "../TabsInProfile/TabPhotos";
import TabInvites from "../TabsInProfile/TabInvites";
import TabGroups from "../TabsInProfile/TabGroups";
// import { Post as PostType } from "../../api/types";
interface TabContentProps {
  activeTab: string;
  tabLoading: { [key: string]: boolean };
  userPosts: PostType[];
  userPhotos: MediaItem[];
  userVideos: MediaItem[];
  friends: User[];
  friendRequests: any[];
  groups: any[];
  handleCommentClick: (post: PostType) => void;
  respondToFriendRequest: (
    userId: string,
    action: "accept" | "decline"
  ) => Promise<void>;
  privacyFlags: {
    canViewPosts: boolean;
    canViewPhotos: boolean;
    canViewVideos: boolean;
    canViewFriends: boolean;
    canViewGroups: boolean;
  };
  setUserPosts: React.Dispatch<React.SetStateAction<PostType[]>>;
}

const TabContent: React.FC<TabContentProps> = ({
  activeTab,
  tabLoading,
  userPosts,
  userPhotos,
  userVideos,
  friends,
  friendRequests,
  groups,
  handleCommentClick,
  respondToFriendRequest,
  privacyFlags,
  setUserPosts,
}) => {
  const isTabLoading = tabLoading[activeTab] || false;
  const handleDelete = (postId: string) => {
    setUserPosts((prev) => prev.filter((post) => post._id !== postId));
  };

  // if (activeTab === "posts" && !privacyFlags?.canViewPosts) {
  //   return <div>You do not have permission to view this person's post.</div>;
  // }
  // kiểm tra quyền cho từng tab
  if (activeTab === "posts" && !privacyFlags.canViewPosts) {
    return (
      <div className="text-center text-gray-500">
        You do not have permission to view this person's post.
      </div>
    );
  }
  if (activeTab === "photos" && !privacyFlags.canViewPhotos) {
    return (
      <div className="text-center text-gray-500">
        You do not have permission to view this person's photos.
      </div>
    );
  }
  if (activeTab === "videos" && !privacyFlags.canViewVideos) {
    return (
      <div className="text-center text-gray-500">
        You do not have permission to view this person's videos.
      </div>
    );
  }
  if (activeTab === "friends" && !privacyFlags.canViewFriends) {
    return (
      <div className="text-center text-gray-500">
        You do not have permission to view this person's friends.
      </div>
    );
  }
  if (activeTab === "groups" && !privacyFlags.canViewGroups) {
    return (
      <div className="text-center text-gray-500">
        You do not have permission to view this person's groups.
      </div>
    );
  }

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
          {userPosts.length > 0 ? (
            userPosts.map((post: PostType) => (
              <Post
                post={post}
                onCommentClick={() => {
                  handleCommentClick(post);
                }}
                onPostDeleted={handleDelete}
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

export default TabContent;
