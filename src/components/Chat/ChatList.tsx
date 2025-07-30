const ChatList = (channel) => {
  return (
    <div className="flex flex-col h-full">
      {/* Chat List Header */}
      <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-gray-800">
        <h2 className="text-lg font-semibold">Chats</h2>
        <button className="text-blue-500 hover:underline">New Chat</button>
      </div>
    
      {/* Chat List Items */}
      <div className="flex-1 overflow-y-auto">
        {/* Example Chat Item */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors">
          <h3 className="font-medium">Chat with User A</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Last message...</p>
        </div>
        {/* More chat items can be added here */}
      </div>
    </div>
  );
};

export default ChatList;