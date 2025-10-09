import React, { useEffect, useState, useRef } from "react";
import {
  Edit3,
  MapPin,
  Calendar,
  Camera,
  Settings,
  UserMinus,
  UserPlus,
  Send,
  Check,
  UserCheck,
} from "lucide-react";
import {
  sendFriendRequest,
  cancelFriendRequest,
  withdrawFriendRequest,
  respondFriendRequest,
  getFriendshipStatus,
} from "../../api/friends";
import Avatar from "../Avatar";
import { updateAvatar, User } from "../../api";
import ProfileEditPopup from "../ProfileEditPopup";
import { useApp } from "../../contexts/AppContext";

interface ProfileHeaderProps {
  user: User | null;
  userInfo: {
    name: string;
    email: string;
    username: string;
    bio: string;
    location: string;
    website: string;
    joinDate: string;
    posts: number;
    countFriends: number;
  };
  isOwnProfile: boolean;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  user,
  userInfo,
  isOwnProfile,
}) => {
  const { showSettingsPopup, setShowSettingsPopup, setShowEditPopup } =
    useApp();
  const [friendStatus, setFriendStatus] = useState<string>("none");
  const [friendshipId, setFriendshipId] = useState<string | null>(null);
  const [showRespondDropdown, setShowRespondDropdown] = useState(false);
  const respondDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || isOwnProfile) return;

    const fetchStatus = async () => {
      try {
        const res = await getFriendshipStatus(user._id);
        setFriendStatus(res.data.status);
        setFriendshipId(res.data.friendshipId || null);
      } catch (err) {
        console.error("Error fetching friendship status:", err);
      }
    };

    fetchStatus();
  }, [user, isOwnProfile]);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        respondDropdownRef.current &&
        !respondDropdownRef.current.contains(event.target as Node)
      ) {
        setShowRespondDropdown(false);
      }
    }
    if (showRespondDropdown) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showRespondDropdown]);

  const handleOpenEditPopup = () => {
    setShowEditPopup(true);
  };

  const handleAvatarUpload = () => {
    // Tạo một input ẩn để chọn file
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (file) {
        try {
          // Xử lý upload avatar
          const response = await updateAvatar({ file });

          // Reload trang sau khi upload thành công
          if (response.status === 200) {
            window.location.reload();
          }
        } catch (error) {
          console.error("Lỗi khi tải lên ảnh đại diện:", error);
        }
      }
    };
    fileInput.click();
  };

  const handleCoverPhotoUpload = () => {
    // Tạo một input ẩn để chọn file
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.onchange = async (e: any) => {
      const file = e.target.files[0];
      if (file) {
        try {
          // Xử lý upload cover photo
          const { updateCoverPhoto } = await import("../../api");
          const response = await updateCoverPhoto({ file });

          // Reload trang sau khi upload thành công
          if (response.status === 200) {
            window.location.reload();
          }
        } catch (error) {
          console.error("Lỗi khi tải lên ảnh bìa:", error);
        }
      }
    };
    fileInput.click();
  };

  // Gửi lời mời kết bạn
  const handleSendFriendRequest = async () => {
    if (!user) return;
    try {
      await sendFriendRequest({ user_id: user._id });
      setFriendStatus("pending_sent");
    } catch (error) {
      console.error("Error sending friend request:", error);
    }
  };

  // Hủy kết bạn
  const handleCancelFriendRequest = async () => {
    if (!user) return;
    try {
      await cancelFriendRequest({ user_id: user._id });
      setFriendStatus("none");
    } catch (error) {
      console.error("Error canceling friend request:", error);
    }
  };

  // Rút lại lời mời đã gửi
  const handleWithdrawFriendRequest = async () => {
    try {
      if (!user) return;
      await withdrawFriendRequest(user._id);
      setFriendStatus("none");
    } catch (err) {
      console.error("Error withdrawing friend request:", err);
    }
  };

  const handleRespondFriendRequest = async (action: "accept" | "decline") => {
    if (!user) return;
    try {
      await respondFriendRequest(user._id, { action });
      const res = await getFriendshipStatus(user._id);
      setFriendStatus(res.data.status);
      setFriendshipId(res.data.friendshipId || null);
    } catch (error) {
      console.error("Error responding to friend request:", error);
    }
  };
  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Cover Photo with Blur Overlay */}
        <div className="relative h-72 md:h-96 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 overflow-hidden">
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]">
            {user?.cover_photo_url ? (
              <>
                <img
                  src={user?.cover_photo_url}
                  alt="Cover"
                  loading="lazy"
                  className="w-full h-full object-cover absolute inset-0"
                />
                <button
                  onClick={handleCoverPhotoUpload}
                  className="absolute top-4 right-4 p-2 bg-black/20 text-white rounded-lg hover:bg-black/40 transition-colors"
                >
                  <Camera className="w-5 h-5" />
                </button>
              </>
            ) : (
              <div className="absolute inset-0">
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                  <div className="w-32 h-32 md:w-40 md:h-40 border-4 border-white/30 rounded-full opacity-80 animate-pulse"></div>
                  <div className="absolute inset-2 w-28 h-28 md:w-36 md:h-36 border-4 border-white/20 rounded-full opacity-60 animate-pulse delay-300"></div>
                </div>
                <div className="absolute top-4 right-4 w-2 h-2 bg-white/40 rounded-full animate-pulse"></div>
                <div className="absolute bottom-4 left-4 w-2 h-2 bg-white/40 rounded-full animate-pulse delay-1000"></div>
                <button
                  onClick={handleCoverPhotoUpload}
                  className="absolute top-4 right-4 p-2 bg-black/20 text-white rounded-lg hover:bg-black/40 transition-colors"
                >
                  <Camera className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Profile Info */}
        <div className="relative p-4 px-4 sm:px-16" style={{ minHeight: 250 }}>
          {/* Info Row: Avatar, Name, Email, Info khác bên trái - Nút bên phải */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 -mt-16">
            {/* Left: Avatar + Name + Email + Info khác */}
            <div className="flex flex-col items-start md:col-span-3">
              <div className="relative" style={{ minHeight: 112 }}>
                <div className="w-32 h-32 bg-white dark:bg-gray-800 rounded-full p-0 shadow-xl border-2 border-white dark:border-gray-800 overflow-hidden">
                  <Avatar
                    src={user?.avatar_url}
                    name={user?.fullName}
                    size="2xl"
                  />
                </div>
                {isOwnProfile && (
                  <button
                    onClick={handleAvatarUpload}
                    className="absolute bottom-2 right-2 p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                  >
                    <Camera className="w-4 h-4" />
                  </button>
                )}
              </div>
              <div className="mt-3">
                <div className="flex items-center space-x-2 mb-1">
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins">
                    {userInfo.name}
                  </h1>
                  {/* <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div> */}
                </div>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {userInfo.email}
                </p>
                <p className="mt-3 text-gray-700 dark:text-gray-300 leading-relaxed mb-2 break-words max-w-[380px]">
                  {userInfo.bio}
                </p>
              </div>
              {/* Info row: vị trí & thời gian */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-2">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{userInfo.location}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Calendar className="w-4 h-4" />
                  <span>{userInfo.joinDate}</span>
                </div>
              </div>
              {/* Stats */}
              <div className="flex items-center gap-8 mb-2 mt-4 -ml-3">
                <div className="text-center">
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {userInfo.posts}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Posts
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-xl font-bold text-gray-900 dark:text-white">
                    {userInfo.countFriends.toLocaleString()}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    Friends
                  </div>
                </div>
              </div>
            </div>

            {/* Right: chỉ chứa các nút */}
            <div className="flex flex-row items-end gap-3 justify-end col-span-2">
              {!isOwnProfile && (
                <>
                  {friendStatus === "none" && (
                    <button
                      onClick={handleSendFriendRequest}
                      className="w-full md:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2.5 rounded-xl font-medium hover:scale-105 transition flex items-center gap-2"
                    >
                      <UserPlus className="w-4 h-4" /> Add Friend
                    </button>
                  )}

                  {friendStatus === "pending_sent" && (
                    <button
                      onClick={handleWithdrawFriendRequest}
                      className="w-full md:w-auto bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-6 py-2.5 rounded-xl font-medium hover:scale-105 transition flex items-center gap-2"
                    >
                      <UserMinus className="w-4 h-4" /> Cancel Request
                    </button>
                  )}

                  {friendStatus === "pending_received" && (
                    <div
                      className="relative w-full md:w-auto"
                      ref={respondDropdownRef}
                    >
                      <button
                        onClick={() => setShowRespondDropdown((prev) => !prev)}
                        className="w-full md:w-auto bg-purple-800 text-white px-6 py-2.5 rounded-xl font-medium hover:scale-105 transition flex items-center gap-2"
                      >
                        <UserCheck className="w-5 h-5" /> Respond
                      </button>
                      {showRespondDropdown && (
                        <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-xl shadow-lg border z-10">
                          <button
                            onClick={() => {
                              handleRespondFriendRequest("accept");
                              setShowRespondDropdown(false);
                            }}
                            className="w-full flex items-center px-4 py-3 text-green-600 hover:bg-green-50 dark:hover:bg-green-900 rounded-t-xl"
                          >
                            <Check className="w-4 h-4" /> Confirm
                          </button>
                          <button
                            onClick={() => {
                              handleRespondFriendRequest("decline");
                              setShowRespondDropdown(false);
                            }}
                            className="w-full flex items-center px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900 rounded-b-xl"
                          >
                            <UserMinus className="w-4 h-4" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {friendStatus === "friends" && (
                    <button
                      onClick={handleCancelFriendRequest}
                      className="w-full md:w-auto bg-gray-300 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-6 py-2.5 rounded-xl font-medium hover:scale-105 transition flex items-center gap-2"
                    >
                      <UserMinus className="w-4 h-4" /> Unfriend
                    </button>
                  )}

                  <button
                    onClick={() => {}}
                    className="w-full md:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-2.5 rounded-xl font-medium hover:scale-105 transition flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" /> Message
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileHeader;
