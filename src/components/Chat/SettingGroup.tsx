import { motion } from "framer-motion";
import {
  ArrowLeft,
  X,
  Camera,
  Edit3,
  UserPlus,
  Crown,
  Users,
  VolumeX,
  LogOut,
  Trash2,
  Settings,
  Shield,
  AlertTriangle,
} from "lucide-react";
import { useState, useEffect } from "react";
import Avatar from "../Avatar";
import { useAuth } from "../../contexts/AuthContext";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { useGroupSettings } from "../../hooks/ChatHooks/useGroupSettings";
import AddMemberModal from "./AddMemberModal";

interface SettingsGroupProps {
  onClose: () => void;
  selectedChat?: ChatItem | null;
  onGroupUpdated?: () => void;
}

const SettingsGroup = ({
  onClose,
  selectedChat,
  onGroupUpdated,
}: SettingsGroupProps) => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [groupName, setGroupName] = useState(selectedChat?.name || "");
  const [showMembers, setShowMembers] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);

  const {
    loading,
    error,
    updateGroupName,
    updateGroupAvatar,
    addMembers,
    removeMember,
    changeMemberRole,
    leaveGroup,
    deleteGroup,
    muteGroup,
  } = useGroupSettings();

  // Only show settings for group chats
  if (!selectedChat || selectedChat.type !== "group") {
    return null;
  }

  // Check if current user is admin
  const currentUserMember = selectedChat?.members?.find(
    (member: any) => member.userId._id === user?._id
  );
  const isAdmin = currentUserMember?.role === "admin";
  const members = selectedChat?.members || [];

  useEffect(() => {
    // Disable scroll when popup is open
    document.body.classList.add("overflow-hidden");
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, []);

  useEffect(() => {
    setGroupName(selectedChat?.name || "");
  }, [selectedChat?.name]);

  const handleUpdateGroupName = async () => {
    if (
      !groupName.trim() ||
      groupName === selectedChat?.name ||
      !selectedChat?.channelId
    ) {
      setIsEditing(false);
      return;
    }

    try {
      await updateGroupName(selectedChat.channelId, groupName);
      setIsEditing(false);
      onGroupUpdated?.();
    } catch (error) {
      console.error("Error updating group name:", error);
      setGroupName(selectedChat?.name || "");
    }
  };

  const handleChangeAvatar = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file && selectedChat?.channelId) {
        try {
          // Convert file to base64 or upload to cloudinary
          const reader = new FileReader();
          reader.onload = async (event) => {
            const base64 = event.target?.result as string;
            await updateGroupAvatar(selectedChat.channelId, base64);
            onGroupUpdated?.();
          };
          reader.readAsDataURL(file);
        } catch (error) {
          console.error("Error updating avatar:", error);
        }
      }
    };
    input.click();
  };

  const handleAddMember = () => {
    setShowAddMember(true);
  };

  const handleAddMembers = async (memberIds: string[]) => {
    if (!selectedChat?.channelId) return;

    try {
      await addMembers(selectedChat.channelId, memberIds);
      setShowAddMember(false);
      onGroupUpdated?.();
    } catch (error) {
      console.error("Error adding members:", error);
    }
  };

  const handlePromoteToAdmin = async (memberId: string) => {
    if (!selectedChat?.channelId) return;

    try {
      await changeMemberRole(selectedChat.channelId, memberId, "admin");
      onGroupUpdated?.();
    } catch (error) {
      console.error("Error promoting member:", error);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedChat?.channelId) return;

    try {
      await removeMember(selectedChat.channelId, memberId);
      onGroupUpdated?.();
    } catch (error) {
      console.error("Error removing member:", error);
    }
  };

  const handleMuteGroup = async () => {
    if (!selectedChat?.channelId) return;

    try {
      await muteGroup(selectedChat.channelId);
      // TODO: Update local state or show success message
    } catch (error) {
      console.error("Error muting group:", error);
    }
  };

  const handleLeaveGroup = async () => {
    if (!selectedChat?.channelId) return;

    try {
      await leaveGroup(selectedChat.channelId);
      onGroupUpdated?.();
      onClose();
    } catch (error) {
      console.error("Error leaving group:", error);
    }
  };

  const handleDeleteGroup = async () => {
    if (!selectedChat?.channelId) return;

    try {
      await deleteGroup(selectedChat.channelId);
      onGroupUpdated?.();
      onClose();
    } catch (error) {
      console.error("Error deleting group:", error);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-md h-[85%] flex flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white">
            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                className="hover:bg-white/20 p-2 rounded-md transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold">Group Chat Settings</h2>
            </div>
            <button
              onClick={onClose}
              className="hover:bg-white/20 p-2 rounded-md transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-red-100 dark:bg-red-900 border-l-4 border-red-500">
              <p className="text-red-700 dark:text-red-200 text-sm">{error}</p>
            </div>
          )}

          {/* Content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {/* Group Info Section */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="flex flex-col items-center space-y-4">
                {/* Group Avatar */}
                <div className="relative">
                  <Avatar
                    src={selectedChat?.avatar}
                    name={selectedChat?.name || "Group"}
                    size="xl"
                    className="ring-2 ring-purple-500"
                  />
                  {isAdmin && (
                    <button
                      onClick={handleChangeAvatar}
                      disabled={loading}
                      className="absolute bottom-0 right-0 p-1.5 bg-purple-500 text-white rounded-full shadow-lg hover:bg-purple-600 transition-colors disabled:opacity-50"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Group Name */}
                <div className="text-center w-full">
                  {isEditing ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={groupName}
                        onChange={(e) => setGroupName(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && handleUpdateGroupName()
                        }
                        onBlur={handleUpdateGroupName}
                        className="flex-1 px-3 py-2 text-center font-semibold text-lg bg-gray-100 dark:bg-gray-800 rounded-lg border-none outline-none focus:ring-2 focus:ring-purple-500"
                        autoFocus
                        disabled={loading}
                      />
                      <button
                        onClick={handleUpdateGroupName}
                        disabled={loading}
                        className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900 rounded-lg transition-colors disabled:opacity-50"
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2">
                      <h3 className="font-semibold text-lg text-gray-900 dark:text-white">
                        {selectedChat?.name || "Group Chat"}
                      </h3>
                      {isAdmin && (
                        <button
                          onClick={() => setIsEditing(true)}
                          className="p-1 text-gray-500 hover:text-purple-600 transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {members.length} members
                  </p>
                </div>
              </div>
            </div>

            {/* Admin Actions */}
            {isAdmin && (
              <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                  <Shield className="w-4 h-4 mr-2" />
                  Admin Actions
                </h4>
                <div className="space-y-2">
                  <button
                    onClick={handleAddMember}
                    disabled={loading}
                    className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <UserPlus className="w-5 h-5 text-blue-500" />
                    <span className="text-gray-900 dark:text-white">
                      Add Members
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Members Section */}
            <div className="p-4">
              <button
                onClick={() => setShowMembers(!showMembers)}
                className="w-full flex items-center justify-between mb-3"
              >
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center">
                  <Users className="w-4 h-4 mr-2" />
                  Members ({members.length})
                </h4>
                <motion.div
                  animate={{ rotate: showMembers ? 180 : 0 }}
                  className="text-gray-400"
                >
                  ▼
                </motion.div>
              </button>

              {showMembers && (
                <div className="space-y-2 max-h-64 overflow-y-auto scrollbar-thin">
                  {members.map((member: any) => (
                    <div
                      key={member._id}
                      className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar
                          src={member.userId?.avatar_url}
                          name={member.userId?.fullName}
                          size="sm"
                        />
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {member.userId?.fullName || "Unknown User"}
                            {member.userId?._id === user?._id && " (You)"}
                          </p>
                          <div className="flex items-center space-x-2">
                            <span
                              className={`text-xs px-2 py-1 rounded-full ${
                                member.role === "admin"
                                  ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                                  : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                              }`}
                            >
                              {member.role === "admin" ? "Admin" : "Member"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Member Actions (only for admin) */}
                      {isAdmin && member.userId?._id !== user?._id && (
                        <div className="flex items-center space-x-1">
                          {member.role !== "admin" && (
                            <button
                              onClick={() => handlePromoteToAdmin(member._id)}
                              disabled={loading}
                              className="p-2 text-yellow-500 hover:bg-yellow-100 dark:hover:bg-yellow-900 rounded-lg transition-colors disabled:opacity-50"
                              title="Promote to Admin"
                            >
                              <Crown className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => handleRemoveMember(member._id)}
                            disabled={loading}
                            className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors disabled:opacity-50"
                            title="Remove Member"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* General Actions */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                <Settings className="w-4 h-4 mr-2" />
                Actions
              </h4>
              <div className="space-y-2">
                <button
                  onClick={handleMuteGroup}
                  disabled={loading}
                  className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
                >
                  <VolumeX className="w-5 h-5 text-orange-500" />
                  <span className="text-gray-900 dark:text-white">
                    Mute Group
                  </span>
                </button>

                <button
                  onClick={() => setShowLeaveConfirm(true)}
                  disabled={loading}
                  className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors disabled:opacity-50"
                >
                  <LogOut className="w-5 h-5 text-red-500" />
                  <span className="text-gray-900 dark:text-white">
                    Leave Group
                  </span>
                </button>

                {/* Delete Group (only for admin) */}
                {isAdmin && (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={loading}
                    className="w-full flex items-center space-x-3 p-3 text-left hover:bg-red-100 dark:hover:bg-red-900 rounded-lg transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-5 h-5 text-red-500" />
                    <span className="text-red-600 dark:text-red-400">
                      Delete Group
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm mx-4"
          >
            <div className="flex items-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-500 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Delete Group
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete this group? This action cannot be
              undone.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteGroup}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Leave Confirmation Modal */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-sm mx-4"
          >
            <div className="flex items-center mb-4">
              <LogOut className="w-6 h-6 text-orange-500 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Leave Group
              </h3>
            </div>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to leave this group? You'll need to be
              re-invited to join again.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowLeaveConfirm(false)}
                className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleLeaveGroup}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
              >
                Leave
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Add Member Modal */}
      <AddMemberModal
        isOpen={showAddMember}
        onClose={() => setShowAddMember(false)}
        onAddMembers={handleAddMembers}
        existingMemberIds={members
          .map((member: any) => member.userId?._id)
          .filter(Boolean)}
        loading={loading}
      />
    </>
  );
};

export default SettingsGroup;
