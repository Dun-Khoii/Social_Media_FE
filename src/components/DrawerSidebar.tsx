import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import { X, Home, Users, UserPlus, Settings, BarChart3 } from "lucide-react";
import Game from "./Game";
import { useApp } from "../contexts/AppContext";
import { useAuth } from "../contexts/AuthContext";

interface DrawerSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const DrawerSidebar: React.FC<DrawerSidebarProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setShowSettingsPopup } = useApp();
  const { user } = useAuth();

  const handleNavigation = (path: string, action?: () => void) => {
    if (action) {
      action();
    } else {
      navigate(path);
    }
    onClose();
  };

  const menuItems = [
    {
      icon: Home,
      label: "Dashboard",
      path: "/",
      active: location.pathname === "/",
    },
    {
      icon: Users,
      label: "Groups",
      path: "/group",
      active: location.pathname.startsWith("/group"),
    },
    {
      icon: UserPlus,
      label: "Profile",
      path: `/profile/${user?._id}`,
      active: location.pathname === `/profile/${user?._id}`,
    },
    {
      icon: BarChart3,
      label: "Ad Management",
      path: "/ads",
      active: location.pathname === "/ads",
    },
    {
      icon: Settings,
      label: "Settings",
      action: () => setShowSettingsPopup(true),
      active: false,
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            onClick={onClose}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed left-0 top-0 bottom-0 w-72 sm:w-80 bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl border-r border-white/20 dark:border-gray-700/50 z-50 lg:hidden shadow-2xl"
            style={{
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
            }}
          >
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-between p-4 border-b border-white/20 dark:border-gray-700/50 bg-gradient-to-r from-purple-500 to-pink-500"
            >
              <h2 className="text-lg font-bold text-white font-poppins">
                Menu
              </h2>
              <motion.button
                onClick={onClose}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-xl transition-all duration-200"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </motion.div>

            {/* Content */}
            <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
              <div className="p-4 space-y-6 flex flex-col *:justify-between">
                {/* Navigation Menu */}
                <nav className="space-y-1 flex-1">
                  {menuItems.map((item, index) => (
                    <motion.button
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() =>
                        handleNavigation(item.path || "", item.action)
                      }
                      whileHover={{
                        scale: 1.02,
                        x: 5,
                        boxShadow: item.active
                          ? "0 10px 25px rgba(147, 51, 234, 0.3)"
                          : "0 5px 15px rgba(0, 0, 0, 0.1)",
                      }}
                      whileTap={{ scale: 0.98 }}
                      className={`w-full flex items-center justify-between px-3 py-3 rounded-xl transition-all duration-300 text-sm group ${
                        item.active
                          ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25"
                          : "text-gray-700 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-gray-700/50 backdrop-blur-sm"
                      }`}
                    >
                      <div className="flex items-center min-w-0">
                        <motion.div
                          whileHover={{ rotate: item.active ? 0 : 5 }}
                          transition={{ type: "spring", stiffness: 300 }}
                        >
                          <item.icon
                            className={`w-5 h-5 mr-3 flex-shrink-0 transition-all duration-300 ${
                              item.active ? "" : "group-hover:text-purple-500"
                            }`}
                          />
                        </motion.div>
                        <motion.span
                          className="font-medium truncate"
                          whileHover={{ x: item.active ? 0 : 2 }}
                        >
                          {item.label}
                        </motion.span>
                      </div>
                    </motion.button>
                  ))}
                </nav>

                {/* Recommendations Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-8 flex-1"
                >
                  <Game />
                </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default DrawerSidebar;
