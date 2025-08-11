import React, { useEffect, useState } from "react";
import { UserPlus, Crown, Shield } from "lucide-react";
import Avatar from "../../Avatar";
import { getGroupMembers } from "../../../api/groups";
import { Link } from "react-router-dom";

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

interface MembersTabProps {
  groupId: string;
}

const MembersTab: React.FC<MembersTabProps> = ({ groupId }) => {
  const [members, setMembers] = useState<APIMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMembers = async () => {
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

    if (groupId) {
      fetchMembers();
    }
  }, [groupId]);

  const getRoleIcon = (role: string) => {
    switch (role.toLowerCase()) {
      case "admin":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "moderator":
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const formatRole = (role: string) => {
    return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
  };

  const isOnline = (memberId: string) => {
    // TODO: Implement online status check if you have real-time data
    // For now, randomly show some as online for demo
    return Math.random() > 0.5;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-6">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-32 animate-pulse"></div>
          <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded w-32 animate-pulse"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="flex items-center space-x-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl animate-pulse"
            >
              <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-24 mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-32"></div>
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
          onClick={() => window.location.reload()}
          className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Members ({members.length})
        </h3>
        <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-2">
          <UserPlus className="w-4 h-4" />
          <span>Invite Members</span>
        </button>
      </div>

      {members.length > 0 ? (
        <div className="grid gap-4">
          {members.map((member) => (
            <div
              key={member._id}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-center space-x-3">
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
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                      {member.user.fullName}
                    </h4>
                    {getRoleIcon(member.role)}
                    {member.banned_at && (
                      <span className="px-2 py-1 bg-red-100 text-red-600 text-xs rounded-full">
                        Banned
                      </span>
                    )}
                    {member.restrict_post_until &&
                      new Date(member.restrict_post_until) > new Date() && (
                        <span className="px-2 py-1 bg-orange-100 text-orange-600 text-xs rounded-full">
                          Restricted
                        </span>
                      )}
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {formatRole(member.role)} • Joined{" "}
                    {new Date(member.joined_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <Link to={`/profile/${member.user._id}`}>
                <button className="text-purple-500 hover:text-purple-600 text-sm font-medium">
                  View Profile
                </button>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <p className="text-gray-500 dark:text-gray-400">No members found</p>
        </div>
      )}
    </div>
  );
};

export default MembersTab;
