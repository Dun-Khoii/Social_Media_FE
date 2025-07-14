import React from 'react';
import { UserPlus } from 'lucide-react';

const Suggestions: React.FC = () => {
  const suggestions = [
    {
      id: 1,
      name: 'DAT DEV',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      mutualFriends: 12
    },
    {
      id: 2,
      name: 'DAT DEV',
      avatar: 'https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      mutualFriends: 8
    },
    {
      id: 3,
      name: 'DAT DEV',
      avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop',
      mutualFriends: 5
    }
  ];

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">Friend suggestions</h3>
        <button className="text-sm text-purple-500 hover:text-purple-600 transition-colors">
          View all
        </button>
      </div>
      <div className="space-y-4">
        {suggestions.map(suggestion => (
          <div key={suggestion.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img 
                src={suggestion.avatar} 
                alt={suggestion.name}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">{suggestion.name}</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">{suggestion.mutualFriends}Mutual friends</p>
              </div>
            </div>
            <button className="bg-gradient-to-r from-[#6700A3] to-[#E02F75] text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105">
              Add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Suggestions;