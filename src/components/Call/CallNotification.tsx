import { AnimatePresence, motion } from "framer-motion";
import { Phone, PhoneOff, Video } from "lucide-react";
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { useCallNotification } from "../../hooks/useCallNotification";

const CallNotification: React.FC = () => {
  const { incomingCall, isReceivingCall, acceptCall, rejectCall } = useCallNotification();

  useEffect(() => {
    if (incomingCall) {
      // chặn scroll
      document.body.style.overflow = "hidden";
    } else {
      // trả lại scroll
      document.body.style.overflow = "";
    }

    // cleanup khi unmount
    return () => {
      document.body.style.overflow = "";
    };
  }, [incomingCall]);

  if (!isReceivingCall || !incomingCall) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        key="call-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-[9999] w-full h-full flex items-center justify-center bg-black/50 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white dark:bg-gray-900 w-[90%] max-w-sm rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8 text-center"
        >
          {/* Header */}
          <div className="mb-4">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-semibold"
            >
              {incomingCall.callType === "video" ? <Video className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
              <span>
                {incomingCall.callType === "video" ? "Video Call" : "Voice Call"}
                {incomingCall.chatType === "group" ? " (Group)" : ""}
              </span>
            </motion.div>
          </div>

          {/* Avatar */}
          <motion.img
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            src={
              incomingCall.chatType === "group"
                ? incomingCall.chatInfo?.avatar || "/default-group-avatar.png"
                : incomingCall.callerInfo.avatar
            }
            alt={
              incomingCall.chatType === "group" ? incomingCall.chatInfo?.name || "Group" : incomingCall.callerInfo.name
            }
            className="w-28 h-28 rounded-full object-cover border-4 border-white dark:border-gray-700 shadow-lg mx-auto"
          />

          {/* Caller name */}
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mt-4">
            {incomingCall.chatType === "group" ? incomingCall.chatInfo?.name || "Group" : incomingCall.callerInfo.name}
          </h3>

          {/* Subtitle */}
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {incomingCall.chatType === "group"
              ? `${incomingCall.callerInfo.name} is calling the group...`
              : "is calling you..."}
          </p>

          {/* Group preview */}
          {incomingCall.chatType === "group" && incomingCall.chatInfo?.members?.length > 0 && (
            <div className="mt-4">
              <div className="flex justify-center space-x-1">
                {incomingCall.chatInfo.members.slice(0, 4).map((member: any, idx: number) => (
                  <img
                    key={member._id || idx}
                    src={member.avatar || member.userId?.avatar_url}
                    alt={member.name || member.userId?.fullName || "User"}
                    className="w-7 h-7 rounded-full border border-white dark:border-gray-700"
                  />
                ))}
                {incomingCall.chatInfo.members.length > 4 && (
                  <div className="flex items-center justify-center w-7 h-7 text-xs bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-full border border-white dark:border-gray-700">
                    +{incomingCall.chatInfo.members.length - 4}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Buttons */}
          <div className="flex justify-center gap-8 mt-8">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={rejectCall}
              className="bg-red-500 hover:bg-red-600 text-white p-5 rounded-full shadow-xl"
            >
              <PhoneOff className="w-7 h-7" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={acceptCall}
              className="bg-green-500 hover:bg-green-600 text-white p-5 rounded-full shadow-xl"
            >
              <Phone className="w-7 h-7" />
            </motion.button>
          </div>

          {/* Timer */}
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-400">Auto reject in 30 seconds</p>
            <motion.div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1 mt-2 overflow-hidden">
              <motion.div
                className="bg-red-400 h-1"
                initial={{ width: "100%" }}
                animate={{ width: "0%" }}
                transition={{ duration: 30, ease: "linear" }}
                onAnimationComplete={rejectCall}
              />
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
};

export default CallNotification;
