import React, { useState, useEffect } from "react";
import { Dialog, Tab } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  User,
  Shield,
  Bell,
  Palette,
  Save,
  Eye,
  EyeOff,
  Moon,
  Sun,
  Globe,
  Lock,
  Users,
  Mail,
  Phone,
  Camera,
  AlertCircle,
  CheckCircle,
} from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";
import Avatar from "./Avatar";
import { useAuth } from "../contexts/AuthContext";
import { useUserSettings } from "../hooks/useUserSettings";
import { convertBESettingsToFE } from "../api";

interface SettingsPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const SettingsPopup: React.FC<SettingsPopupProps> = ({ isOpen, onClose }) => {
  const { isDark, toggleTheme } = useTheme();
  const {
    user,
    updateProfile,
    updateAvatar,
  } = useAuth();
  
  // Sử dụng hook useUserSettings
  const { 
    settings, 
    loadSettings,
    updateSetting,
    getSettingValue
  } = useUserSettings();

  const [activeTab, setActiveTab] = useState(0);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  };

  const tabs = [
    { name: "Account", icon: User },
    { name: "Security", icon: Shield },
    { name: "Privacy", icon: Lock },
    { name: "Notifications", icon: Bell },
    { name: "Interface", icon: Palette },
  ];

  const [accountData, setAccountData] = useState({
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
    fullName: user?.fullName || "",
    avatar_url: user?.avatar_url || "",
    bio: user?.bio || "",
    location: getSettingValue("profile.location") || "",
  });

  const [securityData, setSecurityData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: false,
  });

  // Notification settings - phù hợp với BE keys
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    messageNotifications: true,
    groupNotifications: true,
  });

  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: "public" as "public" | "private" | "friends",
    messagePrivacy: "friends" as "public" | "friends" | "none",
    onlineStatus: true,
    readReceipts: true,
  });

  // Load user settings when component mounts
  useEffect(() => {
    if (isOpen && user?._id) {
      loadSettings();
    }
  }, [isOpen, user, loadSettings]);

  // Update account data when user changes
  useEffect(() => {
    if (user) {
      setAccountData({
        username: user.username || "",
        email: user.email || "",
        phone: user.phone || "",
        fullName: user.fullName || "",
        avatar_url: user.avatar_url || "",
        bio: user.bio || "",
        location: getSettingValue("profile.location") || "",
      });
    }
  }, [user, settings, getSettingValue]);

  const handleAvatarChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      await updateAvatar({ file });
      showMessage("success", "Avatar updated successfully!");
    } catch (error) {
      console.error("Error updating avatar:", error);
      showMessage("error", "Failed to update avatar. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotifications = async () => {
    setLoading(true);
    try {
      // Cập nhật thông báo qua email
      await updateSetting(
        'notifications.email',
        notificationSettings.emailNotifications.toString(),
        'private'
      );
      
      // Cập nhật thông báo đẩy
      await updateSetting(
        'notifications.push',
        notificationSettings.pushNotifications.toString(),
        'private'
      );
      
      // Cập nhật thông báo nhóm
      await updateSetting(
        'notifications.group',
        notificationSettings.groupNotifications.toString(),
        'private'
      );
      
      // Cập nhật thông báo tin nhắn
      await updateSetting(
        'notifications.message',
        notificationSettings.messageNotifications.toString(),
        'private'
      );
      
      showMessage("success", "Notification settings updated!");
    } catch (error) {
      console.error("Error updating notifications:", error);
      showMessage("error", "Failed to update notification settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAccount = async () => {
    setLoading(true);
    try {
      // Update profile with basic account data
      const profileData = {
        userId: user!._id,
        username: accountData.username,
        email: accountData.email,
        phone: accountData.phone,
        fullName: accountData.fullName,
        bio: accountData.bio,
      };
      
      await updateProfile(profileData);
      
      // Update location using settings API
      await updateSetting(
        'profile.location',
        accountData.location,
        'friends'
      );
      
      showMessage("success", "Account information updated successfully!");
    } catch (error) {
      console.error("Error updating account:", error);
      showMessage("error", "Failed to update account information.");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePrivacy = async () => {
    setLoading(true);
    try {
      // Convert privacy settings to BE format
      const privacySettingsForBE = [
        {
          key: "profile.friend",
          value: privacySettings.profileVisibility,
          privacy_level: privacySettings.profileVisibility,
        },
      ];

      // Update privacy settings using updateSetting
      const promises = privacySettingsForBE.map((setting) =>
        updateSetting(setting.key, setting.value, setting.privacy_level)
      );

      await Promise.all(promises);
      showMessage("success", "Privacy settings updated!");
    } catch (error) {
      console.error("Error updating privacy:", error);
      showMessage("error", "Failed to update privacy settings.");
    } finally {
      setLoading(false);
    }
  };

  const renderAccountTab = () => (
    <div className="space-y-4">
      <div className="text-center">
        <div className="relative inline-block">
          <Avatar
            name={accountData.fullName}
            src={accountData.avatar_url}
            size="lg"
          />
          <label className="absolute bottom-0 right-0 p-1.5 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:shadow-lg transition-all duration-200 hover:scale-105 cursor-pointer">
            <Camera className="w-3 h-3" />
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Click to change avatar
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
            Username
          </label>
          <input
            type="text"
            value={accountData.username}
            onChange={(e) =>
              setAccountData((prev) => ({ ...prev, username: e.target.value }))
            }
            className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
            Full Name
          </label>
          <input
            type="text"
            value={accountData.fullName}
            onChange={(e) =>
              setAccountData((prev) => ({ ...prev, fullName: e.target.value }))
            }
            className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
            Email
          </label>
          <input
            type="email"
            value={accountData.email}
            disabled
            className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
            Phone Number
          </label>
          <input
            type="tel"
            value={accountData.phone}
            onChange={(e) =>
              setAccountData((prev) => ({ ...prev, phone: e.target.value }))
            }
            className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
            Location
          </label>
          <input
            type="text"
            value={accountData.location}
            onChange={(e) =>
              setAccountData((prev) => ({ ...prev, location: e.target.value }))
            }
            className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
          Bio
        </label>
        <textarea
          value={accountData.bio}
          onChange={(e) =>
            setAccountData((prev) => ({ ...prev, bio: e.target.value }))
          }
          rows={3}
          className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
          placeholder="Tell us about yourself..."
        />
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSaveAccount}
          disabled={loading}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{loading ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </div>
  );

  const renderSecurityTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Change Password
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Current Password
            </label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                value={securityData.currentPassword}
                onChange={(e) =>
                  setSecurityData((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
                className="w-full p-2 pr-8 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showCurrentPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              New Password
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                value={securityData.newPassword}
                onChange={(e) =>
                  setSecurityData((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
                className="w-full p-2 pr-8 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={securityData.confirmPassword}
                onChange={(e) =>
                  setSecurityData((prev) => ({
                    ...prev,
                    confirmPassword: e.target.value,
                  }))
                }
                className="w-full p-2 pr-8 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Two-Factor Authentication
        </h3>
        <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div>
            <h4 className="font-medium text-gray-900 dark:text-white text-sm">
              Enable 2FA
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Add an extra layer of security to your account
            </p>
          </div>
          <button
            onClick={() =>
              setSecurityData((prev) => ({
                ...prev,
                twoFactorEnabled: !prev.twoFactorEnabled,
              }))
            }
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
              securityData.twoFactorEnabled
                ? "bg-gradient-to-r from-purple-500 to-pink-500"
                : "bg-gray-300 dark:bg-gray-600"
            }`}
          >
            <span
              className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                securityData.twoFactorEnabled
                  ? "translate-x-5"
                  : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={() => {
            // Handle security save
            if (securityData.newPassword !== securityData.confirmPassword) {
              showMessage("error", "Passwords do not match!");
              return;
            }

            if (
              securityData.newPassword &&
              securityData.newPassword.length < 6
            ) {
              showMessage("error", "Password must be at least 6 characters!");
              return;
            }

            // Add password change logic here
            showMessage("success", "Security settings updated!");
          }}
          disabled={loading}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{loading ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </div>
  );

  const renderNotificationsTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Notification Settings
        </h3>
        <div className="space-y-2">
          {Object.entries(notificationSettings).map(([key, value]) => (
            <div
              key={key}
              className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
            >
              <div className="flex-1 min-w-0 mr-3">
                <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                  {key === "emailNotifications" && "Email Notifications"}
                  {key === "pushNotifications" && "Push Notifications"}
                  {key === "messageNotifications" && "Message Notifications"}
                  {key === "groupNotifications" && "Group Notifications"}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {key === "emailNotifications" &&
                    "Receive email notifications"}
                  {key === "pushNotifications" &&
                    "Receive push notifications on devices"}
                  {key === "messageNotifications" &&
                    "Get notified when there are new messages"}
                  {key === "groupNotifications" &&
                    "Group activity notifications"}
                </p>
              </div>
              <button
                onClick={() =>
                  setNotificationSettings((prev) => ({
                    ...prev,
                    [key]: !value,
                  }))
                }
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0 ${
                  value
                    ? "bg-gradient-to-r from-purple-500 to-pink-500"
                    : "bg-gray-300 dark:bg-gray-600"
                }`}
              >
                <span
                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                    value ? "translate-x-5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-end">
        <button
          onClick={handleSaveNotifications}
          disabled={loading}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{loading ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </div>
  );

  const renderInterfaceTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Interface
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              {isDark ? (
                <Moon className="w-4 h-4 text-purple-500" />
              ) : (
                <Sun className="w-4 h-4 text-yellow-500" />
              )}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                  {isDark ? "Dark Mode" : "Light Mode"}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {isDark ? "Switch to light mode" : "Switch to dark mode"}
                </p>
              </div>
            </div>
            <button
              onClick={async () => {
                toggleTheme();
                // Save theme preference to user settings
                await updateSetting(
                  'ui.theme',
                  isDark ? 'light' : 'dark',
                  'private'
                );
              }}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                isDark
                  ? "bg-gradient-to-r from-purple-500 to-pink-500"
                  : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  isDark ? "translate-x-5" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Language & Region
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Language
            </label>
            <select className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white">
              <option value="vi">Vietnamese</option>
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="ja">Japanese</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPrivacyTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Privacy Settings
        </h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Profile Visibility
            </label>
            <select
              value={privacySettings.profileVisibility}
              onChange={(e) =>
                setPrivacySettings((prev) => ({
                  ...prev,
                  profileVisibility: e.target.value as
                    | "public"
                    | "private"
                    | "friends",
                }))
              }
              className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
              Who can message you
            </label>
            <select
              value={privacySettings.messagePrivacy}
              onChange={(e) =>
                setPrivacySettings((prev) => ({
                  ...prev,
                  messagePrivacy: e.target.value as
                    | "public"
                    | "friends"
                    | "none",
                }))
              }
              className="w-full p-2 text-sm border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="everyone">Everyone</option>
              <option value="friends">Friends only</option>
              <option value="nobody">Nobody</option>
            </select>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                Online Status
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Show when you're active
              </p>
            </div>
            <button
              onClick={() =>
                setPrivacySettings((prev) => ({
                  ...prev,
                  onlineStatus: !prev.onlineStatus,
                }))
              }
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                privacySettings.onlineStatus
                  ? "bg-gradient-to-r from-purple-500 to-pink-500"
                  : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  privacySettings.onlineStatus
                    ? "translate-x-5"
                    : "translate-x-1"
                }`}
              />
            </button>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                Read Receipts
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Let others know when you've read their messages
              </p>
            </div>
            <button
              onClick={() =>
                setPrivacySettings((prev) => ({
                  ...prev,
                  readReceipts: !prev.readReceipts,
                }))
              }
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                privacySettings.readReceipts
                  ? "bg-gradient-to-r from-purple-500 to-pink-500"
                  : "bg-gray-300 dark:bg-gray-600"
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                  privacySettings.readReceipts
                    ? "translate-x-5"
                    : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <button
          onClick={handleSavePrivacy}
          disabled={loading}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{loading ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return renderAccountTab();
      case 1:
        return renderSecurityTab();
      case 2:
        return renderPrivacyTab();
      case 3:
        return renderNotificationsTab();
      case 4:
        return renderInterfaceTab();
      default:
        return renderAccountTab();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          open={isOpen}
          onClose={onClose}
          className="relative z-50"
        >
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" />

          <div className="fixed inset-0 flex items-center justify-center p-2 sm:p-4">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[95vh] overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-[#6700A3] to-[#E02F75]">
                <Dialog.Title className="text-base font-bold text-white font-poppins">
                  Settings
                </Dialog.Title>
                <button
                  onClick={onClose}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/20 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {message && (
                <div
                  className={`p-3 rounded-lg ${
                    message.type === "success"
                      ? "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
                      : "bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200"
                  }`}
                >
                  <div className="flex items-center">
                    {message.type === "success" ? (
                      <CheckCircle className="w-5 h-5 mr-2" />
                    ) : (
                      <AlertCircle className="w-5 h-5 mr-2" />
                    )}
                    <span>{message.text}</span>
                  </div>
                </div>
              )}

              <div className="flex flex-col lg:flex-row h-[calc(85vh-100px)]">
                {/* Sidebar */}
                <div className="w-full lg:w-56 border-b lg:border-b-0 lg:border-r border-gray-200 dark:border-gray-700 p-2">
                  <nav className="flex lg:flex-col space-x-1 lg:space-x-0 lg:space-y-1 overflow-x-auto lg:overflow-x-visible">
                    {tabs.map((tab, index) => (
                      <button
                        key={tab.name}
                        onClick={() => setActiveTab(index)}
                        className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-200 whitespace-nowrap text-sm ${
                          activeTab === index
                            ? "bg-gradient-to-r from-[#6700A3] to-[#E02F75] text-white shadow-lg"
                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                        }`}
                      >
                        <tab.icon className="w-4 h-4" />
                        <span className="font-medium">{tab.name}</span>
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto">
                  <div className="p-4">{renderTabContent()}</div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-col sm:flex-row items-center justify-end space-y-2 sm:space-y-0 sm:space-x-3 p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                <button
                  onClick={onClose}
                  className="w-full sm:w-auto px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    onClose();
                    window.open("/changepassword", "_blank");
                  }}
                  className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
                >
                  <Lock className="w-4 h-4" />
                  <span>Change password</span>
                </button>
                {/* <button
                  onClick={handleSaveAccount}
                  className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
                >
                  <Save className="w-3 h-3" />
                  <span>Save Changes</span>
                </button> */}
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default SettingsPopup;
