import ProgressBars from "./ProgressBars";
import StoryHeader from "./StoryHeader";
import StoryContent from "./StoryContent";
import StoryFooter from "./StoryFooter";

const StoryViewer = ({
  currentStory,
  currentUser,
  isViewingOwnStory,
  selectedStoryId,
  progress,
  isPaused,
  isManualPaused,
  setIsManualPaused,
  handleDeleteStory,
  handlePrevStory,
  handleNextStory,
  selectedUserId,
  selectedReaction,
  isMuted,
  showReactions,
  reactions,
  handleReaction,
  comment,
  setComment,
  handleSendComment,
}: any) => {
  return (
    <div className="w-full max-w-md mx-auto my-4 relative">
      <div className="bg-black rounded-2xl overflow-hidden h-[calc(100vh-2rem)] max-w-sm mx-auto relative">
        <ProgressBars
          stories={currentUser?.stories || []}
          selectedStoryId={selectedStoryId}
          progress={progress}
        />
        <StoryHeader
          currentUser={currentUser}
          currentStory={currentStory}
          isViewingOwnStory={isViewingOwnStory}
          isPaused={isPaused}
          isManualPaused={isManualPaused}
          setIsManualPaused={setIsManualPaused}
          handleDeleteStory={handleDeleteStory}
        />
        <StoryContent
          currentStory={currentStory}
          handlePrevStory={handlePrevStory}
          handleNextStory={handleNextStory}
          selectedUserId={selectedUserId}
          selectedStoryId={selectedStoryId}
          selectedReaction={selectedReaction}
          isMuted={isMuted}
        />
        <StoryFooter
          currentStory={currentStory}
          isViewingOwnStory={isViewingOwnStory}
          showReactions={showReactions}
          reactions={reactions}
          handleReaction={handleReaction}
          comment={comment}
          setComment={setComment}
          handleSendComment={handleSendComment}
        />
      </div>
    </div>
  );
};
export default StoryViewer;
