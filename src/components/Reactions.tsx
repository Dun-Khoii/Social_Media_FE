// components/ReactionButton.tsx
import { motion, AnimatePresence } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faThumbsUp as faThumbsUpRegular,
  faLaugh,
  faSurprise,
  faAngry,
} from "@fortawesome/free-regular-svg-icons";
import {
  faThumbsUp as faThumbsUpSolid,
  faHeart as faHeartSolid,
} from "@fortawesome/free-solid-svg-icons";
import { useState } from "react";

const reactions = [
  {
    label: "Like",
    type: "like",
    icon: (
      <FontAwesomeIcon
        icon={faThumbsUpSolid}
        className="w-5 h-5 text-blue-500"
      />
    ),
  },
  {
    label: "Love",
    type: "love",
    icon: (
      <FontAwesomeIcon icon={faHeartSolid} className="w-5 h-5 text-red-500" />
    ),
  },
  {
    label: "Haha",
    type: "haha",
    icon: (
      <FontAwesomeIcon icon={faLaugh} className="w-5 h-5 text-yellow-400" />
    ),
  },
  {
    label: "Wow",
    type: "wow",
    icon: (
      <FontAwesomeIcon icon={faSurprise} className="w-5 h-5 text-purple-400" />
    ),
  },
  {
    label: "Angry",
    type: "angry",
    icon: <FontAwesomeIcon icon={faAngry} className="w-5 h-5 text-red-700" />,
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
    return (
      found?.label || "Like"
    );
  };

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => !disabledHover && setShowReactions(true)}
      onMouseLeave={() => !disabledHover && setShowReactions(false)}
    >
      <motion.button
        onClick={handleMainClick}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className={`flex items-center space-x-1 sm:space-x-2 transition-all duration-300 text-sm ${
          isLiked
            ? "text-red-500"
            : "text-gray-800 dark:text-gray-400 hover:text-red-500"
        }`}
      >
        <motion.div animate={isLiked ? { scale: [1, 1.3, 1] } : {}}>
          {getIcon(reaction)}
        </motion.div>
        <span className="font-medium hidden sm:inline">
          {getLabel(reaction)}
        </span>
      </motion.button>

      <AnimatePresence>
        {showReactions && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-full left-0 mb-2 flex bg-white dark:bg-gray-800 shadow-lg rounded-full px-3 py-2 space-x-3 z-50"
          >
            {reactions.map((r) => (
              <button
                key={r.label}
                onClick={() => handleReactionClick(r.type)}
                className="hover:scale-125 transition-transform duration-200"
                title={r.label}
              >
                {r.icon}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
