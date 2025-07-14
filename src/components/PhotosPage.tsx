import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft,
  Image as ImageIcon,
  Grid3X3,
  List,
  Upload,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  Calendar,
  Filter,
  Search,
  Download,
  Trash2,
  Edit3
} from 'lucide-react';
import { motion } from 'framer-motion';
import Header from './Header';
import { useTheme } from '../contexts/ThemeContext';

const PhotosPage: React.FC = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedFilter, setSelectedFilter] = useState('all');

  const photos = [
    {
      id: 1,
      url: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=600',
      title: 'UX Design Wireframes',
      description: 'Latest wireframe designs for mobile app project',
      uploadDate: '2025-01-15',
      likes: 245,
      comments: 18,
      shares: 12,
      views: 1250,
      tags: ['design', 'wireframe', 'mobile'],
      category: 'design'
    },
    {
      id: 2,
      url: 'https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=600',
      title: 'Color Palette Study',
      description: 'Exploring modern color combinations for web design',
      uploadDate: '2025-01-12',
      likes: 189,
      comments: 24,
      shares: 8,
      views: 890,
      tags: ['color', 'palette', 'web'],
      category: 'design'
    },
    {
      id: 3,
      url: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=600',
      title: 'Team Workshop',
      description: 'Design thinking workshop with the team',
      uploadDate: '2025-01-10',
      likes: 156,
      comments: 32,
      shares: 15,
      views: 2100,
      tags: ['workshop', 'team', 'collaboration'],
      category: 'personal'
    },
    {
      id: 4,
      url: 'https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=600',
      title: 'UI Components Library',
      description: 'Comprehensive UI component system',
      uploadDate: '2025-01-08',
      likes: 312,
      comments: 45,
      shares: 28,
      views: 3200,
      tags: ['ui', 'components', 'system'],
      category: 'design'
    },
    {
      id: 5,
      url: 'https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=600',
      title: 'Coffee & Code',
      description: 'Perfect morning setup for productivity',
      uploadDate: '2025-01-05',
      likes: 98,
      comments: 12,
      shares: 5,
      views: 567,
      tags: ['coffee', 'workspace', 'lifestyle'],
      category: 'personal'
    },
    {
      id: 6,
      url: 'https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=600',
      title: 'Mountain Adventure',
      description: 'Weekend hiking trip to the mountains',
      uploadDate: '2025-01-03',
      likes: 234,
      comments: 28,
      shares: 19,
      views: 1890,
      tags: ['nature', 'hiking', 'adventure'],
      category: 'personal'
    }
  ];

  const categories = [
    { id: 'all', label: 'Tất cả', count: photos.length },
    { id: 'design', label: 'Thiết kế', count: photos.filter(p => p.category === 'design').length },
    { id: 'personal', label: 'Cá nhân', count: photos.filter(p => p.category === 'personal').length }
  ];

  const filteredPhotos = selectedFilter === 'all' 
    ? photos 
    : photos.filter(photo => photo.category === selectedFilter);

  const renderGridView = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {filteredPhotos.map((photo, index) => (
        <motion.div
          key={photo.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="group cursor-pointer"
        >
          <div className="relative rounded-2xl overflow-hidden bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200">
            <div className="relative">
              <img 
                src={photo.url} 
                alt={photo.title}
                className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200"></div>
              
              {/* Overlay Actions */}
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="flex space-x-2">
                  <button className="p-2 bg-white/90 text-gray-700 rounded-lg hover:bg-white transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-white/90 text-gray-700 rounded-lg hover:bg-white transition-colors">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button className="p-2 bg-white/90 text-red-500 rounded-lg hover:bg-white transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Stats Overlay */}
              <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                <div className="flex items-center justify-between text-white text-sm">
                  <div className="flex items-center space-x-3">
                    <span className="flex items-center space-x-1">
                      <Heart className="w-4 h-4" />
                      <span>{photo.likes}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <MessageCircle className="w-4 h-4" />
                      <span>{photo.comments}</span>
                    </span>
                  </div>
                  <span className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{photo.views}</span>
                  </span>
                </div>
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1 line-clamp-1">
                {photo.title}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 line-clamp-2">
                {photo.description}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  {new Date(photo.uploadDate).toLocaleDateString('vi-VN')}
                </span>
                <div className="flex flex-wrap gap-1">
                  {photo.tags.slice(0, 2).map(tag => (
                    <span key={tag} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-xs rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );

  const renderListView = () => (
    <div className="space-y-4">
      {filteredPhotos.map((photo, index) => (
        <motion.div
          key={photo.id}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200"
        >
          <div className="flex items-start space-x-4">
            <img 
              src={photo.url} 
              alt={photo.title}
              className="w-24 h-24 object-cover rounded-xl flex-shrink-0"
            />
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-1">
                    {photo.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-3">
                    {photo.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {photo.tags.map(tag => (
                      <span key={tag} className="px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 text-xs rounded-full">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-green-500 transition-colors">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4 text-gray-500 dark:text-gray-400">
                  <span className="flex items-center space-x-1">
                    <Heart className="w-4 h-4" />
                    <span>{photo.likes}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <MessageCircle className="w-4 h-4" />
                    <span>{photo.comments}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Share2 className="w-4 h-4" />
                    <span>{photo.shares}</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{photo.views}</span>
                  </span>
                </div>
                <span className="text-gray-400 flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{new Date(photo.uploadDate).toLocaleDateString('vi-VN')}</span>
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <Header />
      
      {/* Page Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/profile')}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <ImageIcon className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                Ảnh của tôi
              </h1>
            </div>
          </div>
          <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-2">
            <Upload className="w-4 h-4" />
            <span>Tải ảnh lên</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 lg:p-6">
        {/* Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
            {/* Search and Filter */}
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Tìm kiếm ảnh..."
                  className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                />
              </div>
              
              <div className="flex items-center space-x-2">
                {categories.map(category => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedFilter(category.id)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      selectedFilter === category.id
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                    }`}
                  >
                    {category.label} ({category.count})
                  </button>
                ))}
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                <Grid3X3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list'
                    ? 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                    : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                <List className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Photos Display */}
        {filteredPhotos.length > 0 ? (
          viewMode === 'grid' ? renderGridView() : renderListView()
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 shadow-sm border border-gray-200 dark:border-gray-700 text-center">
            <ImageIcon className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Chưa có ảnh nào</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Bắt đầu chia sẻ những khoảnh khắc đẹp của bạn
            </p>
            <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-2 mx-auto">
              <Upload className="w-5 h-5" />
              <span>Tải ảnh đầu tiên</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PhotosPage;