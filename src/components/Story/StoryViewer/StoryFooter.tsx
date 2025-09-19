import { motion } from "framer-motion";
import { Send } from "lucide-react";
import likeIcon from "../../../icons/like.png";
import loveIcon from "../../../icons/love.png";
import hahaIcon from "../../../icons/haha.png";
import wowIcon from "../../../icons/wow.png";
import sadIcon from "../../../icons/sad.png";
import angryIcon from "../../../icons/angry.png";
const StoryFooter = ({
  currentStory,
  isViewingOwnStory,
  handleReaction,
  comment,
  setComment,
  handleSendComment,
}: any) => {
  const reactions = [
    {
      label: "Like",
      type: "like",
      icon: (
        <img
          src={likeIcon}
          alt="Like"
          className="w-8 h-8 object-contain"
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
          className="w-8 h-8 object-contain"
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
          className="w-8 h-8 object-contain"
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
          className="w-8 h-8 object-contain"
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
          className="w-8 h-8 object-contain"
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
          className="w-8 h-8 object-contain"
          loading="lazy"
        />
      ),
    },
  ];
  return (
    <div className="relative z-20 m-2">
      {/* Comment Input */}
      {!isViewingOwnStory && (
        <div className="flex items-center space-x-2 mb-4 justify-center">
          {/* <div className="flex-1 flex items-center bg-black/30 backdrop-blur-sm rounded-full px-4 py-2">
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
          </div> */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex items-center justify-center space-x-4 backdrop-blur-sm rounded-full"
          >
            {reactions.map((emoji) => (
              <button
                key={emoji.label}
                onClick={() => handleReaction(emoji, currentStory._id)}
                className="w-10 h-10 flex items-center justify-center text-lg hover:scale-125 transition-transform"
              >
                {emoji.icon}
              </button>
            ))}
          </motion.div>
        </div>
      )}
    </div>
  );
};
export default StoryFooter;
