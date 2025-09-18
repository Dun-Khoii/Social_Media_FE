const QuickReact = ({ reactions, handleReaction }) => {
  return (
    <div className="space-y-4">
      <h4 className="text-gray-900 dark:text-gray-100 font-semibold">
        Quick React
      </h4>
      <div className="grid grid-cols-5 gap-3">
        {reactions.map((emoji) => (
          <button
            key={emoji.label}
            onClick={() => handleReaction(emoji.label)}
            className="w-12 h-12 flex items-center justify-center text-2xl rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors hover:scale-110"
          >
            {emoji.icon}
          </button>
        ))}
      </div>
      <div className="space-y-3 mt-6">
        <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg transition-colors font-medium text-sm">
          View Profile
        </button>
        <button className="w-full bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 py-3 rounded-lg transition-colors font-medium text-sm">
          Send Message
        </button>
      </div>
    </div>
  );
};
export default QuickReact;
