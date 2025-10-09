import React, { useEffect } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStory } from "../hooks/useStory";
import { getStories } from "../api/story";
import { useAuth } from "../contexts/AuthContext";

interface Story {
  _id: string;
  userId: {
    _id: string;
    fullName: string;
    avatar_url: string;
  };
  imageUrl: string | null;
  videoUrl: string | null;
  storyText: string;
  backgroundColor: string;
  textColor: string;
  privacy: "private" | "friends" | "public";
  createdAt: string;
  updatedAt: string;
}

const Stories: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stories, setStories] = React.useState<any[]>([]);
  useEffect(() => {
    // Fetch stories from API
    const fetchStories = async () => {
      try {
        const response = await getStories();
        setStories(response.data || []);
      } catch (error) {
        console.error("Error fetching stories:", error);
      }
    };

    fetchStories();
  }, []);

  return (
    <div>
      <div className="flex space-x-2 sm:space-x-3 overflow-x-auto py-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
        <div
          className="relative w-20 h-32 sm:w-28 sm:h-40 bg-gray-100 dark:bg-gray-700 
             rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 
             hover:border-purple-500 dark:hover:border-purple-400 
             transition-transform duration-200 cursor-pointer"
          onClick={() => navigate("/create-story")}
          title="Create Story"
        >
          {/* Background Avatar (blurred/opacity) */}
          <img
            src={user?.avatar_url}
            alt="Your avatar"
            className="absolute inset-0 w-full h-full object-cover opacity-30"
            loading="lazy"
          />

          {/* Overlay content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-2">
            {/* Plus Icon */}
            <div
              className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r from-purple-500 to-pink-500 
                    rounded-full flex items-center justify-center mb-2 shadow-md"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
            </div>

            {/* Label */}
            <span
              className="text-xs sm:text-sm text-gray-700 dark:text-gray-300 
                     font-medium text-center leading-tight"
            >
              Create Story
            </span>
          </div>
        </div>

        {stories.length > 0 &&
          stories.map((story) => (
            <div
              key={story.stories[0]._id}
              className="flex-shrink-0 cursor-pointer group"
              onClick={() => navigate(`/stories/${story.stories[0]._id}`)}
            >
              <div className="relative w-20 h-32 sm:w-28 sm:h-40 rounded-2xl overflow-hidden group-hover:scale-105 transition-transform duration-200">
                {story.stories[0].backgroundColor &&
                  !story.stories[0].imageUrl &&
                  !story.stories[0].videoUrl && (
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundColor: story.stories[0].backgroundColor,
                        color: story.stories[0].textColor,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    ></div>
                  )}
                {story.stories[0].imageUrl && (
                  <img
                    src={story.stories[0].imageUrl}
                    alt={`${story.stories[0].userId.fullName}'s story`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                )}
                {story.stories[0].videoUrl && (
                  <video
                    src={story.stories[0].videoUrl}
                    className="w-full h-full object-cover"
                  />
                )}
                {story.stories[0].storyText && (
                  <div className="absolute inset-0 flex items-center justify-center p-2">
                    <span
                      className="text-sm font-medium text-center"
                      style={{
                        color: story.stories[0].textColor,
                        textShadow: "0 0 5px rgba(0,0,0,0.5)",
                      }}
                    >
                      {story.stories[0].storyText}
                    </span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute top-1 sm:top-2 left-1 sm:left-2">
                  <img
                    src={story.user.avatar_url}
                    alt={story.user.fullName}
                    loading="lazy"
                    className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border-2 border-white object-cover"
                  />
                </div>
                <div className="absolute bottom-2 left-2 right-2">
                  <span className="text-white font-medium text-xs truncate block">
                    {story.user.fullName}
                  </span>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
};

export default Stories;
