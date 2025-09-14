import { useState, useCallback, useEffect, useMemo } from "react";
import { CallType } from "../config/agora.config";
import type { ChatItem } from "./ChatHooks/useChatList";
import { useCallNotification } from "./useCallNotification";
import { useAgoraCall } from "./useAgoraCall";
import { useAuth } from "../contexts/AuthContext";

// --- Utils ---
const hashCode = (str: string): number =>
  str.split("").reduce((hash, char) => {
    hash = (hash << 5) - hash + char.charCodeAt(0);
    return hash & hash;
  }, 0);

const generateChannelCallId = (channelId: string): string => {
  const hash = Math.abs(hashCode(channelId)).toString(36);
  const timestamp = Date.now().toString(36);
  return `call-${hash}-${timestamp}`;
};

// --- Hook ---
export const useCallManager = () => {
  const [isCallActive, setIsCallActive] = useState(false);
  const [currentCall, setCurrentCall] = useState<{
    channelCallId: string;
    callType: CallType;
    chatInfo: ChatItem;
  } | null>(null);

  const { user } = useAuth();
  const { sendCallNotification, endCallForAll, activeCalls } =
    useCallNotification();

  // Common: extract participants list
  const extractParticipants = useCallback((chat: ChatItem) => {
    if (!chat?.members) return [];

    return chat.members
      .map((m: any) => {
        const id = m.userId?._id || m.userId || m._id;
        if (!id) return null;
        return {
          userId: id,
          name: m.userId?.fullName || m.fullName || "Unknown",
          avatar: m.userId?.avatar_url || m.avatar_url,
        };
      })
      .filter(Boolean);
  }, []);

  const participantIds = useCallback(
    (chat: ChatItem) => extractParticipants(chat).map((p) => p.userId),
    [extractParticipants]
  );

  // Agora binding
  const agora = useAgoraCall({
    channelId: currentCall?.channelCallId || "",
    onCallEnd: () => {
      setIsCallActive(false);
      setCurrentCall(null);
    },
    currentUserId: user?._id || "",
    participants: currentCall ? extractParticipants(currentCall.chatInfo) : [],
  });

  // Event handler helper
  const useWindowEvent = (
    event: string,
    handler: (e: CustomEvent) => void,
    deps: any[] = []
  ) => {
    useEffect(() => {
      window.addEventListener(event, handler as EventListener);
      return () => window.removeEventListener(event, handler as EventListener);
    }, deps);
  };

  // Listen for call ended
  useWindowEvent(
    "callEnded",
    (e) => {
      const { channelId } = e.detail;
      if (currentCall?.channelCallId === channelId) {
        setIsCallActive(false);
        setCurrentCall(null);
      }
    },
    [currentCall]
  );

  // Listen for accept incoming call
  useWindowEvent("acceptIncomingCall", (e) => {
    const { channelCallId, callType, chatInfo } = e.detail;
    const newCall = {
      channelCallId,
      callType: callType === "video" ? CallType.VIDEO : CallType.AUDIO,
      chatInfo,
    };
    setCurrentCall(newCall);
    setIsCallActive(true);
    agora.joinExistingCall(channelCallId, newCall.callType);
  });

  // --- Actions ---
  const startCall = useCallback(
    (chat: ChatItem, callType: CallType) => {
      const channelCallId = generateChannelCallId(chat.channelId);
      const newCall = { channelCallId, callType, chatInfo: chat };

      setCurrentCall(newCall);
      setIsCallActive(true);

      const participants = participantIds(chat);
      if (participants.length > 0) {
        sendCallNotification(channelCallId, callType, participants, chat);
      } else {
        console.warn("⚠️ No participants found for call notification");
      }

      agora.startCall(callType, channelCallId);
    },
    [sendCallNotification, participantIds]
  );

  const endCall = useCallback(() => {
    if (!currentCall) return;

    const participants = participantIds(currentCall.chatInfo);
    const isGroup =
      currentCall.chatInfo?.type === "group" ||
      (currentCall.chatInfo?.members?.length ?? 0) > 2;

    if (participants.length > 0) {
      endCallForAll(
        currentCall.channelCallId,
        participants,
        isGroup,
        currentCall.chatInfo._id
      );
    }

    agora.endCall();
    setIsCallActive(false);
    setCurrentCall(null);
  }, [currentCall, endCallForAll, participantIds]);

  const joinExistingCall = useCallback(
    (channelCallId: string, type: CallType, chatInfo: ChatItem) => {
      setCurrentCall({ channelCallId, callType: type, chatInfo });
      setIsCallActive(true);
      agora.joinExistingCall(channelCallId, type);
    },
    [agora]
  );

  const leaveCall = useCallback(() => {
    agora.leaveCall();
    setIsCallActive(false);
    setCurrentCall(null);
  }, [agora]);

  const forceEndCall = useCallback(() => {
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
    joinExistingCall,
    forceEndCall,
    activeCalls,
    extractParticipants, // exposed for UI
  };
};
