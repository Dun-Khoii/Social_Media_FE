import React, { useState } from 'react';
import { Dialog } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Image, 
  Video, 
  Smile, 
  MapPin, 
  Users, 
  Globe, 
  Lock, 
  Send,
  Paperclip,
  AtSign
} from 'lucide-react';
import DefaultAvatar from './DefaultAvatar';
import { useApp } from '../contexts/AppContext';
import { createPost } from '../api';

interface PostPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const PostPopup: React.FC<PostPopupProps> = ({ isOpen, onClose }) => {
  const [content, setContent] = useState('');
  const [selectedPrivacy, setSelectedPrivacy] = useState('public');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { currentUser, fetchPosts, setError } = useApp();

  const privacyOptions = [
    { id: 'public', label: 'Public', icon: Globe, description: 'Everyone can see this article' },
    { id: 'friends', label: 'Friend', icon: Users, description: 'Only your friends can see' },
    { id: 'private', label: 'Just me', icon: Lock, description: 'Only you can see this post' }
  ];

  // const userGroups = [
  //   { id: '', label: 'Dòng thời gian của bạn', description: 'Đăng lên trang cá nhân của bạn' },
  //   { id: 'ux-designers', label: 'Cộng đồng nhà thiết kế UX', description: '1,250 thành viên' },
  //   { id: 'frontend-devs', label: 'Lập trình viên Frontend', description: '890 thành viên' },
  //   { id: 'creative-minds', label: 'Tư duy sáng tạo', description: '456 thành viên' }
  // ];

  const handleSubmit = async () => {
    if (content.trim() && !isSubmitting) {
      setIsSubmitting(true);
      try {
        await createPost({
          content: content.trim(),
          privacy: selectedPrivacy,
          media: attachments.length > 0 ? attachments : undefined
        });
        
        // Refresh posts after successful creation
        await fetchPosts();
        
        // Reset form and close popup
        setContent('');
        setAttachments([]);
        onClose();
      } catch (error) {
        console.error('Error creating post:', error);
        setError('Không thể tạo bài viết. Vui lòng thử lại.');
      } finally {
        setIsSubmitting(false);
      }
    }
  };
        content,
        images: [],
        reactions: ['👍', '❤️'],
        likes: 0,
        comments: 0,
        shares: 0
      };
      
      onPost(newPost);
      setContent('');
      setSelectedPrivacy('public');
      setSelectedGroup('');
      setAttachments([]);
      onClose();
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setAttachments(prev => [...prev, ...files]);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          open={isOpen}
          onClose={onClose}
          className="relative z-50"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
          
          <div className="fixed inset-0 flex items-center justify-center p-4 overflow-y-auto">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[90vh] overflow-y-auto my-8"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 sticky top-0 bg-white dark:bg-gray-800 z-10">
                <Dialog.Title className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
                  Create post
                </Dialog.Title>
                <button
                  onClick={onClose}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-6">
                {/* User Info */}
                <div className="flex items-center space-x-3">
                  <DefaultAvatar name="Dat Dev" size="md" />
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">Dat Dev</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">@datdev</p>
                  </div>
                </div>

                {/* Post Content */}
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="What are you thinking?"
                  className="w-full p-4 border border-gray-200 dark:border-gray-600 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 transition-all duration-200"
                  rows={4}
                />

                {/* Group Selection */}
                {/* <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Đăng tới
                  </label>
                  <div className="space-y-2">
                    {userGroups.map(group => (
                      <button
                        key={group.id}
                        onClick={() => setSelectedGroup(group.id)}
                        className={`w-full flex items-center justify-between p-3 rounded-lg border transition-all duration-200 ${
                          selectedGroup === group.id
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <DefaultAvatar name={group.label} size="sm" />
                          <div className="text-left">
                            <div className="font-medium text-gray-900 dark:text-white">{group.label}</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{group.description}</div>
                          </div>
                        </div>
                        <div className={`w-4 h-4 rounded-full border-2 ${
                          selectedGroup === group.id
                            ? 'border-purple-500 bg-purple-500'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}>
                          {selectedGroup === group.id && (
                            <div className="w-full h-full rounded-full bg-white scale-50"></div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div> */}

                {/* Privacy Settings */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Who can see this post?
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {privacyOptions.map(option => (
                      <button
                        key={option.id}
                        onClick={() => setSelectedPrivacy(option.id)}
                        className={`flex items-center space-x-3 p-3 rounded-lg border transition-all duration-200 ${
                          selectedPrivacy === option.id
                            ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
                            : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                        }`}
                      >
                        <option.icon className="w-5 h-5" />
                        <div className="text-left">
                          <div className="font-medium">{option.label}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">{option.description}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Attachments */}
                {attachments.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                      Attachments
                    </label>
                    <div className="space-y-2">
                      {attachments.map((file, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <Paperclip className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-900 dark:text-white">{file.name}</span>
                          </div>
                          <button
                            onClick={() => setAttachments(prev => prev.filter((_, i) => i !== index))}
                            className="text-red-500 hover:text-red-600 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 sticky bottom-0">
                <div className="flex space-x-4">
                  <label className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-green-500 transition-colors cursor-pointer">
                    <Image className="w-5 h-5" />
                    <span className="text-sm font-medium">Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <label className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-blue-500 transition-colors cursor-pointer">
                    <Video className="w-5 h-5" />
                    <span className="text-sm font-medium">Video</span>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-yellow-500 transition-colors">
                    <Smile className="w-5 h-5" />
                    <span className="text-sm font-medium">Emoji</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors">
                    <MapPin className="w-5 h-5" />
                    <span className="text-sm font-medium">Location</span>
                  </button>
                  <button className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 hover:text-purple-500 transition-colors">
                    <AtSign className="w-5 h-5" />
                    <span className="text-sm font-medium">Tag</span>
                  </button>
                </div>
                <button
                  onClick={handleSubmit}
                  disabled={!content.trim()}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Post</span>
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default PostPopup;