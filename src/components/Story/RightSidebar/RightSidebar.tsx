import React from "react";
import { formatDateToAgo } from "../../../utils/ConvertDate";

// Icons
import likeIcon from "../../../icons/like.png";
import loveIcon from "../../../icons/love.png";
import hahaIcon from "../../../icons/haha.png";
import wowIcon from "../../../icons/wow.png";
import sadIcon from "../../../icons/sad.png";
import angryIcon from "../../../icons/angry.png";
import { Link } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";

// Types
interface Viewer {
  user_id: { fullName: string; avatar_url: string; _id: string };
  createdAt: string;
  reaction?: string;
}

interface RightSidebarProps {
  currentStory?: any;
  isViewingOwnStory: boolean;
  viewers: Viewer[];
}

// Reactions data outside component to avoid re-creation
const reactions = [
  { label: "Like", type: "like", icon: likeIcon },
  { label: "Love", type: "love", icon: loveIcon },
  { label: "Haha", type: "haha", icon: hahaIcon },
  { label: "Wow", type: "wow", icon: wowIcon },
  { label: "Sad", type: "sad", icon: sadIcon },
  { label: "Angry", type: "angry", icon: angryIcon },
];

// Viewer item component
const ViewerItem: React.FC<{ viewer: Viewer }> = ({ viewer }) => {
  // Lấy icon dựa trên type reaction
  const reactionData = reactions.find((r) => r.type === viewer.reaction);

  return (
    <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
      <img
        src={viewer.user_id.avatar_url}
        alt={viewer.user_id.fullName + " avatar"}
        className="w-10 h-10 rounded-full object-cover"
        loading="lazy"
      />
      <div className="flex-1">
        <Link to={`/profile/${viewer.user_id._id}`}>
          <h4 className="text-gray-900 dark:text-gray-100 font-medium text-sm hover:underline cursor-pointer">
            {viewer.user_id.fullName}
          </h4>
        </Link>
        <p className="text-gray-500 dark:text-gray-400 text-xs">
          {formatDateToAgo(viewer.createdAt)}
        </p>
      </div>
      {reactionData && (
        <img
          src={reactionData.icon}
          alt={reactionData.label}
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      )}
    </div>
  );
};

const RightSidebar: React.FC<RightSidebarProps> = ({
  isViewingOwnStory,
  viewers,
}) => {
  if (!isViewingOwnStory) return null;

  const { user } = useAuth();

  return (
    <div className="hidden lg:block w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700">
      <div className="p-4 h-full flex flex-col">
        {/* Tabs */}
        <div className="mb-4 flex items-center justify-center">
          Views ({viewers.length > 0 ? viewers.length - 1 : 0})
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="space-y-3">
            {viewers
              .filter((u) => u.user_id._id !== user?._id)
              .map((viewer, index) => (
                <ViewerItem key={index} viewer={viewer} />
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RightSidebar;
