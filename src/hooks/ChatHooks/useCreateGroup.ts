import { useCallback, useEffect, useRef, useState } from "react";
import { createGroupChannel } from "../../api/chat-channel";
import useDebounce from "../useDebounce";
import { searchFriends } from "../../api";

export const useCreateGroup = () => {
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [friendList, setFriendList] = useState<any[]>([]);
  const [searchFriendsInputValue, setSearchFriendsInputValue] = useState("");
  const searchAbortController = useRef<AbortController | null>(null);
  const [isSearchingFriends, setIsSearchingFriends] = useState(false);
  const lastSearchQuery = useRef<string>("");
  const searchFriendsQuery = useDebounce(searchFriendsInputValue, 300);
  const [groupAvatarFile, setGroupAvatarFile] = useState<File | null>(null);
  const [groupAvatarPreview, setGroupAvatarPreview] = useState<string | null>(
    null
  );

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];

      // Lưu file để upload
      setGroupAvatarFile(file);

      // Tạo và lưu URL xem trước
      const previewUrl = URL.createObjectURL(file);
      setGroupAvatarPreview(previewUrl);
    }
  };

  // Handle create group
  const handleCreateGroup = useCallback(async () => {
    if (!groupName.trim() || selectedMembers.length === 0) {
      throw new Error("Group name and members are required");
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", groupName);
      formData.append("avatar", groupAvatarFile as File);
      selectedMembers.forEach((member) => {
        formData.append("memberIds", member._id);
      });
      const response = await createGroupChannel({
        name: groupName,
        memberIds: selectedMembers.map((m) => m._id),
        avatar: groupAvatarFile as File,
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
  }, [groupName, selectedMembers, groupAvatarFile]);

  useEffect(() => {
    const searchInFriends = async () => {
      // Cancel previous search
      if (searchAbortController.current) {
        searchAbortController.current.abort();
      }

      try {
        setIsSearchingFriends(true);
        searchAbortController.current = new AbortController();

        // Always search friends when there's a search query, don't depend on chat results
        const response = await searchFriends(searchFriendsQuery);

        if (searchAbortController.current?.signal.aborted) {
          return;
        }

        setFriendList(response.data);
        lastSearchQuery.current = searchFriendsQuery;
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Error searching friends:", error);
          setFriendList([]);
        }
      } finally {
        setIsSearchingFriends(false);
      }
    };

    const timeoutId = setTimeout(searchInFriends, 300); // Tăng debounce time

    return () => {
      clearTimeout(timeoutId);
      if (searchAbortController.current) {
        searchAbortController.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    const searchInFriends = async () => {
      if (searchFriendsQuery === lastSearchQuery.current) {
        return;
      }

      // Cancel previous search
      if (searchAbortController.current) {
        searchAbortController.current.abort();
      }

      try {
        setIsSearchingFriends(true);
        searchAbortController.current = new AbortController();

        // Always search friends when there's a search query, don't depend on chat results
        const response = await searchFriends(searchFriendsQuery);

        if (searchAbortController.current?.signal.aborted) {
          return;
        }

        setFriendList(response.data);
        lastSearchQuery.current = searchFriendsQuery;
      } catch (error: any) {
        if (error.name !== "AbortError") {
          console.error("Error searching friends:", error);
          setFriendList([]);
        }
      } finally {
        setIsSearchingFriends(false);
      }
    };

    const timeoutId = setTimeout(searchInFriends, 300); // Tăng debounce time

    return () => {
      clearTimeout(timeoutId);
      if (searchAbortController.current) {
        searchAbortController.current.abort();
      }
    };
  }, [searchFriendsQuery]);

  // Show create group modal
  const handleShowCreateGroup = useCallback(() => {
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

  useEffect(() => {
    // Hàm cleanup này sẽ được gọi khi component unmount
    // hoặc trước khi effect chạy lại (khi groupAvatarPreview thay đổi)
    return () => {
      if (groupAvatarPreview) {
        URL.revokeObjectURL(groupAvatarPreview);
      }
    };
  }, [groupAvatarPreview]);

  return {
    // State
    showCreateGroup,
    groupName,
    setGroupName,
    selectedMembers,
    setSelectedMembers,
    loading,
    friendList,
    searchFriendsInputValue,
    setSearchFriendsInputValue,
    isSearchingFriends,
    groupAvatarPreview,

    // Functions
    handleCreateGroup,
    handleShowCreateGroup,
    hideCreateGroupModal,
    addMember,
    removeMember,
    toggleMember,
    isMemberSelected,
    resetForm,
    handleAvatarChange,
  };
};
