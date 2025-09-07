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
  MoreHorizontal,
  Volume2,
  User,
  MessageCircle,
  UserCog,
} from "lucide-react";
import { useState, useEffect } from "react";
import Avatar from "../Avatar";
import { useAuth } from "../../contexts/AuthContext";
import { ChatItem } from "../../hooks/ChatHooks/useChatList";
import { useGroupSettings } from "../../hooks/ChatHooks/useGroupSettings";
import AddMemberModal from "./AddMemberModal";
import { getChannelByUserId, getChannelDetails } from "../../api/chat-channel";
import { Link } from "react-router-dom";

interface SettingsGroupProps {
  onClose: () => void;
  selectedChat?: ChatItem | null;
  onGroupUpdated?: () => void;
  setSelectedChat?: (chat: ChatItem | null) => void;
}

const SettingsGroup = ({
  onClose,
  selectedChat,
  onGroupUpdated,
  setSelectedChat,
}: SettingsGroupProps) => {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [groupName, setGroupName] = useState(selectedChat?.name || "");
  const [showMembers, setShowMembers] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const [members, setMembers] = useState(selectedChat?.members || []);
  const [activeMenuMemberId, setActiveMenuMemberId] = useState<string | null>(
    null
  );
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

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest(".member-menu")) {
        setActiveMenuMemberId(null);
      }
    };

    if (activeMenuMemberId) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [activeMenuMemberId]);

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
      const result = await updateGroupName(selectedChat.channelId, groupName);
      setSelectedChat((prev) => ({
        ...prev,
        name: result.data.name,
      }));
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
          await updateGroupAvatar(selectedChat.channelId, file);
          onGroupUpdated?.();
          setSelectedChat((prev) => ({
            ...prev,
            avatar: URL.createObjectURL(file),
          }));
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
      const res = await addMembers(selectedChat.channelId, memberIds);
      setShowAddMember(false);
      onGroupUpdated?.();
      setMembers(res.data.members || []);
      setSelectedChat((prev) => ({
        ...prev,
        members: res.data.members || [],
      }));
    } catch (error) {
      console.error("Error adding members:", error);
    }
  };

  const handleChangeRole = async (memberId: string, role: string) => {
    if (!selectedChat?.channelId) return;

    try {
      await changeMemberRole(selectedChat.channelId, memberId, role);
      onGroupUpdated?.();
      const member = await getChannelDetails(selectedChat.channelId);
      setMembers(member.data.members || []);
      setSelectedChat((prev) => ({
        ...prev,
        members: member.data.members || [],
      }));
    } catch (error) {
      console.error("Error changing member role:", error);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedChat?.channelId) return;

    try {
      await removeMember(selectedChat.channelId, memberId);
      onGroupUpdated?.();
      const member = await getChannelDetails(selectedChat.channelId);
      setMembers(member.data.members || []);
      setSelectedChat((prev) => ({
        ...prev,
        members: member.data.members || [],
      }));
    } catch (error) {
      console.error("Error removing member:", error);
    }
  };

  const handleMuteGroup = async () => {
    if (!selectedChat?.channelId) return;

    const me = selectedChat.members?.find((m) => m.userId._id === user?._id);

    if (!me) {
      console.warn("Không tìm thấy user trong group");
      return;
    }

    try {
      await muteGroup(selectedChat.channelId, !me.isMuted);
      onGroupUpdated?.();
      const member = await getChannelDetails(selectedChat.channelId);
      setSelectedChat((prev) => ({
        ...prev,
        members: member.data.members || [],
      }));
    } catch (error) {
      console.error("Error muting group:", error);
    }
  };

  const handleLeaveGroup = async () => {
    if (!selectedChat?.channelId) return;
    setShowLeaveConfirm(false);

    try {
      await leaveGroup(selectedChat.channelId);
      onGroupUpdated?.();
      setSelectedChat(null);
      onClose();
    } catch (error) {
      if (error.response?.status === 403) {
        setShowAlert(true);
        return;
      }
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
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, x: 300, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 300, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="w-full max-w-md h-[90%] flex flex-col bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-200/20 dark:border-gray-700/20"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-purple-600 via-purple-600 to-pink-500 text-white">
            <div className="flex items-center space-x-3">
              <button
                onClick={onClose}
                className="hover:bg-white/20 p-2 rounded-xl transition-all duration-200 hover:scale-105"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h2 className="text-xl font-semibold">Group Settings</h2>
                <p className="text-sm text-purple-100 opacity-90">
                  Manage your group
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="hover:bg-white/20 p-2 rounded-xl transition-all duration-200 hover:scale-105"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto scrollbar-thin">
            {/* Group Info Section */}
            <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gradient-to-b from-gray-50/50 to-white dark:from-gray-800/50 dark:to-gray-900">
              <div className="flex flex-col items-center space-y-4">
                {/* Group Avatar */}
                <div className="relative group/avatar">
                  <Avatar
                    src={selectedChat?.avatar}
                    name={selectedChat?.name || "Group"}
                    size="xl"
                    className="ring-4 ring-purple-500/20 shadow-lg transition-all duration-300 group-hover/avatar:ring-purple-500/40"
                  />
                  {isAdmin && (
                    <button
                      onClick={handleChangeAvatar}
                      disabled={loading}
                      className="absolute bottom-0 right-0 p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl hover:scale-110 transition-all duration-200 disabled:opacity-50 disabled:hover:scale-100"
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
                        className="flex-1 px-4 py-3 text-center font-semibold text-xl bg-white dark:bg-gray-800 rounded-xl border-2 border-purple-200 dark:border-purple-700 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-200"
                        autoFocus
                        disabled={loading}
                        placeholder="Enter group name..."
                      />
                      <button
                        onClick={handleUpdateGroupName}
                        disabled={loading}
                        className="p-3 text-white bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 rounded-xl transition-all duration-200 disabled:opacity-50 shadow-lg hover:shadow-xl"
                      >
                        ✓
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-center space-x-2 group/name">
                      <h3 className="font-semibold text-2xl text-gray-900 dark:text-white">
                        {selectedChat?.name || "Group Chat"}
                      </h3>
                      {isAdmin && (
                        <button
                          onClick={() => setIsEditing(true)}
                          className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg transition-all duration-200 opacity-0 group-hover/name:opacity-100"
                        >
                          <Edit3 className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  )}
                  <div className="flex items-center justify-center space-x-2 mt-2">
                    <div className="flex items-center space-x-1 px-3 py-1 bg-purple-100 dark:bg-purple-900/30 rounded-full">
                      <Users className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                      <span className="text-base font-medium text-purple-700 dark:text-purple-300">
                        {members.length} members
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Actions */}
            {isAdmin && (
              <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                <h4 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-4 flex items-center">
                  <div className="p-1.5 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg mr-3">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  Admin Actions
                </h4>
                <div className="space-y-2">
                  <button
                    onClick={handleAddMember}
                    disabled={loading}
                    className="w-full flex items-center space-x-4 p-4 text-left hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 dark:hover:from-blue-900/10 dark:hover:to-indigo-900/10 rounded-xl transition-all duration-200 disabled:opacity-50 border border-transparent hover:border-blue-100 dark:hover:border-blue-800/30 group"
                  >
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl group-hover:bg-blue-200 dark:group-hover:bg-blue-900/50 transition-colors">
                      <UserPlus className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <span className="text-gray-900 dark:text-white font-medium text-base">
                        Add Members
                      </span>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Invite new people to the group
                      </p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Members Section */}
            <div className="p-4">
              <button
                onClick={() => setShowMembers(!showMembers)}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-xl transition-all duration-200 group"
              >
                <h4 className="text-base font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                  <div className="p-1.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg mr-3">
                    <Users className="w-5 h-5 text-white" />
                  </div>
                  Members ({members.length})
                </h4>
                <motion.div
                  animate={{ rotate: showMembers ? 180 : 0 }}
                  className="text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </motion.div>
              </button>

              {showMembers && (
                <motion.div
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3 max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-purple-300 dark:scrollbar-thumb-purple-600 scrollbar-track-gray-100 dark:scrollbar-track-gray-800"
                >
                  {members.map((member: any) => (
                    <div
                      key={member._id}
                      className="group flex items-center justify-between p-3 hover:bg-gradient-to-r hover:from-purple-50 hover:to-pink-50 dark:hover:from-purple-900/10 dark:hover:to-pink-900/10 rounded-xl transition-all duration-200 border border-transparent hover:border-purple-100 dark:hover:border-purple-800/30"
                    >
                      <div className="flex items-center space-x-3">
                        <Avatar
                          src={member.userId?.avatar_url}
                          name={member.userId?.fullName}
                          size="sm"
                        />
                        <div>
                          <p className="font-medium text-base text-gray-900 dark:text-white">
                            {member.userId?.fullName || "Unknown User"}
                            {member.userId?._id === user?._id && " (You)"}
                          </p>
                          <div className="flex items-center space-x-2">
                            <span
                              className={`text-sm px-2 py-1 rounded-full ${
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

                      {/* Member Actions Menu (only for admin) */}
                      {isAdmin && member.userId?._id !== user?._id && (
                        <div className="relative member-menu">
                          <button
                            onClick={() =>
                              setActiveMenuMemberId(
                                activeMenuMemberId === member.userId._id
                                  ? null
                                  : member.userId._id
                              )
                            }
                            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-700 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                          >
                            <MoreHorizontal className="w-5 h-5" />
                          </button>

                          {/* Dropdown Menu */}
                          {activeMenuMemberId === member.userId._id && (
                            <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-2xl z-50 overflow-hidden">
                              <div className="py-1">
                                <Link
                                  to={`/profile/${member.userId._id}`}
                                  onClick={() => {
                                    onClose();
                                    setActiveMenuMemberId(null);
                                  }}
                                  className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gradient-to-r hover:from-red-50 hover:to-rose-50 dark:hover:from-red-900/20 dark:hover:to-rose-900/20 transition-all duration-200 disabled:opacity-50 group/item"
                                >
                                  <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded-lg group-hover/item:bg-blue-200 dark:group-hover/item:bg-blue-900/50 transition-colors">
                                    <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                  </div>
                                  <span className="text-base font-medium text-gray-900 dark:text-white">
                                    View Profile
                                  </span>
                                </Link>
                                <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                                <button
                                  onClick={async () => {
                                    const channelItem =
                                      await getChannelByUserId(member.userId._id);
                                    console.log("channelItem", channelItem);
                                    setSelectedChat(channelItem.data);
                                    onClose();
                                    setActiveMenuMemberId(null);
                                  }}
                                  disabled={loading}
                                  className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gradient-to-r transition-all duration-200 disabled:opacity-50 group/item"
                                >
                                  <div className="p-1.5 bg-green-100 dark:bg-green-900/30 rounded-lg group-hover/item:bg-green-200 dark:group-hover/item:bg-green-900/50 transition-colors">
                                    <MessageCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                                  </div>
                                  <span className="text-base font-medium text-gray-900 dark:text-white">
                                    Send Message
                                  </span>
                                </button>
                                <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                                <button
                                  onClick={() => {
                                    handleChangeRole(
                                      member.userId._id,
                                      member.role === "admin"
                                        ? "member"
                                        : "admin"
                                    );
                                    setActiveMenuMemberId(null);
                                  }}
                                  disabled={loading}
                                  className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gradient-to-r hover:from-yellow-50 hover:to-amber-50 dark:hover:from-yellow-900/20 dark:hover:to-amber-900/20 transition-all duration-200 disabled:opacity-50 group/item"
                                >
                                  <div className="p-1.5 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg group-hover/item:bg-yellow-200 dark:group-hover/item:bg-yellow-900/50 transition-colors">
                                    {member.role === "admin" ? (
                                      <UserCog className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                                    ) : (
                                      <Crown className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                                    )}
                                  </div>
                                  <span className="text-base font-medium text-gray-900 dark:text-white">
                                    {member.role === "admin"
                                      ? "Unset Admin"
                                      : "Set Admin"}
                                  </span>
                                </button>

                                <div className="border-t border-gray-100 dark:border-gray-700 my-1"></div>
                                <button
                                  onClick={() => {
                                    handleRemoveMember(member.userId._id);
                                    setActiveMenuMemberId(null);
                                  }}
                                  disabled={loading}
                                  className="w-full flex items-center space-x-3 px-4 py-3 text-left hover:bg-gradient-to-r hover:from-red-50 hover:to-rose-50 dark:hover:from-red-900/20 dark:hover:to-rose-900/20 transition-all duration-200 disabled:opacity-50 group/item"
                                >
                                  <div className="p-1.5 bg-red-100 dark:bg-red-900/30 rounded-lg group-hover/item:bg-red-200 dark:group-hover/item:bg-red-900/50 transition-colors">
                                    <Trash2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                                  </div>
                                  <div>
                                    <span className="text-base font-medium text-red-600 dark:text-red-400">
                                      Remove Member
                                    </span>
                                  </div>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </div>

            {/* General Actions */}
            <div className="p-4 border-t border-gray-100 dark:border-gray-700">
              <button
                onClick={() => setShowActions(!showActions)}
                className="w-full flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-800/50 rounded-xl transition-all duration-200 group"
              >
                <h4 className="text-base font-semibold text-gray-700 dark:text-gray-300 flex items-center">
                  <div className="p-1.5 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg mr-3">
                    <Settings className="w-5 h-5 text-white" />
                  </div>
                  Actions
                </h4>
                <motion.div
                  animate={{ rotate: showActions ? 180 : 0 }}
                  className="text-gray-400 group-hover:text-gray-600 dark:group-hover:text-gray-300 transition-colors"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </motion.div>
              </button>

              {showActions && (
                <motion.div
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3"
                >
                  {(() => {
                    const me = selectedChat.members?.find(
                      (m) => m.userId._id === user?._id // hoặc m.userId === userId nếu không populate
                    );

                    const isMuted = me?.isMuted ?? false;

                    return (
                      <button
                        onClick={handleMuteGroup}
                        disabled={loading}
                        className="w-full flex items-center space-x-4 p-4 text-left hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 dark:hover:from-orange-900/10 dark:hover:to-amber-900/10 rounded-xl transition-all duration-200 disabled:opacity-50 border border-transparent hover:border-orange-100 dark:hover:border-orange-800/30 group"
                      >
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-xl group-hover:bg-orange-200 dark:group-hover:bg-orange-900/50 transition-colors">
                          {isMuted ? (
                            <Volume2 className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                          ) : (
                            <VolumeX className="w-5 h-5 text-orange-600 dark:text-orange-400" />
                          )}
                        </div>
                        <div>
                          <span className="text-gray-900 dark:text-white font-medium text-base">
                            {isMuted ? "Unmute Group" : "Mute Group"}
                          </span>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {isMuted
                              ? "You will start receiving notifications again"
                              : "Stop receiving notifications"}
                          </p>
                        </div>
                      </button>
                    );
                  })()}

                  <button
                    onClick={() => setShowLeaveConfirm(true)}
                    disabled={loading}
                    className="w-full flex items-center space-x-4 p-4 text-left hover:bg-gradient-to-r hover:from-red-50 hover:to-rose-50 dark:hover:from-red-900/10 dark:hover:to-rose-900/10 rounded-xl transition-all duration-200 disabled:opacity-50 border border-transparent hover:border-red-100 dark:hover:border-red-800/30 group"
                  >
                    <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl group-hover:bg-red-200 dark:group-hover:bg-red-900/50 transition-colors">
                      <LogOut className="w-5 h-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <span className="text-gray-900 dark:text-white font-medium text-base">
                        Leave Group
                      </span>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Exit from this group
                      </p>
                    </div>
                  </button>

                  {/* Delete Group (only for admin) */}
                  {isAdmin && (
                    <button
                      onClick={() => setShowDeleteConfirm(true)}
                      disabled={loading}
                      className="w-full flex items-center space-x-4 p-4 text-left hover:bg-gradient-to-r hover:from-red-100 hover:to-rose-100 dark:hover:from-red-900/20 dark:hover:to-rose-900/20 rounded-xl transition-all duration-200 disabled:opacity-50 border border-transparent hover:border-red-200 dark:hover:border-red-700/50 group"
                    >
                      <div className="p-2 bg-red-200 dark:bg-red-900/50 rounded-xl group-hover:bg-red-300 dark:group-hover:bg-red-900/70 transition-colors">
                        <Trash2 className="w-5 h-5 text-red-700 dark:text-red-400" />
                      </div>
                      <div>
                        <span className="text-red-700 dark:text-red-400 font-medium text-base">
                          Delete Group
                        </span>
                        <p className="text-sm text-red-500 dark:text-red-500">
                          Permanently delete this group
                        </p>
                      </div>
                    </button>
                  )}
                </motion.div>
              )}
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
            <p className="text-base text-gray-600 dark:text-gray-300 mb-6">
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
            <p className="text-base text-gray-600 dark:text-gray-300 mb-6">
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

      {/* Show Alert */}
      {showAlert && (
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
            <p className="text-base text-gray-600 dark:text-gray-300 mb-6">
              Cannot leave as the last admin. Transfer admin role first or
              delete the group.
            </p>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowAlert(false)}
                className="flex-1 px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                OK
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
