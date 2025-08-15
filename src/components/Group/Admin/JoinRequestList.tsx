import React, { useEffect, useState } from 'react';
import { 
  Check,
  X,
  Clock,
  Eye,
  Users
} from 'lucide-react';
import { getPendingRequests, handleJoinRequest } from '../../../api/groups';
import Avatar from '../../Avatar';

interface JoinRequestListProps {
  groupId: string;
  onRequestsChange?: () => void; // Callback để update count
}

interface JoinRequest {
  _id: string;
  user_id: {
    _id: string;
    username: string;
    fullName: string;
    avatar_url?: string;
    bio?: string;
  };
  group_id: string;
  status: string;
  requested_at: string;
  message?: string;
  __v?: number;
}

const JoinRequestList: React.FC<JoinRequestListProps> = ({ 
  groupId, 
  onRequestsChange 
}) => {
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);


  const fetchPendingRequests = async () => {
    if (!groupId) return;

    try {
      setLoading(true);
      const response = await getPendingRequests(groupId);
      setJoinRequests(response.data.requests || response.data || []);
      // Notify parent about count change
      if (onRequestsChange) {
        onRequestsChange();
      }
    } catch (err) {
      console.error('Failed to fetch pending requests:', err);
      setError('Failed to load join requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingRequests();
  }, [groupId]);

  const handleApprove = async (requestId: string) => {
    try {
      setActionLoading(requestId);
      await handleJoinRequest(requestId, { action: "approved" });

      // Remove from pending list after approval
      setJoinRequests(prev => prev.filter(req => req._id !== requestId));
      
      // Notify parent about count change
      if (onRequestsChange) {
        onRequestsChange();
      }
      
      console.log('Approved request:', requestId);
    } catch (error) {
      console.error('Failed to approve request:', error);
      setError('Failed to approve request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeny = async (requestId: string) => {
    try {
      setActionLoading(requestId);
      await handleJoinRequest(requestId, { action: "rejected" });
      
      // Remove from pending list after denial
      setJoinRequests(prev => prev.filter(req => req._id !== requestId));
      
      // Notify parent about count change
      if (onRequestsChange) {
        onRequestsChange();
      }
      
      console.log('Denied request:', requestId);
    } catch (error) {
      console.error('Failed to deny request:', error);
      setError('Failed to deny request');
    } finally {
      setActionLoading(null);
    }
  };

  const handleViewProfile = (userId: string) => {
    // TODO: Navigate to user profile or open profile modal
    console.log('View profile:', userId);
  };

  const formatRequestDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    if (diffInHours < 48) return 'Yesterday';
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} days ago`;
    
    return date.toLocaleDateString();
  };

  // Mock function for mutual friends - replace with real API call
  // const getMutualFriendsCount = (userId: string) => {
  //   // TODO: Implement API call to get mutual friends count
  //   return Math.floor(Math.random() * 10);
  // };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24 animate-pulse"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 animate-pulse">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-gray-200 dark:bg-gray-600 rounded-full"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-32"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-48"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-24"></div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <div className="h-8 bg-gray-200 dark:bg-gray-600 rounded w-16"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-600 rounded w-16"></div>
                  <div className="h-8 bg-gray-200 dark:bg-gray-600 rounded w-20"></div>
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
            fetchPendingRequests();
          }}
          className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Join Requests ({joinRequests.length})
        </h3>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          Pending approval
        </div>
      </div>

      {/* Requests List */}
      {joinRequests.length > 0 ? (
        <div className="space-y-4">
          {joinRequests.map(request => (
            <div key={request._id} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <Avatar 
                    name={request.user_id?.fullName || request.user_id?.username || 'Unknown'}
                    size="md"
                    src={request.user_id?.avatar_url}
                  />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">
                        {request.user_id?.fullName || request.user_id?.username || 'Unknown User'}
                      </h4>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        @{request.user_id?.username || 'unknown'}
                      </span>
                    </div>
                    {request.user_id?.bio && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                        {request.user_id.bio}
                      </p>
                    )}
                    {request.message && (
                      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mb-2">
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                          <span className="font-medium">Message: </span>
                          {request.message}
                        </p>
                      </div>
                    )}
                    <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Requested {formatRequestDate(request.requested_at)}</span>
                      </div>
                      {/* <span>•</span> */}
                      <div className="flex items-center space-x-1">
                        {/* <Users className="w-3 h-3" /> */}
                        {/* <span>{getMutualFriendsCount(request.user_id?._id || '')} mutual friends</span> */}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleViewProfile(request.user_id?._id || '')}
                    className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors flex items-center space-x-1"
                  >
                    <Eye className="w-4 h-4" />
                    <span>View</span>
                  </button>
                  <button
                    onClick={() => handleDeny(request._id)}
                    disabled={actionLoading === request._id}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading === request._id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                    ) : (
                      <X className="w-4 h-4" />
                    )}
                    <span>Deny</span>
                  </button>
                  <button
                    onClick={() => handleApprove(request._id)}
                    disabled={actionLoading === request._id}
                    className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {actionLoading === request._id ? (
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    ) : (
                      <Check className="w-4 h-4" />
                    )}
                    <span>Approve</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <Clock className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            No pending requests
          </h4>
          <p className="text-gray-600 dark:text-gray-400">
            All join requests have been processed
          </p>
        </div>
      )}
    </div>
  );
};

export default JoinRequestList;