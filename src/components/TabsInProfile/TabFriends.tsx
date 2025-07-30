import { Send, UserMinus } from "lucide-react";
import { cancelFriendRequest, User } from "../../api";
import { motion } from "framer-motion";
import Avatar from "../Avatar";

const TabFriends = ({
  loading,
  friends,
}: {
  loading: boolean;
  friends: User[];
}) => {
  const handleUnfriend = async (userId: string) => {
    // Call API to unfriend user
    try {
      await cancelFriendRequest({ user_id: userId });
      alert("Unfriended successfully");
    } catch (error) {
      console.error("Error unfriending user:", error);
      alert("Failed to unfriend user");
    }
  };
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {loading ? (
        <div className="col-span-full flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      ) : friends.length > 0 ? (
        friends.map((friend) => (
          <motion.div
            key={friend._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group cursor-pointer"
          >
            <div
              key={friend._id}
              className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
            >
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <Avatar
                    src={friend.avatar_url}
                    name={friend.fullName}
                    size="md"
                  />
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white dark:border-gray-800 rounded-full"></div>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                    {friend.fullName}
                  </h4>
                  {/* <p className="text-xs text-gray-500 dark:text-gray-400">
                          {friend.email}
                        </p> */}
                </div>
              </div>
              <div className="flex space-x-2">
                <button className="p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg transition-all duration-200 hover:scale-105">
                  <Send className="w-4 h-4" />
                </button>
                <button className="p-2 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors">
                  <UserMinus className="w-4 h-4" onClick={() => handleUnfriend(friend._id)} />
                </button>
              </div>
            </div>
          </motion.div>
        ))
      ) : (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No friends yet
        </div>
      )}
    </div>
  );
};

export default TabFriends;
