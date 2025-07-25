const Suggestions = ({ suggestions }: any) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
          Friend suggestions
        </h3>
        <button className="text-sm text-purple-500 hover:text-purple-600 transition-colors">
          View all
        </button>
      </div>
      <div className="space-y-4">
        {suggestions.map((suggestion) => (
          <div
            key={suggestion.id}
            className="flex items-center justify-between"
          >
            <div className="flex items-center space-x-3">
              <img
                src={suggestion.avatar_url}
                alt={suggestion.fullName}
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {suggestion.fullName}
                </h4>
                {suggestion.mutualFriends > 0 && (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {suggestion.mutualFriends} Mutual friends
                  </p>
                )}
              </div>
            </div>
            <button className="bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105">
              Add
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Suggestions;
