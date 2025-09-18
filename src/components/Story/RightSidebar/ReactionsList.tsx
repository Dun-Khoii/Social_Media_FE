const ReactionsList = ({ reactions }) => {
  return (
    <div className="space-y-4">
      {reactions?.map((reaction, index) => (
        <div
          key={index}
          className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4"
        >
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-2xl">{reaction.emoji}</span>
            <span className="text-gray-900 dark:text-gray-100 font-medium text-sm">
              {reaction.count} people reacted
            </span>
          </div>
          <div className="space-y-2">
            {reaction.users.map((user, userIndex) => (
              <div
                key={userIndex}
                className="text-gray-600 dark:text-gray-400 text-sm"
              >
                {user}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
export default ReactionsList;
