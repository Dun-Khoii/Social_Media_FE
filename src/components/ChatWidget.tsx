import React from "react";
import { AnimatePresence } from "framer-motion";
import CreateGroup from "./Chat/CreateGroup";
import { useChatWidget } from "../hooks/ChatHooks/useChatWidget";
import FloatingButton from "./Chat/FloatingButton";
import { ChatWindow } from "./Chat/ChatWindow";

const ChatWidget: React.FC = () => {
  const chatProps = useChatWidget();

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

      {/* Create Group Modal */}
      {chatProps.showCreateGroup && (
        <CreateGroup
          onClose={chatProps.handleCloseCreateGroup}
          onGroupCreated={chatProps.fetchChatList}
        />
      )}
    </>
  );
};

export default ChatWidget;
