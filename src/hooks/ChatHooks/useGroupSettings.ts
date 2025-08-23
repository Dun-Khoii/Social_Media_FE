import { useState, useCallback } from "react";
import {
  updateGroupChannelName,
  updateGroupChannelAvatar,
  addMemberToGroupChannel,
  removeMemberFromGroup,
  changeMemberRoleInGroup,
  leaveGroupChannel,
  deleteGroupChannel,
  muteGroupChat,
} from "../../api/chat-channel";

export const useGroupSettings = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateGroupName = useCallback(
    async (channelId: string, name: string) => {
      setLoading(true);
      setError(null);
      try {
        const response = await updateGroupChannelName(channelId, { name });
        return response;
      } catch (err) {
        setError("Failed to update group name");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const updateGroupAvatar = useCallback(
    async (channelId: string, avatar: File) => {
      setLoading(true);
      setError(null);
      try {
        const response = await updateGroupChannelAvatar(channelId, avatar);
        return response;
      } catch (err) {
        setError("Failed to update group avatar");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const addMembers = useCallback(
    async (channelId: string, memberIds: string[]) => {
      setLoading(true);
      setError(null);
      try {
        const response = await addMemberToGroupChannel(channelId, {
          memberIds,
        });
        return response;
      } catch (err) {
        setError("Failed to add members");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const removeMember = useCallback(
    async (channelId: string, memberId: string) => {
      setLoading(true);
      setError(null);
      try {
        const response = await removeMemberFromGroup(channelId, memberId);
        return response;
      } catch (err) {
        setError("Failed to remove member");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const changeMemberRole = useCallback(
    async (channelId: string, memberId: string, role: "admin" | "member") => {
      setLoading(true);
      setError(null);
      try {
        const response = await changeMemberRoleInGroup(channelId, memberId, {
          role,
        });
        return response;
      } catch (err) {
        setError("Failed to change member role");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const leaveGroup = useCallback(async (channelId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await leaveGroupChannel(channelId);
      return response;
    } catch (err) {
      setError("Failed to leave group");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteGroup = useCallback(async (channelId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await deleteGroupChannel(channelId);
      return response;
    } catch (err) {
      setError("Failed to delete group");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const muteGroup = useCallback(async (channelId: string, state: boolean) => {
    setLoading(true);
    setError(null);
    try {
      const response = await muteGroupChat(channelId, state);
      return response;
    } catch (err) {
      setError("Failed to mute group");
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    updateGroupName,
    updateGroupAvatar,
    addMembers,
    removeMember,
    changeMemberRole,
    leaveGroup,
    deleteGroup,
    muteGroup,
  };
};
