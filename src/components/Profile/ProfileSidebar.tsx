import React from "react";
import Suggestions from "../Suggestions";

interface ProfileSidebarProps {
  suggestions: any[];
  joinedGroups: any[];
}

const ProfileSidebar: React.FC<ProfileSidebarProps> = ({
  suggestions,
  joinedGroups,
}) => {
  return (
    <div className="w-full lg:w-80 order-2 space-y-6">
      <div className="fixed">
        {/* Suggested Friends */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
          {Suggestions({ suggestions })}
        </div>

        {/* Joined Groups */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 mt-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins">
              Joined Groups
            </h3>
          </div>
          <div className="space-y-3">
            {joinedGroups.map((group) => (
              <div
                key={group.id}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <div className="flex items-center space-x-3">
                  <img
                    src={group.avatar}
                    alt={group.name}
                    loading="lazy"
                    className="w-10 h-10 rounded-lg object-cover"
                  />
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                      {group.name}
                    </h4>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {group.members.toLocaleString()} members
                    </p>
                  </div>
                </div>
                <div
                  className={`w-2 h-2 rounded-full ${
                    group.isActive
                      ? "bg-green-500"
                      : "bg-gray-300 dark:bg-gray-600"
                  }`}
                ></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSidebar;
