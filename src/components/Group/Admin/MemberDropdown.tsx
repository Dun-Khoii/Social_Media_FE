import React, { useCallback, useEffect, useState } from 'react';
import { MoreHorizontal, MessageSquare, UserX, Crown, ArrowDown } from 'lucide-react';

interface MemberDropdownProps {
  memberId: string;
  memberName: string;
  currentUserId: string;
  creatorId: string;
  memberRole: string; // Role của người đang được hiển thị
  onSendMessage?: (memberId: string, memberName: string) => void;
  onViewProfile?: (memberId: string, memberName: string) => void;
  onTransferCreator?: (memberId: string, memberName: string) => void;
  onDemoteSelf?: (memberId: string, memberName: string) => void;
}

const MemberDropdown: React.FC<MemberDropdownProps> = ({
  memberId,
  memberName,
  currentUserId,
  creatorId,
  memberRole,
  onSendMessage,
  onViewProfile,
  onTransferCreator,
  onDemoteSelf,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  // Determine user roles
  const isCurrentUserCreator = currentUserId === creatorId;
  const isTargetUserCreator = memberId === creatorId;
  const isTargetUserAdmin = memberRole === 'admin' || isTargetUserCreator;
  const isSelf = memberId === currentUserId;

  // Chỉ hiển thị dropdown cho admin (bao gồm creator)
  if (!isTargetUserAdmin) {
    return null; // Không hiển thị gì cho member thường
  }

  // Creator's own dropdown is disabled
  if (isCurrentUserCreator && isSelf) {
    return null;
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const dropdowns = document.querySelectorAll('[data-dropdown]');
      let isOutside = true;

      dropdowns.forEach((dropdown) => {
        if (dropdown.contains(event.target as Node)) {
          isOutside = false;
        }
      });

      if (isOutside) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const toggleDropdown = useCallback(() => {
    setIsOpen(prev => !prev);
  }, []);

  const handleSendMessage = useCallback(() => {
    onSendMessage?.(memberId, memberName);
    setIsOpen(false);
  }, [memberId, memberName, onSendMessage]);

  const handleViewProfile = useCallback(() => {
    onViewProfile?.(memberId, memberName);
    setIsOpen(false);
  }, [memberId, memberName, onViewProfile]);

  const handleTransferCreator = useCallback(() => {
    onTransferCreator?.(memberId, memberName);
    setIsOpen(false);
  }, [memberId, memberName, onTransferCreator]);

  const handleDemoteSelf = useCallback(() => {
    onDemoteSelf?.(memberId, memberName);
    setIsOpen(false);
  }, [memberId, memberName, onDemoteSelf]);

  return (
    <div className="relative" data-dropdown>
      <button
        onClick={toggleDropdown}
        className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-10">
          <div className="py-1">
            {/* Creator viewing other admin's dropdown - Transfer Creator option */}
            {isCurrentUserCreator && !isSelf && memberRole === 'admin' && (
              <button
                onClick={handleTransferCreator}
                className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors"
              >
                <Crown className="w-4 h-4" />
                <span>Transfer Creator</span>
              </button>
            )}

            {/* Admin viewing their own dropdown - Demote Self option */}
            {!isCurrentUserCreator && isSelf && memberRole === 'admin' && (
              <button
                onClick={handleDemoteSelf}
                className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-orange-700 dark:text-orange-300 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
              >
                <ArrowDown className="w-4 h-4" />
                <span>Demote to Member</span>
              </button>
            )}

            {/* Standard options */}
            {/* <button
              onClick={handleSendMessage}
              className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send Message</span>
            </button> */}
            <button
              onClick={handleViewProfile}
              className="flex items-center space-x-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <UserX className="w-4 h-4" />
              <span>View Profile</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MemberDropdown;