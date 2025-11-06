import { AnimatePresence, motion } from "framer-motion";
import React, { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { CallState, CallType } from "../../config/agora.config";
import GroupVideoCall from "./Group/GroupVideoCall";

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
    userId: string;
    name: string;
    avatar?: string;
  }>;

  remoteUsers: any[];
  localVideoTrack: any;
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  toggleAudio: () => void;
  toggleVideo: () => void;
  callState: CallState;
  callDuration: string;
  quickReset: () => void;
  endCall: () => void;
  leaveCall: () => void;
}

const CallInterface: React.FC<CallInterfaceProps> = ({
  channelId,
  callType,
  isVisible,
  onClose,
  onLeave,
  chatName = "Unknown",
  chatAvatar,
  currentUserId,
  participants = [],
  remoteUsers,
  localVideoTrack,
  isAudioEnabled,
  isVideoEnabled,
  toggleAudio,
  toggleVideo,
  callState,
  callDuration,
  quickReset,
  endCall,
  leaveCall,
}) => {
  const localVideoRef = useRef<HTMLDivElement>(null);

  // Cleanup when component becomes invisible or unmounts
  useEffect(() => {
    return () => {
      if (callState === CallState.CONNECTED) {
        endCall();
      } else if (callState === CallState.CALLING) {
        endCall();
      }

      setTimeout(() => {
        quickReset();
      }, 1000);
    };
  }, []);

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
      const { channelId: rejectedChannelId, rejectedBy, isGroupCall } = event.detail;

      // If this is a group call and matches current channel, update UI if needed
      // but don't end the call for everyone
      if (isGroupCall && rejectedChannelId === channelId && currentUserId !== rejectedBy) {
        // Find user info in participants array
        const rejectedUser = participants?.find((p) => p.userId === rejectedBy);

        // Show notification to other participants
        const rejectionNotification = document.createElement("div");
        rejectionNotification.className =
          "fixed top-4 right-4 bg-black/70 text-white px-4 py-2 rounded-md z-[99999] animate-fade-in-out";
        rejectionNotification.innerText = `${rejectedUser?.name || "Someone"} declined the call`;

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
        localVideoTrack.play(localVideoRef.current, { fit: "contain", mirror: false });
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
    if (callType === CallType.VIDEO && localVideoTrack && localVideoRef.current && isVideoEnabled) {
      // Force play video track on VIDEO call initialization
      setTimeout(() => {
        if (localVideoRef.current && localVideoTrack) {
          try {
            localVideoTrack.play(localVideoRef.current, { fit: "contain", mirror: false });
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
          user.videoTrack.play(videoElement, { fit: "contain", mirror: false });
        } catch (error) {
          console.warn(`Failed to play remote video track for user ${user.uid}:`, error);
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
            const videoElement = document.getElementById(`remote-video-${user.uid}`);
            if (videoElement) {
              try {
                user.videoTrack.play(videoElement, { fit: "contain", mirror: false });
              } catch (error) {
                console.warn(`Failed to initialize remote video for ${user.uid}:`, error);
              }
            }
          }
        });
      }, 200);
    }
  }, [callType, remoteUsers.length]);

  useEffect(() => {
    const shouldHideScroll = isVisible && callState !== CallState.ENDED;

    if (shouldHideScroll) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isVisible, callState]);

  if (!isVisible) {
    return null;
  }

  const callInterface = (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed z-[99999] overflow-hidden w-full h-full 
            inset-0 bg-gradient-to-br from-slate-900 to-slate-800 top-0 left-0"
        >
          <GroupVideoCall
            {...{
              remoteUsers,
              chatName,
              chatAvatar,
              isAudioEnabled,
              isVideoEnabled,
              toggleAudio,
              toggleVideo,
              handleEndCall: endCall,
              handleLeaveCall: leaveCall,
              callDuration,
              localVideoRef,
            }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
  return createPortal(callInterface, document.body, channelId || "call-portal");
};

export default CallInterface;
