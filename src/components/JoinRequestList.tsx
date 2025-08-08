import React from 'react';
import { 
  Check,
  X,
  Clock,
  Eye
} from 'lucide-react';


// BE MERGE: Thay thế joinRequests tĩnh bằng dữ liệu từ API phụ trợ
const JoinRequestList: React.FC = () => {
  const joinRequests = [
    {
      id: 1,
      name: 'Alex Johnson',
      username: '@alexj',
      bio: 'Frontend developer passionate about React and TypeScript',
      requestDate: '2025-01-20',
      mutualFriends: 3,
      profileViews: 156
    },
    {
      id: 2,
      name: 'Maria Garcia',
      username: '@mariag',
      bio: 'UX/UI Designer with 5+ years of experience in mobile app design',
      requestDate: '2025-01-19',
      mutualFriends: 7,
      profileViews: 89
    },
    {
      id: 3,
      name: 'James Wilson',
      username: '@jameswilson',
      bio: 'Product manager interested in design thinking and user research',
      requestDate: '2025-01-18',
      mutualFriends: 2,
      profileViews: 234
    }
  ];

  // BE MERGE: Triển khai các hành động phê duyệt/từ chối/xem hồ sơ với các lệnh gọi API phụ trợ
  const handleApprove = (requestId: number) => {
    // TODO: Gọi API phụ trợ để chấp thuận yêu cầu tham gia
    console.log('Approved request:', requestId);
  };

  const handleDeny = (requestId: number) => {
    // TODO: Gọi API phụ trợ để từ chối yêu cầu tham gia
    console.log('Denied request:', requestId);
  };

  const handleViewProfile = (username: string) => {
    // TODO: Điều hướng đến hồ sơ người dùng hoặc lấy dữ liệu hồ sơ từ phần phụ trợ
    console.log('View profile:', username);
  };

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
            <div key={request.id} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <img src="./asset/image.png" alt="" className='w-12 h-12 rounded-full' />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h4 className="font-semibold text-gray-900 dark:text-white">{request.name}</h4>
                      <span className="text-sm text-gray-500 dark:text-gray-400">{request.username}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2 line-clamp-2">
                      {request.bio}
                    </p>
                    <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Requested {new Date(request.requestDate).toLocaleDateString()}</span>
                      </div>
                      <span>•</span>
                      <span>{request.mutualFriends} mutual friends</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button
                    onClick={() => handleViewProfile(request.username)}
                    className="px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                  >
                    More
                  </button>
                  <button
                    onClick={() => handleDeny(request.id)}
                    className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors flex items-center space-x-1"
                  >
                    <X className="w-4 h-4" />
                    <span>Deny</span>
                  </button>
                  <button
                    onClick={() => handleApprove(request.id)}
                    className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-1"
                  >
                    <Check className="w-4 h-4" />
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
          <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No pending requests</h4>
          <p className="text-gray-600 dark:text-gray-400">
            All join requests have been processed
          </p>
        </div>
      )}
    </div>
  );
};

export default JoinRequestList;