import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { CallType } from "../config/agora.config";
import { useAuth } from "../contexts/AuthContext";
import { useRingtone } from "../utils/soundTing";
import { ChatItem } from "./ChatHooks/useChatList";

interface IncomingCall {
  channelCallId: string;
  callType: "audio" | "video";
  callerInfo: {
    id: string;
    name: string;
    avatar?: string;
  };
  chatType?: "private" | "group";
  chatInfo?: {
    _id?: string;
    name?: string;
    avatar?: string;
    members?: any[];
  };
  notificationId: string;
  timestamp: number;
}

interface CallNotificationHook {
  incomingCall: IncomingCall | null;
  isReceivingCall: boolean;
  acceptCall: () => void;
  rejectCall: () => void;
  sendCallNotification: (
    channelCallId: string,
    callType: CallType,
    participants: string[],
    chatInfo?: ChatItem
  ) => void;
  endCallForAll: (channelCallId: string, participants: string[], isGroupCall?: boolean, chatId?: string) => void;
  getSocket: () => Socket | null;
  activeCalls: any[];
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

/** Hiển thị thông báo cuộc gọi */
function showCallNotification(data: IncomingCall) {
  if (Notification.permission !== "granted") return;

  const isGroupCall = data.chatType === "group";
  const title = isGroupCall ? `Group call from ${data.chatInfo?.name || "Group"}` : `Call from ${data.callerInfo.name}`;

  const body = isGroupCall
    ? `${data.callerInfo.name} is calling ${data.callType === "video" ? "video" : "audio"} group`
    : `Call ${data.callType === "video" ? "video" : "audio"}`;

  const icon = isGroupCall ? data.chatInfo?.avatar : data.callerInfo.avatar;

  new Notification(title, {
    body,
    icon,
    tag: data.channelCallId,
  });
}

export function useCallNotification(): CallNotificationHook {
  const socketRef = useRef<Socket | null>(null);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [isReceivingCall, setIsReceivingCall] = useState(false);
  const [activeCalls, setActiveCalls] = useState<any[]>([]);
  const { user } = useAuth();
  const { playRingtone, stopRingtone } = useRingtone();
  const stopRingtoneRef = useRef(stopRingtone);
  const playRingtoneRef = useRef(playRingtone);

  useEffect(() => {
    stopRingtoneRef.current = stopRingtone;
    playRingtoneRef.current = playRingtone;
  }, [stopRingtone, playRingtone]);

  useEffect(() => {
    if (!user?._id) return;

    const socket = io(`${API_BASE_URL}/calls`, {
      transports: ["websocket"],
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("register_call", { userId: user._id });
    });

    socket.on("connect_error", (err) => {
      console.error("📞 Call notification socket error:", err);
    });

    socket.on("incoming_call", (data: IncomingCall) => {
      playRingtoneRef.current();
      setIncomingCall(data);
      setIsReceivingCall(true);
      showCallNotification(data);
    });

    socket.on(
      "call_ended",
      (data: { channelCallId: string; endedBy: string; reason?: string; isGroupCall?: boolean }) => {
        stopRingtoneRef.current();
        if (incomingCall?.channelCallId === data.channelCallId) {
          setIncomingCall(null);
          setIsReceivingCall(false);
        }
        window.dispatchEvent(new CustomEvent("callEnded", { detail: data }));
      }
    );

    socket.on("call_rejected_by_user", (data: { channelCallId: string; rejectedBy: string; isGroupCall?: boolean }) => {
      window.dispatchEvent(new CustomEvent("callRejectedByUser", { detail: data }));
    });

    socket.on("active_group_call", (data) => {
      setActiveCalls(data);
    });

    socket.on("group_call_ended", (data: { chatId: string }) => {
      setActiveCalls((prev) => prev.filter((call) => call.chatId !== data.chatId));
      window.dispatchEvent(new CustomEvent("groupCallEnded", { detail: data }));
    });

    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    return () => {
      socket.off("incoming_call");
      socket.off("call_ended");
      socket.off("call_rejected_by_user");
      socket.off("active_group_call");
      socket.off("group_call_ended");
      socket.disconnect();
    };
  }, [user?._id]);

  const acceptCall = useCallback(() => {
    stopRingtoneRef.current();
    if (incomingCall && socketRef.current?.connected) {
      socketRef.current.emit("join_call", {
        channelCallId: incomingCall.channelCallId,
        userInfo: {
          id: user?._id,
          name: user?.fullName || "Unknown",
          avatar: user?.avatar_url,
        },
      });

      setIncomingCall(null);
      setIsReceivingCall(false);

      window.dispatchEvent(new CustomEvent("acceptIncomingCall", { detail: incomingCall }));
    }
  }, [incomingCall, user]);

  const rejectCall = useCallback(() => {
    stopRingtoneRef.current();
    if (incomingCall && socketRef.current?.connected) {
      socketRef.current.emit("call_rejected", {
        channelCallId: incomingCall.channelCallId,
        rejectedBy: user?._id,
        callerInfo: incomingCall.callerInfo,
        isGroupCall: incomingCall.chatType === "group",
        chatInfo: incomingCall.chatInfo,
      });

      setIncomingCall(null);
      setIsReceivingCall(false);
    }
  }, [incomingCall, user]);

  const sendCallNotification = useCallback(
    (channelCallId: string, callType: CallType, participants: string[], chatInfo?: ChatItem) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("send_call_notification", {
          channelCallId,
          callType,
          callerInfo: {
            id: user?._id,
            name: user?.fullName || "Unknown",
            avatar: user?.avatar_url,
          },
          participants,
          chatType: chatInfo?.type || "private",
          chatInfo,
        });
      }
    },
    [user]
  );

  const endCallForAll = useCallback(
    (channelCallId: string, participants: string[], isGroupCall?: boolean, chatId?: string) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("end_call", {
          channelCallId,
          participants,
          isGroupCall: isGroupCall || false,
          endedBy: user?._id,
          chatId: chatId || null,
        });
      }
    },
    [user]
  );

  const getSocket = useCallback(() => socketRef.current, []);

  return {
    incomingCall,
    isReceivingCall,
    acceptCall,
    rejectCall,
    sendCallNotification,
    endCallForAll,
    getSocket,
    activeCalls,
  };
}
