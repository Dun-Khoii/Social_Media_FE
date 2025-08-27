import { useState, useCallback, useEffect } from "react";
import { CallType } from "../config/agora.config";
import type { ChatItem } from "./ChatHooks/useChatList";
import { useCallNotification } from "./useCallNotification";

// Generate a short, valid Agora channel name (max 64 chars, valid characters only)
const generateChannelId = (chat: ChatItem): string => {
  // Create a hash from the original channel ID to make it shorter
  const hash = Math.abs(hashCode(chat.channelId)).toString(36);
  // Use current timestamp for uniqueness but keep it short
  const timestamp = Date.now().toString(36);
  // Create channel ID that's under 64 characters
  const channelId = `call-${hash}-${timestamp}`;

  return channelId;
};

// Simple hash function to create shorter identifiers
const hashCode = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash;
};

export const useCallManager = () => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [currentCall, setCurrentCall] = useState<{
    channelId: string;
    callType: CallType;
    chatInfo: ChatItem;
  } | null>(null);

  const { sendCallNotification, endCallForAll } = useCallNotification();

  // Listen for call ended from other participants
  useEffect(() => {
    const handleCallEnded = (event: CustomEvent) => {
      const { channelId } = event.detail;

      if (currentCall && currentCall.channelId === channelId) {
        setIsCallActive(false);
        setCurrentCall(null);
      }
    };

    window.addEventListener("callEnded", handleCallEnded as EventListener);

    return () => {
      window.removeEventListener("callEnded", handleCallEnded as EventListener);
    };
  }, [currentCall]);

  // Listen for incoming call acceptance
  useEffect(() => {
    const handleAcceptIncomingCall = (event: CustomEvent) => {
      const { channelId, callType, callerInfo, chatType, chatInfo } =
        event.detail;

      // Create a mock chat item for the incoming call
      // IMPORTANT: Use the SAME channelId from incoming call, don't generate new one
      const mockChat: ChatItem = {
        _id: `call-${Date.now()}`,
        channelId: channelId, // Use incoming channelId, not generated one
        type: chatType || "private", // Use actual chat type from notification
        name:
          chatType === "private"
            ? callerInfo.name // For private calls, use caller's name directly
            : chatInfo?.name || `Group Call with ${callerInfo.name}`, // For group calls, use group name
        avatar:
          chatType === "private"
            ? callerInfo.avatar // For private calls, use caller's avatar
            : chatInfo?.avatar || callerInfo.avatar, // For group calls, use group avatar or fallback to caller
        lastMessage: undefined,
        time: undefined,
        unread: 0,
        isOnline: true,
        members: chatInfo?.members || [
          {
            userId: {
              _id: callerInfo.id,
              fullName: callerInfo.name,
              avatar_url: callerInfo.avatar,
            },
          },
        ], // Use actual members if available
        messages: [],
      };

      const newCall = {
        channelId, // Use the SAME channelId from caller
        callType: callType === "video" ? CallType.VIDEO : CallType.AUDIO,
        chatInfo: mockChat,
      };

      setCurrentCall(newCall);
      setIsCallActive(true);
    };

    window.addEventListener(
      "acceptIncomingCall",
      handleAcceptIncomingCall as EventListener
    );

    return () => {
      window.removeEventListener(
        "acceptIncomingCall",
        handleAcceptIncomingCall as EventListener
      );
    };
  }, []);

  // Get participants from chat for call notifications
  const getParticipants = useCallback((chat: ChatItem): string[] => {
    if (!chat.members) return [];

    const participantIds = chat.members
      .map((member: any) => {
        // Handle different member structure
        const userId = member.userId?._id || member.userId || member._id;
        return userId;
      })
      .filter(Boolean); // Remove undefined/null values

    return participantIds;
  }, []);

  // Start audio call
  const startAudioCall = useCallback(
    (chat: ChatItem) => {
      const callId = generateChannelId(chat);

      const newCall = {
        channelId: callId,
        callType: CallType.AUDIO,
        chatInfo: chat,
      };

      setCurrentCall(newCall);
      setIsCallActive(true);

      // Send call notification to other participants
      const participants = getParticipants(chat);
      if (participants.length > 0) {
        sendCallNotification(callId, "audio", participants, chat);
      } else {
        console.warn("⚠️ No participants found for call notification");
      }
    },
    [sendCallNotification, getParticipants]
  );

  // Start video call
  const startVideoCall = useCallback(
    (chat: ChatItem) => {
      const callId = generateChannelId(chat);

      const newCall = {
        channelId: callId,
        callType: CallType.VIDEO,
        chatInfo: chat,
      };

      setCurrentCall(newCall);
      setIsCallActive(true);

      // Send call notification to other participants
      const participants = getParticipants(chat);
      if (participants.length > 0) {
        sendCallNotification(callId, "video", participants, chat);
      } else {
        console.warn("⚠️ No participants found for call notification");
      }
    },
    [sendCallNotification, getParticipants]
  );

  // End call
  const endCall = useCallback(() => {
    console.trace("Call stack for endCall");

    if (currentCall) {
      // Notify all participants that call has ended
      const participants = getParticipants(currentCall.chatInfo);
      const isGroupCall =
        currentCall.chatInfo?.type === "group" ||
        (currentCall.chatInfo?.members &&
          currentCall.chatInfo.members.length > 2);

      if (participants.length > 2) {
        endCallForAll(currentCall.channelId, participants, isGroupCall);
      }
    }

    setIsCallActive(false);
    setCurrentCall(null);
  }, [currentCall, endCallForAll, getParticipants]);

  // Generate call participants from chat members
  const getCallParticipants = useCallback((chat: ChatItem) => {
    if (!chat.members) return [];

    return chat.members
      .map((member: any) => ({
        id: member.userId?._id || member.userId || member._id,
        name: member.userId?.fullName || member.fullName || "Unknown",
        avatar: member.userId?.avatar_url || member.avatar_url,
      }))
      .filter((participant) => participant.id);
  }, []);

  // Force end call (for debugging)
  const forceEndCall = useCallback(() => {
    setIsCallActive(false);
    setCurrentCall(null);
  }, []);

  // Leave call without notifying other participants (just leave the call yourself)
  const leaveCall = useCallback(() => {
    console.log("Leaving call without notifying other participants");
    // Simply clean up local state, without calling endCallForAll
    setIsCallActive(false);
    setCurrentCall(null);
  }, []);

  return {
    isCallActive,
    currentCall,
    startAudioCall,
    startVideoCall,
    endCall,
    leaveCall,
    getCallParticipants,
    forceEndCall,
  };
};
