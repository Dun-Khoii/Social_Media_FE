import React, { useState } from "react";
import {
  Edit3,
  MapPin,
  Calendar,
  Link as LinkIcon,
  Camera,
  Settings,
  UserMinus,
  UserPlus,
  Send,
  MoreHorizontal,
} from "lucide-react";
import Avatar from "../Avatar";
import { updateAvatar, User } from "../../api";
import ProfileEditPopup from "../ProfileEditPopup";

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
    followers: number;
    following: number;
  };
  isOwnProfile: boolean;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  user,
  userInfo,
  isOwnProfile,
}) => {
  const [showEditPopup, setShowEditPopup] = useState(false);
  const isFollowing = false;

  const handleOpenEditPopup = () => {
    setShowEditPopup(true);
  };

  const handleCloseEditPopup = () => {
    setShowEditPopup(false);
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
  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        {/* Cover Photo with Blur Overlay */}
        <div className="relative h-48 md:h-64 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 overflow-hidden">
          {/* Blur overlay to reduce confusion */}
          <div className="absolute inset-0 bg-black/20 backdrop-blur-[1px]">
            {user?.cover_photo_url ? (
              <>
                <img
                  src={user?.cover_photo_url}
                  alt="Cover"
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
        <div className="relative px-4 sm:px-6 pb-6">
          {/* Avatar - Separated from background with better mobile spacing */}
          <div className="flex justify-center -mt-12 sm:-mt-16 mb-4">
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-full md:h-full bg-white dark:bg-gray-800 rounded-full p-1 shadow-xl border-4 border-white dark:border-gray-800">
                <Avatar
                  src={user?.avatar_url}
                  name={user?.fullName}
                  size="2xl"
                />
              </div>
              {isOwnProfile && (
                <button
                  onClick={handleAvatarUpload}
                  className="absolute bottom-0 right-0 p-1.5 sm:p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105"
                >
                  <Camera className="w-3 h-3 sm:w-4 sm:h-4" />
                </button>
              )}
            </div>
          </div>

          {/* User Info */}
          <div className="text-center mb-6">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <h1 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white font-poppins">
                {userInfo.name}
              </h1>
              <div className="w-5 h-5 sm:w-6 sm:h-6 bg-blue-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs">✓</span>
              </div>
            </div>
            {/* Reduced font size for username */}
            <p className="text-gray-600 dark:text-gray-300 mb-3 text-sm sm:text-base">
              {userInfo.email}
            </p>

            {/* Increased padding for bio description */}
            <div className="px-4 sm:px-8 mb-4">
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed max-w-md mx-auto">
                {userInfo.bio}
              </p>
            </div>

            {/* Location and Website */}
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400 mb-4">
              <div className="flex items-center space-x-1">
                <MapPin className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{userInfo.location}</span>
              </div>
              {/* <div className="flex items-center space-x-1">
                <LinkIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                <a
                  href={userInfo.website}
                  className="text-purple-500 hover:text-purple-600 transition-colors truncate max-w-32 sm:max-w-none"
                >
                  {userInfo.website}
                </a>
              </div> */}
              <div className="flex items-center space-x-1">
                <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{userInfo.joinDate}</span>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center space-x-6 sm:space-x-8 mb-6">
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {userInfo.posts}
              </div>
              <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                Posts
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {userInfo.followers.toLocaleString()}
              </div>
              <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                Followers
              </div>
            </div>
            <div className="text-center">
              <div className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
                {userInfo.following.toLocaleString()}
              </div>
              <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
                Following
              </div>
            </div>
          </div>

          {isOwnProfile ? (
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={handleOpenEditPopup}
                className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm sm:text-base"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
              <button className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2 text-sm sm:text-base">
                <Settings className="w-4 h-4" />
                <span>Settings</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => {}}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 ${
                  isFollowing
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
                }`}
              >
                {isFollowing ? (
                  <Send className="w-4 h-4" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>{isFollowing ? "Unfriend" : "Add Friend"}</span>
              </button>
              <button
                onClick={() => {}}
                className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 ${
                  isFollowing
                    ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                    : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg"
                }`}
              >
                {isFollowing ? (
                  <UserMinus className="w-4 h-4" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>{isFollowing ? "Unfollow" : "Follow"}</span>
              </button>
              <button
                onClick={() => {}}
                className="px-6 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center space-x-2"
              >
                <Send className="w-4 h-4" />
                <span>Message</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Popup */}
      {showEditPopup && (
        <ProfileEditPopup
          isOpen={showEditPopup}
          onClose={handleCloseEditPopup}
          user={user}
        />
      )}
    </>
  );
};

export default ProfileHeader;
