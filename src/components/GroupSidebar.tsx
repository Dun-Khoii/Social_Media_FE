import React from "react";
import { ArrowLeft, Users, Search, Plus, Lock } from "lucide-react";

type TabType = "all" | "admin" | "member";
interface GroupSidebarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  filters: Array<{ id: string; label: string; count: number }>;
  activeFilter: TabType;
  setActiveFilter: (val: TabType) => void;
  handleCreateGroup: () => void;
  filteredGroups: Array<any>;
  getRoleIcon: (role: string) => React.ReactNode;
  navigate: (url: string) => void;
}
// ...existing code...
const GroupSidebar: React.FC<GroupSidebarProps> = ({
  searchQuery,
  setSearchQuery,
  filters,
  activeFilter,
  setActiveFilter,
  handleCreateGroup,
  filteredGroups,
  getRoleIcon,
  navigate,
}) => {
  return (
    <div className="sticky top-20 h-[500px] max-h-[500px]">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 h-[122%] flex flex-col overflow-hidden">
        {/* MERGE BE: Thay thế filteredGroups bằng dữ liệu nhóm từ backend */}
        <div className="mb-6 flex items-center space-x-4">
          <button
            // MERGE BE: Đổi đường dẫn về trang quản lý nhóm nếu cần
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
        <div className="mb-6">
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

        {/* Bộ lọc */}
        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3">
            Filter by Role
          </h3>
          <div className="space-y-2">
            {filters.map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id as TabType)}
                className={`w-full flex items-center justify-between p-3 rounded-lg text-sm transition-colors ${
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
        <div className="mb-6">
          <button
            // MERGE BE: Gọi API tạo nhóm mới
            onClick={handleCreateGroup}
            className="bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white px-4 py-2 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 text-sm sm:text-base w-full sm:w-auto shadow-lg hover:shadow-purple-500/25 hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>

        {/* Danh sách nhóm */}
        <div className="flex-1 flex flex-col min-h-10">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Your Groups
          </h3>
          <div className="flex-1 min-h-0 overflow-y-auto space-y-3 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent rounded-xl">
            {filteredGroups.map((group) => (
              <div
                key={group.id}
                // MERGE BE: Đổi đường dẫn về chi tiết nhóm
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
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupSidebar;
