import React from 'react';
import { Plus, Edit3, Play, Pause, Trash2 } from 'lucide-react';

const AdsCampaigns: React.FC = () => {
  const adCampaigns = [
    {
      id: 1,
      name: 'UX Design Workshop Promotion',
      status: 'active',
      budget: 500,
      spent: 245,
      reach: 12500,
      clicks: 890,
      impressions: 45000,
      startDate: '2025-01-15',
      endDate: '2025-02-15',
      targetAudience: 'Designers, 25-35 years',
      adType: 'post'
    },
    {
      id: 2,
      name: 'Portfolio Showcase',
      status: 'paused',
      budget: 300,
      spent: 120,
      reach: 8200,
      clicks: 456,
      impressions: 28000,
      startDate: '2025-01-10',
      endDate: '2025-01-31',
      targetAudience: 'Creative professionals',
      adType: 'image'
    },
    {
      id: 3,
      name: 'Design Course Launch',
      status: 'completed',
      budget: 800,
      spent: 800,
      reach: 25000,
      clicks: 1250,
      impressions: 75000,
      startDate: '2024-12-01',
      endDate: '2025-01-01',
      targetAudience: 'Students, Professionals',
      adType: 'video'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'paused':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'completed':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'paused':
        return 'Paused';
      case 'completed':
        return 'Completed';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">Ad Campaigns</h3>
        <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-2">
          <Plus className="w-4 h-4" />
          <span>Create New Campaign</span>
        </button>
      </div>

      <div className="grid gap-6">
        {adCampaigns.map(campaign => (
          <div key={campaign.id} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white">{campaign.name}</h4>
                <div className="flex items-center space-x-4 mt-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(campaign.status)}`}>
                    {getStatusText(campaign.status)}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {campaign.startDate} - {campaign.endDate}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button className="p-2 text-gray-400 hover:text-blue-500 transition-colors">
                  <Edit3 className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-400 hover:text-green-500 transition-colors">
                  {campaign.status === 'active' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-sm text-gray-500 dark:text-gray-400">Budget</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">${campaign.budget}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-sm text-gray-500 dark:text-gray-400">Spent</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">${campaign.spent}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-sm text-gray-500 dark:text-gray-400">Reach</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{campaign.reach.toLocaleString()}</p>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <p className="text-sm text-gray-500 dark:text-gray-400">Clicks</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">{campaign.clicks}</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Audience: {campaign.targetAudience}</p>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full"
                    style={{ width: `${(campaign.spent / campaign.budget) * 100}%` }}
                  ></div>
                </div>
              </div>
              <button className="ml-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdsCampaigns;