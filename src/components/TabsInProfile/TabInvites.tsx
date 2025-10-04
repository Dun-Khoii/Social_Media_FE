import { Check, X } from "lucide-react";
import Avatar from "../Avatar";
import { formatDate } from "../../utils/ConvertDate";

const TabInvites = ({
  loading,
  friendRequests,
  respondToFriendRequest,
}: {
  loading: boolean;
  friendRequests: any[];
  respondToFriendRequest: (
    userId: string,
    action: "accept" | "decline"
  ) => Promise<void>;
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {loading ? (
        <div className="col-span-full flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      ) : friendRequests.length > 0 ? (
        friendRequests.map((invite) => (
          <div
            key={invite._id}
            className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl min-w-[320px] max-w-[400px] mx-auto"
          >
            <div className="flex items-center space-x-3">
              <div className="w-12 h-10 flex-shrink-0">
                <Avatar
                  src={invite.avatar_url}
                  name={invite.fullName || "User"}
                  size="md"
                  className="w-full h-10 rounded-full object-cover"
                />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm max-w-[120px] truncate">
                  {invite.fullName || "Unknown User"}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {formatDate(invite.createdAt).toString()}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-1"
                onClick={() => respondToFriendRequest(invite._id, "accept")}
              >
                <Check className="w-4 h-4" />
                {/* <span>Accept</span> */}
              </button>
              <button
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors flex items-center space-x-1"
                onClick={() => respondToFriendRequest(invite._id, "decline")}
              >
                <X className="w-4 h-4" />
                {/* <span>Decline</span> */}
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
          No friend requests
        </div>
      )}
    </div>
  );
};

export default TabInvites;
