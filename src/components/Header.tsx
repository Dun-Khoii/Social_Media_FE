import { Menu as HeadlessMenu } from "@headlessui/react";
import { AnimatePresence, motion } from "framer-motion";
import { BarChart3, Bell, ChevronDown, LogOut, Menu, Moon, Search, Settings, Sun, User } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useNotification } from "../hooks/useNotification";
import Avatar from "./Avatar";
import PekodaLogo from "./PekodaLogo";
import SettingsPopup from "./SettingsPopup";

interface HeaderProps {
  onMenuClick?: () => void;
}

const Header = ({ onMenuClick }: HeaderProps) => {
  const { isDark, toggleTheme } = useTheme();
  const { showSettingsPopup, setShowSettingsPopup } = useApp();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const { user, logout } = useAuth();
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();

  const handleHomeClick = () => {
    if (location.pathname === "/") {
      window.location.reload();
    } else {
      navigate("/");
    }
  };

  useEffect(() => {
    const q = searchParams.get("query");
    if (q) setSearchQuery(q);
  }, [searchParams]);

  const handleSearch = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (searchQuery.trim()) {
      const searchUrl = `/search?query=${encodeURIComponent(searchQuery.trim())}`;

      navigate(searchUrl);
    }
  };
  const handleLogout = async () => {
    try {
      const res = await Swal.fire({
        icon: "warning",
        title: "Logout",
        text: "Are you sure you want to log out?",
        showCancelButton: true,
        confirmButtonText: "Yes, log out",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#d33",
        cancelButtonColor: "#3085d6",
        reverseButtons: true,
      });

      if (res.isConfirmed) {
        await logout();
        Swal.fire({
          icon: "success",
          title: "Logged out",
          text: "You have been logged out successfully.",
          timer: 1500,
          showConfirmButton: false,
        });
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong while logging out.",
      });
      console.error(error);
    }
  };

  // Sử dụng useNotification hook để quản lý thông báo real-time
  const { newNotifications, unreadCount, markNotificationAsRead, markAllAsRead, isConnected } = useNotification();

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="w-full backdrop-blur-xl bg-gradient-to-r from-white/90 via-[#FCCBF0]/20 to-white/90 dark:from-gray-900/90 dark:via-[#1B2062]/30 dark:to-gray-900/90 border border-[#E02F75]/20 dark:border-[#6700A3]/30 transition-all duration-500 rounded-2xl shadow-[0px_6px_12px_rgba(0,0,0,0.2),-4px_-4px_8px_rgba(255,255,255,0.4)]"
      style={{
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      <div className="px-3 sm:px-4 py-1.5 sm:py-2">
        <div className="flex items-center justify-between">
          {/* Left: Menu + Logo */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Mobile Menu Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onMenuClick}
              className="lg:hidden p-1.5 text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg transition-all duration-200 backdrop-blur-sm"
            >
              <Menu className="w-4 h-4" />
            </motion.button>

            <motion.div
              className="cursor-pointer flex items-center space-x-2"
              onClick={handleHomeClick}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div whileHover={{ rotate: 5 }} transition={{ type: "spring", stiffness: 300 }}>
                <PekodaLogo size="sm" showText={false} />
              </motion.div>
              <span className="text-base hidden md:block md:text-lg font-bold text-gray-900 dark:text-white font-poppins">
                DailyVibe
              </span>
            </motion.div>
          </div>

          {/* Center: Search Bar */}
          <div className="flex-1 max-w-xl mx-4 sm:mx-8">
            <form onSubmit={handleSearch} className="relative">
              <motion.div className="relative" whileFocus={{ scale: 1.02 }}>
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-purple-700 drop-shadow-md" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search..."
                  className="w-full pl-10 pr-4 py-1.5 sm:py-2 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border border-white/30 dark:border-gray-600/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 text-primary dark:text-primary-dark placeholder-muted dark:placeholder-muted-dark transition-all duration-300 text-sm font-inter"
                  style={{
                    backdropFilter: "blur(10px)",
                    WebkitBackdropFilter: "blur(10px)",
                  }}
                />
              </motion.div>
            </form>
          </div>

          {/* Right: Theme Toggle, Notifications and User Menu */}
          <div className="flex items-center space-x-1 sm:space-x-2">
            {/* Theme Toggle */}
            <motion.button
              whileHover={{ scale: 1.1, rotate: 180 }}
              whileTap={{ scale: 0.9 }}
              onClick={toggleTheme}
              className="p-1.5 text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg transition-all duration-200 backdrop-blur-sm"
            >
              <AnimatePresence mode="wait">
                {isDark ? (
                  <motion.div
                    key="sun"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Sun className="w-4 h-4" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="moon"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Moon className="w-4 h-4" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Notifications */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-1.5 text-gray-600 dark:text-gray-400 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg transition-all duration-200 backdrop-blur-sm ${
                  !isConnected ? "opacity-50" : ""
                }`}
                title={isConnected ? "Notifications" : "Connecting..."}
              >
                <Bell className="w-4 h-4" />
                {/* Hiển thị số lượng unread nếu > 0 */}
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 min-w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center px-1 shadow-lg"
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </motion.span>
                )}
              </motion.button>

              {/* Notifications Dropdown */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-72 sm:w-80 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 z-50 overflow-hidden"
                    style={{
                      backdropFilter: "blur(20px)",
                      WebkitBackdropFilter: "blur(20px)",
                    }}
                  >
                    <div className="p-4 border-b border-white/20 dark:border-gray-700/50 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">
                          Notifications
                          {isConnected && <span className="ml-2 text-xs text-green-500">●</span>}
                        </h3>
                        {unreadCount > 0 && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={markAllAsRead}
                            className="text-xs text-purple-500 hover:text-purple-600 font-medium"
                          >
                            Mark all as read
                          </motion.button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-700 scrollbar-track-transparent">
                      {newNotifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <p className="text-gray-500 dark:text-gray-400">No new notifications</p>
                        </div>
                      ) : (
                        newNotifications.map((notification) => (
                          <motion.div
                            key={notification._id}
                            whileHover={{
                              backgroundColor: "rgba(147, 51, 234, 0.05)",
                            }}
                            className={`p-4 transition-colors cursor-pointer ${
                              !notification.is_read ? "bg-purple-50/50 dark:bg-purple-900/20" : ""
                            }`}
                            onClick={() => {
                              markNotificationAsRead(notification._id);
                              if (
                                notification.type === "post_reaction" ||
                                notification.type === "comment_post" ||
                                notification.type === "reply_comment" ||
                                notification.type === "system"
                              ) {
                                navigate("/post/" + notification.related_id);
                              }
                            }}
                          >
                            <div className="flex items-start space-x-3">
                              {notification.type !== "system" && (
                                <Avatar
                                  src={notification.from_user?.avatar_url || notification.user_id?.avatar_url}
                                  name={notification.from_user?.fullName || "System"}
                                  size="sm"
                                />
                              )}
                              <div className="flex-1">
                                <p className="text-sm text-gray-900 dark:text-white whitespace-pre-line">
                                  {notification.content}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {new Date(notification.updatedAt).toLocaleString("vi-VN")}
                                </p>
                              </div>
                              {!notification.is_read && (
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  className="w-2 h-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
                                />
                              )}
                            </div>
                          </motion.div>
                        ))
                      )}
                    </div>
                    {/* <div className='p-4 border-t border-white/20 dark:border-gray-700/50 bg-gradient-to-r from-purple-500/5 to-pink-500/5'>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setShowNotifications(false);
                          navigate("/notifications"); // Điều hướng đến trang thông báo
                        }}
                        className='w-full text-center text-purple-500 hover:text-purple-600 text-sm font-medium transition-colors'
                      >
                        View previous announcements
                      </motion.button>
                    </div> */}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Menu */}
            <HeadlessMenu as="div" className="relative">
              <HeadlessMenu.Button
                as={motion.button}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-1 p-1.5 hover:bg-white/50 dark:hover:bg-gray-800/50 rounded-lg transition-all duration-200 backdrop-blur-sm"
              >
                <Avatar src={user?.avatar_url} alt={user?.fullName} size="sm" />
                <motion.div transition={{ duration: 0.2 }}>
                  <ChevronDown className="w-3 h-3 text-gray-600 dark:text-gray-400" />
                </motion.div>
              </HeadlessMenu.Button>

              <AnimatePresence>
                <HeadlessMenu.Items
                  as={motion.div}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute right-0 mt-2 w-56 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-gray-700/50 z-50 overflow-hidden"
                  style={{
                    backdropFilter: "blur(20px)",
                    WebkitBackdropFilter: "blur(20px)",
                  }}
                >
                  <div className="p-4 border-b border-white/20 dark:border-gray-700/50 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
                    <div className="flex items-center space-x-3">
                      <Avatar src={user?.avatar_url} alt={user?.fullName} size="md" />
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white max-w-[130px] truncate">
                          {user?.fullName}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <div className="py-0">
                    <HeadlessMenu.Item>
                      {({ active }) => (
                        <motion.button
                          whileHover={{ x: 5 }}
                          onClick={() => navigate(`/profile/${user?._id}`)}
                          className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-all duration-200 ${
                            active ? "bg-white/50 dark:bg-gray-700/50" : ""
                          }`}
                        >
                          <User className="w-5 h-5 text-gray-500" />
                          <span className="text-gray-900 dark:text-white">My profile</span>
                        </motion.button>
                      )}
                    </HeadlessMenu.Item>

                    <HeadlessMenu.Item>
                      {({ active }) => (
                        <motion.button
                          whileHover={{ x: 5 }}
                          onClick={() => navigate("/ads")}
                          className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-all duration-200 ${
                            active ? "bg-white/50 dark:bg-gray-700/50" : ""
                          }`}
                        >
                          <BarChart3 className="w-5 h-5 text-gray-500" />
                          <span className="text-gray-900 dark:text-white">Ad Management</span>
                        </motion.button>
                      )}
                    </HeadlessMenu.Item>

                    <HeadlessMenu.Item>
                      {({ active }) => (
                        <motion.button
                          whileHover={{ x: 5 }}
                          onClick={() => setShowSettingsPopup(true)}
                          className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-all duration-200 ${
                            active ? "bg-white/50 dark:bg-gray-700/50" : ""
                          }`}
                        >
                          <Settings className="w-5 h-5 text-gray-500" />
                          <span className="text-gray-900 dark:text-white">Setting</span>
                        </motion.button>
                      )}
                    </HeadlessMenu.Item>
                  </div>

                  <div className="border-t border-white/20 dark:border-gray-700/50 py-0">
                    <HeadlessMenu.Item>
                      {({ active }) => (
                        <motion.button
                          whileHover={{ x: 5 }}
                          onClick={handleLogout}
                          className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-all duration-200 ${
                            active ? "bg-white/50 dark:bg-gray-700/50" : ""
                          }`}
                        >
                          <LogOut className="w-5 h-5 text-red-500" />
                          <span className="text-red-600 dark:text-red-400">Log out</span>
                        </motion.button>
                      )}
                    </HeadlessMenu.Item>
                  </div>
                </HeadlessMenu.Items>
              </AnimatePresence>
            </HeadlessMenu>
          </div>
        </div>
      </div>

      {/* Click outside to close notifications */}
      {showNotifications && <div className="fixed inset-0 z-30" onClick={() => setShowNotifications(false)} />}
      {showSettingsPopup && <SettingsPopup isOpen={showSettingsPopup} onClose={() => setShowSettingsPopup(false)} />}
    </motion.header>
  );
};

export default Header;
