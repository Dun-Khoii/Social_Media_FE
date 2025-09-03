import React from "react";
import { motion } from "framer-motion";
import { Phone, Video } from "lucide-react";
import { CallType } from "../../config/agora.config";

interface ActiveCallBannerProps {
  chatName: string;
  callType: CallType;
  participantsCount: number;
  onJoin: () => void;
  duration?: string;
  className?: string; // Thêm prop className
}

const ActiveCallBanner: React.FC<ActiveCallBannerProps> = ({
  chatName,
  callType,
  participantsCount,
  onJoin,
  duration,
  className = "", // Giá trị mặc định là chuỗi rỗng
}) => {
  return (
    <motion.div
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -20, opacity: 0 }}
      className={`absolute left-0 right-0 top-14 bg-gradient-to-r from-pink-400 to-purple-400 p-3 rounded-lg shadow-lg z-10 ${className}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-full bg-emerald-300 flex items-center justify-center">
            {callType === CallType.VIDEO ? (
              <Video className="text-white h-5 w-5" />
            ) : (
              <Phone className="text-white h-5 w-5" />
            )}
          </div>

          <div className="text-white">
            <p className="font-medium text-sm">
              {callType === CallType.VIDEO
                ? "Video call"
                : "Voice call"}{" "}
              is ongoing
            </p>
            <p className="text-xs text-blue-100">
              {participantsCount} participants are in the call
              {duration ? ` • ${duration}` : ""}
            </p>
          </div>
        </div>

        <button
          onClick={onJoin}
          className="bg-white text-blue-700 hover:bg-blue-50 font-medium py-2 px-4 rounded-md transition-colors duration-200"
        >
          Join
        </button>
      </div>
    </motion.div>
  );
};

export default ActiveCallBanner;
