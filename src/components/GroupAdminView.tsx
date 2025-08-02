import React from "react";
import {
  ArrowLeft,
  Users,
  UserPlus,
  Settings,
  Crown,
  Shield,
  MoreHorizontal,
  Check,
  X,
  UserMinus,
  Edit3,
  Trash2,
  MessageCircle,
  Heart,
  Share2,
  Eye,
} from "lucide-react";
import JoinRequestList from "./JoinRequestList";
import AdminPostList from "./AdminPostList";
import ReportedPostList from "./ReportedPostList";
import MemberList from "./MemberList";
interface GroupAdminViewProps {
  group: {
    id: number;
    name: string;
    description: string;
    members: number;
    posts: number;
    coverImage: string;
  };
  onBack: () => void;
}

type TabId = "members" | "requests" | "posts" | "settings" | "reported";

const GroupAdminView: React.FC<GroupAdminViewProps> = ({ group, onBack }) => {
  // TODO: Khi merge BE, có thể lấy tab mặc định từ BE hoặc lưu vào localStorage
  const [activeTab, setActiveTab] = React.useState<TabId>("members");

  const tabs: {
    id: TabId;
    label: string;
    icon: React.ElementType;
    count: number | null;
  }[] = [
    // TODO: Khi merge BE, truyền số lượng members, requests, posts từ BE
    { id: "members", label: "Members", icon: Users, count: 15 },
    { id: "requests", label: "Join Requests", icon: UserPlus, count: 3 },
    { id: "posts", label: "Posts", icon: MessageCircle, count: 42 },
    { id: "settings", label: "Settings", icon: Settings, count: null },
    { id: "reported", label: "Reported", icon: Shield, count: null },

  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "requests":
        // TODO: Khi merge BE, truyền danh sách requests từ BE vào JoinRequestList
        return <JoinRequestList />;
      case "posts":
        // TODO: Khi merge BE, truyền danh sách posts từ BE vào AdminPostList
        return <AdminPostList />;
      case "settings":
        // TODO: Khi merge BE, truyền dữ liệu group từ BE, xử lý cập nhật thông tin nhóm
        return (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Group Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Group Name
                </label>
                {/* TODO: Khi merge BE, xử lý cập nhật tên nhóm, validate và gửi lên BE */}
                <input
                  type="text"
                  value={group.name}
                  className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                  readOnly
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Description
                </label>
                {/* TODO: Khi merge BE, xử lý cập nhật mô tả nhóm, validate và gửi lên BE */}
                <textarea
                  value={group.description}
                  rows={3}
                  className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                  readOnly
                />
              </div>
              {/* TODO: Khi merge BE, xử lý nút lưu thay đổi, gửi dữ liệu lên BE */}
              <button className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105" disabled>
                Save Changes
              </button>
            </div>
          </div>
        );
      case "reported":
        // TODO: Khi merge BE, truyền danh sách reported posts từ BE vào ReportedPostList
        return <ReportedPostList />;
      default:
        // TODO: Khi merge BE, truyền danh sách members từ BE vào MemberList
        return <MemberList />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header - TODO: Khi merge BE, truyền dữ liệu group từ BE vào đây */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="relative h-32">
          <img
            src={group.coverImage}
            alt={group.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
          <div className="absolute bottom-3 left-3 text-white">
            <h2 className="text-xl font-bold">{group.name}</h2>
            <p className="text-sm text-white/80">
              {group.members} members • {group.posts} posts
            </p>
          </div>
          <button
            onClick={onBack}
            className="absolute top-3 left-3 p-2 bg-black/20 text-white rounded-lg hover:bg-black/40 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Crown className="w-5 h-5 text-yellow-500" />
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                Admin Panel
              </span>
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Manage your group
            </div>
          </div>
        </div>
      </div>

      {/* Tabs - TODO: Khi merge BE, truyền dữ liệu tab và số lượng từ BE nếu cần */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex space-x-1 p-2 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 whitespace-nowrap ${
                activeTab === tab.id
                  ? "bg-gradient-to-r from-[#e05a57] to-[#c078af] text-white shadow-lg"
                  : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="text-sm">{tab.label}</span>
              {tab.count && (
                <span
                  className={`px-2 py-1 rounded-full text-xs ${
                    activeTab === tab.id
                      ? "bg-white/20"
                      : "bg-gray-200 dark:bg-gray-600"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="p-6">{renderTabContent()}</div>
      </div>
    </div>
  );
};

export default GroupAdminView;
