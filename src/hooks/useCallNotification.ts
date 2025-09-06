import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuth } from "../contexts/AuthContext";
import { ChatItem } from "./ChatHooks/useChatList";
import { useChatWidget } from "./ChatHooks/useChatWidget";

interface IncomingCall {
  channelId: string;
  callType: "audio" | "video";
  callerInfo: {
    id: string;
    name: string;
    avatar?: string;
  };
  chatType?: string;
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
    channelId: string,
    callType: "audio" | "video",
    participants: string[],
    chatInfo?: any
  ) => void;
  endCallForAll: (
    channelId: string,
    participants: string[],
    isGroupCall?: boolean,
    chatId?: string
  ) => void;
  getSocket: () => Socket | null;
  activeCalls: any[];
}
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export function useCallNotification(): CallNotificationHook {
  const socketRef = useRef<Socket | null>(null);
  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [isReceivingCall, setIsReceivingCall] = useState(false);
  const [activeCalls, setActiveCalls] = useState<any[]>([]);
  const { user } = useAuth();
  const { chats } = useChatWidget();

  useEffect(() => {
    if (!user?._id) return;

    // Reuse the same notification socket connection
    const socket = io(`${API_BASE_URL}/notifications`, {
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("register_notifications", { userId: user._id });
      console.log("Chats:", chats);
      if (chats && chats.length > 0) {
        // Lấy ra danh sách ID của các group chat
        const groupChatIds = chats
          .filter((chat) => chat.type === "group")
          .map((chat) => chat._id);

        console.log("🚀 Emitting check_active_calls for chats:", groupChatIds);
        socket.emit("check_active_calls", { chatIds: groupChatIds });
      }
    });

    socket.on("connect_error", (err) => {
      console.error("📞 Call notification socket connection error:", err);
    });

    socket.on("incoming_call", (data: IncomingCall) => {
      setIncomingCall(data);
      setIsReceivingCall(true);

      // Show browser notification if permission granted
      if (Notification.permission === "granted") {
        const isGroupCall = data.chatType === "group";
        const notificationTitle = isGroupCall
          ? `Call group from ${data.chatInfo?.name || "Nhóm"}`
          : `Call from ${data.callerInfo.name}`;

        const notificationBody = isGroupCall
          ? `${data.callerInfo.name} is calling ${
              data.callType === "video" ? "video" : "audio"
            } group`
          : `Call ${data.callType === "video" ? "video" : "audio"}`;

        const notificationIcon = isGroupCall
          ? data.chatInfo?.avatar || "/default-group-avatar.png"
          : data.callerInfo.avatar || "/default-avatar.png";

        new Notification(notificationTitle, {
          body: notificationBody,
          icon: notificationIcon,
          tag: `call-${data.channelId}`, // Prevent duplicate notifications
        });
      }
    });

    // Lắng nghe call ended
    socket.on(
      "call_ended",
      (data: {
        channelId: string;
        endedBy: string;
        reason?: string;
        isGroupCall?: boolean;
      }) => {
        // Clear incoming call if it matches
        if (incomingCall?.channelId === data.channelId) {
          setIncomingCall(null);
          setIsReceivingCall(false);
        }

        // Notify call manager about call end
        const callEndedEvent = new CustomEvent("callEnded", {
          detail: {
            channelId: data.channelId,
            endedBy: data.endedBy,
            reason: data.reason,
            isGroupCall: data.isGroupCall, // Pass group call flag
          },
        });
        window.dispatchEvent(callEndedEvent);
      }
    );

    // Add listener for call rejected events
    socket.on(
      "call_rejected_by_user",
      (data: {
        channelId: string;
        rejectedBy: string;
        isGroupCall?: boolean;
      }) => {
        // Dispatch event to notify UI components that a user rejected the call
        const callRejectedEvent = new CustomEvent("callRejectedByUser", {
          detail: {
            channelId: data.channelId,
            rejectedBy: data.rejectedBy,
            isGroupCall: data.isGroupCall || false,
          },
        });
        window.dispatchEvent(callRejectedEvent);
      }
    );
    // Bên trong useEffect kết nối socket
    socket.on("active_group_call", (data) => {
      setActiveCalls(data);
    });

    socket.on("group_call_ended", (data: { chatId: string }) => {
      console.log("Received group_call_ended from socket:", data);

      const groupCallEndedEvent = new CustomEvent("groupCallEnded", {
        detail: {
          chatId: data.chatId,
        },
      });
      setActiveCalls(prevCalls => prevCalls.filter(call => call.chatId !== data.chatId));
      // Thêm dòng này để phát sự kiện
      window.dispatchEvent(groupCallEndedEvent);
    });

    // Thêm vào useEffect
    socket.on("active_calls_info", (calls) => {
      if (Array.isArray(calls)) {
        setActiveCalls(calls);
      }
    });

    // Request notification permission
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    return () => {
      socket.disconnect();
    };
  }, [user?._id, incomingCall?.channelId, chats]);

  // Accept incoming call
  const acceptCall = useCallback(() => {
    if (incomingCall && socketRef.current?.connected) {
      // Join the call
      socketRef.current.emit("join_call", {
        channelId: incomingCall.channelId,
        userInfo: {
          id: user?._id,
          name: user?.fullName || "Unknown",
          avatar: user?.avatar_url,
        },
      });

      // Clear incoming call state
      setIncomingCall(null);
      setIsReceivingCall(false);

      // Trigger call manager to start the call interface
      // We'll emit a custom event that the call manager can listen to
      const acceptCallEvent = new CustomEvent("acceptIncomingCall", {
        detail: {
          channelId: incomingCall.channelId,
          callType: incomingCall.callType,
          callerInfo: incomingCall.callerInfo,
          chatType: incomingCall.chatType,
          chatInfo: incomingCall.chatInfo,
        },
      });
      window.dispatchEvent(acceptCallEvent);
    }
  }, [incomingCall, user]);

  // Reject incoming call
  const rejectCall = useCallback(() => {
    if (incomingCall && socketRef.current?.connected) {
      // Send rejection event with isGroup flag to help server handle group calls appropriately
      socketRef.current.emit("call_rejected", {
        channelId: incomingCall.channelId,
        rejectedBy: user?._id,
        callerInfo: incomingCall.callerInfo,
        isGroupCall: incomingCall.chatType === "group", // Add flag to identify group calls
        chatInfo: incomingCall.chatInfo, // Send chat info for group context
      });

      // Clear incoming call state
      setIncomingCall(null);
      setIsReceivingCall(false);
    }
  }, [incomingCall, user]);

  // Send call notification to participants
  const sendCallNotification = useCallback(
    async (
      channelId: string,
      callType: string,
      recipients: string[],
      chatInfo: ChatItem
    ) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("send_call_notification", {
          channelId,
          callType,
          callerInfo: {
            id: user?._id,
            name: user?.fullName || "Unknown",
            avatar: user?.avatar_url,
          },
          participants: recipients,
          chatType: chatInfo?.type || "private",
          chatInfo: {
            _id: chatInfo?._id,
            name: chatInfo?.name,
            avatar: chatInfo?.avatar,
            members: chatInfo?.members,
          },
        });
      }
    },
    [user]
  );

  // End call for all participants
  const endCallForAll = useCallback(
    (channelId: string, participants: string[], isGroupCall?: boolean, chatId?: string) => {
      if (socketRef.current?.connected) {
        socketRef.current.emit("end_call", {
          channelId,
          participants,
          isGroupCall: isGroupCall || false,
          endedBy: user?._id,
          chatId: chatId || null
        });
      }
    },
    [user]
  );
  const getSocket = useCallback(() => {
    return socketRef.current;
  }, []);

  return {
    incomingCall,
    isReceivingCall,
    acceptCall,
    rejectCall,
    sendCallNotification,
    endCallForAll,
    getSocket,
    activeCalls
  };
}
