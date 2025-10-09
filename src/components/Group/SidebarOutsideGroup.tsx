import { ArrowLeft, Users, Search, Plus, Lock, Menu, X } from "lucide-react";
import React, { useState, useEffect } from "react";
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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopLoaded, setIsDesktopLoaded] = useState(false);

  useEffect(() => {
    // Trigger desktop animation after component mounts
    const timer = setTimeout(() => {
      setIsDesktopLoaded(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 p-4">
        <header
          className="w-full backdrop-blur-xl bg-gradient-to-r from-white/90 via-[#FCCBF0]/20 to-white/90 dark:from-gray-900/90 dark:via-[#1B2062]/30 dark:to-gray-900/90 border border-[#E02F75]/20 dark:border-[#6700A3]/30 transition-all duration-500 rounded-2xl shadow-[0px_6px_12px_rgba(0,0,0,0.2),-4px_-4px_8px_rgba(255,255,255,0.4)]"
          style={{
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        >
          <div className="px-4 py-2">
            <div className="flex items-center justify-between">
              {/* Left: Back + Menu Button */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => navigate("/")}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg transition-all duration-200 backdrop-blur-sm"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>

                <button
                  onClick={toggleMobileMenu}
                  className="p-2 text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg transition-all duration-300 backdrop-blur-sm"
                >
                  <div
                    className={`transition-transform duration-300 ${
                      isMobileMenuOpen ? "rotate-180" : "rotate-0"
                    }`}
                  >
                    {isMobileMenuOpen ? (
                      <X className="w-5 h-5" />
                    ) : (
                      <Menu className="w-5 h-5" />
                    )}
                  </div>
                </button>
              </div>

              {/* Center: Title */}
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg">
                  <Users className="w-4 h-4 text-white" />
                </div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">
                  My Groups
                </h1>
              </div>
              <div className="w-20"></div>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Sidebar Content */}
      <div
        className={`lg:hidden fixed inset-y-0 left-0 z-40 w-80 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-xl border-r border-gray-200/50 dark:border-gray-700/50 shadow-xl h-full">
          <div className="pt-20 p-4 h-full flex flex-col">
            {/* Search */}
            <div
              className={`mb-4 transform transition-all duration-500 delay-100 ${
                isMobileMenuOpen
                  ? "translate-x-0 opacity-100"
                  : "translate-x-4 opacity-0"
              }`}
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search groups..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-200/50 dark:border-gray-600/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white/70 dark:bg-gray-700/70 text-gray-900 dark:text-white text-sm"
                />
              </div>
            </div>

            {/* Filters */}
            <div
              className={`mb-4 transform transition-all duration-500 delay-200 ${
                isMobileMenuOpen
                  ? "translate-x-0 opacity-100"
                  : "translate-x-4 opacity-0"
              }`}
            >
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
                Filter by Role
              </h3>
              <div className="space-y-2">
                {filters.map((filter, index) => (
                  <button
                    key={filter.id}
                    onClick={() => {
                      setActiveFilter(filter.id as TabType);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-all duration-300 transform ${
                      isMobileMenuOpen
                        ? "translate-x-0 opacity-100"
                        : "translate-x-6 opacity-0"
                    } ${
                      activeFilter === filter.id
                        ? "bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white shadow-lg"
                        : "font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                    style={{
                      transitionDelay: `${300 + index * 50}ms`,
                    }}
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

            {/* Create Group Button */}
            <div
              className={`mb-4 transform transition-all duration-500 delay-400 ${
                isMobileMenuOpen
                  ? "translate-x-0 opacity-100"
                  : "translate-x-4 opacity-0"
              }`}
            >
              <button
                onClick={() => {
                  handleCreateGroup();
                  setIsMobileMenuOpen(false);
                }}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-xl font-medium shadow-lg flex items-center justify-center space-x-2 hover:scale-105 transition-transform duration-200"
              >
                <Plus className="w-4 h-4" />
                <span>Create Group</span>
              </button>
            </div>

            {/* Groups List */}
            <div
              className={`flex-1 overflow-y-auto transform transition-all duration-500 delay-500 ${
                isMobileMenuOpen
                  ? "translate-x-0 opacity-100"
                  : "translate-x-4 opacity-0"
              }`}
            >
              <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
                Your Groups
              </h3>
              <div className="space-y-3">
                {filteredGroups.map((group, index) => (
                  <div
                    key={group.id}
                    onClick={() => {
                      navigate(`/group/${group.id}`);
                      setIsMobileMenuOpen(false);
                    }}
                    className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300 cursor-pointer transform ${
                      isMobileMenuOpen
                        ? "translate-x-0 opacity-100"
                        : "translate-x-6 opacity-0"
                    }`}
                    style={{
                      transitionDelay: `${600 + index * 50}ms`,
                    }}
                  >
                    <img
                      src={group.coverImage}
                      alt={group.name}
                      loading="lazy"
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
                      <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                        {group.unreadPosts}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Backdrop */}
      <div
        onClick={() => setIsMobileMenuOpen(false)}
        className={`lg:hidden fixed inset-0 bg-black/50 z-30 transition-opacity duration-300 ${
          isMobileMenuOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      />

      {/* Desktop Sidebar */}
      <div
        className={`hidden lg:block w-80 fixed left-28 top-28 h-[calc(100vh-8rem)] transform transition-all duration-700 ease-out ${
          isDesktopLoaded
            ? "translate-x-0 opacity-100"
            : "-translate-x-full opacity-0"
        }`}
      >
        <div
          className="bg-gradient-to-b from-white/95 via-[#FCCBF0]/50 to-white/90 dark:from-gray-800/95 dark:via-[#1B2062]/50 dark:to-gray-800/90 backdrop-blur-xl transition-all duration-300 rounded-2xl shadow-sm border border-gray-200/50 dark:border-gray-700/50 px-6 py-5 max-h-[calc(100vh-100px)] flex flex-col h-full hover:shadow-lg hover:shadow-purple-500/10"
          style={{
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
          }}
        >
          {/* Header */}
          <div
            className={`mb-6 flex items-center space-x-4 transform transition-all duration-500 delay-200 ${
              isDesktopLoaded
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }`}
          >
            <button
              onClick={() => navigate("/")}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gradient-to-r hover:from-[#FCCBF0]/30 hover:to-[#FF5A57]/20 rounded-lg transition-all duration-300 hover:scale-110"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg animate-pulse">
                <Users className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                My Groups
              </h1>
            </div>
          </div>

          {/* Search */}
          <div
            className={`mb-4 transform transition-all duration-500 delay-300 ${
              isDesktopLoaded
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }`}
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 transition-colors duration-300" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search groups..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200/50 dark:border-gray-600/50 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white/70 dark:bg-gray-700/70 text-gray-900 dark:text-white text-sm backdrop-blur-sm transition-all duration-300 focus:scale-105"
              />
            </div>
          </div>

          {/* Filters */}
          <div
            className={`mb-4 transform transition-all duration-500 delay-400 ${
              isDesktopLoaded
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }`}
          >
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
              Filter by Role
            </h3>
            <div className="space-y-2">
              {filters.map((filter, index) => (
                <button
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id as TabType)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-lg text-sm transition-all duration-300 group transform hover:scale-105 ${
                    isDesktopLoaded
                      ? "translate-x-0 opacity-100"
                      : "translate-x-4 opacity-0"
                  } ${
                    activeFilter === filter.id
                      ? "bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white shadow-lg shadow-[#E02F75]/25"
                      : "font-semibold text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-[#FCCBF0]/30 hover:to-[#FF5A57]/20 dark:hover:bg-gradient-to-r dark:hover:from-[#1B2062]/50 dark:hover:to-[#6700A3]/30 backdrop-blur-sm"
                  }`}
                  style={{
                    transitionDelay: `${500 + index * 100}ms`,
                  }}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs transition-all duration-300 ${
                      activeFilter === filter.id
                        ? "bg-white/20"
                        : "bg-gray-200/50 dark:bg-gray-600/50 text-gray-600 dark:text-gray-300 group-hover:bg-white/20"
                    }`}
                  >
                    {filter.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Create Group Button */}
          <div
            className={`mb-4 transform transition-all duration-500 delay-600 ${
              isDesktopLoaded
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }`}
          >
            <button
              onClick={handleCreateGroup}
              className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white p-3 rounded-xl font-medium shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 hover:scale-105 hover:shadow-xl hover:shadow-purple-500/25"
            >
              <Plus className="w-4 h-4" />
              <span>Create Group</span>
            </button>
          </div>

          {/* Groups List */}
          <div
            className={`flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent scrollbar-hide transform transition-all duration-500 delay-700 ${
              isDesktopLoaded
                ? "translate-y-0 opacity-100"
                : "translate-y-4 opacity-0"
            }`}
          >
            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2">
              Your Groups
            </h3>
            <div className="space-y-3">
              {filteredGroups.map((group, index) => (
                <div
                  key={group.id}
                  onClick={() => navigate(`/group/${group.id}`)}
                  className={`flex items-center space-x-3 p-3 rounded-lg hover:bg-gradient-to-r hover:from-[#FCCBF0]/20 hover:to-[#FF5A57]/10 dark:hover:bg-gradient-to-r dark:hover:from-[#1B2062]/30 dark:hover:to-[#6700A3]/20 transition-all duration-300 cursor-pointer backdrop-blur-sm group hover:scale-105 transform ${
                    isDesktopLoaded
                      ? "translate-x-0 opacity-100"
                      : "translate-x-6 opacity-0"
                  }`}
                  style={{
                    transitionDelay: `${800 + index * 100}ms`,
                  }}
                >
                  <img
                    src={group.coverImage}
                    alt={group.name}
                    loading="lazy"
                    className="w-10 h-10 rounded-lg object-cover shadow-sm group-hover:shadow-md transition-all duration-300"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm truncate group-hover:text-[#E02F75] transition-colors duration-300">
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
                    <div className="w-5 h-5 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center shadow-lg animate-bounce">
                      {group.unreadPosts}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SidebarOutsideGroup;