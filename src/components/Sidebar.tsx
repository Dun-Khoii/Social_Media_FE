import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Home, 
  MessageCircle, 
  Users, 
  UserPlus, 
  Settings,
  Tv,
  BarChart3
} from 'lucide-react';
import { motion } from 'framer-motion';
import Recommendations from './Recommendations';
import { useApp } from '../contexts/AppContext';

const Sidebar: React.FC = () => {
  const { setShowMessagingPopup, setShowSettingsPopup, setIsAuthenticated } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const handleNavigation = (path: string, action?: () => void) => {
    if (action) {
      action();
    } else {
      navigate(path);
    }
  };

  const menuItems = [
    { 
      icon: Home, 
      label: 'Dashboard', 
      path: '/home',
      active: location.pathname === '/home', 
      count: null 
    },
    // { 
    //   icon: MessageCircle, 
    //   label: 'Messages', 
    //   action: () => setShowMessagingPopup(true),
    //   active: false, 
    //   count: 6 
    // },
    { 
      icon: Users, 
      label: 'Groups', 
      path: '/groups',
      active: location.pathname.startsWith('/groups'), 
      count: null 
    },
    { 
      icon: Tv, 
      label: 'Entertainment', 
      path: '/entertainment',
      active: location.pathname === '/entertainment', 
      count: null 
    },
    { 
      icon: UserPlus, 
      label: 'Profile', 
      path: '/profile',
      active: location.pathname === '/profile', 
      count: 3 
    },
    { 
      icon: BarChart3, 
      label: 'Ad Management', 
      path: '/ads',
      active: location.pathname === '/ads', 
      count: null 
    },
    { 
      icon: Settings, 
      label: 'Settings', 
      action: () => setShowSettingsPopup(true),
      active: false, 
      count: null 
    },
  ];

  return (
    <motion.div 
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="h-full bg-gradient-to-b from-white/95 via-[#FCCBF0]/50 to-white/90 dark:from-gray-800/95 dark:via-[#1B2062]/50 dark:to-gray-800/90 backdrop-blur-xl transition-all duration-300 rounded-2xl"
      style={{
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
      }}
    >
      <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
        <div className="p-3 sm:p-4 space-y-4 sm:space-y-6">
          {/* Navigation Menu */}
          <nav className="space-y-1">
            {menuItems.map((item, index) => (
              <motion.button
                key={index}
                onClick={() => handleNavigation(item.path || '', item.action)}
                whileHover={{ 
                  scale: 1.02, 
                  x: 5,
                  boxShadow: item.active ? "0 10px 25px rgba(224, 47, 117, 0.3)" : "0 5px 15px rgba(0, 0, 0, 0.1)"
                }}
                whileTap={{ scale: 0.98 }}
                className={`w-full flex items-center justify-between px-2 sm:px-3 py-2 sm:py-2.5 rounded-xl transition-all duration-300 text-sm group ${
                  item.active
                    ? 'bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white shadow-lg shadow-[#E02F75]/25'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gradient-to-r hover:from-[#FCCBF0]/30 hover:to-[#FF5A57]/20 dark:hover:bg-gradient-to-r dark:hover:from-[#1B2062]/50 dark:hover:to-[#6700A3]/30 backdrop-blur-sm'
                }`}
              >
                <div className="flex items-center min-w-0">
                  <motion.div
                    whileHover={{ rotate: item.active ? 0 : 5 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <item.icon className={`w-4 h-4 sm:w-5 sm:h-5 mr-2 sm:mr-3 flex-shrink-0 transition-all duration-300 ${
                      item.active ? '' : 'group-hover:text-[#E02F75]'
                    }`} />
                  </motion.div>
                  <motion.span 
                    className="font-medium truncate"
                    whileHover={{ x: item.active ? 0 : 2 }}
                  >
                    {item.label}
                  </motion.span>
                </div>
                {item.count && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.1 }}
                    className="bg-gradient-to-r from-[#FF5A57] to-[#E02F75] text-white text-xs rounded-full px-1.5 sm:px-2 py-0.5 sm:py-1 min-w-[18px] sm:min-w-[20px] text-center flex-shrink-0 shadow-lg"
                  >
                    {item.count}
                  </motion.span>
                )}
              </motion.button>
            ))}
          </nav>

          {/* Recommendations Section */}
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-6 sm:mt-8"
          >
            <Recommendations />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default Sidebar;
