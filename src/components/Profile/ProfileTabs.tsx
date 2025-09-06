import React from "react";
import { motion } from "framer-motion";
import { MessageCircle, Image, Video, Users, UserPlus } from "lucide-react";

interface ProfileTabsProps {
  activeTab: string;
  handleTabChange: (tabId: string) => void;
  tabLoading: { [key: string]: boolean };
  isOwnProfile: boolean;
  canViewPosts: boolean;
  canViewPhotos: boolean;
  canViewVideos: boolean;
  canViewFriends: boolean;
  canViewGroups: boolean;
  privacyFlags: {
    canViewPhotos: boolean;
  };
}

const ProfileTabs: React.FC<ProfileTabsProps> = ({
  activeTab,
  handleTabChange,
  tabLoading,
  isOwnProfile,
}) => {
  const allTabs = [
    { id: "posts", label: "Posts", icon: MessageCircle },
    { id: "photos", label: "Photos", icon: Image },
    { id: "videos", label: "Videos", icon: Video },
    { id: "friends", label: "Friends", icon: Users },
    { id: "invites", label: "Invites", icon: UserPlus, ownProfileOnly: true },
    { id: "groups", label: "Groups", icon: Users },
  ];

  const tabs = allTabs.filter((tab) => {
    if (tab.ownProfileOnly) {
      return isOwnProfile;
    }
    return tab.permission !== undefined ? tab.permission : true;
  });

  return (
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
  );
};

export default ProfileTabs;
