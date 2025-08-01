import React from 'react';
import { 
  Crown,
  Shield,
  UserMinus,
  MoreHorizontal,
  Search,
  Filter
} from 'lucide-react';


const MemberList: React.FC = () => {
  const members = [
    {
      id: 1,
      name: 'Sarah Chen',
      username: '@sarahchen',
      role: 'Admin',
      joinDate: '2023-01-15',
      lastActive: '2 hours ago',
      isOnline: true,
      postsCount: 45
    },
    {
      id: 2,
      name: 'Mike Rodriguez',
      username: '@mikedev',
      role: 'Moderator',
      joinDate: '2023-02-20',
      lastActive: '1 day ago',
      isOnline: false,
      postsCount: 23
    },
    {
      id: 3,
      name: 'Emily Davis',
      username: '@emilydesigns',
      role: 'Member',
      joinDate: '2023-03-10',
      lastActive: '5 hours ago',
      isOnline: true,
      postsCount: 12
    },
    {
      id: 4,
      name: 'David Wilson',
      username: '@davidw',
      role: 'Member',
      joinDate: '2023-03-25',
      lastActive: '3 days ago',
      isOnline: false,
      postsCount: 8
    },
    {
      id: 5,
      name: 'Lisa Wang',
      username: '@lisawang',
      role: 'Member',
      joinDate: '2023-04-05',
      lastActive: '1 hour ago',
      isOnline: true,
      postsCount: 34
    }
  ];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Admin':
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case 'Moderator':
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin':
        return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'Moderator':
        return 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400';
      default:
        return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
          Members ({members.length})
        </h3>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search members..."
              className="pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
            />
          </div>
          <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Members List */}
      <div className="space-y-3">
        {members.map(member => (
          <div key={member.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <img
                  src="./asset/image.png"
                  alt={member.name}
                  className="w-12 h-12 rounded-full"
                />
                {member.isOnline && (
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                )}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-semibold text-gray-900 dark:text-white">{member.name}</h4>
                  {getRoleIcon(member.role)}
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{member.username}</p>
                <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                  <span>Joined {new Date(member.joinDate).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>{member.postsCount} posts</span>
                  <span>•</span>
                  <span>Active {member.lastActive}</span>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                {member.role}
              </span>
              
              {member.role !== 'Admin' && (
                <div className="flex items-center space-x-1">
                  <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors" title="Promote">
                    <Crown className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-500 transition-colors" title="Remove">
                    <UserMinus className="w-4 h-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                    <MoreHorizontal className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MemberList;