import { useCallback, useState } from "react";
import { createGroupChannel } from "../../api/chat-channel";

export const useCreateGroup = () => {
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Handle create group
  const handleCreateGroup = useCallback(async () => {
    if (!groupName.trim() || selectedMembers.length === 0) {
      throw new Error("Group name and members are required");
    }

    try {
      setLoading(true);
      const response = await createGroupChannel({
        name: groupName,
        memberIds: selectedMembers.map((member) => member._id),
        avatar: "",
      });

      if (response.success) {
        // Reset form
        setGroupName("");
        setSelectedMembers([]);
        setShowCreateGroup(false);
        return response.data;
      } else {
        throw new Error("Failed to create group");
      }
    } catch (error) {
      console.error("Error creating group:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [groupName, selectedMembers]);

  // Show create group modal
  const showCreateGroupModal = useCallback(() => {
    setShowCreateGroup(true);
  }, []);

  // Hide create group modal
  const hideCreateGroupModal = useCallback(() => {
    setShowCreateGroup(false);
    // Reset form when closing
    setGroupName("");
    setSelectedMembers([]);
  }, []);

  // Add member to selected list
  const addMember = useCallback((member: any) => {
    setSelectedMembers((prev) => {
      const exists = prev.some((m) => m._id === member._id);
      if (!exists) {
        return [...prev, member];
      }
      return prev;
    });
  }, []);

  // Remove member from selected list
  const removeMember = useCallback((memberId: string) => {
    setSelectedMembers((prev) => prev.filter((m) => m._id !== memberId));
  }, []);

  // Toggle member selection
  const toggleMember = useCallback((member: any) => {
    setSelectedMembers((prev) => {
      const exists = prev.some((m) => m._id === member._id);
      if (exists) {
        return prev.filter((m) => m._id !== member._id);
      } else {
        return [...prev, member];
      }
    });
  }, []);

  // Check if member is selected
  const isMemberSelected = useCallback(
    (memberId: string) => {
      return selectedMembers.some((m) => m._id === memberId);
    },
    [selectedMembers]
  );

  // Reset form
  const resetForm = useCallback(() => {
    setGroupName("");
    setSelectedMembers([]);
  }, []);

  return {
    // State
    showCreateGroup,
    groupName,
    setGroupName,
    selectedMembers,
    setSelectedMembers,
    loading,

    // Functions
    handleCreateGroup,
    showCreateGroupModal,
    hideCreateGroupModal,
    addMember,
    removeMember,
    toggleMember,
    isMemberSelected,
    resetForm,
  };
};
