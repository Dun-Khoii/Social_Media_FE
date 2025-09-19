import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { formatDate } from "../../../utils/ConvertDate";

const MyStories = ({ myStories, selectedUserId, handleStoryClick }: any) => {
  const navigate = useNavigate();
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-purple-600">My Stories</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/create-story")}
            className="p-2 bg-purple-500 hover:bg-purple-600 rounded-full"
            title="Tạo story mới"
          >
            <Plus className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>
      <div className="flex flex-col gap-4 mt-2 pb-4 relative">
        {myStories.map((story, index) => (
          <div
            key={story.user._id}
            className={`relative h-24 bg-gradient-to-r from-purple-100/60 to-pink-100/60 dark:from-purple-900/40 dark:to-pink-900/40 rounded-2xl overflow-hidden flex items-center group cursor-pointer hover:scale-[1.03] hover:shadow-xl transition-all duration-200 border-2 mx-1 ${
              selectedUserId === story.user._id
                ? "border-purple-500"
                : "border-purple-200 dark:border-purple-800"
            }`}
            title={story.user.fullName}
            onClick={() => {
              handleStoryClick(story.user._id, story.stories[0]?._id);
            }}
          >
            <div className="flex items-center px-4 flex-1 min-w-0">
              <div className="rounded-full border-2 border-[#a83279]">
                <img
                  src={story.user.avatar_url}
                  alt={story.user.fullName}
                  loading="lazy"
                  className="w-12 h-12 rounded-full border-2 border-white dark:border-purple-400 object-cover shadow-md flex-shrink-0 m-[0.1rem]"
                />
              </div>
              <div className="flex-1 min-w-0 ml-4">
                <span className="text-lg font-semibold text-gray-900 dark:text-gray-100 truncate block">
                  {story.user.fullName}
                </span>
                <p className="text-xs text-gray-600 dark:text-gray-400 truncate">
                  {story.stories.length} new stories •{" "}
                  {formatDate(story.stories[0]?.createdAt)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
export default MyStories;
