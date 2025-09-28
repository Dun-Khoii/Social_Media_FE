import { useEffect, useState, useCallback } from "react";
import {
  deleteStory,
  getStories,
  getStoryViews,
  reactToStory,
  viewStory,
} from "../api/story";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

export const useStory = () => {
  const { user } = useAuth();
  const { storyId } = useParams();
  const navigate = useNavigate();

  const [stories, setStories] = useState<any[]>([]);
  const [myStories, setMyStories] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedReaction, setSelectedReaction] = useState<any>(null);
  const [viewers, setViewers] = useState<any[]>([]);
  const [viewedIds, setViewedIds] = useState<Set<string>>(new Set());

  // Fetch all stories
  useEffect(() => {
    const fetchStories = async () => {
      try {
        const res = await getStories();
        const fetchedStories = res.data || [];

        // Tách myStories
        const myStoryUsers = fetchedStories.filter(
          (u: any) => u.user._id === user?._id
        );
        const otherUsers = fetchedStories.filter(
          (u: any) => u.user._id !== user?._id
        );

        setMyStories(myStoryUsers);
        setStories([...myStoryUsers, ...otherUsers]);

        // Nếu storyId có sẵn, chọn story đó
        if (storyId) {
          const foundUser = fetchedStories.find((u: any) =>
            u.stories.some((st: any) => st._id === storyId)
          );
          if (foundUser) {
            setSelectedUserId(foundUser.user._id);
            setSelectedStoryId(storyId);
          }
        } else if (fetchedStories.length > 0) {
          // Default chọn story đầu tiên
          const firstUser = fetchedStories[0];
          setSelectedUserId(firstUser.user._id);
          setSelectedStoryId(firstUser.stories[0]._id);
          navigate(`/stories/${firstUser.stories[0]._id}`);
        }
      } catch (err) {
        console.error("Error fetching stories:", err);
      }
    };

    fetchStories();
  }, [storyId, user?._id, navigate]);

  const currentUser = stories.find((s) => s.user._id === selectedUserId);
  const currentStory = currentUser?.stories.find(
    (st) => st._id === selectedStoryId
  );
  const totalStories = currentUser?.stories.length || 0;
  const isViewingOwnStory = currentUser?.user._id === user?._id;

  // Lấy viewers cho story của mình
  useEffect(() => {
    if (!isViewingOwnStory || !currentStory?._id) return;
    getStoryViews(currentStory._id)
      .then((res) => setViewers(res.data))
      .catch((err) => console.error(err));
  }, [currentStory?._id, isViewingOwnStory]);

  // Tự động mark viewed
  useEffect(() => {
    if (!selectedStoryId || viewedIds.has(selectedStoryId)) return;
    const markViewed = async () => {
      try {
        await viewStory(selectedStoryId);
        setViewedIds((prev) => new Set(prev).add(selectedStoryId));
      } catch (err) {
        console.error("Error viewing story:", err);
      }
    };
    markViewed();
  }, [selectedStoryId, viewedIds]);

  // Auto progress
  useEffect(() => {
    if (!currentStory || isPaused) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNextStory();
          return 0;
        }
        return prev + (100 * 100) / (currentStory.duration || 10000);
      });
    }, 100);
    return () => clearInterval(interval);
  }, [currentStory, isPaused]);

  // Pause khi hover/ manual pause
  useEffect(() => {
    setIsPaused(!currentStory || !isHovered || isManualPaused);
  }, [currentStory, isHovered, isManualPaused]);

  const handleStoryClick = (userId: string, storyId: string) => {
    setSelectedUserId(userId);
    setSelectedStoryId(storyId);
    setProgress(0);
    setIsManualPaused(false);
    navigate(`/stories/${storyId}`);
  };

  const handleNextStory = () => {
    if (!currentUser || !currentStory) return;

    const storyIndex = currentUser.stories.findIndex(
      (st) => st._id === selectedStoryId
    );

    if (storyIndex < currentUser.stories.length - 1) {
      handleStoryClick(
        currentUser.user._id,
        currentUser.stories[storyIndex + 1]._id
      );
    } else {
      const userIndex = stories.findIndex((u) => u.user._id === selectedUserId);
      if (userIndex < stories.length - 1) {
        const nextUser = stories[userIndex + 1];
        handleStoryClick(nextUser.user._id, nextUser.stories[0]._id);
      }
    }
  };

  const handlePrevStory = () => {
    if (!currentUser || !currentStory) return;

    const storyIndex = currentUser.stories.findIndex(
      (st) => st._id === selectedStoryId
    );

    if (storyIndex > 0) {
      handleStoryClick(
        currentUser.user._id,
        currentUser.stories[storyIndex - 1]._id
      );
    } else {
      const userIndex = stories.findIndex((u) => u.user._id === selectedUserId);
      if (userIndex > 0) {
        const prevUser = stories[userIndex - 1];
        handleStoryClick(
          prevUser.user._id,
          prevUser.stories[prevUser.stories.length - 1]._id
        );
      }
    }
  };

  const handleReaction = (reaction: any) => {
    if (!currentStory) return;
    reactToStory(currentStory._id, reaction.type)
      .then(() => setSelectedReaction(reaction.icon))
      .catch((err) => console.error(err));
    setTimeout(() => setSelectedReaction(null), 1000);
  };

  const handleSendComment = () => {
    if (comment.trim()) setComment("");
  };

  const handleDeleteStory = async (storyId: string) => {
    const result = await Swal.fire({
      title: "Are you sure delete this story?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Delete",
      cancelButtonText: "Cancel",
    });
    if (result.isConfirmed) {
      const res = await deleteStory(storyId); // API xóa story
      if (res.success) {
        setStories((prev) =>
          prev
            .map((user) => ({
              ...user,
              stories: user.stories.filter((st) => st._id !== storyId),
            }))
            .filter((u) => u.stories.length > 0)
        );
        toast.success("Story deleted successfully");
        // Chuyển sang story tiếp theo
        const storyIndex = currentUser?.stories.findIndex(
          (st) => st._id === storyId
        );
        if (storyIndex < currentUser?.stories.length - 1) {
          handleStoryClick(
            currentUser?.user._id,
            currentUser?.stories[storyIndex + 1]._id
          );
        } else {
          const userIndex = stories.findIndex(
            (u) => u.user._id === selectedUserId
          );
          if (userIndex < stories.length - 1) {
            const nextUser = stories[userIndex + 1];
            handleStoryClick(nextUser.user._id, nextUser.stories[0]._id);
          }
        }
      } else {
        toast.error("Failed to delete story");
      }
    }
  };

  return {
    stories,
    myStories,
    currentUser,
    currentStory,
    isViewingOwnStory,
    totalStories,
    selectedUserId,
    selectedStoryId,
    progress,
    isPaused,
    isHovered,
    isManualPaused,
    isMuted,
    comment,
    selectedReaction,
    viewers,
    setSelectedUserId,
    setSelectedStoryId,
    setProgress,
    setIsPaused,
    setIsHovered,
    setIsManualPaused,
    setIsMuted,
    setComment,
    handleStoryClick,
    handleNextStory,
    handlePrevStory,
    handleReaction,
    handleSendComment,
    handleDeleteStory,
  };
};
