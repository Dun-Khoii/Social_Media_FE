import { Crown, Eye, LogOut, Shield } from "lucide-react";
import Avatar from "../Avatar";

const TabGroups = ({
  loading,
  groups,
}: {
  loading: boolean;
  groups: any[];
}) => {
  const getRoleIcon = (role: string) => {
    switch (role) {
      case "Administrator":
        return <Crown className="w-4 h-4 text-yellow-500" />;
      case "Moderator":
        return <Shield className="w-4 h-4 text-blue-500" />;
      default:
        return null;
    }
  };
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {loading ? (
        <div className="col-span-full flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      ) : groups.length > 0 ? (
        groups.map((group) => (
          <div
            key={group.id}
            className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="relative">
                <Avatar
                  src={group.cover_url}
                  name={group.name}
                  size="md"
                  className="rounded-xl"
                />
                {group.isPrivate && (
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">🔒</span>
                  </div>
                )}
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                  {group.name}
                </h4>
                <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                  <span>{group.members.toLocaleString()} members</span>
                  <span>•</span>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${
                      group.role === "Administrator"
                        ? "bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400"
                        : group.role === "Moderator"
                        ? "bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400"
                        : "bg-gray-100 text-gray-600 dark:bg-gray-600 dark:text-gray-300"
                    }`}
                  >
                    {getRoleIcon(group.role)}
                    <span>{group.role}</span>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex space-x-2">
              <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg text-sm font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center space-x-1">
                <Eye className="w-4 h-4" />
                <span>Access</span>
              </button>
              <button className="p-2 bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
          Not a member of any groups yet
        </div>
      )}
    </div>
  );
};

export default TabGroups;
