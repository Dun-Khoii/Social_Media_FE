// components/GroupSidebar.tsx
import { ArrowLeft, Users, Search, Plus, Lock } from "lucide-react";
import React from "react";
import { useNavigate } from "react-router-dom";

type TabType = "all" | "admin" | "member";

interface GroupSidebarProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  activeFilter: TabType;
  setActiveFilter: (filter: TabType) => void;
  filters: { id: string; label: string; count: number }[];
  filteredGroups: {
    id: number;
    name: string;
    members: number;
    role: string;
    isPrivate: boolean;
    coverImage: string;
    unreadPosts: number;
  }[];
  getRoleIcon: (role: string) => React.ReactNode;
  handleCreateGroup: () => void;
}

const SidebarOutsideGroup: React.FC<GroupSidebarProps> = ({
  searchQuery,
  setSearchQuery,
  activeFilter,
  setActiveFilter,
  filters,
  filteredGroups,
  getRoleIcon,
  handleCreateGroup,
}) => {
  const navigate = useNavigate();

  return (
    <div className="hidden lg:block w-80 fixed left-16 top-28 h-[calc(100vh-8rem)]">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 px-6 py-5 max-h-[calc(100vh-100px)] flex flex-col h-full ">
        {/* Search */}
        <div className="mb-6 flex items-center space-x-4">
          <button
            onClick={() => navigate("/home")}
            className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
              My Groups
            </h1>
          </div>
        </div>

        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search groups..."
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
          </div>
        </div>

        {/* Filters */}
        <div className="mb-4">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
            Filter by Role
          </h3>
          <div className="space-y-2">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id as TabType)}
                className={`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-colors ${
                  activeFilter === filter.id
                    ? "bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white"
                    : "font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                <span>{filter.label}</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    activeFilter === filter.id
                      ? "bg-white/20"
                      : "bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
                  }`}
                >
                  {filter.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <button
            onClick={handleCreateGroup}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>

        {/* Groups List */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 sticky top-0 bg-white dark:bg-gray-800 z-10">
            Your Groups
          </h3>
          <div className="space-y-3">
            {filteredGroups.map((group) => (
              <div
                key={group.id}
                onClick={() => navigate(`/group/${group.id}`)}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <img
                  src={group.coverImage}
                  alt={group.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-medium text-gray-900 dark:text-white text-sm truncate">
                      {group.name}
                    </h4>
                    {getRoleIcon(group.role)}
                    {group.isPrivate && (
                      <Lock className="w-3 h-3 text-gray-400" />
                    )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {group.members} members
                  </p>
                </div>
                {group.unreadPosts > 0 && (
                  <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center">
                    {group.unreadPosts}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SidebarOutsideGroup;
