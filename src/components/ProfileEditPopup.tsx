import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useUserSettings } from "../hooks/useUserSettings";
import { User } from "../api/types";
import { X, Save, Camera } from "lucide-react";
import Avatar from "./Avatar";
import CustomSelect from "./Ads/CustomSelect/CustomSelect";
import { VIETNAM_PROVINCES } from "../constants/vietnamProvinces";

interface ProfileEditPopupProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
}

const ProfileEditPopup: React.FC<ProfileEditPopupProps> = ({
  isOpen,
  onClose,
  user,
}) => {
  // Form state
  const [fullName, setFullName] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [location, setLocation] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [coverPhotoFile, setCoverPhotoFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Get user settings and auth context
  const { settings, updateSetting, loadSettings } = useUserSettings();
  const {
    updateAvatar,
    updateProfile: updateUserProfile,
    updateCoverPhoto,
  } = useAuth();

  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setBio(user.bio || "");
      setPhone(user.phone || "");

      // Get location from settings if available
      const locationSetting = settings.find(
        (s) => s.key === "profile.location"
      );
      setLocation(locationSetting?.value || "");
    }
  }, [user, settings]);

  const locationOptions = [
    ...VIETNAM_PROVINCES.map((province) => ({
      value: province,
      label: province,
    })),
  ];

  // Handle file selection for avatar
  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarFile(file);
      const previewUrl = URL.createObjectURL(file);
      setAvatarPreview(previewUrl);
    }
  };

  // Handle file selection for cover photo
  const handleCoverPhotoChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (file) {
      setCoverPhotoFile(file);
      const previewUrl = URL.createObjectURL(file);
      setCoverPreview(previewUrl);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      setLoading(true);

      // Update basic profile information
      const profileData = {
        fullName,
        bio,
        phone,
      };

      await updateUserProfile(profileData);

      // Update location setting
      if (location) {
        await updateSetting("profile.location", location, "public");
      }

      // Upload avatar if changed
      if (avatarFile) {
        await updateAvatar({ file: avatarFile });
      }

      // Upload cover photo if changed
      if (coverPhotoFile) {
        await updateCoverPhoto({ file: coverPhotoFile });
      }

      // Reload settings after updates
      await loadSettings();

      // Close the popup
      onClose();
    } catch (error) {
      console.error("Lỗi khi cập nhật hồ sơ:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 m-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Edit Profile
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Cover Photo */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Background Image
            </label>
            <div className="relative h-40 bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden">
              {(coverPreview || user?.cover_photo_url) && (
                <img
                  src={coverPreview || user?.cover_photo_url}
                  alt="Cover preview"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute bottom-2 right-2">
                <label className="flex items-center justify-center w-10 h-10 rounded-full bg-purple-500 hover:bg-purple-600 text-white cursor-pointer">
                  <Camera size={18} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleCoverPhotoChange}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Avatar */}
          <div className="mb-6 flex items-center justify-center">
            <div className="relative">
              <div className="w-32 h-32 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700">
                <Avatar
                  src={avatarPreview || user?.avatar_url}
                  name={user?.fullName}
                  size="2xl"
                />
              </div>
              <div className="absolute bottom-0 right-0">
                <label className="flex items-center justify-center w-6 h-6 rounded-full bg-purple-500 hover:bg-purple-600 text-white cursor-pointer">
                  <Camera size={12} />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarChange}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Full Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter your full name"
            />
          </div>

          {/* Bio */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Bio
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
              placeholder="Write a few lines about yourself"
            />
          </div>

          {/* Phone */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 dark:bg-gray-700 dark:text-white"
              placeholder="Enter your phone number"
            />
          </div>

          {/* Location */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Location
            </label>
            <CustomSelect
              options={locationOptions}
              value={location}
              onChange={(selectedLocations) => {
                setLocation(selectedLocations);
              }}
              placeholder="Select your location"
              searchable
            />
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg hover:shadow-lg flex items-center"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Saving...
                </span>
              ) : (
                <span className="flex items-center">
                  <Save size={16} className="mr-2" />
                  Save Changes
                </span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileEditPopup;
