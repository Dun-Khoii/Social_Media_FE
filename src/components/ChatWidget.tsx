import React from "react";
import { AnimatePresence } from "framer-motion";
import CreateGroup from "./Chat/CreateGroup";
import { useChatWidget } from "../hooks/ChatHooks/useChatWidget";
import FloatingButton from "./Chat/FloatingButton";
import { ChatWindow } from "./Chat/ChatWindow";
import SettingsGroup from "./Chat/SettingGroup";
import CallInterface from "./Call/CallInterface";
import { CallType } from "../config/agora.config";
import { useAuth } from "../contexts/AuthContext";

const ChatWidget: React.FC = () => {
  const chatProps = useChatWidget();
  const { user } = useAuth();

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
        {chatProps.isOpen && <ChatWindow {...chatProps} />}
      </AnimatePresence>

      {/* Call Interface - Always render to prevent unmount issues */}
      <CallInterface
        channelId={chatProps.currentCall?.channelId || ""}
        callType={chatProps.currentCall?.callType || CallType.AUDIO}
        isVisible={chatProps.isCallActive && !!chatProps.currentCall}
        onClose={chatProps.endCall}
        chatName={(() => {
          if (!chatProps.currentCall?.chatInfo) return "";

          const chatInfo = chatProps.currentCall.chatInfo;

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
          if (!chatProps.currentCall?.chatInfo) return "";

          const chatInfo = chatProps.currentCall.chatInfo;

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
        isPrivateCall={chatProps.currentCall?.chatInfo.type === "private"}
        participants={
          chatProps.currentCall
            ? chatProps.getCallParticipants(chatProps.currentCall.chatInfo)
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
