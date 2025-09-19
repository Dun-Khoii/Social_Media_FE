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
  reactions,
  handleReaction,
  comment,
  setComment,
  handleSendComment,
}: any) => {
  return (
    <div className="w-full max-w-md mx-auto my-4 relative">
      <div className="rounded-2xl overflow-hidden h-[calc(100vh-6rem)] max-w-sm mx-auto relative">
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
      </div>
      <StoryFooter
        currentStory={currentStory}
        isViewingOwnStory={isViewingOwnStory}
        reactions={reactions}
        handleReaction={handleReaction}
        comment={comment}
        setComment={setComment}
        handleSendComment={handleSendComment}
      />
    </div>
  );
};
export default StoryViewer;
