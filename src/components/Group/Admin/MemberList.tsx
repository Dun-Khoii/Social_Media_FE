import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Crown,
  Shield,
  UserMinus,
  Search,
  Filter,
  Star,
  Ban,
} from "lucide-react";
import {
  getGroupMembers,
  changeMemberRole,
  banMember,
  demoteOrTransferCreator,
} from "../../../api/groups";
import Avatar from "../../Avatar";
import ChangeMemberRoleModal from "../PopupNoti/ChangeMemberRoleModal";
import BanMemberModal from "../PopupNoti/BanMemberModal";
import MemberDropdown from "./MemberDropdown";
import DemoteSelfModal from "../PopupNoti/DemoteSelfModal";
import TransferCreatorModal from "../PopupNoti/TransferCreatorModal";

interface AdminMemberListProps {
  groupId: string;
  creatorId: string;
  currentUserId: string;
  groupName?: string; // Add this prop
  onBackToGroup?: () => void; // Add this prop for navigation
}

interface APIMember {
  _id: string;
  group: string;
  user: {
    _id: string;
    username: string;
    fullName: string;
    avatar_url?: string;
  };
  role: string;
  status: string;
  joined_at: string;
  banned_at?: string;
  restrict_post_until?: string;
}

const MemberList: React.FC<AdminMemberListProps> = ({
  groupId,
  creatorId,
  currentUserId,
  groupName = "Group",
  onBackToGroup,
}) => {
  const [members, setMembers] = useState<APIMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredMembers, setFilteredMembers] = useState<APIMember[]>([]);

  // Role Modal states
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleModalLoading, setRoleModalLoading] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{
    id: string;
    name: string;
    currentRole: string;
    newRole: string;
  } | null>(null);

  // Ban Modal states
  const [showBanModal, setShowBanModal] = useState(false);
  const [banModalLoading, setBanModalLoading] = useState(false);
  const [selectedBanMember, setSelectedBanMember] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Demote Self Modal states
  const [showDemoteModal, setShowDemoteModal] = useState(false);
  const [demoteModalLoading, setDemoteModalLoading] = useState(false);
  const [selectedDemoteMember, setSelectedDemoteMember] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Transfer Creator states
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferModalLoading, setTransferModalLoading] = useState(false);
  const [selectedTransferMember, setSelectedTransferMember] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Fetch members from API
  const fetchMembers = async () => {
    if (!groupId) return;

    try {
      setLoading(true);
      const response = await getGroupMembers(groupId);
      setMembers(response.data.members || []);
    } catch (err) {
      console.error("Failed to fetch group members:", err);
      setError("Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [groupId]);

  // Filter members based on search term
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredMembers(members);
    } else {
      const filtered = members.filter(
        (member) =>
          member.user.fullName
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          member.user.username
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          member.role.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMembers(filtered);
    }
  }, [members, searchTerm]);

  // Check if current user is the group creator
  const isGroupCreator = (userId: string) => {
    return creatorId === userId;
  };

  // Check if a member is the group creator
  const isMemberCreator = (memberId: string) => {
    return creatorId === memberId;
  };

  // Check if current user can manage a specific member
  const canManageMember = (memberRole: string, memberId: string) => {
    // If current user is not group creator, they can't manage any admin
    if (!isGroupCreator(currentUserId)) {
      return memberRole.toLowerCase() !== "admin";
    }

    // Group creator can manage everyone except themselves
    return memberId !== currentUserId;
  };

  const getRoleIcon = (role: string, isCreator: boolean = false) => {
    if (isCreator) {
      return <Star className="w-4 h-4 text-purple-500" />;
    }

    switch (role.toLowerCase()) {
      case "admin":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "moderator":
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const getRoleColor = (role: string, isCreator: boolean = false) => {
    if (isCreator) {
      return "bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400";
    }

    switch (role.toLowerCase()) {
      case "admin":
        return "bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "moderator":
        return "bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400";
      default:
        return "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  const formatRole = (role: string, isCreator: boolean = false) => {
    if (isCreator) {
      return `${
        role.charAt(0).toUpperCase() + role.slice(1).toLowerCase()
      } (Creator)`;
    }
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  const formatJoinDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    );

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return "Yesterday";

    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays} days ago`;
  };

  // Mock function for online status - you can integrate with real-time data
  const isOnline = (memberId: string) => {
    // TODO: Integrate with real-time online status
    return Math.random() > 0.5;
  };

  // Mock function for posts count - you can integrate with real API
  const getPostsCount = (memberId: string) => {
    // TODO: Integrate with real posts count API
    return Math.floor(Math.random() * 50);
  };

  // Handle promote member - open modal
  const handlePromoteMember = (
    userId: string,
    currentRole: string,
    memberName: string
  ) => {
    const newRole = currentRole.toLowerCase() === "member" ? "admin" : "member";

    setSelectedMember({
      id: userId,
      name: memberName,
      currentRole: currentRole,
      newRole: newRole,
    });
    setShowRoleModal(true);
  };

  // Handle role change confirmation
  const handleRoleChangeConfirm = async () => {
    if (!selectedMember) return;

    setRoleModalLoading(true);
    try {
      await changeMemberRole({
        group_id: groupId,
        user_id: selectedMember.id,
        role: selectedMember.newRole as "admin" | "member",
      });

      // Update local state immediately
      setMembers((prevMembers) =>
        prevMembers.map((member) =>
          member.user._id === selectedMember.id
            ? { ...member, role: selectedMember.newRole }
            : member
        )
      );

      console.log(
        `Successfully changed role for user ${selectedMember.id} to ${selectedMember.newRole}`
      );
    } catch (error) {
      console.error("Failed to change member role:", error);
      throw error; // Re-throw to let modal handle the error
    } finally {
      setRoleModalLoading(false);
    }
  };

  // Handle ban member - open modal
  const handleBanMember = (userId: string, memberName: string) => {
    setSelectedBanMember({
      id: userId,
      name: memberName,
    });
    setShowBanModal(true);
  };

  // Handle ban member confirmation
  const handleBanMemberConfirm = async (reason?: string) => {
    if (!selectedBanMember) return;

    setBanModalLoading(true);
    try {
      await banMember({
        group_id: groupId,
        user_id: selectedBanMember.id,
        ban_reason: reason,
      });

      // Remove from local state immediately
      setMembers((prevMembers) =>
        prevMembers.filter((member) => member.user._id !== selectedBanMember.id)
      );

      console.log(`Successfully banned user ${selectedBanMember.id}`);
    } catch (error) {
      console.error("Failed to ban member:", error);
      throw error; // Re-throw to let modal handle the error
    } finally {
      setBanModalLoading(false);
    }
  };

  // Dropdown handlers
  const handleSendMessage = useCallback(
    (memberId: string, memberName: string) => {
      console.log(`Send message to ${memberName} (${memberId})`);
      // TODO: Implement send message functionality
    },
    []
  );

  const handleViewProfile = useCallback(
    (memberId: string, memberName: string) => {
      console.log(`View profile of ${memberName} (${memberId})`);
      // TODO: Implement view profile functionality
    },
    []
  );

  // Handle transfer creator
  const handleTransferCreator = useCallback(
    (memberId: string, memberName: string) => {
      setSelectedTransferMember({
        id: memberId,
        name: memberName,
      });
      setShowTransferModal(true);
    },
    []
  );

  // Handle demote self - open modal
  const handleDemoteSelf = useCallback(
    (memberId: string, memberName: string) => {
      setSelectedDemoteMember({
        id: memberId,
        name: memberName,
      });
      setShowDemoteModal(true);
    },
    []
  );

  // Handle demote self confirmation
  const handleDemoteSelfConfirm = async () => {
    if (!selectedDemoteMember) return;

    setDemoteModalLoading(true);
    try {
      await demoteOrTransferCreator({
        group_id: groupId,
        action: "demote",
      });

      // Update local state
      setMembers((prevMembers) =>
        prevMembers.map((member) =>
          member.user._id === selectedDemoteMember.id
            ? { ...member, role: "member" }
            : member
        )
      );

      console.log(`Successfully demoted self to member`);

      // After successful demotion, navigate back to group
      if (onBackToGroup) {
        onBackToGroup();
      }
    } catch (error) {
      console.error("Failed to demote self:", error);
      throw error; // Re-throw to let modal handle the error
    } finally {
      setDemoteModalLoading(false);
    }
  };

  // Handle transfer creator confirmation
  const handleTransferCreatorConfirm = async () => {
    if (!selectedTransferMember) return;

    setTransferModalLoading(true);
    try {
      await demoteOrTransferCreator({
        group_id: groupId,
        action: "transfer_creator",
        new_creator_id: selectedTransferMember.id,
      });

      // Refresh members to get updated data
      await fetchMembers();

      console.log(
        `Successfully transferred creator role to ${selectedTransferMember.id}`
      );
    } catch (error) {
      console.error("Failed to transfer creator role:", error);
      throw error; // Re-throw to let modal handle the error
    } finally {
      setTransferModalLoading(false);
    }
  };

  const getActionTooltip = (memberRole: string, memberId: string) => {
    if (isMemberCreator(memberId)) {
      return "Cannot modify creator permissions";
    }

    if (
      memberRole.toLowerCase() === "admin" &&
      !isGroupCreator(currentUserId)
    ) {
      return "Only group creator can manage other admins";
    }

    return memberRole.toLowerCase() === "member"
      ? "Promote to Admin"
      : "Demote to Member";
  };

  const getBanTooltip = (memberId: string) => {
    if (isMemberCreator(memberId)) {
      return "Cannot ban group creator";
    }

    return "Ban Member";
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32 animate-pulse"></div>
          <div className="flex items-center space-x-2">
            <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse"></div>
            <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl animate-pulse"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-24"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-16"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-32"></div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="h-6 bg-gray-200 dark:bg-gray-600 rounded w-16"></div>
                <div className="flex space-x-1">
                  <div className="h-8 w-8 bg-gray-200 dark:bg-gray-600 rounded"></div>
                  <div className="h-8 w-8 bg-gray-200 dark:bg-gray-600 rounded"></div>
                  <div className="h-8 w-8 bg-gray-200 dark:bg-gray-600 rounded"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-500 mb-4">{error}</p>
        <button
          onClick={() => {
            setError(null);
            fetchMembers();
          }}
          className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Members ({filteredMembers.length})
          </h3>
          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search members..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
              />
            </div>
            <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Members List */}
        {filteredMembers.length > 0 ? (
          <div className="space-y-3">
            {filteredMembers.map((member) => {
              const isCreator = isMemberCreator(member.user._id);
              const canManage = canManageMember(member.role, member.user._id);

              return (
                <div
                  key={member._id}
                  className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Avatar
                        name={member.user.fullName || member.user.username}
                        size="md"
                        src={member.user.avatar_url}
                      />
                      {isOnline(member.user._id) && (
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                      )}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                          {member.user.fullName}
                        </h4>
                        {getRoleIcon(member.role, isCreator)}
                        {isCreator && (
                          <span className="text-xs bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400 px-2 py-0.5 rounded-full font-medium">
                            Creator
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        @{member.user.username}
                      </p>
                      <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>Joined {formatJoinDate(member.joined_at)}</span>
                        <span>•</span>
                        <span>{getPostsCount(member.user._id)} posts</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(
                        member.role,
                        isCreator
                      )}`}
                    >
                      {formatRole(member.role, isCreator)}
                    </span>

                    <div className="flex items-center space-x-1">
                      {canManage ? (
                        <>
                          <button
                            onClick={() =>
                              handlePromoteMember(
                                member.user._id,
                                member.role,
                                member.user.fullName
                              )
                            }
                            className="p-2 text-gray-400 hover:text-blue-500 transition-colors"
                            title={getActionTooltip(
                              member.role,
                              member.user._id
                            )}
                          >
                            <Crown className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() =>
                              handleBanMember(
                                member.user._id,
                                member.user.fullName
                              )
                            }
                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                            title={getBanTooltip(member.user._id)}
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            disabled
                            className="p-2 text-gray-300 dark:text-gray-600 cursor-not-allowed"
                            title={getActionTooltip(
                              member.role,
                              member.user._id
                            )}
                          >
                            <Crown className="w-4 h-4" />
                          </button>
                          <button
                            disabled
                            className="p-2 text-gray-300 dark:text-gray-600 cursor-not-allowed"
                            title={getBanTooltip(member.user._id)}
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      {/* Use the separated dropdown component */}
                      <MemberDropdown
                        memberId={member.user._id}
                        memberName={member.user.fullName}
                        currentUserId={currentUserId}
                        creatorId={creatorId}
                        memberRole={member.role}
                        onSendMessage={handleSendMessage}
                        onViewProfile={handleViewProfile}
                        onTransferCreator={handleTransferCreator}
                        onDemoteSelf={handleDemoteSelf}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 dark:text-gray-400">
              {searchTerm
                ? "No members found matching your search"
                : "No members found"}
            </p>
          </div>
        )}
      </div>

      {/* Change Member Role Modal */}
      {showRoleModal && (
        <ChangeMemberRoleModal
          isOpen={true}
          onClose={() => {
            setShowRoleModal(false);
            setSelectedMember(null);
          }}
          onConfirm={handleRoleChangeConfirm}
          loading={roleModalLoading}
          memberName={selectedMember?.name || ""}
          currentRole={selectedMember?.currentRole || ""}
          newRole={selectedMember?.newRole || ""}
        />
      )}

      {/* Ban Member Modal */}
      <BanMemberModal
        isOpen={showBanModal}
        onClose={() => {
          setShowBanModal(false);
          setSelectedBanMember(null);
        }}
        onConfirm={handleBanMemberConfirm}
        loading={banModalLoading}
        memberName={selectedBanMember?.name || ""}
      />

      {/* Demote Self Modal */}
      <DemoteSelfModal
        isOpen={showDemoteModal}
        onClose={() => {
          setShowDemoteModal(false);
          setSelectedDemoteMember(null);
        }}
        onConfirm={handleDemoteSelfConfirm}
        loading={demoteModalLoading}
        memberName={selectedDemoteMember?.name || ""}
        groupName={groupName}
      />

      {/* Transfer Creator Modal */}
      <TransferCreatorModal
        isOpen={showTransferModal}
        onClose={() => {
          setShowTransferModal(false);
          setSelectedTransferMember(null);
        }}
        onConfirm={handleTransferCreatorConfirm}
        loading={transferModalLoading}
        newCreatorName={selectedTransferMember?.name || ""}
        groupName={groupName}
      />
    </>
  );
};

export default MemberList;
