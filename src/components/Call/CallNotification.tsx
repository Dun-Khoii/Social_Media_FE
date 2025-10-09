import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, PhoneOff, Video } from "lucide-react";
import { useCallNotification } from "../../hooks/useCallNotification";


const CallNotification: React.FC = () => {
  const { incomingCall, isReceivingCall, acceptCall, rejectCall } =
    useCallNotification();

  if (!isReceivingCall || !incomingCall) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -100 }}
        className="fixed top-4 left-1/2 transform -translate-x-1/2 z-[9999] bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6 min-w-[320px] max-w-[400px]"
      >
        {/* Incoming Call Header */}
        <div className="text-center mb-4">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex items-center space-x-2 text-blue-600 dark:text-blue-400 font-medium"
          >
            {incomingCall.callType === "video" ? (
              <Video className="w-5 h-5" />
            ) : (
              <Phone className="w-5 h-5" />
            )}
            <span>
              Call {incomingCall.callType === "video" ? "video" : "voice"}
              {incomingCall.chatType === "group" ? " group" : ""}
            </span>
          </motion.div>
        </div>

        {/* Caller Info */}
        <div className="text-center mb-6">
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            {/* Show group avatar if it's a group call, otherwise show caller avatar */}
            <img
              src={
                incomingCall.chatType === "group"
                  ? incomingCall.chatInfo?.avatar || "/default-group-avatar.png"
                  : incomingCall.callerInfo.avatar
              }
              loading="lazy"
              alt={
                incomingCall.chatType === "group"
                  ? incomingCall.chatInfo?.name || "Group"
                  : incomingCall.callerInfo.name
              }
              className="w-20 h-20 rounded-full object-cover border-4 border-white dark:border-gray-700 shadow-md mx-auto"
            />
          </motion.div>

          {/* Title based on call type */}
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            {incomingCall.chatType === "group"
              ? incomingCall.chatInfo?.name || "Group"
              : incomingCall.callerInfo.name}
          </h3>

          {/* Subtitle with caller info for group calls */}
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {incomingCall.chatType === "group"
              ? `${incomingCall.callerInfo.name} is calling the group...`
              : "is calling you..."}
          </p>

          {/* Show member count for group calls */}
          {incomingCall.chatType === "group" &&
            incomingCall.chatInfo?.members && (
              <div className="mt-2">
                <p className="text-xs text-gray-400">
                  {incomingCall.chatInfo.members.length} members
                </p>

                {/* Show some member avatars for group calls */}
                {incomingCall.chatInfo.members.length > 1 && (
                  <div className="flex justify-center mt-2 space-x-1">
                    {incomingCall.chatInfo.members
                      .slice(0, 4)
                      .map((member: any, index: number) => (
                        <div key={member._id || index} className="relative">
                          <img
                            src={member.avatar || member.userId?.avatar_url}
                            alt={
                              member.name || member.userId?.fullName || "User"
                            }
                            loading="lazy"
                            className="border border-white dark:border-gray-700 w-6 h-6"
                          />
                        </div>
                      ))}
                    {incomingCall.chatInfo.members.length > 4 && (
                      <div className="flex items-center justify-center w-6 h-6 text-xs bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-full border border-white dark:border-gray-700">
                        +{incomingCall.chatInfo.members.length - 4}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
        </div>

        {/* Call Actions */}
        <div className="flex justify-center space-x-4">
          {/* Reject Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={rejectCall}
            className="bg-red-500 hover:bg-red-600 text-white p-4 rounded-full shadow-lg transition-colors"
            title={
              incomingCall.chatType === "group"
                ? "Reject"
                : "Reject"
            }
          >
            <PhoneOff className="w-6 h-6" />
          </motion.button>

          {/* Accept Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={acceptCall}
            className="bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg transition-colors"
            title="Trả lời"
          >
            <Phone className="w-6 h-6" />
          </motion.button>
        </div>

        {/* Auto reject timer (optional) */}
        <div className="mt-4 text-center">
          <div className="text-xs text-gray-400">
            Auto reject in 30 seconds
          </div>
          <motion.div
            className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1 mt-2"
            initial={{ width: "100%" }}
          >
            <motion.div
              className="bg-red-400 h-1 rounded-full"
              initial={{ width: "100%" }}
              animate={{ width: "0%" }}
              transition={{ duration: 30, ease: "linear" }}
              onAnimationComplete={() => {
                rejectCall();
              }}
            />
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CallNotification;
