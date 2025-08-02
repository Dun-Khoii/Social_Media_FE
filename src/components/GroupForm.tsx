import React from "react";
import { Upload, Camera, Save, X, Globe, Lock, Users } from "lucide-react";
import DefaultAvatar from "./DefaultAvatar";


interface GroupFormProps {
  onSubmit: (groupData: any) => void;
  onCancel: () => void;
}

const GroupForm: React.FC<GroupFormProps> = ({ onSubmit, onCancel }) => {
  // State cho các trường form
  // TODO: Khi merge BE, thay thế useState bằng dữ liệu từ BE hoặc formik/react-hook-form nếu cần
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [isPrivate, setIsPrivate] = React.useState(false);
  const [rules, setRules] = React.useState("");
  // TODO: Khi merge BE, xử lý upload avatar tại đây

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Khi merge BE, gửi dữ liệu lên server tại đây
    // Ví dụ: gọi API tạo nhóm với dữ liệu từ các trường bên dưới
    const groupData = {
      name,
      description,
      isPrivate,
      rules,
      // avatar: ...
    };
    onSubmit(groupData); // TODO: Khi merge BE, có thể thay đổi logic này để gọi API
  };

  return (
    // UI form tạo nhóm
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins">
          Create New Group
        </h2>
        <button
          onClick={onCancel}
          className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar nhóm */}
        {/* TODO: Khi merge BE, xử lý upload avatar tại đây */}
        <div className="text-center">
          <div className="relative inline-block">
            <div className="w-24 h-24 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center">
              <DefaultAvatar name="New Group" size="lg" />
            </div>
            <button
              type="button"
              className="absolute bottom-0 right-0 p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:shadow-lg transition-all duration-200 hover:scale-105"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Click to upload group avatar
          </p>
        </div>

        {/* Tên nhóm - bắt buộc */}
        {/* TODO: Khi merge BE, validate dữ liệu tại đây nếu cần */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Group Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter group name"
            className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            required
          />
        </div>

        {/* Mô tả nhóm */}
        {/* TODO: Khi merge BE, validate dữ liệu tại đây nếu cần */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Group Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What is this group about..."
            rows={4}
            className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
          />
        </div>

        {/* Quyền riêng tư nhóm */}
        {/* TODO: Khi merge BE, lấy danh sách quyền riêng tư từ BE nếu cần */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Privacy
          </label>
          <div className="space-y-3">
            <div
              onClick={() => setIsPrivate(false)}
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                !isPrivate
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                  : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    Public Group
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Anyone can find and join this group
                  </p>
                </div>
              </div>
            </div>
            <div
              onClick={() => setIsPrivate(true)}
              className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                isPrivate
                  ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                  : "border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Lock className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 dark:text-white">
                    Private Group
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Only invited members can join
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Nội quy nhóm (tùy chọn) */}
        {/* TODO: Khi merge BE, validate dữ liệu tại đây nếu cần */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Group Rules (optional)
          </label>
          <textarea
            value={rules}
            onChange={(e) => setRules(e.target.value)}
            placeholder="Add rules for the group..."
            rows={3}
            className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
          />
        </div>

        {/* Nút submit/cancel */}
        {/* TODO: Khi merge BE, xử lý loading, error, và response tại đây */}
        <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Create Group</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default GroupForm;
