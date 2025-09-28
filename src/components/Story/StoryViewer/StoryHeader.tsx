import {
  Trash2,
  Play,
  Pause,
  MoreHorizontal,
  Globe,
  Users,
  Lock,
} from "lucide-react";
import { formatDate } from "../../../utils/ConvertDate";
import { useNavigate } from "react-router-dom";

const StoryHeader = ({
  currentUser,
  currentStory,
  isViewingOwnStory,
  isPaused,
  isManualPaused,
  setIsManualPaused,
  handleDeleteStory,
}) => {
  const navigate = useNavigate();
  return (
    <div className="absolute top-8 left-4 right-4 z-20 flex items-center justify-between">
      {/* Avatar + Info */}
      <div className="flex items-center space-x-3">
        <img
          src={currentUser.user.avatar_url}
          alt={currentUser.user.fullName}
          className="w-8 h-8 rounded-full"
          loading="lazy"
        />
        <div>
          <div className="flex items-center space-x-2">
            <h3
              className="text-white font-semibold text-sm hover:underline cursor-pointer"
              onClick={() => navigate(`/profile/${currentUser.user._id}`)}
            >
              {currentUser.user.fullName}
            </h3>
            {isViewingOwnStory && (
              <span className="text-white/70 text-xs bg-white/20 px-2 py-1 rounded-full">
                Your Story
              </span>
            )}
          </div>
          <div className="text-white/80 text-xs flex items-center space-x-1">
            <span>{formatDate(currentStory.createdAt)}</span>
            <span> • </span>
            {currentStory.privacy === "public" ? (
              <Globe className="w-4 h-4 text-white/80" />
            ) : currentStory.privacy === "friends" ? (
              <Users className="w-4 h-4 text-white/80" />
            ) : (
              <Lock className="w-4 h-4 text-white/80" />
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center space-x-2">
        <button
          onClick={() => setIsManualPaused(!isManualPaused)}
          className="p-2 bg-black/30 text-white rounded-full hover:bg-black/50 transition-colors"
        >
          {isPaused ? (
            <Play className="w-4 h-4" />
          ) : (
            <Pause className="w-4 h-4" />
          )}
        </button>
        {isViewingOwnStory ? (
          <button
            onClick={() => handleDeleteStory(currentStory._id)}
            className="p-2 bg-red-500/80 text-white rounded-full hover:bg-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        ) : (
          <button className="p-2 bg-black/30 text-white rounded-full hover:bg-black/50 transition-colors">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
export default StoryHeader;
