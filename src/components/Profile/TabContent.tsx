import React from "react";
import { Post as PostType, MediaItem, User } from "../../api";
import Post from "../Post";
import TabVideos from "../TabsInProfile/TabVideos";
import TabFriends from "../TabsInProfile/TabFriends";
import TabPhotos from "../TabsInProfile/TabPhotos";
import TabInvites from "../TabsInProfile/TabInvites";
import TabGroups from "../TabsInProfile/TabGroups";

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
}) => {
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
          <div className='flex justify-center items-center py-8'>
            <div className='animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500'></div>
          </div>
        );
      }
      return (
        <div className='space-y-6'>
          {userPosts.length > 0 ? (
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
            <div className='text-center py-8 text-gray-500 dark:text-gray-400'>
              No posts yet
            </div>
          )}
        </div>
      );
  }
};

export default TabContent;
