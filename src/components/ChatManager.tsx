import React, { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import ChatBox from './ChatBox';

interface Friend {
  id: number;
  name: string;
  avatar?: string;
  isOnline: boolean;
}

interface ChatSession {
  friend: Friend;
  isMinimized: boolean;
}

const ChatManager: React.FC = () => {
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);

  const openChat = (friend: Friend) => {
    const existingChat = chatSessions.find(chat => chat.friend.id === friend.id);
    if (!existingChat) {
      setChatSessions(prev => [...prev, { friend, isMinimized: false }]);
    } else {
      setChatSessions(prev => 
        prev.map(chat => 
          chat.friend.id === friend.id 
            ? { ...chat, isMinimized: false }
            : chat
        )
      );
    }
  };

  const closeChat = (friendId: number) => {
    setChatSessions(prev => prev.filter(chat => chat.friend.id !== friendId));
  };

  const minimizeChat = (friendId: number) => {
    setChatSessions(prev => 
      prev.map(chat => 
        chat.friend.id === friendId 
          ? { ...chat, isMinimized: !chat.isMinimized }
          : chat
      )
    );
  };

  // Expose openChat function globally for other components to use
  React.useEffect(() => {
    (window as any).openChat = openChat;
    return () => {
      delete (window as any).openChat;
    };
  }, []);

  return (
    <div className="fixed bottom-0 right-0 z-50">
      <AnimatePresence>
        {chatSessions.map((session, index) => (
          <ChatBox
            key={session.friend.id}
            friend={session.friend}
            isMinimized={session.isMinimized}
            onClose={() => closeChat(session.friend.id)}
            onMinimize={() => minimizeChat(session.friend.id)}
            position={index}
          />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ChatManager;