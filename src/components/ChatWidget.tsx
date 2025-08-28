import React, { useRef, useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import CreateGroup from "./Chat/CreateGroup";
import { useChatWidget } from "../hooks/ChatHooks/useChatWidget";
import FloatingButton from "./Chat/FloatingButton";
import { ChatWindow } from "./Chat/ChatWindow";
import SettingsGroup from "./Chat/SettingGroup";
import CallInterface from "./Call/CallInterface";
import { CallType } from "../config/agora.config";
import { useAuth } from "../contexts/AuthContext";
import { useCallManager } from "../hooks/useCallManager";

// Khai báo cho window object để lưu trữ registerAgoraCallInstance
declare global {
  interface Window {
    registerAgoraCallInstance: any;
  }
}

const ChatWidget: React.FC = () => {
  const chatProps = useChatWidget();
  const callManager = useCallManager();
  const { user } = useAuth();
  const callInterfaceRef = useRef(null);

  // Đăng ký hàm registerAgoraCallInstance với window object
  useEffect(() => {
    // Lưu hàm đăng ký vào window để component CallInterface có thể truy cập
    window.registerAgoraCallInstance = callManager.registerAgoraCallInstance;

    return () => {
      // Xóa khi component unmount
      delete window.registerAgoraCallInstance;
    };
  }, [callManager.registerAgoraCallInstance]);

  return (
    <>
      {/* Floating Chat Button */}
      <AnimatePresence>
        {!chatProps.isOpen && (
          <FloatingButton
            openWidget={chatProps.openWidget}
            totalUnread={chatProps.totalUnread}
          />
        )}
      </AnimatePresence>
      {/* Chat Window */}
      <AnimatePresence>
        {chatProps.isOpen && <ChatWindow {...chatProps} {...callManager} />}
      </AnimatePresence>
      {/* Call Interface - Always render to prevent unmount issues */}

      <CallInterface
        channelId={callManager.currentCall?.channelId || ""}
        callType={callManager.currentCall?.callType || CallType.AUDIO}
        isVisible={callManager.isCallActive && !!callManager.currentCall}
        onClose={callManager.endCall} // Kết thúc cuộc gọi cho tất cả
        onLeave={callManager.leaveCall} // Chỉ rời cuộc gọi
        chatName={(() => {
          if (!callManager.currentCall?.chatInfo) return "";

          const chatInfo = callManager.currentCall.chatInfo;

          // For private calls, get the other user's name
          if (
            chatInfo.type === "private" &&
            chatInfo.members &&
            chatInfo.members.length > 0
          ) {
            const otherUser = chatInfo.members.find(
              (member: any) => member.userId?._id !== user?._id
            );
            return (
              otherUser?.userId?.fullName ||
              otherUser?.fullName ||
              chatInfo.name ||
              "Unknown User"
            );
          }

          // For group calls, use group name
          return chatInfo.name || "Group Call";
        })()}
        chatAvatar={(() => {
          if (!callManager.currentCall?.chatInfo) return "";

          const chatInfo = callManager.currentCall.chatInfo;

          // For private calls, get the other user's avatar
          if (
            chatInfo.type === "private" &&
            chatInfo.members &&
            chatInfo.members.length > 0
          ) {
            const otherUser = chatInfo.members.find(
              (member: any) => member.userId?._id !== user?._id
            );
            return (
              otherUser?.userId?.avatar_url ||
              otherUser?.avatar_url ||
              chatInfo.avatar ||
              ""
            );
          }

          // For group calls, use group avatar
          return chatInfo.avatar || "";
        })()}
        currentUserId={user?._id}
        isPrivateCall={callManager.currentCall?.chatInfo.type === "private"}
        participants={
          callManager.currentCall
            ? callManager.getCallParticipants(callManager.currentCall.chatInfo)
            : []
        }
      />

      {/* Create Group Modal */}
      {chatProps.showCreateGroup && (
        <CreateGroup
          onClose={chatProps.handleCloseCreateGroup}
          onGroupCreated={chatProps.fetchChatList}
        />
      )}
      {/* Settings Group Modal */}
      <AnimatePresence>
        {chatProps.showSettingsGroup && (
          <SettingsGroup
            onClose={chatProps.handleCloseSettingsGroup}
            selectedChat={chatProps.selectedChat}
            onGroupUpdated={chatProps.fetchChatList}
            setSelectedChat={chatProps.setSelectedChat}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;
