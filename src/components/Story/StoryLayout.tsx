import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useStory } from "../../hooks/useStory";
import likeIcon from "../../icons/like.png";
import loveIcon from "../../icons/love.png";
import hahaIcon from "../../icons/haha.png";
import wowIcon from "../../icons/wow.png";
import sadIcon from "../../icons/sad.png";
import angryIcon from "../../icons/angry.png";
import StoryViewer from "./StoryViewer/StoryViewer";
import Sidebar from "./Sidebar/Sidebar";
import RightSidebar from "./RightSidebar/RightSidebar";

const StoryLayout = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { ...props } = useStory();
  const reactions = [
    {
      label: "Like",
      type: "like",
      icon: (
        <img
          src={likeIcon}
          alt="Like"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      ),
    },
    {
      label: "Love",
      type: "love",
      icon: (
        <img
          src={loveIcon}
          alt="Love"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      ),
    },
    {
      label: "Haha",
      type: "haha",
      icon: (
        <img
          src={hahaIcon}
          alt="Haha"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      ),
    },
    {
      label: "Wow",
      type: "wow",
      icon: (
        <img
          src={wowIcon}
          alt="Wow"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      ),
    },
    {
      label: "Sad",
      type: "sad",
      icon: (
        <img
          src={sadIcon}
          alt="Sad"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      ),
    },
    {
      label: "Angry",
      type: "angry",
      icon: (
        <img
          src={angryIcon}
          alt="Angry"
          className="w-6 h-6 object-contain"
          loading="lazy"
        />
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38] flex">
      <Sidebar
        user={user}
        stories={props.stories}
        selectedUserId={props.selectedUserId}
        handleStoryClick={props.handleStoryClick}
        navigate={navigate}
      />

      <div
        className="flex-1 flex"
        onMouseEnter={() => props.setIsHovered(true)}
        onMouseLeave={() => props.setIsHovered(false)}
      >
        {props.currentStory ? (
          <div className="flex-1 flex items-center justify-center relative">
            <div className="relative w-full max-w-lg">
              {/* Prev Button */}
              <button
                onClick={props.handlePrevStory}
                className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
                disabled={
                  props.stories[0].stories[0]._id === props.selectedStoryId
                }
              >
                <ChevronLeft className="w-8 h-8" />
              </button>

              {/* Story Viewer */}
              <StoryViewer
                currentStory={props.currentStory}
                currentUser={props.currentUser}
                isViewingOwnStory={props.isViewingOwnStory}
                selectedStoryId={props.selectedStoryId}
                progress={props.progress}
                isPaused={props.isPaused}
                isManualPaused={props.isManualPaused}
                setIsManualPaused={props.setIsManualPaused}
                handleDeleteStory={props.handleDeleteStory}
                handlePrevStory={props.handlePrevStory}
                handleNextStory={props.handleNextStory}
                selectedUserId={props.selectedUserId}
                selectedReaction={props.selectedReaction}
                isMuted={props.isMuted}
                showReactions={props.showReactions}
                reactions={reactions}
                handleReaction={props.handleReaction}
                comment={props.comment}
                setComment={props.setComment}
                handleSendComment={props.handleSendComment}
              />

              {/* Next Button */}
              <button
                onClick={props.handleNextStory}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 hover:bg-black/50 text-white transition-colors disabled:opacity-30 disabled:pointer-events-none"
                disabled={
                  props.stories[props.stories.length - 1].stories.slice(-1)[0]
                    ._id === props.selectedStoryId
                }
              >
                <ChevronRight className="w-8 h-8" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500 dark:text-gray-400">
              <Eye className="w-16 h-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">
                Select a story to view
              </h3>
              <p>Choose from your stories or friends' stories on the left</p>
            </div>
          </div>
        )}

        {props.currentStory && (
          <RightSidebar
            currentStory={props.currentStory}
            isViewingOwnStory={props.isViewingOwnStory}
            showAnalytics={props.showAnalytics}
            setShowAnalytics={props.setShowAnalytics}
            viewers={props.viewers}
            reactions={reactions}
            handleReaction={props.handleReaction}
          />
        )}
      </div>
    </div>
  );
};

export default StoryLayout;
