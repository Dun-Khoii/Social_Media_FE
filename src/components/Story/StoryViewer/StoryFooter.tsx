import { Eye, Send } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const StoryFooter = ({
  currentStory,
  isViewingOwnStory,
  showReactions,
  reactions,
  handleReaction,
  comment,
  setComment,
  handleSendComment,
}) => {
  return (
    <div className="absolute bottom-4 left-4 right-4 z-20">
      {/* Reactions Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          {isViewingOwnStory && (
            <button className="flex items-center space-x-2 bg-black/30 backdrop-blur-sm text-white px-3 py-2 rounded-full hover:bg-black/50 transition-colors">
              <Eye className="w-4 h-4" />
              <span className="text-sm">{currentStory.views}</span>
            </button>
          )}
        </div>
      </div>

      {/* Quick Reactions */}
      {!isViewingOwnStory && (
        <AnimatePresence>
          {showReactions && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex items-center space-x-2 mb-4 bg-black/50 backdrop-blur-sm rounded-full p-2"
            >
              {reactions.slice(0, 6).map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => handleReaction(emoji)}
                  className="w-8 h-8 flex items-center justify-center text-lg hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      {/* Comment Input */}
      {!isViewingOwnStory && (
        <div className="flex-1 flex items-center bg-black/30 backdrop-blur-sm rounded-full px-4 py-2">
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Send message..."
            className="flex-1 bg-transparent text-white placeholder-white/70 focus:outline-none text-sm"
            onKeyPress={(e) => e.key === "Enter" && handleSendComment()}
          />
          <div className="flex items-center space-x-2 ml-2">
            <button
              onClick={handleSendComment}
              disabled={!comment.trim()}
              className="text-white/70 hover:text-white transition-colors disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
export default StoryFooter;
