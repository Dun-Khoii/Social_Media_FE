import React, { useCallback, useEffect, useState } from "react";
import {
  Crown,
  Shield,
  Search,
  Star,
  Ban,
  ChevronDown,
  SlidersHorizontal,
  ShieldBan,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  getGroupMembers,
  changeMemberRole,
  banMember,
  demoteOrTransferCreator,
  restrictMember,
} from "../../../api/groups";
import Avatar from "../../Avatar";
import ChangeMemberRoleModal from "../PopupNoti/ChangeMemberRoleModal";
import BanMemberModal from "../PopupNoti/BanMemberModal";
import MemberDropdown from "./MemberDropdown";
import DemoteSelfModal from "../PopupNoti/DemoteSelfModal";
import TransferCreatorModal from "../PopupNoti/TransferCreatorModal";
import RestrictMemberModal from "../PopupNoti/RestricMemberModal";

interface AdminMemberListProps {
  groupId: string;
  creatorId: string;
  currentUserId: string;
  groupName?: string;
  onBackToGroup?: () => void;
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
  count_violations: number;
  restrict_post_until?: string;
  postCount: number;
}

interface FilterState {
  roles: string[];
  minViolations?: number;
  maxViolations?: number;
  sort: string;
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
  const [actualSearchTerm, setActualSearchTerm] = useState(""); // Separate state for actual search
  const [showFilters, setShowFilters] = useState(false);

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    roles: [],
    sort: "role,-postCount,name",
  });

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [roleModalLoading, setRoleModalLoading] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{
    id: string;
    name: string;
    currentRole: string;
    newRole: string;
  } | null>(null);

  const [showBanModal, setShowBanModal] = useState(false);
  const [banModalLoading, setBanModalLoading] = useState(false);
  const [selectedBanMember, setSelectedBanMember] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [showDemoteModal, setShowDemoteModal] = useState(false);
  const [demoteModalLoading, setDemoteModalLoading] = useState(false);
  const [selectedDemoteMember, setSelectedDemoteMember] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [showTransferModal, setShowTransferModal] = useState(false);
  const [transferModalLoading, setTransferModalLoading] = useState(false);
  const [selectedTransferMember, setSelectedTransferMember] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const [showRestrictModal, setShowRestrictModal] = useState(false);
  const [restrictModalLoading, setRestrictModalLoading] = useState(false);
  const [selectedRestrictMember, setSelectedRestrictMember] = useState<{
    id: string;
    name: string;
  } | null>(null);

  // Fetch members from API with filters
  const fetchMembers = async () => {
    if (!groupId) return;

    try {
      setLoading(true);

      // Build query parameters
      const params = new URLSearchParams();

      if (actualSearchTerm.trim()) {
        params.append("search", actualSearchTerm.trim());
      }

      if (filters.roles.length > 0) {
        params.append("roles", filters.roles.join(","));
      }

      if (filters.sort) {
        params.append("sort", filters.sort);
      }

      if (filters.minViolations !== undefined) {
        params.append("minViolations", filters.minViolations.toString());
      }

      if (filters.maxViolations !== undefined) {
        params.append("maxViolations", filters.maxViolations.toString());
      }

      const response = await getGroupMembers(groupId, params.toString());
      setMembers(response.data.members || []);
    } catch (err) {
      console.error("Failed to fetch group members:", err);
      setError("Failed to load members");
    } finally {
      setLoading(false);
    }
  };

  // Handle search on Enter key press
  const handleSearchKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      setActualSearchTerm(searchTerm);
    }
  };

  // Handle search button click
  const handleSearchClick = () => {
    setActualSearchTerm(searchTerm);
  };

  // Effect for filters change
  useEffect(() => {
    fetchMembers();
  }, [actualSearchTerm, filters, groupId]);

  useEffect(() => {
    fetchMembers();
  }, [groupId]);

  const isGroupCreator = (userId: string) => {
    return creatorId === userId;
  };

  const isMemberCreator = (memberId: string) => {
    return creatorId === memberId;
  };

  const canManageMember = (memberRole: string, memberId: string) => {
    if (!isGroupCreator(currentUserId)) {
      return memberRole.toLowerCase() !== "admin";
    }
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

  const handleRoleFilter = (role: string) => {
    setFilters((prev) => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter((r) => r !== role)
        : [...prev.roles, role],
    }));
  };

  const handleSortChange = (sortValue: string) => {
    setFilters((prev) => ({ ...prev, sort: sortValue }));
  };

  const handleViolationFilter = (min?: number, max?: number) => {
    setFilters((prev) => ({
      ...prev,
      minViolations: min,
      maxViolations: max,
    }));
  };

  const clearFilters = () => {
    setFilters({
      roles: [],
      sort: "role,-postCount,name",
    });
    setSearchTerm("");
    setActualSearchTerm("");
  };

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

  const handleRoleChangeConfirm = async () => {
    if (!selectedMember) return;
    setRoleModalLoading(true);
    try {
      await changeMemberRole({
        group_id: groupId,
        user_id: selectedMember.id,
        role: selectedMember.newRole as "admin" | "member",
      });
      await fetchMembers();
      console.log(
        `Successfully changed role for user ${selectedMember.id} to ${selectedMember.newRole}`
      );

      setShowRoleModal(false);
      setSelectedMember(null);
    } catch (error) {
      console.error("Failed to change member role:", error);
      throw error;
    } finally {
      setRoleModalLoading(false);
    }
  };

  const handleBanMember = (userId: string, memberName: string) => {
    setSelectedBanMember({ id: userId, name: memberName });
    setShowBanModal(true);
  };

  const handleBanMemberConfirm = async (reason?: string) => {
    if (!selectedBanMember) return;
    setBanModalLoading(true);
    try {
      await banMember({
        group_id: groupId,
        user_id: selectedBanMember.id,
        ban_reason: reason,
      });
      await fetchMembers();
      console.log(`Successfully banned user ${selectedBanMember.id}`);

      setShowBanModal(false);
      setSelectedBanMember(null);
    } catch (error) {
      console.error("Failed to ban member:", error);
      throw error;
    } finally {
      setBanModalLoading(false);
    }
  };

  const handleTransferCreator = useCallback(
    (memberId: string, memberName: string) => {
      setSelectedTransferMember({ id: memberId, name: memberName });
      setShowTransferModal(true);
    },
    []
  );

  const handleDemoteSelf = useCallback(
    (memberId: string, memberName: string) => {
      setSelectedDemoteMember({ id: memberId, name: memberName });
      setShowDemoteModal(true);
    },
    []
  );

  const handleDemoteSelfConfirm = async () => {
    if (!selectedDemoteMember) return;
    setDemoteModalLoading(true);
    try {
      await demoteOrTransferCreator({
        group_id: groupId,
        action: "demote",
      });
      console.log(`Successfully demoted self to member`);

      setShowDemoteModal(false);
      setSelectedDemoteMember(null);

      if (onBackToGroup) {
        onBackToGroup();
      }
    } catch (error) {
      console.error("Failed to demote self:", error);
      throw error;
    } finally {
      setDemoteModalLoading(false);
    }
  };

  const handleTransferCreatorConfirm = async () => {
    if (!selectedTransferMember) return;
    setTransferModalLoading(true);
    try {
      await demoteOrTransferCreator({
        group_id: groupId,
        action: "transfer_creator",
        new_creator_id: selectedTransferMember.id,
      });
      await fetchMembers();
      console.log(
        `Successfully transferred creator role to ${selectedTransferMember.id}`
      );

      setShowTransferModal(false);
      setSelectedTransferMember(null);
    } catch (error) {
      console.error("Failed to transfer creator role:", error);
      throw error;
    } finally {
      setTransferModalLoading(false);
    }
  };

  const handleRestrictMember = (userId: string, memberName: string) => {
    setSelectedRestrictMember({ id: userId, name: memberName });
    setShowRestrictModal(true);
  };

  const handleRestrictMemberConfirm = async (days: number, reason?: string) => {
    if (!selectedRestrictMember) return;
    setRestrictModalLoading(true);
    try {
      await restrictMember({
        group_id: groupId,
        user_id: selectedRestrictMember.id,
        days: days,
        restrict_reason: reason,
      });
      await fetchMembers();
      console.log(
        `Successfully restricted user ${selectedRestrictMember.id} for ${days} days`
      );

      setShowRestrictModal(false);
      setSelectedRestrictMember(null);
    } catch (error) {
      console.error("Failed to restrict member:", error);
      throw error;
    } finally {
      setRestrictModalLoading(false);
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

  const getRestrictTooltip = (memberId: string, memberRole: string) => {
    if (isMemberCreator(memberId)) {
      return "Cannot restrict group creator";
    }
    if (memberRole.toLowerCase() === "admin") {
      return "Cannot restrict admin members";
    }
    return "Restrict from posting";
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
        {/* Header with search and filters */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Members ({members.length})
            </h3>
            <div className="flex items-center gap-2">
              {/* Search Bar */}
              <div className="relative flex flex-1 sm:flex-initial">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyPress={handleSearchKeyPress}
                    className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm w-full sm:w-48 md:w-64"
                  />
                </div>
                <button
                  onClick={handleSearchClick}
                  className="px-3 py-2 bg-purple-500 text-white border border-purple-500 rounded-r-lg hover:bg-purple-600 focus:outline-none focus:ring-2 focus:ring-purple-500 transition-colors shrink-0"
                  title="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-2 rounded-lg transition-colors shrink-0 ${
                  showFilters
                    ? "text-purple-500 bg-purple-100 dark:bg-purple-900/20"
                    : "text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4">
              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-4">
                {/* Role Filter */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Role:
                  </span>
                  <div className="flex gap-2">
                    {["admin", "member"].map((role) => (
                      <button
                        key={role}
                        onClick={() => handleRoleFilter(role)}
                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                          filters.roles.includes(role)
                            ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
                            : "bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-500"
                        }`}
                      >
                        {role.charAt(0).toUpperCase() + role.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Sort */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:flex-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Sort by:
                  </span>
                  <div className="relative flex-1 sm:flex-initial">
                    <select
                      value={filters.sort}
                      onChange={(e) => handleSortChange(e.target.value)}
                      className="appearance-none w-full sm:w-auto pl-3 pr-8 py-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-600 text-gray-900 dark:text-white cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent sm:min-w-[200px]"
                    >
                      <option value="role,-postCount,name">
                        Role, Posts ↓, Name ↑
                      </option>
                      <option value="name">Name (A-Z)</option>
                      <option value="-name">Name (Z-A)</option>
                      <option value="-postCount">Posts (High to Low)</option>
                      <option value="postCount">Posts (Low to High)</option>
                      <option value="-count_violations">Violations ↓</option>
                      <option value="count_violations">Violations ↑</option>
                    </select>
                    <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Clear Filters */}
                <button
                  onClick={clearFilters}
                  className="px-3 py-1.5 sm:py-1 text-xs font-medium text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded-lg transition-colors w-full sm:w-auto"
                >
                  Clear All
                </button>
              </div>
            </div>
          )}

          {/* Active Search Indicator */}
          {actualSearchTerm && (
            <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <span>Searching for:</span>
              <span className="bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-300 px-2 py-1 rounded font-medium break-all">
                "{actualSearchTerm}"
              </span>
              <button
                onClick={() => {
                  setSearchTerm("");
                  setActualSearchTerm("");
                }}
                className="text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
              >
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Members List */}
        {members.length > 0 ? (
          <div className="space-y-3">
            {members.map((member) => {
              const isCreator = isMemberCreator(member.user._id);
              const canManage = canManageMember(member.role, member.user._id);
              const isMember = member.role.toLowerCase() === "member";

              return (
                <div
                  key={member._id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                >
                  {/* Member Info */}
                  <div className="flex items-start sm:items-center gap-3 sm:gap-4 flex-1 min-w-0">
                    <div className="relative shrink-0">
                      <Avatar
                        name={member.user.fullName || member.user.username}
                        size="md"
                        src={member.user.avatar_url}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                        <Link
                          to={`/profile/${member.user._id}`}
                          className="hover:underline"
                        >
                          <h4 className="font-semibold text-gray-900 dark:text-white truncate">
                            {member.user.fullName}
                          </h4>
                        </Link>

                        {getRoleIcon(member.role, isCreator)}
                        {isCreator && (
                          <span className="text-xs bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400 px-2 py-0.5 rounded-full font-medium whitespace-nowrap">
                            Creator
                          </span>
                        )}
                        {member.restrict_post_until &&
                          new Date(member.restrict_post_until) > new Date() && (
                            <span className="text-xs bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400 px-2 py-0.5 rounded-full font-medium whitespace-nowrap">
                              Restricted
                            </span>
                          )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        @{member.user.username}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span className="whitespace-nowrap">
                          Joined {formatJoinDate(member.joined_at)}
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span className="whitespace-nowrap">
                          {member.postCount} posts
                        </span>
                        <span className="hidden sm:inline">•</span>
                        <span className="whitespace-nowrap">
                          {member.count_violations} violations
                        </span>
                        {member.restrict_post_until &&
                          new Date(member.restrict_post_until) > new Date() && (
                            <>
                              <span className="hidden sm:inline">•</span>
                              <span className="text-orange-600 dark:text-orange-400 whitespace-nowrap">
                                Restricted until{" "}
                                {new Date(
                                  member.restrict_post_until
                                ).toLocaleDateString()}
                              </span>
                            </>
                          )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-3">
                    <span
                      className={`px-2 sm:px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ${getRoleColor(
                        member.role,
                        isCreator
                      )}`}
                    >
                      {formatRole(member.role, isCreator)}
                    </span>

                    <div className="flex items-center gap-1">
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

                          {isMember && (
                            <button
                              onClick={() =>
                                handleRestrictMember(
                                  member.user._id,
                                  member.user.fullName
                                )
                              }
                              className="p-2 text-gray-400 hover:text-orange-500 transition-colors"
                              title={getRestrictTooltip(
                                member.user._id,
                                member.role
                              )}
                            >
                              <ShieldBan className="w-4 h-4" />
                            </button>
                          )}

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

                          {isMember && (
                            <button
                              disabled
                              className="p-2 text-gray-300 dark:text-gray-600 cursor-not-allowed"
                              title={getRestrictTooltip(
                                member.user._id,
                                member.role
                              )}
                            >
                              <ShieldBan className="w-4 h-4" />
                            </button>
                          )}

                          <button
                            disabled
                            className="p-2 text-gray-300 dark:text-gray-600 cursor-not-allowed"
                            title={getBanTooltip(member.user._id)}
                          >
                            <Ban className="w-4 h-4" />
                          </button>
                        </>
                      )}

                      <MemberDropdown
                        memberId={member.user._id}
                        memberName={member.user.fullName}
                        currentUserId={currentUserId}
                        creatorId={creatorId}
                        memberRole={member.role}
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
            <p className="text-gray-500 dark:text-gray-400 px-4">
              {actualSearchTerm || filters.roles.length > 0
                ? "No members found matching your criteria"
                : "No members found"}
            </p>
          </div>
        )}
      </div>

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

      <RestrictMemberModal
        isOpen={showRestrictModal}
        onClose={() => {
          setShowRestrictModal(false);
          setSelectedRestrictMember(null);
        }}
        onConfirm={handleRestrictMemberConfirm}
        loading={restrictModalLoading}
        memberName={selectedRestrictMember?.name || ""}
      />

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
