import { Plus } from "lucide-react";

const MyStories = ({ navigate }) => {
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
    </div>
  );
};
export default MyStories;
