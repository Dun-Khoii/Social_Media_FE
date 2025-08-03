// components/Group/GroupCard.tsx
import React from "react";
import { Lock, Settings } from "lucide-react";
import { motion } from "framer-motion";
import { formatRelativeTime } from '../../utils/timeUtils';

interface GroupCardProps {
  group: {
    id: number;
    name: string;
    description: string;
    members: number;
    posts: number;
    role: string;
    isPrivate: boolean;
    coverImage: string;
    lastActivity: string;
    unreadPosts: number;
  };
  onClick: () => void;
  getRoleIcon: (role: string) => React.ReactNode;
}

const GroupCard: React.FC<GroupCardProps> = ({
  group,
  onClick,
  getRoleIcon,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onClick={onClick}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer"
    >
      <div className="relative h-32">
        <img
          src={group.coverImage}
          alt={group.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="absolute bottom-3 left-3 text-white">
          <div className="flex items-center space-x-2 mb-1">
            <h3 className="font-bold text-lg">{group.name}</h3>
            {getRoleIcon(group.role)}
            {group.isPrivate && <Lock className="w-4 h-4" />}
          </div>
        </div>
        <div className="absolute top-3 right-3">
          <button className="p-2 bg-black/20 text-white rounded-lg hover:bg-black/40 transition-colors">
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="px-4 pb-4 pt-2.5">
        <p className="text-gray-600 dark:text-gray-400 text-sm mb-2 line-clamp-2">
          {group.members} members • {group.posts} posts
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span
              className={`px-2 py-1 rounded-full text-xs font-medium ${
                group.role === "admin"
                  ? "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400"
                  : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300"
              }`}
            >
              {group.role === "admin" ? "Admin" : "Member"}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatRelativeTime(group.lastActivity)}
            </span>
          </div>
          {group.unreadPosts > 0 && (
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-bold">
              {group.unreadPosts} new
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default GroupCard;
