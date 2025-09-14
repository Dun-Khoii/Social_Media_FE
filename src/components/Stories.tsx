import React, { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getStories } from "../api/story";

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
  const [stories, setStories] = useState<Story[]>([]);

  useEffect(() => {
    // Fetch stories from API
    const fetchStories = async () => {
      try {
        const response = await getStories();
        setStories(response || []);
      } catch (error) {
        console.error("Error fetching stories:", error);
      }
    };

    fetchStories();
  }, []);

  return (
    <div className="mb-4 sm:mb-[-17px]">
      <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 font-poppins">
        Stories
      </h3>
      <div className="flex space-x-2 sm:space-x-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
        <div
          className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 dark:bg-gray-700 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-purple-500 dark:hover:border-purple-400 transition-all duration-200 group-hover:scale-105 cursor-pointer"
          onClick={() => navigate("/create-story")}
          title="Create Story"
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-1 shadow-lg">
              <Plus className="w-3 h-3 sm:w-4 sm:h-4 text-white" />
            </div>
            <span className="text-xs text-gray-600 dark:text-gray-400 font-medium text-center px-1">
              More
            </span>
          </div>
        </div>
        {stories.map((story) => (
          <div
            key={story.id}
            className="flex-shrink-0 cursor-pointer group"
            onClick={() => navigate(`/stories/${story._id}`)}
          >
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden group-hover:scale-105 transition-transform duration-200">
              {story.backgroundColor && !story.imageUrl && !story.videoUrl && (
                <div
                  className="w-full h-full"
                  style={{
                    backgroundColor: story.backgroundColor,
                    color: story.textColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                ></div>
              )}
              {story.imageUrl && (
                <img
                  src={story.imageUrl}
                  alt={`${story.userId.fullName}'s story`}
                  className="w-full h-full object-cover"
                />
              )}
              {story.videoUrl && (
                <video
                  src={story.videoUrl}
                  className="w-full h-full object-cover"
                />
              )}
              {story.storyText && (
                <div className="absolute inset-0 flex items-center justify-center p-2">
                  <span
                    className="text-sm font-medium text-center"
                    style={{
                      color: story.textColor,
                      textShadow: "0 0 5px rgba(0,0,0,0.5)",
                    }}
                  >
                    {story.storyText}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute top-1 sm:top-2 left-1 sm:left-2">
                <img
                  src={story.userId.avatar_url}
                  alt={story.userId.fullName}
                  className="w-4 h-4 sm:w-6 sm:h-6 rounded-full border-2 border-white object-cover"
                />
              </div>
              <div className="absolute bottom-1 left-1 right-1">
                <span className="text-white font-medium text-xs truncate block">
                  {story.userId.fullName}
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
