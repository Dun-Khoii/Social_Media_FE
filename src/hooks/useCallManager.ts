import { useState, useCallback, useEffect, useRef } from "react";
import { CallType } from "../config/agora.config";
import type { ChatItem } from "./ChatHooks/useChatList";
import { useCallNotification } from "./useCallNotification";
import { useAgoraCall } from "./useAgoraCall";
import { useAuth } from "../contexts/AuthContext";

// Generate a short, valid Agora channel name (max 64 chars, valid characters only)
const generateChannelCallId = (channelId: string): string => {
  const hash = Math.abs(hashCode(channelId)).toString(36);
  const timestamp = Date.now().toString(36);
  const channelCallId = `call-${hash}-${timestamp}`;
  return channelCallId;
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
    channelCallId: string;
    callType: CallType;
    chatInfo: ChatItem;
  } | null>(null);
  const { user } = useAuth();

  // Generate call participants from chat members
  const getCallParticipants = useCallback((chat: ChatItem) => {
    if (!chat.members) return [];

    return chat.members
      .map((member: any) => ({
        userId: member.userId?._id || member.userId || member._id,
        name: member.userId?.fullName || member.fullName || "Unknown",
        avatar: member.userId?.avatar_url || member.avatar_url,
      }))
      .filter((participant) => participant.userId);
  }, []);

  const agora = useAgoraCall({
    channelId: currentCall?.channelCallId || "",
    onCallEnd: () => {
      setIsCallActive(false);
      setCurrentCall(null);
    },
    currentUserId: user?._id || "",
    participants: currentCall ? getCallParticipants(currentCall.chatInfo) : [],
  });

  const { sendCallNotification, endCallForAll, activeCalls } =
    useCallNotification();

  // Listen for call ended from other participants
  useEffect(() => {
    const handleCallEnded = (event: CustomEvent) => {
      const { channelId } = event.detail;

      if (currentCall && currentCall.channelCallId === channelId) {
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
      const { channelCallId, callType, chatInfo } = event.detail;

      const newCall = {
        channelCallId,
        callType: callType == "video" ? CallType.VIDEO : CallType.AUDIO,
        chatInfo: chatInfo,
      };

      setCurrentCall(newCall);
      setIsCallActive(true);
      agora.joinExistingCall(channelCallId, newCall.callType);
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

  const startCall = useCallback(
    (chat: ChatItem, callType: CallType) => {
      const channelCallId = generateChannelCallId(chat.channelId);

      const newCall = {
        channelCallId,
        callType,
        chatInfo: chat,
      };

      setCurrentCall(newCall);
      setIsCallActive(true);

      // Send call notification to other participants
      const participants = getParticipants(chat);
      if (participants.length > 0) {
        sendCallNotification(channelCallId, callType, participants, chat);
      } else {
        console.warn("⚠️ No participants found for call notification");
      }

      // Start call with Agora
      agora.startCall(callType,channelCallId);
    },
    [sendCallNotification, getParticipants]
  );

  // End call - thông báo cho mọi người và kết thúc kết nối Agora
  const endCall = useCallback(() => {
    if (currentCall) {
      // Thông báo cho người tham gia khác
      const participants = getParticipants(currentCall.chatInfo);

      // Xác định xem đây có phải là cuộc gọi nhóm hay không
      const isGroupCall =
        currentCall.chatInfo?.type === "group" ||
        (currentCall.chatInfo?.members &&
          currentCall.chatInfo.members.length > 2);

      if (participants.length > 0) {
        endCallForAll(
          currentCall.channelCallId,
          participants,
          isGroupCall,
          currentCall.chatInfo._id
        );
      }

      // Kết thúc kết nối Agora thông qua callback
      agora.endCall();
    }

    setIsCallActive(false);
    setCurrentCall(null);
  }, [currentCall, endCallForAll, getParticipants]);

  // Tham gia cuộc gọi hiện có
  const joinExistingCall = useCallback(
    (channelCallId: string, type: CallType, chatInfo: ChatItem) => {
      const newCall = {
        channelCallId,
        callType: type,
        chatInfo,
      };
      setCurrentCall(newCall);
      setIsCallActive(true);
      agora.joinExistingCall(channelCallId, type);
    },
    [agora]
  );


  // Force end call (for debugging)
  const forceEndCall = useCallback(() => {
    setIsCallActive(false);
    setCurrentCall(null);
  }, []);

  // Rời cuộc gọi mà không kết thúc cho người khác
  const leaveCall = useCallback(() => {
    // Chỉ rời cuộc gọi local thông qua useAgoraCall
    agora.leaveCall();

    setIsCallActive(false);
    setCurrentCall(null);
  }, []);

  return {
    ...agora,
    isCallActive,
    currentCall,
    startCall,
    endCall,
    leaveCall,
    getCallParticipants,
    forceEndCall,
    activeCalls,
    joinExistingCall,
  };
};
