import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PhoneOff, Video, VideoOff, Mic, MicOff } from "lucide-react";
import { useAgoraCall } from "../../hooks/useAgoraCall";
import { CallType, CallState } from "../../config/agora.config";
import PrivateAudioCall from "./Private/PrivateAudioCall";
import GroupAudioCall from "./Group/GroupAudioCall";
import GroupVideoCall from "./Group/GroupVideoCall";
import PrivateVideoCall from "./Private/PrivateVideoCall";

interface CallInterfaceProps {
  channelId: string;
  callType: CallType;
  isVisible: boolean;
  onClose: () => void; // Kết thúc cuộc gọi cho mọi người - endCall
  onLeave?: () => void; // Chỉ rời cuộc gọi - leaveCall
  chatName?: string;
  chatAvatar?: string;
  currentUserId?: string;
  isPrivateCall?: boolean;
  participants?: Array<{
    id: string;
    name: string;
    avatar?: string;
  }>;
}

const CallInterface: React.FC<CallInterfaceProps> = ({
  channelId,
  callType: initialCallType,
  isVisible,
  onClose,
  onLeave, // Thêm prop mới này
  chatName = "Unknown",
  chatAvatar,
  currentUserId,
  isPrivateCall = false,
  participants = [],
}) => {
  const [isMinimized, setIsMinimized] = React.useState(false);
  const localVideoRef = useRef<HTMLDivElement>(null);

  const {
    callState,
    callType,
    isVideoEnabled,
    isAudioEnabled,
    remoteUsers,
    callDuration,
    localVideoTrack,
    startCall,
    endCall,
    toggleVideo,
    toggleAudio,
    quickReset,
    leaveCall,
    joinExistingCall,
  } = useAgoraCall({
    channelId,
    onCallEnd: onClose,
    currentUserId,
    participants: participants.map((p) => ({
      userId: p.id,
      name: p.name,
      avatar: p.avatar,
    })),
  });

  // Đăng ký instance agoraCall với useCallManager
  useEffect(() => {
    // Import registerAgoraCallInstance từ ChatWidget prop hoặc context nếu cần
    // Giả sử registerAgoraCallInstance được truyền qua props
    if (window.registerAgoraCallInstance) {
      window.registerAgoraCallInstance({
        endCall,
        leaveCall,
        joinExistingCall,
      });
    }

    return () => {
      // Unregister khi component unmount
      if (window.registerAgoraCallInstance) {
        window.registerAgoraCallInstance(null);
      }
    };
  }, [endCall, leaveCall]);

  // Auto start call when component mounts
  useEffect(() => {
    // Only start call if component is visible and we have a channel
    if (channelId && callState === CallState.IDLE && isVisible) {
      startCall(initialCallType, channelId);
    }
  }, [channelId, initialCallType, startCall, callState, isVisible]);

  // Cleanup when component becomes invisible or unmounts
  useEffect(() => {
    // Only setup cleanup, don't run immediately
    return () => {
      // Only end call if it's actually active, not if it's just starting
      if (callState === CallState.CONNECTED) {
        endCall();
      } else if (callState === CallState.CALLING) {
        endCall();
      }

      // Delayed reset to prevent conflicts
      setTimeout(() => {
        quickReset();
      }, 1000);
    };
  }, []); // Remove dependencies to prevent frequent re-runs

  // Handle visibility changes
  useEffect(() => {
    // Only end call if component becomes invisible and call is actually active
    if (!isVisible && callState === CallState.CONNECTED) {
      endCall();
    }
    // Don't interfere with CALLING state as it might be starting up
  }, [isVisible, callState, endCall]);

  // Handle unexpected call state changes
  useEffect(() => {
    if (callState === CallState.ENDED && isVisible) {
      // Auto reset after a delay to allow immediate re-calling
      const resetTimer = setTimeout(() => {
        quickReset();
      }, 1500);

      return () => clearTimeout(resetTimer);
    }
  }, [callState, isVisible, quickReset]);

  // Lắng nghe call ended event từ server
  useEffect(() => {
    const handleCallEnded = (event: any) => {
      const { channelId: endedChannelId } = event.detail;
      // Chỉ xử lý nếu là cuộc gọi hiện tại
      if (endedChannelId === channelId) {
        // End the call for current user
        endCall();
      }
    };

    // Add listener for individual user rejections in group calls
    const handleCallRejected = (event: any) => {
      const {
        channelId: rejectedChannelId,
        rejectedBy,
        isGroupCall,
      } = event.detail;

      // If this is a group call and matches current channel, update UI if needed
      // but don't end the call for everyone
      if (
        isGroupCall &&
        rejectedChannelId === channelId &&
        currentUserId !== rejectedBy
      ) {
        // Show a toast notification that a user rejected the call
        console.log(
          `User ${rejectedBy} rejected the group call but call continues`
        );

        // Find user info in participants array
        const rejectedUser = participants?.find((p) => p.id === rejectedBy);

        // Show notification to other participants
        const rejectionNotification = document.createElement("div");
        rejectionNotification.className =
          "fixed top-4 right-4 bg-black/70 text-white px-4 py-2 rounded-md z-[99999] animate-fade-in-out";
        rejectionNotification.innerText = `${
          rejectedUser?.name || "Someone"
        } declined the call`;

        document.body.appendChild(rejectionNotification);

        // Remove notification after a few seconds
        setTimeout(() => {
          if (rejectionNotification.parentNode === document.body) {
            document.body.removeChild(rejectionNotification);
          }
        }, 3000);
      }
    };

    window.addEventListener("callEnded", handleCallEnded);
    window.addEventListener("callRejectedByUser", handleCallRejected);

    return () => {
      window.removeEventListener("callEnded", handleCallEnded);
      window.removeEventListener("callRejectedByUser", handleCallRejected);
    };
  }, [channelId, endCall, currentUserId]);

  // Play local video - ensure video shows immediately when call starts
  useEffect(() => {
    if (localVideoTrack && localVideoRef.current) {
      // Clear any existing video first
      localVideoRef.current.innerHTML = "";
      // Then play the new track
      try {
        localVideoTrack.play(localVideoRef.current);
      } catch (error) {
        console.warn("Failed to play local video track:", error);
      }
    }

    // Cleanup function
    return () => {
      if (localVideoRef.current && !isVideoEnabled) {
        localVideoRef.current.innerHTML = "";
      }
    };
  }, [localVideoTrack, isVideoEnabled]);

  // Additional effect to ensure video shows when call type is VIDEO and component mounts
  useEffect(() => {
    if (
      callType === CallType.VIDEO &&
      localVideoTrack &&
      localVideoRef.current &&
      isVideoEnabled
    ) {
      // Force play video track on VIDEO call initialization
      setTimeout(() => {
        if (localVideoRef.current && localVideoTrack) {
          try {
            localVideoTrack.play(localVideoRef.current);
          } catch (error) {
            console.warn("Failed to initialize video on call start:", error);
          }
        }
      }, 100);
    }
  }, [callType, localVideoTrack, isVideoEnabled, callState]);

  // Force re-render remote videos when their video tracks change
  useEffect(() => {
    remoteUsers.forEach((user) => {
      const videoElement = document.getElementById(`remote-video-${user.uid}`);
      if (videoElement && user.videoTrack) {
        // Clear existing content
        videoElement.innerHTML = "";
        try {
          // Play the video track
          user.videoTrack.play(videoElement);
        } catch (error) {
          console.warn(
            `Failed to play remote video track for user ${user.uid}:`,
            error
          );
        }
      }
    });
  }, [remoteUsers]);

  // Additional effect to ensure remote videos play immediately when users join
  useEffect(() => {
    if (callType === CallType.VIDEO && remoteUsers.length > 0) {
      setTimeout(() => {
        remoteUsers.forEach((user) => {
          if (user.videoTrack) {
            const videoElement = document.getElementById(
              `remote-video-${user.uid}`
            );
            if (videoElement) {
              try {
                user.videoTrack.play(videoElement);
              } catch (error) {
                console.warn(
                  `Failed to initialize remote video for ${user.uid}:`,
                  error
                );
              }
            }
          }
        });
      }, 200);
    }
  }, [callType, remoteUsers.length]);

  // Handle call end - gọi onClose từ props (đã được truyền từ useCallManager)
  const handleEndCall = () => {
    endCall(); // Kết thúc kết nối Agora
    // Small delay before closing to ensure proper cleanup
    setTimeout(() => {
      onClose(); // Gọi callback từ useCallManager
    }, 100);
  };

  // Handle leave call - chỉ rời khỏi cuộc gọi, không kết thúc cho người khác
  const handleLeaveCall = () => {
    leaveCall(); // Rời khỏi kết nối Agora

    // Gọi onLeave thay vì onClose
    if (onLeave) {
      setTimeout(() => {
        onLeave(); // Gọi callback từ useCallManager.leaveCall
      }, 100);
    }
  };

  if (!isVisible) {
    return null;
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className={`fixed z-[99999] ${
            isMinimized
              ? "h-24 w-80 bottom-4 right-4 rounded-xl shadow-2xl border border-gray-700 bg-gradient-to-br from-gray-800 to-gray-900"
              : "inset-0 bg-gradient-to-br from-slate-900 to-slate-800"
          }`}
        >
          {!isMinimized && (
            <>
              {callType === CallType.VIDEO ? (
                isPrivateCall ? (
                  <PrivateVideoCall
                    {...{
                      remoteUsers,
                      localVideoRef,
                      chatName,
                      chatAvatar,
                      isVideoEnabled,
                      isAudioEnabled,
                      toggleAudio,
                      toggleVideo,
                      handleEndCall,
                      callDuration,
                      setIsMinimized,
                      isMinimized,
                    }}
                  />
                ) : (
                  <GroupVideoCall
                    {...{
                      remoteUsers,
                      chatName,
                      chatAvatar,
                      isAudioEnabled,
                      isVideoEnabled,
                      toggleAudio,
                      toggleVideo,
                      handleEndCall,
                      handleLeaveCall,
                      isMinimized,
                      setIsMinimized,
                      callDuration,
                      localVideoRef,
                    }}
                  />
                )
              ) : isPrivateCall ? (
                <PrivateAudioCall
                  {...{
                    remoteUsers,
                    chatName,
                    chatAvatar,
                    isAudioEnabled,
                    toggleAudio,
                    handleEndCall,
                    callDuration,
                    setIsMinimized,
                    isMinimized,
                  }}
                />
              ) : (
                <GroupAudioCall
                  {...{
                    remoteUsers,
                    chatName,
                    chatAvatar,
                    isAudioEnabled,
                    toggleAudio,
                    handleEndCall,
                    isMinimized,
                    setIsMinimized,
                    callDuration,
                  }}
                />
              )}
            </>
          )}

          {/* Minimized View */}
          {isMinimized && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-between h-24 px-3 cursor-pointer"
              onClick={() => setIsMinimized(false)}
            >
              {/* Left: Avatar + Name + Status */}
              <div className="flex items-center space-x-2">
                <div className="relative">
                  <img
                    src={chatAvatar}
                    alt={chatName}
                    className="w-10 h-10 rounded-full"
                  />
                  {callState === CallState.CONNECTED && (
                    <div className="absolute inset-0 rounded-full border border-blue-500 animate-ping opacity-30"></div>
                  )}
                </div>
                <div className="flex flex-col">
                  <p className="text-white text-md font-semibold leading-tight truncate max-w-[120px]">
                    {chatName}
                  </p>
                  <div className="flex items-center space-x-1">
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        callState === CallState.CONNECTED
                          ? "bg-green-500"
                          : callState === CallState.CALLING
                          ? "bg-yellow-500 animate-pulse"
                          : "bg-gray-500"
                      }`}
                    />
                    <p className="text-gray-300 text-[10px] leading-tight">
                      {callState === CallState.CONNECTED
                        ? callDuration
                        : callState === CallState.CALLING
                        ? "Connecting..."
                        : "Connecting..."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right: Controls */}
              <div className="flex items-center space-x-1">
                {/* Mic */}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleAudio();
                  }}
                  className={`p-1.5 rounded-full transition-all duration-200 ${
                    isAudioEnabled
                      ? "bg-gray-600/80 hover:bg-gray-500/80"
                      : "bg-red-600/80 hover:bg-red-500/80"
                  }`}
                >
                  {isAudioEnabled ? (
                    <Mic className="w-5 h-5 text-white" />
                  ) : (
                    <MicOff className="w-5 h-5 text-white" />
                  )}
                </motion.button>

                {/* Video nếu là call video */}
                {callType === CallType.VIDEO && (
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVideo();
                    }}
                    className={`p-1.5 rounded-full transition-all duration-200 ${
                      isVideoEnabled
                        ? "bg-gray-600/80 hover:bg-gray-500/80"
                        : "bg-red-600/80 hover:bg-red-500/80"
                    }`}
                  >
                    {isVideoEnabled ? (
                      <Video className="w-5 h-5 text-white" />
                    ) : (
                      <VideoOff className="w-5 h-5 text-white" />
                    )}
                  </motion.button>
                )}

                {/* End Call */}
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 5 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEndCall();
                  }}
                  className="p-1.5 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-full transition-all duration-200"
                  title={isPrivateCall ? "End Call" : "End for All"}
                >
                  <PhoneOff className="w-5 h-5 text-white" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CallInterface;
