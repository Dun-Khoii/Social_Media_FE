import { useState, useCallback, useRef, useEffect } from "react";
import AgoraRTC, {
  IAgoraRTCClient,
  ILocalVideoTrack,
  ILocalAudioTrack,
  IRemoteVideoTrack,
  IRemoteAudioTrack,
} from "agora-rtc-sdk-ng";
import { AGORA_CONFIG, CallType, CallState } from "../config/agora.config";
import { generateTempToken } from "../utils/agoraUtils";
import { getUserById } from "../api";
import { formatCallDuration } from "../utils/timeUtils";

interface CallUser {
  uid: string;
  name: string;
  avatar?: string;
  videoTrack?: IRemoteVideoTrack;
  audioTrack?: IRemoteAudioTrack;
}

interface UseAgoraCallProps {
  channelId?: string;
  onUserJoined?: (user: CallUser) => void;
  onUserLeft?: (uid: string) => void;
  onCallEnd?: () => void; // Callback khi cuộc gọi kết thúc - gọi lên useCallManager
  participants?: Array<{
    userId: string; // Database user ID
    name: string;
    avatar?: string;
  }>;
  currentUserId?: string; // Current user's database ID
}

export const useAgoraCall = ({
  channelId,
  onUserJoined,
  onUserLeft,
  onCallEnd,
  participants = [],
  currentUserId,
}: UseAgoraCallProps = {}) => {
  // States with explicit IDLE initialization
  const [callState, setCallState] = useState<CallState>(() => {
    return CallState.IDLE;
  });
  const [callType, setCallType] = useState<CallType>(CallType.AUDIO);
  const [isVideoEnabled, setIsVideoEnabled] = useState(false);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [remoteUsers, setRemoteUsers] = useState<CallUser[]>([]);
  const [callDuration, setCallDuration] = useState(0);

  // Refs
  const clientRef = useRef<IAgoraRTCClient | null>(null);
  const localVideoRef = useRef<ILocalVideoTrack | null>(null);
  const localAudioRef = useRef<ILocalAudioTrack | null>(null);
  const callStartTimeRef = useRef<number | null>(null);
  const durationIntervalRef = useRef<number | null>(null);
  const ringToneRef = useRef<any>(null);

  // Initialize ring tone
  useEffect(() => {
    // Create ring tone using Web Audio API with better reliability
    const createRingTone = () => {
      try {
        let ringInterval: number | null = null;
        let audioContext: AudioContext | null = null;

        const createBeepAudio = () => {
          if (!audioContext) {
            audioContext = new (window.AudioContext ||
              (window as any).webkitAudioContext)();
          }

          // Resume audio context if suspended (for user interaction requirement)
          if (audioContext.state === "suspended") {
            audioContext.resume();
          }

          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();

          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);

          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);

          oscillator.start();
          oscillator.stop(audioContext.currentTime + 0.3);
        };

        const playRing = () => {
          if (ringInterval) return; // Already playing

          const playBeep = () => {
            try {
              createBeepAudio();
            } catch (error) {
              console.warn("Beep audio error:", error);
            }
          };

          // Play first beep immediately
          playBeep();

          // Set interval for repeating beeps
          ringInterval = window.setInterval(() => {
            playBeep();
          }, 2000);
        };

        const stopRing = () => {
          if (ringInterval) {
            clearInterval(ringInterval);
            ringInterval = null;
          }
          if (audioContext) {
            audioContext.close().catch(console.error);
            audioContext = null;
          }
        };

        ringToneRef.current = {
          play: () => {
            playRing();
            return Promise.resolve();
          },
          pause: stopRing,
          currentTime: 0, // For compatibility
        };
      } catch (error) {
        console.warn("Could not create ring tone:", error);
        // Simple fallback - no ring tone
        ringToneRef.current = {
          play: () => {
            return Promise.resolve();
          },
          pause: () => {},
          currentTime: 0,
        };
      }
    };

    createRingTone();

    return () => {
      if (ringToneRef.current && ringToneRef.current.pause) {
        ringToneRef.current.pause();
        ringToneRef.current = null;
      }
    };
  }, []);
  // Play/stop ring tone based on call state
  useEffect(() => {
    const playRingTone = async () => {
      if (callState === CallState.CALLING && ringToneRef.current) {
        try {
          await ringToneRef.current.play();
        } catch (error) {
          console.warn("Ring tone play error:", error);
        }
      } else if (ringToneRef.current) {
        ringToneRef.current.pause();
      }
    };

    playRingTone();
  }, [callState]);

  // Tách hàm dọn dẹp tài nguyên thành một hàm riêng
  const cleanupCallResources = useCallback(async () => {
    // Stop duration timer first
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    // Stop local tracks
    if (localVideoRef.current) {
      localVideoRef.current.stop();
      localVideoRef.current.close();
      localVideoRef.current = null;
    }

    if (localAudioRef.current) {
      localAudioRef.current.stop();
      localAudioRef.current.close();
      localAudioRef.current = null;
    }

    // Leave channel
    if (clientRef.current) {
      await clientRef.current.leave();
      clientRef.current = null;
    }

    // Reset local states
    setCallState(CallState.ENDED);
    setRemoteUsers([]);
    setCallDuration(0);
    setIsVideoEnabled(false);
    setIsAudioEnabled(true);
    callStartTimeRef.current = null;
  }, []);

  // End call - kết thúc cho mọi người
  const endCall = useCallback(async () => {
    try {
      console.log("Ending call for all participants");

      // Add a guard to prevent duplicate calls
      if (callState === CallState.ENDED) {
        console.log("Call already ended, skipping duplicate endCall");
        return;
      }

      // Set state to ENDED immediately to prevent multiple executions
      setCallState(CallState.ENDED);

      await cleanupCallResources();

      // Gọi callback để thông báo cho useCallManager
      onCallEnd?.();
    } catch (error) {
      console.error("Error ending call:", error);
    }
  }, [cleanupCallResources, onCallEnd, callState]);

  // Leave call - chỉ tự rời đi
  const leaveCall = useCallback(async () => {
    try {
      console.log("Leaving call without ending it for others");

      await cleanupCallResources();

      // KHÔNG gọi onCallEnd để không kết thúc cuộc gọi cho người khác
    } catch (error) {
      console.error("Error leaving call:", error);
    }
  }, [cleanupCallResources]);

  // Helper function to start call timer - only start once when call is answered
  const startCallTimer = useCallback(() => {
    if (!callStartTimeRef.current) {
      callStartTimeRef.current = Date.now();
      setCallState(CallState.CONNECTED);

      // Start call duration timer
      durationIntervalRef.current = window.setInterval(() => {
        if (callStartTimeRef.current) {
          const elapsed = Math.floor(
            (Date.now() - callStartTimeRef.current) / 1000
          );
          setCallDuration(elapsed);
        }
      }, 1000);
    }
  }, []);

  // Helper function to get user info
  const getUserInfo = useCallback(
    async (agoraUid: string) => {
      // First, try to find in participants array by userId
      // Now agoraUid should match the userId from database
      const participantInfo = participants.find((p) => p.userId === agoraUid);
      if (participantInfo) {
        return {
          name: participantInfo.name,
          avatar: participantInfo.avatar,
        };
      }

      // If not found in participants, try API with the agoraUid as userId
      try {
        const res = await getUserById(agoraUid);
        if (res?.data) {
          return {
            name: res.data.fullName || `User ${agoraUid}`,
            avatar: res.data.avatar_url,
          };
        }
      } catch (error) {
        console.warn("Failed to get user info from API:", error);
      }
      return {
        name: `User ${agoraUid}`,
        avatar: undefined,
      };
    },
    [participants]
  );

  // Force reset to IDLE on component mount
  useEffect(() => {
    if (callState !== CallState.IDLE) {
      setCallState(CallState.IDLE);
    }
  }, []);

  // Initialize Agora client
  const initializeClient = useCallback(() => {
    // Always create a fresh client to avoid conflicts
    if (clientRef.current) {
      try {
        clientRef.current.removeAllListeners();
        if (
          clientRef.current.connectionState === "CONNECTED" ||
          clientRef.current.connectionState === "CONNECTING"
        ) {
          clientRef.current.leave().catch(console.error);
        }
      } catch (error) {
        console.warn("Error cleaning up existing client:", error);
      }
      clientRef.current = null;
    }

    AgoraRTC.setLogLevel(2);

    const client = AgoraRTC.createClient(AGORA_CONFIG.CLIENT_CONFIG);

    client.on("user-left", (user) => {
      setRemoteUsers((prev) =>
        prev.filter((u) => u.uid !== user.uid.toString())
      );
      onUserLeft?.(user.uid.toString());
    });

    client.on("user-published", async (user, mediaType) => {
      try {
        await client.subscribe(user, mediaType);

        // Get user info from participants or API
        const userInfo = await getUserInfo(user.uid.toString());

        if (mediaType === "video") {
          const videoTrack = user.videoTrack;
          setRemoteUsers((prev) => {
            const existingUser = prev.find(
              (u) => u.uid === user.uid.toString()
            );
            if (existingUser) {
              return prev.map((u) =>
                u.uid === user.uid.toString()
                  ? { ...u, videoTrack, ...userInfo }
                  : u
              );
            } else {
              const newUser: CallUser = {
                uid: user.uid.toString(),
                name: userInfo.name,
                avatar: userInfo.avatar,
                videoTrack,
              };
              onUserJoined?.(newUser);

              // Start call timer when any user joins (call is answered)
              startCallTimer();

              return [...prev, newUser];
            }
          });
        }

        if (mediaType === "audio") {
          const audioTrack = user.audioTrack;
          if (!document.hidden) {
            audioTrack?.play();
          }
          setRemoteUsers((prev) => {
            const existingUser = prev.find(
              (u) => u.uid === user.uid.toString()
            );
            if (existingUser) {
              return prev.map((u) =>
                u.uid === user.uid.toString()
                  ? { ...u, audioTrack, ...userInfo }
                  : u
              );
            } else {
              const newUser: CallUser = {
                uid: user.uid.toString(),
                name: userInfo.name,
                avatar: userInfo.avatar,
                audioTrack,
              };
              onUserJoined?.(newUser);

              // Start call timer when any user joins (call is answered)
              startCallTimer();

              return [...prev, newUser];
            }
          });
        }
      } catch (subscribeError) {
        console.error("Error subscribing to user:", subscribeError);
      }
    });

    client.on("user-unpublished", async (user, mediaType) => {
      if (mediaType === "video" || mediaType === "audio") {
        setRemoteUsers((prev) =>
          prev.map((u) =>
            u.uid === user.uid.toString()
              ? {
                  ...u,
                  ...(mediaType === "video" ? { videoTrack: undefined } : {}),
                  ...(mediaType === "audio" ? { audioTrack: undefined } : {}),
                }
              : u
          )
        );
      }
    });

    clientRef.current = client;
    return client;
  }, [onUserJoined, onUserLeft, getUserInfo, startCallTimer]);

  // Start call
  const startCall = useCallback(
    async (type: CallType, channel?: string) => {
      try {
        // Enable user interaction for audio context (for ring tone)
        if (ringToneRef.current) {
          try {
            // Try to play a silent sound to enable audio context
            ringToneRef.current.pause();
          } catch (error) {
            console.warn("Could not initialize audio context:", error);
          }
        }

        // Force reset if in ENDED state
        if (callState === CallState.ENDED) {
          setCallState(CallState.IDLE);
          // Give a moment for state to update
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        setCallState(CallState.CALLING);
        setCallType(type);
        setIsVideoEnabled(type === CallType.VIDEO);
        setIsAudioEnabled(true); // Always start with audio enabled

        const client = initializeClient();
        const targetChannel = channel || channelId;

        if (!targetChannel) {
          throw new Error("Channel ID is required");
        }

        if (
          !AGORA_CONFIG.APP_ID ||
          AGORA_CONFIG.APP_ID === "your-agora-app-id"
        ) {
          throw new Error("Agora App ID is not configured");
        }

        const audioTrack = await AgoraRTC.createMicrophoneAudioTrack({
          encoderConfig: "music_standard",
        });
        localAudioRef.current = audioTrack;

        // Request camera permission if video call
        if (type === CallType.VIDEO) {
          try {
            // Check if camera is available first
            const devices = await AgoraRTC.getCameras();

            if (devices.length === 0) {
              throw new Error("No camera devices found");
            }

            // Try to create video track with specific device if available
            const videoTrack = await AgoraRTC.createCameraVideoTrack({
              encoderConfig: "480p_1",
              optimizationMode: "motion",
              facingMode: "user", // Front camera preference
            });
            localVideoRef.current = videoTrack;
          } catch (videoError) {
            console.error("❌ Failed to create video track:", videoError);

            // Handle specific camera errors
            const errorMessage =
              videoError instanceof Error
                ? videoError.message
                : String(videoError);

            let userMessage = "";
            if (errorMessage.includes("Could not start video source")) {
              userMessage =
                "Camera đang được sử dụng bởi ứng dụng khác. Bạn sẽ tham gia cuộc gọi video nhưng không thể bật camera.";
            } else if (errorMessage.includes("Permission denied")) {
              userMessage =
                "Quyền truy cập camera bị từ chối. Bạn sẽ tham gia cuộc gọi video nhưng không thể bật camera.";
            } else if (errorMessage.includes("No camera devices found")) {
              userMessage =
                "Không tìm thấy camera. Bạn sẽ tham gia cuộc gọi video nhưng không thể bật camera.";
            } else {
              userMessage =
                "Không thể khởi động camera. Bạn sẽ tham gia cuộc gọi video nhưng không thể bật camera.";
            }

            // Notify user about camera issue but continue with video call
            alert(userMessage);

            // Keep video call mode but disable local video
            setIsVideoEnabled(false); // Local camera off
          }
        }

        // Force clean state before joining
        try {
          if (client.connectionState !== "DISCONNECTED") {
            await client.leave();
            // Wait for clean disconnect
            await new Promise((resolve) => setTimeout(resolve, 300));
          }
        } catch (leaveError) {
          console.warn("⚠️ Error during forced disconnect:", leaveError);
        }

        // Generate token with user ID
        const agoraUid = currentUserId || undefined; // Use database user ID as Agora UID
        const token = await generateTempToken(targetChannel, agoraUid);

        await client.join(AGORA_CONFIG.APP_ID, targetChannel, token, agoraUid);

        // Publish tracks
        const tracksToPublish: (ILocalAudioTrack | ILocalVideoTrack)[] = [
          audioTrack,
        ];
        if (localVideoRef.current) {
          tracksToPublish.push(localVideoRef.current);
        }

        await client.publish(tracksToPublish);

        // Set to CALLING state first - waiting for others to join
        setCallState(CallState.CALLING);
      } catch (error) {
        console.error("❌ Failed to start call:", error);

        let errorMessage = "Failed to start call";
        if (error instanceof Error) {
          if (
            error.message.includes("getUserMedia") ||
            error.message.includes("NOT_SUPPORTED")
          ) {
            errorMessage =
              "Thiết bị hoặc trình duyệt không hỗ trợ gọi video/audio. Vui lòng kiểm tra lại trình duyệt, quyền truy cập thiết bị, và đảm bảo đang dùng HTTPS.";
          } else if (error.message.includes("Permission denied")) {
            errorMessage =
              "Camera/Microphone permission denied. Please allow access and try again.";
          } else if (error.message.includes("APP_ID")) {
            errorMessage = "Agora configuration error. Please contact support.";
          } else {
            errorMessage = error.message;
          }
        }

        alert(errorMessage);
        setCallState(CallState.ENDED);

        // Cleanup on error
        try {
          if (localVideoRef.current) {
            localVideoRef.current.close();
            localVideoRef.current = null;
          }
          if (localAudioRef.current) {
            localAudioRef.current.close();
            localAudioRef.current = null;
          }
          if (clientRef.current) {
            await clientRef.current.leave();
          }
        } catch (cleanupError) {
          console.error("Cleanup error:", cleanupError);
        }
      }
    },
    [channelId, initializeClient, callState, currentUserId]
  );

  // Toggle video
  const toggleVideo = useCallback(async () => {
    try {
      if (localVideoRef.current) {
        const enabled = localVideoRef.current.enabled;
        await localVideoRef.current.setEnabled(!enabled);
        setIsVideoEnabled(!enabled);
      } else {
        console.warn("⚠️ No local video track available to toggle");

        // Try to create video track if we're in a video call (even if we don't have camera initially)
        if (callState === CallState.CONNECTED && callType === CallType.VIDEO) {
          try {
            // Check camera availability first
            const devices = await AgoraRTC.getCameras();
            if (devices.length === 0) {
              throw new Error("No camera devices available");
            }

            const videoTrack = await AgoraRTC.createCameraVideoTrack({
              encoderConfig: "480p_1",
              optimizationMode: "motion",
              facingMode: "user",
            });
            localVideoRef.current = videoTrack;

            // Publish the new video track
            if (clientRef.current) {
              await clientRef.current.publish([videoTrack]);
            }

            setIsVideoEnabled(true);
          } catch (error) {
            console.error(
              "❌ Failed to create video track during call:",
              error
            );
            const errorMessage =
              error instanceof Error ? error.message : String(error);

            if (errorMessage.includes("Could not start video source")) {
              alert(
                "Camera đang được sử dụng bởi ứng dụng khác. Vui lòng đóng các ứng dụng video khác và thử lại."
              );
            } else if (errorMessage.includes("Permission denied")) {
              alert(
                "Quyền truy cập camera bị từ chối. Vui lòng cho phép truy cập camera trong cài đặt trình duyệt."
              );
            } else if (errorMessage.includes("No camera devices available")) {
              alert(
                "Không tìm thấy camera. Vui lòng kết nối camera và thử lại."
              );
            } else {
              alert(
                "Không thể khởi động camera. Vui lòng kiểm tra kết nối camera."
              );
            }
          }
        }
      }
    } catch (error) {
      console.error("❌ Error toggling video:", error);
    }
  }, [callState, callType]);

  // Toggle audio
  const toggleAudio = useCallback(async () => {
    if (localAudioRef.current) {
      const enabled = localAudioRef.current.enabled;
      await localAudioRef.current.setEnabled(!enabled);
      setIsAudioEnabled(!enabled);
    }
  }, []);

  // Force reset call state (for debugging)
  const resetCallState = useCallback(() => {
    // Clean up any existing resources first
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }

    if (localVideoRef.current) {
      localVideoRef.current.close();
      localVideoRef.current = null;
    }

    if (localAudioRef.current) {
      localAudioRef.current.close();
      localAudioRef.current = null;
    }

    if (clientRef.current) {
      clientRef.current.leave().catch(console.error);
      clientRef.current = null;
    }

    // Reset all states
    setCallState(CallState.IDLE);
    setCallDuration(0);
    setRemoteUsers([]);
    setIsVideoEnabled(false);
    setIsAudioEnabled(true);
    setCallType(CallType.AUDIO);

    if (callStartTimeRef.current) {
      callStartTimeRef.current = null;
    }
  }, []);

  // Quick reset for re-calling (lighter version)
  const quickReset = useCallback(() => {
    setCallState(CallState.IDLE);
    setCallDuration(0);
    setRemoteUsers([]);
    setIsVideoEnabled(false); // Reset video state
    setIsAudioEnabled(true); // Reset audio state to default
    if (callStartTimeRef.current) {
      callStartTimeRef.current = null;
    }
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  }, []);

  // Check camera availability
  const checkCameraAvailability = useCallback(async () => {
    try {
      const devices = await AgoraRTC.getCameras();
      return devices.length > 0;
    } catch (error) {
      console.error("❌ Error checking camera availability:", error);
      return false;
    }
  }, []);

  // Handle page visibility change to manage audio playback - DON'T END CALL
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        // Only pause video when hidden, but keep call active
        if (isVideoEnabled && localVideoRef.current) {
          localVideoRef.current.setEnabled(false);
        }
      } else {
        // Resume video when tab becomes visible again
        if (
          isVideoEnabled &&
          localVideoRef.current &&
          (callState === CallState.CONNECTED || callState === CallState.CALLING)
        ) {
          localVideoRef.current.setEnabled(true);
        }

        // Resume remote audio tracks to ensure they're playing
        remoteUsers.forEach((user) => {
          if (user.audioTrack) {
            try {
              user.audioTrack.play();
            } catch (error) {
              console.error("Error resuming audio track:", error);
            }
          }
        });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isVideoEnabled, callState, remoteUsers]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
      }
      if (localVideoRef.current) {
        localVideoRef.current.close();
      }
      if (localAudioRef.current) {
        localAudioRef.current.close();
      }
      if (clientRef.current) {
        clientRef.current.leave().catch(console.error);
      }
    };
  }, []);

  // Auto reset effect when call ends
  useEffect(() => {
    if (callState === CallState.ENDED) {
      // Auto reset to IDLE after call ends to allow immediate re-calling
      const resetTimer = setTimeout(() => {
        quickReset();
      }, 2000);

      return () => clearTimeout(resetTimer);
    }
  }, [callState, quickReset]);

  // Auto-start timer when call is answered (when we have remote users)
  useEffect(() => {
    if (callState === CallState.CALLING && remoteUsers.length > 0) {
      startCallTimer();
    }
  }, [callState, remoteUsers.length, startCallTimer]);

  // End group call when only one participant left
  useEffect(() => {
    if (
      callState === CallState.CONNECTED &&
      participants.length > 1 &&
      remoteUsers.length === 0
    ) {
      const endTimer = setTimeout(() => {
        if (callState === CallState.CONNECTED && remoteUsers.length === 0) {
          endCall();
        }
      }, 5000);

      return () => clearTimeout(endTimer);
    }
  }, [callState, participants.length, remoteUsers.length, endCall]);

  // Thêm hàm joinExistingCall để tham gia vào cuộc gọi đang diễn ra
  const joinExistingCall = useCallback(
    async (existingChannelId: string, type: CallType) => {
      try {
        setCallState(CallState.CONNECTING);
        setCallType(type);
        setIsVideoEnabled(type === CallType.VIDEO);
        setIsAudioEnabled(true);

        const client = initializeClient();

        if (!existingChannelId) {
          throw new Error("Channel ID is required");
        }

        // Khởi tạo tracks âm thanh và video
        const audioTrack = await AgoraRTC.createMicrophoneAudioTrack({
          encoderConfig: "music_standard",
        });
        localAudioRef.current = audioTrack;

        // Khởi tạo video track nếu là cuộc gọi video
        if (type === CallType.VIDEO) {
          try {
            const devices = await AgoraRTC.getCameras();
            if (devices.length > 0) {
              const videoTrack = await AgoraRTC.createCameraVideoTrack({
                encoderConfig: "480p_1",
                optimizationMode: "motion",
                facingMode: "user",
              });
              localVideoRef.current = videoTrack;
            }
          } catch (videoError) {
            console.error("Không thể khởi tạo camera:", videoError);
            setIsVideoEnabled(false);
          }
        }

        // Tham gia kênh
        const agoraUid = currentUserId || undefined;
        const token = await generateTempToken(existingChannelId, agoraUid);

        await client.join(
          AGORA_CONFIG.APP_ID,
          existingChannelId,
          token,
          agoraUid
        );

        // Publish tracks
        const tracksToPublish: (ILocalAudioTrack | ILocalVideoTrack)[] = [
          audioTrack,
        ];
        if (localVideoRef.current) {
          tracksToPublish.push(localVideoRef.current);
        }

        await client.publish(tracksToPublish);

        // Đánh dấu đã tham gia cuộc gọi
        startCallTimer();
      } catch (error) {
        console.error("Không thể tham gia cuộc gọi:", error);
        setCallState(CallState.ENDED);

        // Dọn dẹp tài nguyên nếu có lỗi
        if (localVideoRef.current) {
          localVideoRef.current.close();
          localVideoRef.current = null;
        }
        if (localAudioRef.current) {
          localAudioRef.current.close();
          localAudioRef.current = null;
        }
        if (clientRef.current) {
          await clientRef.current.leave().catch(console.error);
        }
      }
    },
    [currentUserId, initializeClient, startCallTimer]
  );

  return {
    // State
    callState,
    callType,
    isVideoEnabled,
    isAudioEnabled,
    remoteUsers,
    callDuration: formatCallDuration(callDuration),

    // Local tracks
    localVideoTrack: localVideoRef.current,
    localAudioTrack: localAudioRef.current,

    // Actions
    startCall,
    endCall,
    leaveCall,
    toggleVideo,
    toggleAudio,
    resetCallState,
    quickReset,
    checkCameraAvailability,

    // Utils
    isCallActive: callState === CallState.CONNECTED,
    isCallEnding: callState === CallState.ENDED,

    // Thêm hàm joinExistingCall để tham gia vào cuộc gọi đang diễn ra
    joinExistingCall,
  };
};
