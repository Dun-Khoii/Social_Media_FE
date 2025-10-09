import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faThumbsUp as faThumbsUpRegular } from "@fortawesome/free-regular-svg-icons";

// Import reaction images
import likeIcon from "../icons/like.png";
import loveIcon from "../icons/love.png";
import hahaIcon from "../icons/haha.png";
import wowIcon from "../icons/wow.png";
import sadIcon from "../icons/sad.png";
import angryIcon from "../icons/angry.png";

const reactions = [
  {
    label: "Like",
    type: "like",
    icon: (
      <img
        src={likeIcon}
        alt="Like"
        loading="lazy"
        className="w-6 h-6 object-contain"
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
        loading="lazy"
        className="w-6 h-6 object-contain"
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
        loading="lazy"
        className="w-6 h-6 object-contain"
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
        loading="lazy"
        className="w-6 h-6 object-contain"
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
        loading="lazy"
        className="w-6 h-6 object-contain"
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
        loading="lazy"
        className="w-6 h-6 object-contain"
      />
    ),
  },
];

type ReactionButtonProps = {
  reaction: string | null;
  onChange: (reaction: string | null) => void;
  disabledHover?: boolean;
};

export function ReactionButton({
  reaction,
  onChange,
  disabledHover = false,
}: ReactionButtonProps) {
  const [showReactions, setShowReactions] = useState(false);

  const isLiked = !!reaction;

  const handleMainClick = () => {
    onChange(isLiked ? null : "like");
  };

  const handleReactionClick = (r: string) => {
    if (reaction === r) {
      onChange(null);
    } else {
      onChange(r);
    }
    setShowReactions(false);
  };

  const getIcon = (r: string | null) => {
    const found = reactions.find((i) => i.type === r);
    return (
      found?.icon || (
        <FontAwesomeIcon
          icon={faThumbsUpRegular}
          className="w-5 h-5 text-gray-500"
        />
      )
    );
  };

  const getLabel = (r: string | null) => {
    const found = reactions.find((i) => i.type === r);
    return found?.label || "Like";
  };

  // Function to get text color based on reaction type
  const getTextColor = (r: string | null) => {
    if (!r) return "text-gray-800 dark:text-gray-400 hover:text-blue-500";

    switch (r) {
      case "like":
        return "text-blue-500";
      case "love":
      case "angry":
        return "text-red-500";
      case "haha":
      case "wow":
      case "sad":
        return "text-yellow-500";
      default:
        return "text-gray-800 dark:text-gray-400";
    }
  };

  // Handle mouse events properly
  const handleMouseEnter = () => {
    if (!disabledHover) {
      setShowReactions(true);
    }
  };

  const handleMouseLeave = () => {
    if (!disabledHover) {
      setShowReactions(false);
    }
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.button
        onClick={handleMainClick}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className={`flex items-center space-x-1 sm:space-x-2 transition-all duration-300 text-sm ${getTextColor(
          reaction
        )}`}
      >
        <motion.div
          animate={isLiked ? { scale: [1, 1.2, 1] } : {}}
          transition={{ duration: 0.3 }}
          className="flex items-center"
        >
          {getIcon(reaction)}
        </motion.div>
        <span className="font-medium hidden sm:inline">
          {getLabel(reaction)}
        </span>
      </motion.button>

      <AnimatePresence>
        {showReactions && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute bottom-full left-0 transform -translate-x-0 mb-3 flex bg-white dark:bg-gray-800 shadow-xl rounded-full px-4 py-3 space-x-2 z-50 border border-gray-200 dark:border-gray-700"
            onMouseEnter={() => setShowReactions(true)}
            onMouseLeave={() => setShowReactions(false)}
          >
            {reactions.map((r, index) => (
              <motion.button
                key={r.label}
                onClick={() => handleReactionClick(r.type)}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: index * 0.05,
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                }}
                whileHover={{
                  scale: 1.3,
                  y: -5,
                  transition: { duration: 0.2 },
                }}
                whileTap={{ scale: 0.9 }}
                className="relative rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                title={r.label}
              >
                <div className="w-8 h-8 flex items-center justify-center">
                  <img
                    src={
                      r.type === "like"
                        ? likeIcon
                        : r.type === "love"
                        ? loveIcon
                        : r.type === "haha"
                        ? hahaIcon
                        : r.type === "wow"
                        ? wowIcon
                        : r.type === "sad"
                        ? sadIcon
                        : angryIcon
                    }
                    alt={r.label}
                    className="w-full h-full object-contain"
                  />
                </div>
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
