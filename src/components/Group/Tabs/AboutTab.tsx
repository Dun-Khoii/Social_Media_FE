import React from 'react';
import { Globe, Lock } from 'lucide-react';

interface GroupInfo {
  description: string;
  members: number;
  posts: number;
  privacy: string;
  postApproval: boolean;
  createdAt: string;
}

interface AboutTabProps {
  groupInfo: GroupInfo;
}

const AboutTab: React.FC<AboutTabProps> = ({ groupInfo }) => {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          About This Group
        </h3>
        <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
          {groupInfo.description}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-purple-500">
            {groupInfo.members.toLocaleString()}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Members
          </div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-pink-500">
            {groupInfo.posts}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Posts
          </div>
        </div>
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
          Group Rules
        </h4>
        <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <li>• Be respectful and professional in all interactions</li>
          <li>• Share relevant UX/UI content and insights</li>
          <li>• No spam or self-promotion without permission</li>
          <li>• Help fellow designers with constructive feedback</li>
          <li>• Keep discussions focused on design topics</li>
        </ul>
      </div>
      <div>
        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">Group Details</h4>
        <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
          <div className="flex items-center space-x-2">
            <span className="font-medium">Privacy:</span>
            <span className="flex items-center space-x-1">
              {groupInfo.privacy === 'Private' ? <Lock className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
              <span>{groupInfo.privacy}</span>
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-medium">Post Approval:</span>
            <span>{groupInfo.postApproval ? 'Required' : 'Not Required'}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="font-medium">Created:</span>
            <span>{new Date(groupInfo.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutTab;