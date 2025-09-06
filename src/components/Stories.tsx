import React from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
// import DefaultAvatar from "./DefaultAvatar"; // Đã xoá

const Stories: React.FC = () => {
  const navigate = useNavigate();
  const stories = [
    {
      id: "add",
      user: "Thêm story",
      isAddStory: true,
    },
    {
      id: 1,
      user: "Anatoly Pro",
      image:
        "https://images.pexels.com/photos/1366919/pexels-photo-1366919.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 2,
      user: "Lolita Earns",
      image:
        "https://images.pexels.com/photos/1366957/pexels-photo-1366957.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 3,
      user: "Mike Chen",
      image:
        "https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1181686/pexels-photo-1181686.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 4,
      user: "Sarah Kim",
      image:
        "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 5,
      user: "David Lee",
      image:
        "https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 6,
      user: "David Lee",
      image:
        "https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 7,
      user: "David Lee",
      image:
        "https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 8,
      user: "David Lee",
      image:
        "https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 9,
      user: "David Lee",
      image:
        "https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
    {
      id: 10,
      user: "David Lee",
      image:
        "https://images.pexels.com/photos/1183986/pexels-photo-1183986.jpeg?auto=compress&cs=tinysrgb&w=300",
      avatar:
        "https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&fit=crop",
    },
  ];

  return (
    <div className="mb-4 sm:mb-[-17px]">
      <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 font-poppins">
        Stories
      </h3>
      <div className="flex space-x-2 sm:space-x-3 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
        {stories.map((story) => (
          <div key={story.id} className="flex-shrink-0 cursor-pointer group">
            {story.isAddStory ? (
              // Add Story Button
              <div
                className="relative w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 dark:bg-gray-700 rounded-2xl overflow-hidden border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-purple-500 dark:hover:border-purple-400 transition-all duration-200 group-hover:scale-105 cursor-pointer"
                onClick={() => navigate("/create-story")}
                title="Tạo story mới"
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
            ) : (
              // Regular Story
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden group-hover:scale-105 transition-transform duration-200">
                <img
                  src={story.image}
                  alt={`${story.user}'s story`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                <div className="absolute top-1 sm:top-2 left-1 sm:left-2">
                  <img
                    src={story.avatar}
                    alt={story.user}
                    className="w-4 h-4 sm:w-6 sm:h-6 rounded-full border-2 border-white object-cover"
                  />
                </div>
                <div className="absolute bottom-1 left-1 right-1">
                  <span className="text-white font-medium text-xs truncate block">
                    {story.user}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Stories;
