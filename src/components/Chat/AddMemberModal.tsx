import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { X, Search, UserPlus } from "lucide-react";
import Avatar from "../Avatar";
import { searchFriends, searchMyFriends } from "../../api";
import useDebounce from "../../hooks/useDebounce";

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddMembers: (memberIds: string[]) => void;
  existingMemberIds: string[];
  loading?: boolean;
}

const AddMemberModal: React.FC<AddMemberModalProps> = ({
  isOpen,
  onClose,
  onAddMembers,
  existingMemberIds,
  loading = false,
}) => {
  const [searchValue, setSearchValue] = useState("");
  const [friends, setFriends] = useState<any[]>([]);
  const [selectedMembers, setSelectedMembers] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);

  const debouncedSearch = useDebounce(searchValue, 300);

  useEffect(() => {
    if (!isOpen) {
      setSearchValue("");
      setSelectedMembers([]);
      setFriends([]);
    }
  }, [isOpen]);

  useEffect(() => {
    if (debouncedSearch && isOpen) {
      searchForFriends();
    } else {
      setFriends([]);
    }
  }, [debouncedSearch, isOpen]);

  const searchForFriends = async () => {
    setSearchLoading(true);
    try {
      const response = await searchMyFriends(debouncedSearch);
      if (response.status === 200) {
        // Filter out existing members
        const filteredFriends = response.data.filter(
          (friend: any) => !existingMemberIds.includes(friend._id)
        );
        setFriends(filteredFriends);
      }
    } catch (error) {
      console.error("Error searching friends:", error);
    } finally {
      setSearchLoading(false);
    }
  };

  const toggleMemberSelection = (friend: any) => {
    setSelectedMembers((prev) => {
      const isSelected = prev.some((member) => member._id === friend._id);
      if (isSelected) {
        return prev.filter((member) => member._id !== friend._id);
      } else {
        return [...prev, friend];
      }
    });
  };

  const handleAddMembers = () => {
    const memberIds = selectedMembers.map((member) => member._id);
    onAddMembers(memberIds);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden m-4"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white">
          <h2 className="text-lg font-semibold">Add Members</h2>
          <button
            onClick={onClose}
            className="hover:bg-white/20 p-1 rounded-md transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder="Search friends..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
            />
          </div>

          {/* Selected Members */}
          {selectedMembers.length > 0 && (
            <div className="mb-4">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Selected ({selectedMembers.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedMembers.map((member) => (
                  <div
                    key={member._id}
                    className="flex items-center space-x-2 bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-200 px-3 py-1 rounded-full text-sm"
                  >
                    <Avatar
                      src={member.avatar_url}
                      name={member.fullName}
                      size="sm"
                    />
                    <span>{member.fullName}</span>
                    <button
                      onClick={() => toggleMemberSelection(member)}
                      className="hover:text-red-500 ml-1"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Friends List */}
          <div className="max-h-64 overflow-y-auto">
            {searchLoading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500 mx-auto"></div>
                <p className="text-sm text-gray-500 mt-2">Searching...</p>
              </div>
            ) : friends.length > 0 ? (
              <div className="space-y-2">
                {friends.map((friend) => {
                  const isSelected = selectedMembers.some(
                    (member) => member._id === friend._id
                  );
                  return (
                    <div
                      key={friend._id}
                      className={`flex items-center justify-between p-3 rounded-lg border transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-700"
                          : "border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                      }`}
                      onClick={() => toggleMemberSelection(friend)}
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar
                          src={friend.avatar_url}
                          name={friend.fullName}
                          size="sm"
                        />
                        <span className="text-gray-800 dark:text-gray-100 font-medium">
                          {friend.fullName}
                        </span>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          isSelected
                            ? "bg-purple-500 border-purple-500"
                            : "border-gray-300 dark:border-gray-600"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : searchValue && !searchLoading ? (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">
                  No friends found
                </p>
              </div>
            ) : (
              <div className="text-center py-8">
                <UserPlus className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500 dark:text-gray-400">
                  Search for friends to add
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleAddMembers}
            disabled={selectedMembers.length === 0 || loading}
            className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading
              ? "Adding..."
              : `Add ${selectedMembers.length} Member${
                  selectedMembers.length > 1 ? "s" : ""
                }`}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AddMemberModal;
