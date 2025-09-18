import { useEffect, useState } from "react";
import { getStories } from "../api/story";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";

export const useStory = () => {
  const [stories, setStories] = useState<any[]>([]);
  const { user } = useAuth();
  const { storyId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStories = async () => {
      try {
        const response = await getStories();
        let fetchedStories = response.data || [];

        if (storyId) {
          const foundIndex = fetchedStories.findIndex((u) =>
            u.stories.some((st: any) => st._id === storyId)
          );
          if (foundIndex > -1) {
            const foundUser = fetchedStories[foundIndex];
            // Đưa user có storyId lên đầu
            fetchedStories = [
              foundUser,
              ...fetchedStories.filter((_, i) => i !== foundIndex),
            ];
          }
        }

        setStories(fetchedStories);
      } catch (error) {
        console.error("Error fetching stories:", error);
      }
    };

    fetchStories();
  }, []);

  useEffect(() => {
    if (!storyId || stories.length === 0) return;
    const foundUser = stories.find((u) =>
      u.stories.some((st) => st._id === storyId)
    );
    if (foundUser) {
      setSelectedUserId(foundUser.user._id);
      setSelectedStoryId(storyId);
    }
  }, [storyId, stories]);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(null);

  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isManualPaused, setIsManualPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showReactions, setShowReactions] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [comment, setComment] = useState("");
  const [selectedReaction, setSelectedReaction] = useState<string | null>(null);

  const currentUser = stories.find((s) => s.user._id === selectedUserId);
  const currentStory = currentUser?.stories.find(
    (st) => st._id === selectedStoryId
  );
  const totalStories = currentUser?.stories.length || 0;
  const isViewingOwnStory = currentUser?.user._id === user?._id;

  const [viewers, setViewers] = useState<any[]>([]);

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
      const nextId = currentUser.stories[storyIndex + 1]._id;
      setSelectedStoryId(nextId);
      setProgress(0);
      navigate(`/stories/${nextId}`);
    } else {
      const userIndex = stories.findIndex((u) => u.user._id === selectedUserId);
      if (userIndex < stories.length - 1) {
        const nextUser = stories[userIndex + 1];
        const nextId = nextUser.stories[0]._id;
        setSelectedUserId(nextUser.user._id);
        setSelectedStoryId(nextId);
        setProgress(0);
        navigate(`/stories/${nextId}`);
      }
    }
  };

  const handlePrevStory = () => {
    if (!currentUser || !currentStory) return;
    const storyIndex = currentUser.stories.findIndex(
      (st) => st._id === selectedStoryId
    );

    if (storyIndex > 0) {
      const prevId = currentUser.stories[storyIndex - 1]._id;
      setSelectedStoryId(prevId);
      setProgress(0);
      navigate(`/stories/${prevId}`);
    } else {
      const userIndex = stories.findIndex((u) => u.user._id === selectedUserId);
      if (userIndex > 0) {
        const prevUser = stories[userIndex - 1];
        const prevId = prevUser.stories[prevUser.stories.length - 1]._id;
        setSelectedUserId(prevUser.user._id);
        setSelectedStoryId(prevId);
        setProgress(0);
        navigate(`/stories/${prevId}`);
      }
    }
  };

  useEffect(() => {
    if (stories.length > 0 && !storyId && !selectedStoryId) {
      const firstUser = stories[0];
      const firstStoryId = firstUser.stories[0]._id;
      setSelectedUserId(firstUser.user._id);
      setSelectedStoryId(firstStoryId);
      navigate(`/stories/${firstStoryId}`);
    }
  }, [stories]);

  const handleReaction = (emoji: string) => {
    setSelectedReaction(emoji);
    setTimeout(() => setSelectedReaction(null), 1000);
  };

  const handleSendComment = () => {
    if (comment.trim()) {
      setComment("");
    }
  };

  const handleDeleteStory = (storyId: number) => {
    console.log("Delete story:", storyId);
  };

  // Auto progress for stories
  useEffect(() => {
    if (!currentStory || isPaused) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNextStory();
          return 0;
        }
        return prev + (100 * 100) / (currentStory.duration || 10000); // duration = ms
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentStory, isPaused]);

  // Initialize with first story
  useEffect(() => {
    if (stories.length > 0 && !selectedUserId && !selectedStoryId) {
      const firstUser = stories[0];
      setSelectedUserId(firstUser.user._id);
      setSelectedStoryId(firstUser.stories[0]._id);
    }
  }, [stories]);

  useEffect(() => {
    // chỉ chạy khi đang hover và không bấm nút pause
    if (!currentStory || !isHovered || isManualPaused) {
      setIsPaused(true);
      return;
    }
    setIsPaused(false);
  }, [currentStory, isHovered, isManualPaused]);

  return {
    stories,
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
    showReactions,
    showAnalytics,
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
    setShowReactions,
    setShowAnalytics,
    setComment,
    handleStoryClick,
    handleNextStory,
    handlePrevStory,
    handleReaction,
    handleSendComment,
    handleDeleteStory,
  };
};
