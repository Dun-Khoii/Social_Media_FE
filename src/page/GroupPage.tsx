import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft,
  Users,
  Settings,
  MoreHorizontal,
  Image,
  Video,
  Smile,
  MapPin,
  Globe,
  Lock,
  Users as UsersIcon,
  Send,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  UserPlus,
  Crown,
  Shield
} from 'lucide-react';
import { motion } from 'framer-motion';
import DefaultAvatar from '../components/DefaultAvatar';
import { useTheme } from '../contexts/ThemeContext';

const GroupPage: React.FC = () => {
  const { isDark } = useTheme();
  const navigate = useNavigate();
  const { groupId } = useParams();
  const [activeTab, setActiveTab] = useState('posts');
  const [postContent, setPostContent] = useState('');
  const [selectedPrivacy, setSelectedPrivacy] = useState('public');

  const groupInfo = {
    name: 'Deverloopmenttttt',
    description: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry',
    members: 1250,
    posts: 342,
    isJoined: true,
    isAdmin: false,
    coverImage: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=1200'
  };

  const groupPosts = [
    {
      id: 1,
      author: 'Sarah Chen',
      content: 'Just finished a comprehensive user research study for a fintech app. The insights about user behavior patterns were fascinating! Would love to share some key findings with the community.',
      image: 'https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=600',
      time: '2 hours ago',
      likes: 45,
      comments: 12,
      shares: 8,
      isAdmin: false
    },
    {
      id: 2,
      author: 'Mike Rodriguez',
      content: 'Quick question for the community: What are your go-to tools for creating user journey maps? I\'ve been using Figma but wondering if there are better alternatives.',
      time: '5 hours ago',
      likes: 23,
      comments: 18,
      shares: 3,
      isAdmin: true
    }
  ];

  const groupMembers = [
    { id: 1, name: 'Sarah Chen', role: 'Admin', joinDate: '2023-01-15', isOnline: true },
    { id: 2, name: 'Mike Rodriguez', role: 'Moderator', joinDate: '2023-02-20', isOnline: false },
    { id: 3, name: 'Emily Davis', role: 'Member', joinDate: '2023-03-10', isOnline: true },
    { id: 4, name: 'David Wilson', role: 'Member', joinDate: '2023-03-25', isOnline: false },
    { id: 5, name: 'Lisa Wang', role: 'Member', joinDate: '2023-04-05', isOnline: true }
  ];

  const groupMedia = [
    {
      id: 1,
      type: 'image',
      url: 'https://images.pexels.com/photos/3861958/pexels-photo-3861958.jpeg?auto=compress&cs=tinysrgb&w=400',
      title: 'Design System Components'
    },
    {
      id: 2,
      type: 'video',
      url: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=400',
      title: 'UX Research Process',
      duration: '12:45'
    },
    {
      id: 3,
      type: 'image',
      url: 'https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=400',
      title: 'User Interface Mockups'
    },
    {
      id: 4,
      type: 'image',
      url: 'https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=400',
      title: 'Wireframe Collection'
    }
  ];

  const tabs = [
    { id: 'posts', label: 'Posts', icon: MessageCircle },
    { id: 'members', label: 'Members', icon: Users },
    { id: 'media', label: 'Media', icon: Image },
    { id: 'about', label: 'About', icon: MoreHorizontal }
  ];

  const privacyOptions = [
    { id: 'public', label: 'Public', icon: Globe, description: 'Anyone can see this post' },
    { id: 'members', label: 'Members Only', icon: UsersIcon, description: 'Only group members can see this' },
    { id: 'admins', label: 'Admins Only', icon: Lock, description: 'Only admins and moderators can see this' }
  ];

  const handlePostSubmit = () => {
    if (postContent.trim()) {
      // Handle post submission
      console.log('Posting:', postContent, 'Privacy:', selectedPrivacy);
      setPostContent('');
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Admin':
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'Moderator':
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'members':
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                Members ({groupMembers.length})
              </h3>
              <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-2">
                <UserPlus className="w-4 h-4" />
                <span>Invite Members</span>
              </button>
            </div>
            <div className="grid gap-4">
              {groupMembers.map(member => (
                <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <DefaultAvatar name={member.name} size="md" />
                      {member.isOnline && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{member.name}</h4>
                        {getRoleIcon(member.role)}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {member.role} • Joined {new Date(member.joinDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <button className="text-purple-500 hover:text-purple-600 text-sm font-medium">
                    View Profile
                  </button>
                </div>
              ))}
            </div>
          </div>
        );

      case 'media':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
              Media ({groupMedia.length})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {groupMedia.map(media => (
                <div key={media.id} className="relative group cursor-pointer rounded-xl overflow-hidden">
                  <img 
                    src={media.url} 
                    alt={media.title}
                    className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200"
                  />
                  {media.type === 'video' && (
                    <>
                      <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
                        <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center">
                          <Video className="w-4 h-4 text-gray-800 ml-0.5" />
                        </div>
                      </div>
                      {media.duration && (
                        <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                          {media.duration}
                        </div>
                      )}
                    </>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                    <p className="text-white text-xs font-medium truncate">{media.title}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">About This Group</h3>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{groupInfo.description}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-purple-500">{groupInfo.members.toLocaleString()}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Members</div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-pink-500">{groupInfo.posts}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">Posts</div>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Group Rules</h4>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <li>• Be respectful and professional in all interactions</li>
                <li>• Share relevant UX/UI content and insights</li>
                <li>• No spam or self-promotion without permission</li>
                <li>• Help fellow designers with constructive feedback</li>
                <li>• Keep discussions focused on design topics</li>
              </ul>
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6">
            {/* Post Creator */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-start space-x-4">
                <DefaultAvatar name="Current User" size="md" />
                <div className="flex-1">
                  <textarea
                    value={postContent}
                    onChange={(e) => setPostContent(e.target.value)}
                    placeholder="Share something with the group..."
                    className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                    rows={3}
                  />
                  
                  {/* Privacy Selector */}
                  {/* <div className="mt-4 mb-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Who can see this post?
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      {privacyOptions.map(option => (
                        <button
                          key={option.id}
                          onClick={() => setSelectedPrivacy(option.id)}
                          className={`flex items-center space-x-2 p-3 rounded-lg border transition-all duration-200 ${
                            selectedPrivacy === option.id
                              ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                              : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                          }`}
                        >
                          <option.icon className="w-4 h-4" />
                          <div className="text-left">
                            <div className="text-sm font-medium">{option.label}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{option.description}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div> */}

                  <div className="flex items-center justify-between">
                    <div className="flex space-x-4">
                      <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-colors">
                        <Image className="w-5 h-5" />
                        <span className="text-sm font-medium">Photo</span>
                      </button>
                      <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors">
                        <Video className="w-5 h-5" />
                        <span className="text-sm font-medium">Video</span>
                      </button>
                      <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-yellow-500 transition-colors">
                        <Smile className="w-5 h-5" />
                        <span className="text-sm font-medium">Emoji</span>
                      </button>
                      <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors">
                        <MapPin className="w-5 h-5" />
                        <span className="text-sm font-medium">Location</span>
                      </button>
                    </div>
                    <button 
                      onClick={handlePostSubmit}
                      disabled={!postContent.trim()}
                      className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Post</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Group Posts */}
            {groupPosts.map(post => (
              <div key={post.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                {/* Post Header */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <DefaultAvatar name={post.author} size="md" />
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{post.author}</h3>
                        {post.isAdmin && (
                          <Crown className="w-4 h-4 text-yellow-500" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{post.time}</p>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </div>

                {/* Post Content */}
                <p className="text-gray-900 dark:text-white mb-4 leading-relaxed">{post.content}</p>

                {/* Post Image */}
                {post.image && (
                  <div className="mb-4 rounded-xl overflow-hidden">
                    <img 
                      src={post.image} 
                      alt="Post content"
                      className="w-full h-64 object-cover hover:scale-105 transition-transform duration-200 cursor-pointer"
                    />
                  </div>
                )}

                {/* Post Actions */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center space-x-6">
                    <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-all duration-200 hover:scale-105">
                      <Heart className="w-5 h-5" />
                      <span className="font-medium">{post.likes}</span>
                    </button>
                    <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-all duration-200 hover:scale-105">
                      <MessageCircle className="w-5 h-5" />
                      <span className="font-medium">{post.comments}</span>
                    </button>
                    <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-all duration-200 hover:scale-105">
                      <Share2 className="w-5 h-5" />
                      <span className="font-medium">{post.shares}</span>
                    </button>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-400">
                    <Eye className="w-4 h-4" />
                    <span className="text-sm">{post.likes * 3}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 lg:px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => navigate('/home')}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
              {groupInfo.name}
            </h1>
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
              <MoreHorizontal className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-4 lg:p-6">
        {/* Group Cover & Info */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden mb-6">
          {/* Cover Image */}
          <div className="relative h-48 md:h-64">
            <img 
              src={groupInfo.coverImage} 
              alt="Group cover"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
            <div className="absolute bottom-6 left-6 text-white">
              <h2 className="text-2xl md:text-3xl font-bold font-poppins mb-2">{groupInfo.name}</h2>
              <div className="flex items-center space-x-4 text-sm">
                <span className="flex items-center space-x-1">
                  <Users className="w-4 h-4" />
                  <span>{groupInfo.members.toLocaleString()} members</span>
                </span>
                <span>•</span>
                <span>{groupInfo.posts} posts</span>
              </div>
            </div>
          </div>

          {/* Group Actions */}
          <div className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl">
                {groupInfo.description}
              </p>
              <div className="flex space-x-3">
                {groupInfo.isJoined ? (
                  <>
                    <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105">
                      Participated
                    </button>
                    <button className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-6 py-2 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                      Leave group
                    </button>
                  </>
                ) : (
                  <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105">
                    Join the group
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm">{tab.label}</span>
              </button>
            ))}
          </div>
          
          <div className="p-6">
            {renderTabContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GroupPage;