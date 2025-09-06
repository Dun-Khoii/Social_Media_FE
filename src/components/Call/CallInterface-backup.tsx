import React, { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Users,
  Minimize2,
  Maximize2,
} from "lucide-react";
import Avatar from "../Avatar";
import { useAgoraCall } from "../../hooks/useAgoraCall";
import { CallType, CallState } from "../../config/agora.config";

interface CallInterfaceProps {
  channelId: string;
  callType: CallType;
  isVisible: boolean;
  onClose: () => void;
  chatName?: string;
  chatAvatar?: string;
  currentUserId?: string; // Current user's database ID
  isPrivateCall?: boolean; // Determine if this is a private call based on channel type (not participants count)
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
        endCall();
      }
    };

    window.addEventListener("callEnded", handleCallEnded);
    return () => window.removeEventListener("callEnded", handleCallEnded);
  }, [channelId, endCall]);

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

  // Handle call end
  const handleEndCall = () => {
    endCall();
    // Small delay before closing to ensure proper cleanup
    setTimeout(() => {
      onClose();
    }, 100);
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
              ? "h-24 w-80 bottom-4 right-4 rounded-xl shadow-2xl border border-gray-700"
              : "inset-0"
          }`}
          style={{
            zIndex: 99999,
            position: "fixed",
            background: isMinimized
              ? "linear-gradient(135deg, #1f2937 0%, #111827 100%)"
              : "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
          }}
        >
          {/* Main Call Interface */}
          <div className="h-full flex flex-col">
            {/* Header - Only show for non-private calls or when minimized */}
            {(!isPrivateCall || isMinimized) && (
              <div
                className={`${
                  isMinimized ? "hidden" : "bg-black/20 backdrop-blur-sm"
                } p-4 flex items-center justify-between border-b border-gray-700/50`}
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar src={chatAvatar} name={chatName} size="sm" />
                    {/* Online indicator */}
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-gray-900 rounded-full"></div>
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">
                      {chatName}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          callState === CallState.CONNECTED
                            ? "bg-green-500"
                            : callState === CallState.CALLING
                            ? "bg-yellow-500 animate-pulse"
                            : "bg-gray-500"
                        }`}
                      ></div>
                      <p className="text-gray-300 text-sm">
                        {callState === CallState.CALLING && "Đang chờ nghe..."}
                        {callState === CallState.CONNECTED && `${callDuration}`}
                        {callState === CallState.ENDED &&
                          "Cuộc gọi đã kết thúc"}
                        {callState === CallState.IDLE && "Bắt đầu gọi..."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {/* Participants count - only show for group calls */}
                  {remoteUsers.length > 0 && !isPrivateCall && (
                    <div className="flex items-center space-x-1 bg-gray-800/50 px-3 py-1 rounded-full">
                      <Users className="w-4 h-4 text-gray-300" />
                      <span className="text-gray-300 text-sm">
                        {remoteUsers.length + 1}
                      </span>
                    </div>
                  )}

                  <button
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="p-2 hover:bg-white/10 rounded-lg transition-all duration-200 hover:scale-105"
                  >
                    {isMinimized ? (
                      <Maximize2 className="w-5 h-5 text-white" />
                    ) : (
                      <Minimize2 className="w-5 h-5 text-white" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {!isMinimized && (
              <>
                {/* For private calls, add floating UI with caller info, duration and minimize button */}
                {isPrivateCall && (
                  <div className="absolute top-4 left-0 right-0 z-[999] flex justify-between items-center px-4">
                    {/* Caller name and status for private calls */}
                    <div className="bg-black/50 backdrop-blur-md px-4 py-2 rounded-full flex items-center space-x-3">
                      <div className="relative">
                        <Avatar src={chatAvatar} name={chatName} size="sm" />
                        {/* Online indicator */}
                        <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 bg-green-500 border-2 border-gray-900 rounded-full"></div>
                      </div>
                      <div>
                        <h3 className="text-white font-medium text-sm">
                          {chatName}
                        </h3>
                        <div className="flex items-center space-x-1">
                          <div
                            className={`w-1.5 h-1.5 rounded-full ${
                              callState === CallState.CONNECTED
                                ? "bg-green-500"
                                : callState === CallState.CALLING
                                ? "bg-yellow-500 animate-pulse"
                                : "bg-gray-500"
                            }`}
                          ></div>
                          <p className="text-gray-300 text-xs">
                            {callState === CallState.CALLING &&
                              "Đang chờ nghe..."}
                            {callState === CallState.CONNECTED &&
                              "Đang trò chuyện"}
                            {callState === CallState.ENDED &&
                              "Cuộc gọi đã kết thúc"}
                            {callState === CallState.IDLE && "Bắt đầu gọi..."}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      {/* Call duration for private calls */}
                      <div className="bg-black/50 backdrop-blur-md px-3 py-2 rounded-full">
                        <span className="text-white text-sm font-medium">
                          {callDuration}
                        </span>
                      </div>

                      {/* Minimize button */}
                      <button
                        onClick={() => setIsMinimized(!isMinimized)}
                        className="p-2 bg-black/50 backdrop-blur-md hover:bg-white/10 rounded-full transition-all duration-200 hover:scale-105"
                      >
                        <Minimize2 className="w-5 h-5 text-white" />
                      </button>
                    </div>
                  </div>
                )}

                {/* Video Area - Now takes full height for private calls */}
                <div
                  className={`${
                    isPrivateCall ? "h-full" : "flex-1"
                  } relative overflow-hidden`}
                >
                  {callType === CallType.VIDEO ? (
                    isPrivateCall ? (
                      // Private Video Call Layout (1-on-1)
                      <div className="h-full relative">
                        {remoteUsers.length > 0 ? (
                          <div className="h-full relative">
                            {/* Remote user full screen */}
                            <motion.div
                              initial={{ opacity: 0, scale: 1.1 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="absolute inset-0 bg-gradient-to-br from-gray-900 to-black"
                            >
                              <div
                                id={`remote-video-${remoteUsers[0].uid}`}
                                className="w-full h-full object-cover"
                                ref={(el) => {
                                  if (el && remoteUsers[0].videoTrack) {
                                    // Clear existing content first
                                    el.innerHTML = "";
                                    // Then play the video track
                                    remoteUsers[0].videoTrack.play(el);
                                  }
                                }}
                              />

                              {/* Dark overlay for better text readability */}
                              <div className="absolute inset-0 bg-black/10 pointer-events-none" />

                              {/* Audio status overlay - simplified for private calls */}
                              <div className="absolute top-6 left-6">
                                <motion.div
                                  initial={{ opacity: 0, x: -20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  className="bg-black/50 backdrop-blur-md px-3 py-2 rounded-full flex items-center space-x-2"
                                >
                                  {remoteUsers[0].audioTrack ? (
                                    <>
                                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                      <span className="text-green-400 text-xs">
                                        Đang nói
                                      </span>
                                    </>
                                  ) : (
                                    <>
                                      <MicOff className="w-3 h-3 text-red-400" />
                                      <span className="text-red-400 text-xs">
                                        Tắt mic
                                      </span>
                                    </>
                                  )}
                                </motion.div>
                              </div>
                            </motion.div>

                            {/* Local video - larger for private calls */}
                            {isVideoEnabled && (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.8, y: 50 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                drag
                                dragConstraints={{
                                  left: 20,
                                  right: -280,
                                  top: 20,
                                  bottom: -200,
                                }}
                                className="absolute bottom-6 right-6 w-72 h-48 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl overflow-hidden border-3 border-white/30 shadow-2xl cursor-move"
                                whileHover={{ scale: 1.02 }}
                              >
                                <div
                                  ref={localVideoRef}
                                  className="w-full h-full"
                                />

                                {/* Self overlay */}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                                {/* Self info */}
                                <div className="absolute bottom-3 left-3 right-3">
                                  <div className="bg-black/70 backdrop-blur-sm px-3 py-2 rounded-xl flex items-center justify-between">
                                    <span className="text-white text-sm font-medium">
                                      Bạn
                                    </span>
                                    {isAudioEnabled ? (
                                      <div className="flex items-center space-x-1">
                                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                        <Mic className="w-3 h-3 text-green-400" />
                                      </div>
                                    ) : (
                                      <MicOff className="w-3 h-3 text-red-400" />
                                    )}
                                  </div>
                                </div>

                                {/* Drag indicator */}
                                <div className="absolute top-2 right-2 bg-white/20 rounded-full p-1">
                                  <div className="w-2 h-2 bg-white/50 rounded-full"></div>
                                </div>
                              </motion.div>
                            )}
                          </div>
                        ) : (
                          // Waiting for remote user in private call
                          <div className="h-full flex flex-col items-center justify-center bg-gradient-to-br from-purple-900/20 to-blue-900/20">
                            <motion.div
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 0.2, type: "spring" }}
                              className="text-center"
                            >
                              <div className="w-32 h-32 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center mb-6 mx-auto">
                                <Video className="w-16 h-16 text-white" />
                              </div>
                              <h3 className="text-2xl font-bold text-white mb-2">
                                Đang gọi {chatName}
                              </h3>
                              <p className="text-gray-300 text-lg">
                                Cuộc gọi video riêng tư
                              </p>
                              <motion.div
                                animate={{ opacity: [0.5, 1, 0.5] }}
                                transition={{ duration: 2, repeat: Infinity }}
                                className="mt-4"
                              >
                                <p className="text-blue-400 text-sm">
                                  {callState === CallState.CALLING
                                    ? "Đang chờ nghe..."
                                    : "Đang kết nối..."}
                                </p>
                              </motion.div>
                            </motion.div>
                          </div>
                        )}
                      </div>
                    ) : (
                      // Group Video Call Layout (multiple users)
                      <div className="h-full flex relative">
                        {/* Remote Users Grid */}
                        <div className="flex-1 relative">
                          {remoteUsers.length > 0 ? (
                            <div
                              className={`h-full p-2 grid gap-2 ${
                                remoteUsers.length === 1
                                  ? "grid-cols-1"
                                  : remoteUsers.length <= 4
                                  ? "grid-cols-1 md:grid-cols-2"
                                  : "grid-cols-2 md:grid-cols-3"
                              }`}
                            >
                              {remoteUsers.map((user, index) => (
                                <motion.div
                                  key={user.uid}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: index * 0.1 }}
                                  className="relative bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden group hover:shadow-xl transition-all duration-300"
                                >
                                  <div
                                    id={`remote-video-${user.uid}`}
                                    className="w-full h-full bg-gray-800"
                                    ref={(el) => {
                                      if (el && user.videoTrack) {
                                        // Clear existing content first
                                        el.innerHTML = "";
                                        // Then play the video track
                                        user.videoTrack.play(el);
                                      }
                                    }}
                                  />

                                  {/* User overlay */}
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                                  {/* User info */}
                                  <div className="absolute bottom-3 left-3 flex items-center space-x-2">
                                    <div className="bg-black/70 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center space-x-2">
                                      <Avatar
                                        src={user.avatar}
                                        name={user.name}
                                        size="sm"
                                      />
                                      <span className="text-white text-sm font-medium">
                                        {user.name}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Audio indicator */}
                                  <div className="absolute top-3 right-3">
                                    {user.audioTrack ? (
                                      <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/30 p-1.5 rounded-full">
                                        <Mic className="w-3 h-3 text-green-400" />
                                      </div>
                                    ) : (
                                      <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/30 p-1.5 rounded-full">
                                        <MicOff className="w-3 h-3 text-red-400" />
                                      </div>
                                    )}
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2 }}
                                className="mb-6"
                              >
                                <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                                  <Users className="w-12 h-12 text-white" />
                                </div>
                              </motion.div>
                              <h3 className="text-xl font-semibold text-white mb-2">
                                Đang chờ thành viên tham gia...
                              </h3>
                              <p className="text-gray-400 text-center max-w-md">
                                Chia sẻ link hoặc mời người khác vào cuộc gọi
                                nhóm
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Local Video (Picture in Picture) for group calls */}
                        {isVideoEnabled && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8, x: 50 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            className="absolute bottom-6 right-6 w-56 h-40 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl group hover:scale-105 transition-transform duration-200"
                          >
                            <div
                              ref={localVideoRef}
                              className="w-full h-full"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />

                            {/* Self label */}
                            <div className="absolute bottom-2 left-2">
                              <div className="bg-black/70 backdrop-blur-sm px-2 py-1 rounded-full">
                                <span className="text-white text-xs font-medium">
                                  Bạn
                                </span>
                              </div>
                            </div>

                            {/* Local audio indicator */}
                            <div className="absolute top-2 right-2">
                              {isAudioEnabled ? (
                                <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/30 p-1 rounded-full">
                                  <Mic className="w-3 h-3 text-green-400" />
                                </div>
                              ) : (
                                <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/30 p-1 rounded-full">
                                  <MicOff className="w-3 h-3 text-red-400" />
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </div>
                    )
                  ) : (
                    // Audio Call Layout
                    <div className="h-full flex flex-col items-center justify-center p-8">
                      {/* Group Audio Call - Grid layout like video but with avatars */}
                      <div className="h-full flex relative">
                        {/* Remote Users Grid */}
                        <div className="flex-1 relative">
                          {remoteUsers.length > 0 ? (
                            <div
                              className={`h-full p-4 grid gap-4 ${
                                remoteUsers.length === 1
                                  ? "grid-cols-1"
                                  : remoteUsers.length === 2
                                  ? "grid-cols-1 md:grid-cols-2"
                                  : remoteUsers.length <= 4
                                  ? "grid-cols-2"
                                  : remoteUsers.length <= 6
                                  ? "grid-cols-2 md:grid-cols-3"
                                  : "grid-cols-3 md:grid-cols-4"
                              }`}
                            >
                              {remoteUsers.map((user, index) => (
                                <motion.div
                                  key={user.uid}
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ delay: index * 0.1 }}
                                  className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl overflow-hidden border border-gray-700/50 hover:border-gray-600/70 shadow-xl hover:shadow-2xl transition-all duration-300 group flex items-center justify-center"
                                  style={{ minHeight: "180px" }}
                                >
                                  {/* Background gradient */}
                                  <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-purple-900/20"></div>

                                  {/* User avatar - centered */}
                                  <div className="relative z-10 flex flex-col items-center">
                                    <div className="relative mb-4">
                                      <Avatar
                                        src={user.avatar}
                                        name={user.name}
                                        size="xl"
                                      />
                                      {/* Speaking indicator */}
                                      {user.audioTrack && (
                                        <div className="absolute inset-0 rounded-full border-4 border-green-500 animate-pulse"></div>
                                      )}
                                    </div>

                                    {/* User name */}
                                    <p className="text-white font-semibold text-lg mb-2 group-hover:text-blue-400 transition-colors">
                                      {user.name}
                                    </p>

                                    {/* Audio status */}
                                    <div className="flex items-center space-x-2">
                                      {user.audioTrack ? (
                                        <>
                                          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                          <span className="text-green-400 text-sm">
                                            Đang nói
                                          </span>
                                        </>
                                      ) : (
                                        <>
                                          <MicOff className="w-4 h-4 text-red-400" />
                                          <span className="text-red-400 text-sm">
                                            Tắt mic
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>

                                  {/* Audio indicator overlay */}
                                  <div className="absolute top-3 right-3">
                                    {user.audioTrack ? (
                                      <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/30 p-2 rounded-full">
                                        <Mic className="w-4 h-4 text-green-400" />
                                      </div>
                                    ) : (
                                      <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/30 p-2 rounded-full">
                                        <MicOff className="w-4 h-4 text-red-400" />
                                      </div>
                                    )}
                                  </div>
                                </motion.div>
                              ))}
                            </div>
                          ) : (
                            // Waiting for participants
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                              <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.2 }}
                                className="mb-6"
                              >
                                <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                                  <Users className="w-12 h-12 text-white" />
                                </div>
                              </motion.div>
                              <h3 className="text-xl font-semibold text-white mb-2">
                                Đang chờ thành viên tham gia...
                              </h3>
                              <p className="text-gray-400 text-center max-w-md">
                                Chia sẻ link hoặc mời người khác vào cuộc gọi
                                nhóm
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Local User Card (Picture in Picture style) */}
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8, x: 50 }}
                          animate={{ opacity: 1, scale: 1, x: 0 }}
                          className="absolute bottom-6 right-6 w-64 h-44 bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl hover:shadow-3xl group hover:scale-105 transition-all duration-300 flex items-center justify-center"
                        >
                          {/* Background gradient */}
                          <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 to-purple-900/30"></div>

                          {/* Local user avatar and info */}
                          <div className="relative z-10 flex flex-col items-center">
                            <div className="relative mb-2">
                              <Avatar src={chatAvatar} name="Bạn" size="lg" />
                              {/* Speaking indicator for self */}
                              {isAudioEnabled && (
                                <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-pulse"></div>
                              )}
                            </div>

                            <span className="text-white text-sm font-medium mb-1">
                              Bạn
                            </span>

                            {/* Self audio status */}
                            <div className="flex items-center space-x-1">
                              {isAudioEnabled ? (
                                <>
                                  <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                                  <span className="text-green-400 text-xs">
                                    Mic bật
                                  </span>
                                </>
                              ) : (
                                <>
                                  <MicOff className="w-3 h-3 text-red-400" />
                                  <span className="text-red-400 text-xs">
                                    Tắt mic
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Local audio indicator */}
                          <div className="absolute top-2 right-2">
                            {isAudioEnabled ? (
                              <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/30 p-1 rounded-full">
                                <Mic className="w-3 h-3 text-green-400" />
                              </div>
                            ) : (
                              <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/30 p-1 rounded-full">
                                <MicOff className="w-3 h-3 text-red-400" />
                              </div>
                            )}
                          </div>
                        </motion.div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Controls */}
                <div className="bg-black/30 backdrop-blur-sm border-t border-gray-700/50 p-6">
                  {isPrivateCall ? (
                    // Private Call Controls (more prominent)
                    <div className="flex items-center justify-center space-x-12">
                      {/* Audio Toggle */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={toggleAudio}
                        className={`relative p-5 rounded-full transition-all duration-300 shadow-xl group ${
                          isAudioEnabled
                            ? "bg-gray-700/90 hover:bg-gray-600/90 border-2 border-gray-500/50"
                            : "bg-red-600/90 hover:bg-red-500/90 border-2 border-red-400/50"
                        }`}
                      >
                        <motion.div
                          animate={
                            isAudioEnabled ? {} : { rotate: [0, -10, 10, 0] }
                          }
                          transition={{
                            duration: 0.5,
                            repeat: isAudioEnabled ? 0 : Infinity,
                          }}
                        >
                          {isAudioEnabled ? (
                            <Mic className="w-7 h-7 text-white" />
                          ) : (
                            <MicOff className="w-7 h-7 text-white" />
                          )}
                        </motion.div>

                        {/* Enhanced Tooltip */}
                        <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-black/90 backdrop-blur-md px-4 py-2 rounded-xl text-sm text-white opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap border border-gray-600/30">
                          {isAudioEnabled ? "Tắt mic" : "Bật mic"}
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black/90"></div>
                        </div>

                        {/* Audio level indicator */}
                        {isAudioEnabled && (
                          <div className="absolute -inset-1 rounded-full border-2 border-green-400/30 animate-pulse"></div>
                        )}
                      </motion.button>

                      {/* Video Toggle */}
                      {callType === CallType.VIDEO && (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={toggleVideo}
                          className={`relative p-5 rounded-full transition-all duration-300 shadow-xl group ${
                            isVideoEnabled
                              ? "bg-gray-700/90 hover:bg-gray-600/90 border-2 border-gray-500/50"
                              : "bg-red-600/90 hover:bg-red-500/90 border-2 border-red-400/50"
                          }`}
                        >
                          <motion.div
                            animate={
                              isVideoEnabled ? {} : { scale: [1, 0.8, 1] }
                            }
                            transition={{
                              duration: 1,
                              repeat: isVideoEnabled ? 0 : Infinity,
                            }}
                          >
                            {isVideoEnabled ? (
                              <Video className="w-7 h-7 text-white" />
                            ) : (
                              <VideoOff className="w-7 h-7 text-white" />
                            )}
                          </motion.div>

                          {/* Enhanced Tooltip */}
                          <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-black/90 backdrop-blur-md px-4 py-2 rounded-xl text-sm text-white opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap">
                            {isVideoEnabled ? "Tắt camera" : "Bật camera"}
                            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-black/90"></div>
                          </div>

                          {/* Video status indicator */}
                          {isVideoEnabled && (
                            <div className="absolute -inset-1 rounded-full border-2 border-blue-400/30 animate-pulse"></div>
                          )}
                        </motion.button>
                      )}

                      {/* End Call - More prominent for private calls */}
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={handleEndCall}
                        className="relative p-6 bg-gradient-to-br from-red-600 via-red-700 to-red-800 hover:from-red-500 hover:via-red-600 hover:to-red-700 rounded-full transition-all duration-300 shadow-2xl border-2 border-red-400/50 group"
                      >
                        <PhoneOff className="w-8 h-8 text-white" />

                        {/* Enhanced End Call Tooltip */}
                        <div className="absolute -top-14 left-1/2 transform -translate-x-1/2 bg-red-900/90 backdrop-blur-md px-4 py-2 rounded-xl text-sm text-white opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap border border-red-500/30">
                          Kết thúc cuộc gọi
                          <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-red-900/90"></div>
                        </div>
                      </motion.button>
                    </div>
                  ) : (
                    // Group Call Controls (compact)
                    <div className="flex items-center justify-center space-x-8">
                      {/* Audio Toggle */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={toggleAudio}
                        className={`relative p-4 rounded-full transition-all duration-300 shadow-lg group ${
                          isAudioEnabled
                            ? "bg-gray-700/80 hover:bg-gray-600/80 border border-gray-600/50"
                            : "bg-red-600/90 hover:bg-red-500/90 border border-red-500/50"
                        }`}
                      >
                        {isAudioEnabled ? (
                          <Mic className="w-6 h-6 text-white" />
                        ) : (
                          <MicOff className="w-6 h-6 text-white" />
                        )}

                        {/* Tooltip */}
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-sm px-3 py-1 rounded-lg text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          {isAudioEnabled ? "Tắt mic" : "Bật mic"}
                        </div>
                      </motion.button>

                      {/* Video Toggle */}
                      {callType === CallType.VIDEO && (
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={toggleVideo}
                          className={`relative p-4 rounded-full transition-all duration-300 shadow-lg group ${
                            isVideoEnabled
                              ? "bg-gray-700/80 hover:bg-gray-600/80 border border-gray-600/50"
                              : "bg-red-600/90 hover:bg-red-500/90 border border-red-500/50"
                          }`}
                        >
                          {isVideoEnabled ? (
                            <Video className="w-6 h-6 text-white" />
                          ) : (
                            <VideoOff className="w-6 h-6 text-white" />
                          )}

                          {/* Tooltip */}
                          <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-sm px-3 py-1 rounded-lg text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                            {isVideoEnabled ? "Tắt camera" : "Bật camera"}
                          </div>
                        </motion.button>
                      )}

                      {/* Additional controls for group calls */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="relative p-4 rounded-full bg-gray-700/80 hover:bg-gray-600/80 border border-gray-600/50 transition-all duration-300 shadow-lg group"
                      >
                        <Users className="w-6 h-6 text-white" />
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-sm px-3 py-1 rounded-lg text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          Thành viên ({remoteUsers.length + 1})
                        </div>
                      </motion.button>

                      {/* End Call */}
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleEndCall}
                        className="relative p-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-full transition-all duration-300 shadow-lg border border-red-500/50 group"
                      >
                        <PhoneOff className="w-6 h-6 text-white" />

                        {/* Tooltip */}
                        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-sm px-3 py-1 rounded-lg text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                          Kết thúc
                        </div>
                      </motion.button>
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Minimized View */}
            {isMinimized && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex items-center justify-between p-3 cursor-pointer"
                onClick={() => setIsMinimized(false)}
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Avatar src={chatAvatar} name={chatName} size="sm" />
                    {/* Pulse animation for active call */}
                    {callState === CallState.CONNECTED && (
                      <div className="absolute inset-0 rounded-full border-2 border-blue-500 animate-ping opacity-30"></div>
                    )}
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">
                      {chatName}
                    </p>
                    <div className="flex items-center space-x-2">
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          callState === CallState.CONNECTED
                            ? "bg-green-500"
                            : callState === CallState.CALLING
                            ? "bg-yellow-500 animate-pulse"
                            : "bg-gray-500"
                        }`}
                      ></div>
                      <p className="text-gray-300 text-xs">
                        {callState === CallState.CONNECTED
                          ? callDuration
                          : callState === CallState.CALLING
                          ? "Đang chờ nghe..."
                          : "Đang kết nối..."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleAudio();
                    }}
                    className={`p-2 rounded-full transition-all duration-200 ${
                      isAudioEnabled
                        ? "bg-gray-600/80 hover:bg-gray-500/80"
                        : "bg-red-600/80 hover:bg-red-500/80"
                    }`}
                  >
                    {isAudioEnabled ? (
                      <Mic className="w-3 h-3 text-white" />
                    ) : (
                      <MicOff className="w-3 h-3 text-white" />
                    )}
                  </motion.button>

                  {callType === CallType.VIDEO && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleVideo();
                      }}
                      className={`p-2 rounded-full transition-all duration-200 ${
                        isVideoEnabled
                          ? "bg-gray-600/80 hover:bg-gray-500/80"
                          : "bg-red-600/80 hover:bg-red-500/80"
                      }`}
                    >
                      {isVideoEnabled ? (
                        <Video className="w-3 h-3 text-white" />
                      ) : (
                        <VideoOff className="w-3 h-3 text-white" />
                      )}
                    </motion.button>
                  )}

                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEndCall();
                    }}
                    className="p-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 rounded-full transition-all duration-200"
                  >
                    <PhoneOff className="w-3 h-3 text-white" />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CallInterface;
