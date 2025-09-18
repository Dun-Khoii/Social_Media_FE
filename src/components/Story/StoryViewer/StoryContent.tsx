import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const StoryContent = ({
  currentStory,
  handlePrevStory,
  handleNextStory,
  selectedUserId,
  selectedStoryId,
  selectedReaction,
  isMuted,
}: any) => {
  return (
    <div
      className="w-full h-full relative flex items-center justify-center"
      style={{
        backgroundColor: currentStory.backgroundColor || "#000",
      }}
    >
      {currentStory.imageUrl && (
        <img
          src={currentStory.imageUrl}
          alt="Story content"
          className="max-w-full max-h-full object-contain"
          loading="lazy"
        />
      )}
      {currentStory.videoUrl && (
        <video
          src={currentStory.videoUrl}
          className="max-w-full max-h-full object-contain"
          autoPlay
          muted={isMuted}
          loop
        />
      )}

      {/* Text Overlay */}
      {currentStory.storyText && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center px-8">
            <p className="text-white text-xl md:text-2xl font-bold drop-shadow-lg">
              {currentStory.storyText}
            </p>
          </div>
        </div>
      )}

      {/* Reaction Animation */}
      <AnimatePresence>
        {selectedReaction && (
          <motion.div
            initial={{ scale: 0, y: 0 }}
            animate={{ scale: [0, 1.5, 1], y: -100 }}
            exit={{ scale: 0, opacity: 0 }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-6xl pointer-events-none z-30"
          >
            {selectedReaction}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StoryContent;
