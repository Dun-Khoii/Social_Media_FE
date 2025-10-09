import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserPlus, X, Loader } from "lucide-react";
import {
  cancelFriendRequest,
  getUnfriendedUsers,
  sendFriendRequest,
} from "../api";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

const Suggestions = () => {
  const [requestedUsers, setRequestedUsers] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<Set<string>>(new Set());
  const [suggestions, setSuggestions] = useState([]);

  const fetchSuggestions = async () => {
    try {
      const response = await getUnfriendedUsers();
      if (response.status === 200) {
        setSuggestions(response.data);
      }
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    }
  };
  useEffect(() => {
    fetchSuggestions();
  }, []);

  const addFriend = async (user_id: string) => {
    // Prevent multiple requests
    if (loading.has(user_id)) return;

    setLoading((prev) => new Set(prev).add(user_id));

    try {
      const res = await sendFriendRequest({ user_id });
      if (res.status === 201) {
        setRequestedUsers((prev) => new Set(prev).add(user_id));
      }
    } catch (error: any) {
      if (error.response?.status === 409) {
        fetchSuggestions();
      } else {
        toast.error("Error sending friend request");
      }
    } finally {
      setLoading((prev) => {
        const newSet = new Set(prev);
        newSet.delete(user_id);
        return newSet;
      });
    }
  };

  const cancelRequest = async (user_id: string) => {
    // Prevent multiple requests
    if (loading.has(user_id)) return;

    setLoading((prev) => new Set(prev).add(user_id));

    try {
      const res = await cancelFriendRequest({ user_id });
      if (res.status !== 200) throw new Error("Failed to cancel request");
      setRequestedUsers((prev) => {
        const newSet = new Set(prev);
        newSet.delete(user_id);
        return newSet;
      });
    } catch (error) {
      console.error("Error canceling friend request:", error);
    } finally {
      setLoading((prev) => {
        const newSet = new Set(prev);
        newSet.delete(user_id);
        return newSet;
      });
    }
  };
  return (
    <div className="mb-8 relative h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white font-poppins">
          Friend suggestions
        </h3>
      </div>
      <div className="overflow-y-auto h-full scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
        {suggestions.map((suggestion: any) => (
          <div
            key={suggestion._id}
            className="flex items-center p-2 rounded-lg justify-between hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <Link
              to={`/profile/${suggestion._id}`}
              className="flex items-center space-x-3"
            >
              <img
                src={suggestion.avatar_url}
                alt={suggestion.fullName}
                loading="lazy"
                className="w-12 h-12 rounded-full object-cover"
              />
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm max-w-[120px] truncate hover:underline">
                  {suggestion.fullName}
                </h4>
                {requestedUsers.has(suggestion._id) ? (
                  <p className="text-xs text-green-600 dark:text-green-400">
                    Request sent
                  </p>
                ) : suggestion.mutualFriends > 0 ? (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {suggestion.mutualFriends} Mutual friends
                  </p>
                ) : (
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Suggested for you
                  </p>
                )}
              </div>
            </Link>
            <AnimatePresence mode="wait">
              {requestedUsers.has(suggestion._id) ? (
                <motion.button
                  key="cancel"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-gray-400 dark:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-500 hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 flex items-center space-x-2"
                  onClick={() => cancelRequest(suggestion._id)}
                  disabled={loading.has(suggestion._id)}
                >
                  {loading.has(suggestion._id) ? (
                    <Loader className="w-4 h-4 animate-spin" />
                  ) : (
                    <X className="w-4 h-4" />
                  )}
                </motion.button>
              ) : (
                <motion.button
                  key="add"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.2 }}
                  className="bg-gradient-to-r from-[#6700A3] to-[#E02F75] text-white px-4 py-2 rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 flex items-center space-x-2"
                  onClick={() => addFriend(suggestion._id)}
                  disabled={loading.has(suggestion._id)}
                >
                  {loading.has(suggestion._id) ? (
                    <Loader className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Suggestions;
