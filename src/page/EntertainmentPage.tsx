import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Play,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  Gamepad2,
  Star,
  TrendingUp,
  Calendar
} from 'lucide-react';
import { motion } from 'framer-motion';
import DefaultAvatar from '../components/DefaultAvatar';
import { useTheme } from '../contexts/ThemeContext';

const EntertainmentPage: React.FC = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();

  const gameContent = [
    {
      id: 1,
      type: 'video',
      title: 'Epic Gaming Moments Compilation 2025',
      creator: 'GameMaster Pro',
      thumbnail: 'https://images.pexels.com/photos/3165335/pexels-photo-3165335.jpeg?auto=compress&cs=tinysrgb&w=600',
      duration: '15:42',
      views: 125000,
      likes: 8500,
      uploadTime: '2 giờ trước',
      description: 'Những khoảnh khắc gaming đỉnh cao nhất năm nay!'
    },
    {
      id: 2,
      type: 'video',
      title: 'Gaming Strategy Guide - Pro Tips',
      creator: 'ProGamer',
      thumbnail: 'https://images.pexels.com/photos/3945313/pexels-photo-3945313.jpeg?auto=compress&cs=tinysrgb&w=600',
      duration: '22:30',
      views: 89000,
      likes: 6200,
      uploadTime: '3 ngày trước',
      description: 'Nắm vững những chiến thuật này để cải thiện gameplay!'
    },
    {
      id: 3,
      type: 'video',
      title: 'Best Gaming Setup 2025',
      creator: 'TechGamer',
      thumbnail: 'https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=600',
      duration: '18:15',
      views: 67000,
      likes: 4200,
      uploadTime: '1 tuần trước',
      description: 'Thiết lập gaming hoàn hảo cho năm 2025'
    },
    {
      id: 4,
      type: 'video',
      title: 'Mobile Gaming Revolution',
      creator: 'MobileGamer',
      thumbnail: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=600',
      duration: '12:45',
      views: 156000,
      likes: 15600,
      uploadTime: '5 ngày trước',
      description: 'Cuộc cách mạng gaming trên di động'
    },
    {
      id: 5,
      type: 'video',
      title: 'Esports Tournament Highlights',
      creator: 'EsportsHub',
      thumbnail: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=600',
      duration: '25:30',
      views: 234000,
      likes: 18900,
      uploadTime: '2 ngày trước',
      description: 'Những pha highlight đỉnh cao từ giải đấu esports'
    },
    {
      id: 6,
      type: 'video',
      title: 'Game Development Behind the Scenes',
      creator: 'DevStudio',
      thumbnail: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600',
      duration: '30:20',
      views: 78000,
      likes: 5600,
      uploadTime: '1 tuần trước',
      description: 'Hậu trường phát triển game từ các studio hàng đầu'
    }
  ];

  const trendingTopics = [
    { name: 'Gaming Championship', posts: '12.5K' },
    { name: 'Esports Tournament', posts: '8.2K' },
    { name: 'Game Reviews', posts: '9.8K' },
    { name: 'Gaming Setup', posts: '6.4K' },
    { name: 'Mobile Gaming', posts: '11.2K' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/home')}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Gamepad2 className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                Gaming
              </h1>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <TrendingUp className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <Calendar className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto flex gap-6 p-4 lg:p-6">
        {/* Main Content */}
        <div className="flex-1">
          {/* Gaming Content Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {gameContent.map(item => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-all duration-200 cursor-pointer group"
              >
                {/* Thumbnail */}
                <div className="relative">
                  <img 
                    src={item.thumbnail} 
                    alt={item.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Play className="w-6 h-6 text-gray-800 ml-1" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 right-3 bg-black/80 text-white px-2 py-1 rounded text-xs font-medium">
                    {item.duration}
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-start space-x-3 mb-3">
                    <DefaultAvatar name={item.creator} size="sm" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 group-hover:text-purple-500 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{item.creator}</p>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                    {item.description}
                  </p>

                  <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-3">
                    <div className="flex items-center space-x-3">
                      <span className="flex items-center space-x-1">
                        <Eye className="w-3 h-3" />
                        <span>{item.views.toLocaleString()}</span>
                      </span>
                      <span className="flex items-center space-x-1">
                        <Heart className="w-3 h-3" />
                        <span>{item.likes.toLocaleString()}</span>
                      </span>
                    </div>
                    <span>{item.uploadTime}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-4">
                    <button className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors">
                      <Heart className="w-4 h-4" />
                      <span className="text-xs">Thích</span>
                    </button>
                    <button className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors">
                      <MessageCircle className="w-4 h-4" />
                      <span className="text-xs">Bình luận</span>
                    </button>
                    <button className="flex items-center space-x-1 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-colors">
                      <Share2 className="w-4 h-4" />
                      <span className="text-xs">Chia sẻ</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="hidden lg:block w-80">
          <div className="space-y-6">
            {/* Trending Topics */}
            {/* <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2 mb-4">
                <TrendingUp className="w-5 h-5 text-purple-500" />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">Xu hướng Gaming</h3>
              </div>
              <div className="space-y-3">
                {trendingTopics.map((topic, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer">
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white text-sm">{topic.name}</h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{topic.posts} bài viết</p>
                    </div>
                    <Star className="w-4 h-4 text-yellow-500" />
                  </div>
                ))}
              </div>
            </div> */}

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 font-poppins">Hành động nhanh</h3>
              <div className="space-y-3">
                <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
                  <Play className="w-4 h-4" />
                  <span>Tạo video gaming</span>
                </button>
                <button className="w-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2">
                  <Gamepad2 className="w-4 h-4" />
                  <span>Tải gameplay lên</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntertainmentPage;