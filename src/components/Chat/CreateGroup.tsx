import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, X, Search, CameraIcon } from "lucide-react";
import Avatar from "../Avatar";
import { useCreateGroup } from "../../hooks/ChatHooks/useCreateGroup";

interface CreateGroupProps {
  onClose: () => void;
  onGroupCreated: () => void;
}

const CreateGroup: React.FC<CreateGroupProps> = ({
  onClose,
  onGroupCreated,
}) => {
  const {
    friendList,
    searchFriendsInputValue,
    setSearchFriendsInputValue,
    handleAvatarChange,
    groupAvatarPreview,
    handleCreateGroup,
    selectedMembers,
    setSelectedMembers,
    groupName,
    setGroupName,
  } = useCreateGroup();

  const handleCreateNewGroup = async () => {
    try {
      handleCreateGroup();
      onGroupCreated();
      onClose();
    } catch (error) {
      console.error("Error creating group:", error);
    }
  };
  useEffect(() => {
    // Disable scroll khi popup mount
    document.body.classList.add("overflow-hidden");

    return () => {
      // Enable scroll lại khi popup unmount
      document.body.classList.remove("overflow-hidden");
    };
  }, []);
  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/60'>
      <motion.div
        initial={{ opacity: 0, x: 300 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 300 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className='w-full max-w-md h-[85%] flex flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden'
      >
        {/* Header */}
        <div className='flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white'>
          <div className='flex items-center space-x-3'>
            <button
              onClick={onClose}
              className='hover:bg-white/20 p-2 rounded-md transition'
            >
              <ArrowLeft className='w-5 h-5' />
            </button>
            <h2 className='text-lg font-semibold'>Create Group Chat</h2>
          </div>
          <button
            onClick={onClose}
            className='hover:bg-white/20 p-2 rounded-md transition'
          >
            <X className='w-5 h-5' />
          </button>
        </div>

        {/* Content */}
        <div className='flex-1 p-5 overflow-y-auto space-y-5 scrollbar-hide'>
          {/* Group Avatar */}
          <div className='flex items-center space-x-4 justify-center'>
            <div className='relative'>
              <Avatar
                src={
                  groupAvatarPreview ||
                  "https://res.cloudinary.com/doxtbwyyc/image/upload/v1754065338/image_copy_yjz7dz.png"
                }
                size='xl'
                className='ring-2 ring-purple-500'
              />
              <label className='absolute bottom-0 right-0 p-1 bg-white rounded-full shadow cursor-pointer'>
                <CameraIcon className='w-4 h-4 text-gray-500 hover:text-blue-600' />
                <input
                  type='file'
                  accept='image/*'
                  onChange={handleAvatarChange}
                  className='absolute inset-0 opacity-0 cursor-pointer'
                />
              </label>
            </div>
          </div>

          {/* Group Name */}
          <div>
            <label className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block'>
              Group Name
            </label>
            <input
              type='text'
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder='Awesome Squad'
              className='w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none'
            />
          </div>

          {/* Member Search */}
          <div>
            <label className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block'>
              Add Members
            </label>
            <div className='relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400' />
              <input
                type='text'
                value={searchFriendsInputValue}
                onChange={(e) => setSearchFriendsInputValue(e.target.value)}
                placeholder='Search friends...'
                className='w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none'
              />
            </div>
          </div>

          {/* Selected Members */}
          {selectedMembers.length > 0 && (
            <div>
              <p className='text-sm font-medium text-gray-700 dark:text-gray-300 mb-2'>
                Selected Members ({selectedMembers.length})
              </p>
              <div className='flex flex-wrap gap-2'>
                {selectedMembers.map((member) => (
                  <div
                    key={member._id}
                    className='flex items-center space-x-2 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 px-3 py-1 rounded-full text-sm'
                  >
                    <Avatar
                      src={member.avatar_url}
                      name={member.fullName}
                      size='sm'
                    />
                    <span>{member.fullName}</span>
                    <button
                      onClick={() =>
                        setSelectedMembers((prev) =>
                          prev.filter((m) => m._id !== member._id)
                        )
                      }
                      className='hover:text-red-500'
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friend List */}
          <div className='space-y-2 max-h-[200px] overflow-y-auto pr-1'>
            {friendList.length > 0 &&
              friendList
                .filter(
                  (friend) =>
                    !selectedMembers.some(
                      (selected) => selected._id === friend._id
                    )
                )
                .map((friend) => (
                  <div
                    key={friend._id}
                    className='flex items-center justify-between px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:shadow-sm transition'
                  >
                    <div className='flex items-center space-x-3'>
                      <Avatar
                        src={friend.avatar_url}
                        name={friend.fullName}
                        size='sm'
                      />
                      <span className='text-gray-800 dark:text-gray-100 font-medium'>
                        {friend.fullName}
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        setSelectedMembers((prev) => [...prev, friend])
                      }
                      className='text-sm text-purple-600 hover:text-purple-800 font-semibold'
                    >
                      Add
                    </button>
                  </div>
                ))}
          </div>
        </div>

        {/* Footer */}
        <div className='p-4 border-t border-gray-200 dark:border-gray-700'>
          <button
            onClick={handleCreateNewGroup}
            disabled={!groupName.trim() || selectedMembers.length === 0}
            className='w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed'
          >
            Create Group
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default CreateGroup;
