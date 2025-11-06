import { Dialog, Listbox } from "@headlessui/react";
import { AnimatePresence, motion } from "framer-motion";
import _ from "lodash";
import {
  AlertCircle,
  Camera,
  CheckCircle,
  ChevronDown,
  Eye,
  EyeOff,
  Globe,
  HelpCircle,
  Loader2,
  Lock,
  Mail,
  Moon,
  Palette,
  Phone,
  Save,
  Shield,
  Sun,
  User,
  Users,
  X,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { getSettingPrivacy, updateMultiPrivacySettings } from "../api";
import { VIETNAM_PROVINCES } from "../constants/vietnamProvinces";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { useUserSettings } from "../hooks/useUserSettings";
import TwoFADisable from "./2FA/2FADisable";
import Avatar from "./Avatar";

interface SettingsPopupProps {
  isOpen: boolean;
  onClose: () => void;
}
interface FormErrors {
  fullName?: string;
  email?: string;
  dateOfBirth?: string;
  gender?: string;
  phone?: string;
  username?: string;
}

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const genders = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
  { label: "Other", value: "other" },
];

const locationOptions = [
  ...VIETNAM_PROVINCES.map((province) => ({
    value: province,
    label: province,
  })),
];

const SettingsPopup: React.FC<SettingsPopupProps> = ({ isOpen, onClose }) => {
  const [errors, setErrors] = useState<FormErrors>({});
  const { isDark, toggleTheme } = useTheme();
  const { user, updateProfile, updateAvatar, updateUser, show2FAModal, setShow2FAModal, changePassword } = useAuth();
  const [show2FADisableModal, setShow2FADisableModal] = useState(false);
  const [phoneError, setPhoneError] = useState("");
  const [daysInMonth, setDaysInMonth] = useState(31);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, "");

    if (val.length > 12) {
      setPhoneError("Phone number cannot exceed 12 digits");
    } else {
      setPhoneError("");
    }

    val = val.slice(0, 12); // tự động cắt còn 12
    setAccountData((prev) => ({ ...prev, phone: val }));
  };
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!accountData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (accountData.fullName.length < 3 || !/^[a-zA-ZÀ-ỹ\s]+$/.test(accountData.fullName)) {
      newErrors.fullName = "Full name must be at least 3 characters and contain only letters/spaces";
    }

    const age = new Date().getFullYear() - accountData.dateOfBirth.year;
    if (age < 13) {
      newErrors.dateOfBirth = "You must be at least 13 years old to register";
    }

    if (!accountData.gender) {
      newErrors.gender = "Please select your gender";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  // Sử dụng hook useUserSettings
  const { settings, loadSettings } = useUserSettings();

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
    { name: "Interface", icon: Palette },
  ];

  const [accountData, setAccountData] = useState({
    username: user?.username || "",
    email: user?.email || "",
    phone: user?.phone || "",
    fullName: user?.fullName || "",
    avatar_url: user?.avatar_url || "",
    bio: user?.bio || "",
    gender: user?.gender || "",
    dateOfBirth: {
      day: new Date(user?.dateOfBirth || "").getDate() || 1,
      month: new Date(user?.dateOfBirth || "").getMonth() || 1,
      year: new Date(user?.dateOfBirth || "").getFullYear() || 2025,
    },
    location: user?.location || "",
  });
  const [oldAccountData, setOldAccountData] = useState({ ...accountData });
  const [securityData, setSecurityData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    twoFactorEnabled: user?.twoFAEnabled || false,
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
        gender: user.gender || "",
        dateOfBirth: {
          day: new Date(user.dateOfBirth || "").getDate() || 1,
          month: new Date(user.dateOfBirth || "").getMonth() || 1,
          year: new Date(user.dateOfBirth || "").getFullYear() || 2025,
        },
        location: user.location || "",
      });
      setOldAccountData({ ...accountData });
    }
  }, [user, settings]);
  const validatePassword = (securityData: any) => {
    if (!securityData.currentPassword) {
      showMessage("error", "Current password is required");
      return false;
    }

    if (!securityData.newPassword) {
      showMessage("error", "New password is required");
      return false;
    }

    if (securityData.newPassword.length < 8) {
      showMessage("error", "New password must be at least 8 characters");
      return false;
    }

    if (!/(?=.*[a-z])/.test(securityData.newPassword)) {
      showMessage("error", "New password must include at least one lowercase letter");
      return false;
    }

    if (!/(?=.*[A-Z])/.test(securityData.newPassword)) {
      showMessage("error", "New password must include at least one uppercase letter");
      return false;
    }

    if (!/(?=.*\d)/.test(securityData.newPassword)) {
      showMessage("error", "New password must include at least one number");
      return false;
    }

    if (!/(?=.*[!@#$%^&*])/.test(securityData.newPassword)) {
      showMessage("error", "New password must include at least one special character (!@#$%^&*)");
      return false;
    }

    if (!securityData.confirmPassword) {
      showMessage("error", "Please confirm your password");
      return false;
    }

    if (securityData.newPassword !== securityData.confirmPassword) {
      showMessage("error", "Passwords do not match");
      return false;
    }

    return true;
  };

  const handleChangePassword = async () => {
    try {
      setLoading(true);
      if (!validatePassword(securityData)) {
        setLoading(false);
        return;
      }
      const oldPassword = securityData.currentPassword;
      const newPassword = securityData.newPassword;
      await changePassword(oldPassword, newPassword);
    } catch (error) {
      console.error("Error updating password:", error);
      showMessage("error", "Failed to update password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);
    try {
      const validTypes = ["image/jpeg", "image/png", "image/webp"];
      const maxSize = 10 * 1024 * 1024; // 10MB

      // 🔹 Kiểm tra loại file
      if (!validTypes.includes(file.type)) {
        await Swal.fire({
          icon: "error",
          title: "Invalid File Type",
          text: "Only JPG, PNG, or WEBP images are allowed.",
        });
        return;
      }

      // 🔹 Kiểm tra dung lượng
      if (file.size > maxSize) {
        await Swal.fire({
          icon: "error",
          title: "File Too Large!",
          text: `${file.name} exceeds the 10MB limit.`,
        });
        return;
      }

      // 🔹 Thông báo đang upload
      Swal.fire({
        title: "Uploading...",
        text: "Please wait while your avatar is being uploaded.",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      // 🔹 Gọi API upload
      const response = await updateAvatar({ file });

      // 🔹 Thông báo kết quả
      if (response.status === 200) {
        Swal.fire({
          icon: "success",
          title: "Upload Successful!",
          text: "Your avatar has been updated.",
          timer: 1500,
          showConfirmButton: false,
        }).then(() => {
          updateUser({ avatar_url: response.data.avatar_url });
        });
      } else {
        throw new Error("Upload failed");
      }
    } catch (error) {
      console.error("Error uploading avatar:", error);
      Swal.fire({
        icon: "error",
        title: "Upload Failed",
        text: "Something went wrong while uploading your avatar.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAccount = async () => {
    try {
      setLoading(true);
      if (!validateForm()) return;
      const result = await Swal.fire({
        title: "Save Changes?",
        text: "Do you want to save changes to your account information?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Save",
        cancelButtonText: "Cancel",
      });
      if (!result.isConfirmed) return;
      const dob = `${accountData.dateOfBirth.year}-${String(accountData.dateOfBirth.month).padStart(2, "0")}-${String(
        accountData.dateOfBirth.day
      ).padStart(2, "0")}`;
      // Update profile with basic account data
      const profileData = {
        username: accountData.username,
        email: accountData.email,
        phone: accountData.phone,
        fullName: accountData.fullName,
        bio: accountData.bio,
        gender: accountData.gender,
        dateOfBirth: new Date(dob),
        location: accountData.location,
      };

      await updateProfile(profileData);

      showMessage("success", "Account information updated successfully!");
    } catch (error) {
      console.error("Error updating account:", error);
      showMessage("error", "Failed to update account information.");
    } finally {
      setLoading(false);
    }
  };
  const [profilePrivacy, setProfilePrivacy] = useState("public");
  const [emailPrivacy, setEmailPrivacy] = useState("public");
  const [postPrivacy, setPostPrivacy] = useState("public");
  const [photoPrivacy, setPhotoPrivacy] = useState("public");
  const [videoPrivacy, setVideoPrivacy] = useState("public");
  const [friendsPrivacy, setFriendsPrivacy] = useState("public");
  const [groupsPrivacy, setGroupsPrivacy] = useState("public");

  useEffect(() => {
    setProfilePrivacy(settings.find((s) => s.key === "profile")?.privacy_level || "public");
    setEmailPrivacy(settings.find((s) => s.key === "profile.email")?.privacy_level || "public");
    setPostPrivacy(settings.find((s) => s.key === "profile.post")?.privacy_level || "public");
    setPhotoPrivacy(settings.find((s) => s.key === "profile.photo")?.privacy_level || "public");
    setVideoPrivacy(settings.find((s) => s.key === "profile.video")?.privacy_level || "public");
    setGroupsPrivacy(settings.find((s) => s.key === "profile.group")?.privacy_level || "public");
    setFriendsPrivacy(settings.find((s) => s.key === "profile.friend")?.privacy_level || "public");
  }, [settings]);
  const handleSavePrivacy = async () => {
    try {
      const settings = [
        { key: "profile", privacy_level: profilePrivacy },
        { key: "profile.email", privacy_level: emailPrivacy },
        { key: "profile.post", privacy_level: postPrivacy },
        { key: "profile.photo", privacy_level: photoPrivacy },
        { key: "profile.video", privacy_level: videoPrivacy },
        { key: "profile.friend", privacy_level: friendsPrivacy },
        { key: "profile.group", privacy_level: groupsPrivacy },
      ];

      await updateMultiPrivacySettings(settings);
      await loadSettings(); // reload lại settings từ DB
      showMessage("success", "Cập nhật thành công!");
    } catch (error) {
      console.error(error);
      showMessage("error", "Có lỗi khi cập nhật");
    }
  };

  // Cập nhật số ngày mỗi khi month hoặc year thay đổi
  useEffect(() => {
    const { month, year } = accountData.dateOfBirth;
    if (!month || !year) return;

    const days = new Date(year, month, 0).getDate();
    setDaysInMonth(days);

    if (accountData.dateOfBirth.day > days) {
      setAccountData((prev) => ({
        ...prev,
        dateOfBirth: { ...prev.dateOfBirth, day: 1 },
      }));
    }
  }, [accountData.dateOfBirth.month, accountData.dateOfBirth.year]);

  const years = Array.from({ length: 70 }, (_, i) => new Date().getFullYear() - i);

  const renderAccountTab = () => (
    <div className="flex flex-col items-center gap-6">
      {/* Avatar Card */}
      <div className="w-full max-w-xs bg-white dark:bg-gray-800 rounded-xl shadow-lg dark:border-gray-600 p-6 flex flex-col items-center">
        <div className="relative group">
          <Avatar name={accountData.fullName} src={accountData.avatar_url} size="xl" />
          <label className="absolute bottom-0 right-0 p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg cursor-pointer transition-all duration-200 group-hover:scale-110">
            <Camera className="w-5 h-5" />
            <input type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />
          </label>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Click avatar to change</p>
        <div className="mt-2 text-center">
          <span className="text-lg font-semibold text-gray-900 dark:text-white">{accountData.fullName}</span>
          <div className="text-xs text-gray-400">{accountData.username}</div>
        </div>
      </div>

      {/* Info Card */}
      <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            <User className="w-4 h-4" /> Username
          </label>
          <input
            type="text"
            value={accountData.username}
            onChange={(e) => setAccountData((prev) => ({ ...prev, username: e.target.value }))}
            className="w-full p-2 text-sm border border-gray-400 dark:border-gray-900 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-900 dark:text-gray-300 mb-1">
            <Users className="w-4 h-4" /> Full Name
          </label>
          <input
            type="text"
            value={accountData.fullName}
            onChange={(e) => {
              const input = e.target.value;
              if (input.length <= 30) {
                setAccountData((prev) => ({ ...prev, fullName: input }));
              }
            }}
            maxLength={30}
            className="w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            <Mail className="w-4 h-4" /> Email
          </label>
          <input
            type="email"
            value={accountData.email}
            disabled
            className="w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed"
          />
        </div>
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            <Phone className="w-4 h-4" /> Phone Number
          </label>
          <input
            type="tel"
            value={accountData.phone}
            onChange={handlePhoneChange}
            maxLength={12}
            pattern="[0-9]{10,12}"
            inputMode="numeric"
            className="w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            placeholder="Enter phone number"
          />
          {phoneError && <div className="text-xs text-red-500 mt-1">{phoneError}</div>}
        </div>
        {/* Gender */}
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Gender
          </label>
          <Listbox
            value={accountData.gender}
            onChange={(value) => setAccountData((prev) => ({ ...prev, gender: value }))}
          >
            <div className="relative w-full">
              <Listbox.Button className="w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white flex justify-between items-center">
                <span>{genders.find((g) => g.value === accountData.gender)?.label || "Select gender"}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </Listbox.Button>
              <Listbox.Options className="absolute mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white dark:bg-gray-700 shadow-lg z-10 scrollbar-thin">
                {genders.map((g) => (
                  <Listbox.Option
                    key={g.value}
                    value={g.value}
                    className={({ active }) =>
                      `cursor-pointer select-none px-4 py-2 ${
                        active ? "bg-purple-500 text-white" : "text-gray-900 dark:text-white"
                      }`
                    }
                  >
                    {g.label}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </div>
          </Listbox>
        </div>
        <div>
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Location
          </label>
          <Listbox
            value={accountData.location}
            onChange={(location) =>
              setAccountData((prev) => ({
                ...prev,
                location: location,
              }))
            }
          >
            <div className="relative w-full">
              <Listbox.Button className="w-full border px-3 py-2 rounded-lg bg-white dark:bg-gray-700 flex justify-between items-center">
                <span>{accountData.location || "Location"}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </Listbox.Button>
              <Listbox.Options className="absolute z-50 mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white dark:bg-gray-700 shadow-lg scrollbar-thin">
                {locationOptions.map((location) => (
                  <Listbox.Option
                    key={location.value}
                    value={location.value}
                    className={({ active }) =>
                      `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                    }
                  >
                    {location.label}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </div>
          </Listbox>
        </div>
        {/* Date of Birth */}
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm text-gray-500 relative">
            Date of Birth
            {errors.dateOfBirth && (
              <div className="absolute inset-y-0 right-0 pr-2 flex items-center" title={errors.dateOfBirth}>
                <AlertCircle className="text-white bg-red-500 rounded-full w-5 h-5" />
              </div>
            )}
          </label>
          <div className="flex gap-3">
            <Listbox
              value={accountData.dateOfBirth.day}
              onChange={(e) =>
                setAccountData((prev) => ({
                  ...prev,
                  dateOfBirth: { ...prev.dateOfBirth, day: e },
                }))
              }
            >
              <div className="relative w-1/3">
                <Listbox.Button className="w-full border px-3 py-2 rounded-lg bg-white dark:bg-gray-700 flex justify-between items-center">
                  <span>{accountData.dateOfBirth.day || "Day"}</span>
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                </Listbox.Button>
                <Listbox.Options className="absolute mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white dark:bg-gray-700 shadow-lg scrollbar-thin">
                  {Array.from({ length: daysInMonth }, (_, i) => (
                    <Listbox.Option
                      key={i + 1}
                      value={i + 1}
                      className={({ active }) =>
                        `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                      }
                    >
                      {i + 1}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </div>
            </Listbox>
            {/* Month */}
            <Listbox
              value={accountData.dateOfBirth.month}
              onChange={(month) =>
                setAccountData((prev) => ({
                  ...prev,
                  dateOfBirth: { ...prev.dateOfBirth, month },
                }))
              }
            >
              <div className="relative w-1/3">
                <Listbox.Button className="w-full border px-3 py-2 rounded-lg bg-white flex justify-between items-center">
                  <span>{months[accountData.dateOfBirth.month - 1] || "Month"}</span>
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                </Listbox.Button>
                <Listbox.Options className="absolute mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white shadow-lg z-10 scrollbar-thin">
                  {months.map((m, i) => (
                    <Listbox.Option
                      key={i + 1}
                      value={i + 1}
                      className={({ active }) =>
                        `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                      }
                    >
                      {m}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </div>
            </Listbox>

            {/* Year */}
            <Listbox
              value={accountData.dateOfBirth.year}
              onChange={(year) =>
                setAccountData((prev) => ({
                  ...prev,
                  dateOfBirth: { ...prev.dateOfBirth, year },
                }))
              }
            >
              <div className="relative w-1/3">
                <Listbox.Button className="w-full border px-3 py-2 rounded-lg bg-white flex justify-between items-center">
                  <span>{accountData.dateOfBirth.year || "Year"}</span>
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                </Listbox.Button>
                <Listbox.Options className="absolute mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white shadow-lg z-10 scrollbar-thin">
                  {years.map((y) => (
                    <Listbox.Option
                      key={y}
                      value={y}
                      className={({ active }) =>
                        `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                      }
                    >
                      {y}
                    </Listbox.Option>
                  ))}
                </Listbox.Options>
              </div>
            </Listbox>
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            <User className="w-4 h-4" /> Bio
          </label>
          <textarea
            value={accountData.bio}
            onChange={(e) => setAccountData((prev) => ({ ...prev, bio: e.target.value }))}
            maxLength={100}
            rows={3}
            className="w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-400 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
            placeholder="Tell us about yourself..."
          />
        </div>
      </div>
    </div>
  );

  const renderSecurityTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Change Password</h3>
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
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
                {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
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
                {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="w-full flex justify-end">
            <button
              onClick={handleChangePassword}
              disabled={
                loading || !securityData.currentPassword || !securityData.newPassword || !securityData.confirmPassword
              }
              className="w-full sm:w-auto bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Change password</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2FA Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Two-factor Authentication (2FA)</h3>

        {user?.twoFAEnabled ? (
          // 2FA đã bật - hiển thị nút tắt
          <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Shield className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white text-sm">2FA enabled</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Your account is protected by two-factor authentication
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShow2FADisableModal(true);
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-all duration-200 hover:shadow-lg text-sm"
            >
              Disable 2FA
            </button>
          </div>
        ) : (
          // 2FA chưa bật - hiển thị nút bật
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gray-100 dark:bg-gray-600 rounded-lg">
                <Shield className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <div>
                <h4 className="font-medium text-gray-900 dark:text-white text-sm">Enable 2FA</h4>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Add an extra layer of security to your account
                </p>
              </div>
            </div>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShow2FAModal(true);
              }}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 text-sm"
            >
              Setup 2FA
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // Load privacy settings when the tab is opened
  useEffect(() => {
    if (activeTab === 2) {
      getSettingPrivacy();
    }
  }, [activeTab]);

  const [showProfileInfo, setShowProfileInfo] = useState(false);
  const [showPrivacyTabInfo, setShowPrivacyTabInfo] = useState(false);

  const handleProfilePrivacyChange = (value: string) => {
    setProfilePrivacy(value);
    setEmailPrivacy(value);
    setPostPrivacy(value);
    setPhotoPrivacy(value);
    setVideoPrivacy(value);
    setFriendsPrivacy(value);
    setGroupsPrivacy(value);
  };

  const renderPrivacyTab = () => {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Privacy Settings</h3>
          <button
            type="button"
            onClick={() => setShowPrivacyTabInfo(true)}
            className="flex items-center gap-1 text-blue-500 underline hover:text-blue-700"
            aria-label="Giải thích về chức năng tab Privacy"
          >
            <HelpCircle className="w-5 h-5" />
            <span>Learn about</span>
          </button>
        </div>
        {showPrivacyTabInfo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-sm w-full relative">
              <button
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                onClick={() => setShowPrivacyTabInfo(false)}
                aria-label="Đóng popup"
              >
                <X className="w-5 h-5" />
              </button>
              <h4 className="flex items-center gap-2 text-lg font-bold mb-2 text-purple-700 dark:text-pink-400">
                <HelpCircle className="w-5 h-5" />
                Learn more about Privacy
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-200">
                The Privacy allows you to set the privacy level for your personal information and account activity. You
                can control who can see your profile, posts, photos, videos, friends, and groups. Changing these
                settings helps protect your personal information and increase account security.
              </p>
            </div>
          </div>
        )}
        {/* Profile field - nổi bật */}
        <div className="mb-6">
          <label className="block text-xl font-bold text-white mb-2">
            <span className="text-red-500">*</span>
          </label>
          <div className="p-4 rounded-xl bg-gradient-to-r from-purple-900 to-pink-500 shadow-lg border-2 border-purple-600 flex items-center space-x-4">
            <h1 className="text-white font-bold text-lg">Profile</h1>
            <select
              value={profilePrivacy}
              onChange={(e) => handleProfilePrivacyChange(e.target.value)}
              className="max-w-xs w-full p-2 text-base font-semibold border border-white rounded-lg focus:outline-none focus:ring-2 focus:ring-white bg-white text-purple-700"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
            <span className="text-white font-medium text-sm flex items-center gap-2">
              Apply all settings
              <button
                type="button"
                onClick={() => setShowProfileInfo(true)}
                className="flex items-center gap-1 text-white underline hover:text-blue-700 ml-1"
                aria-label="Giải thích về privacy profile"
              >
                <AlertCircle className="w-5 h-5" />
                <span>More</span>
              </button>
            </span>
          </div>
          {/* Popup giải thích */}
          {showProfileInfo && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 max-w-sm w-full relative">
                <button
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                  onClick={() => setShowProfileInfo(false)}
                  aria-label="Đóng popup"
                >
                  <X className="w-5 h-5" />
                </button>

                <h4 className="flex items-center gap-2 text-lg font-bold mb-2 text-purple-700 dark:text-pink-400">
                  <AlertCircle className="w-4 h-4" />
                  Profile Privacy Explained
                </h4>
                <p className="text-sm text-gray-700 dark:text-gray-200">
                  This option determines who can see your profile information. If you select "Private" and "Friends
                  only", fields such as Email, Post, Photo, Video, Friends, Groups will also be restricted to this
                  level. Please consider when changing to ensure appropriate privacy!
                </p>
              </div>
            </div>
          )}
        </div>
        {/* Các trường còn lại - gọn gàng, 2 cột */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Email */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold dark:text-white mb-1">
              <Mail className="w-4 h-4" /> Email
            </label>
            <select
              value={emailPrivacy}
              onChange={(e) => setEmailPrivacy(e.target.value)}
              className="max-w-xs w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
          {/* Post */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold dark:text-white mb-1">
              <Save className="w-4 h-4" /> Post
            </label>
            <select
              value={postPrivacy}
              onChange={(e) => setPostPrivacy(e.target.value)}
              className="max-w-xs w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
          {/* Photo */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold dark:text-white mb-1">
              <Camera className="w-4 h-4" /> Photo
            </label>
            <select
              value={photoPrivacy}
              onChange={(e) => setPhotoPrivacy(e.target.value)}
              className="max-w-xs w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
          {/* Video */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold dark:text-white mb-1">
              <Eye className="w-4 h-4" /> Video
            </label>
            <select
              value={videoPrivacy}
              onChange={(e) => setVideoPrivacy(e.target.value)}
              className="max-w-xs w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
          {/* Friends */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold dark:text-white mb-1">
              <Users className="w-4 h-4" /> Friends
            </label>
            <select
              value={friendsPrivacy}
              onChange={(e) => setFriendsPrivacy(e.target.value)}
              className="max-w-xs w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
          {/* Groups */}
          <div>
            <label className="flex items-center gap-2 text-sm font-semibold dark:text-white mb-1">
              <Globe className="w-4 h-4" /> Groups
            </label>
            <select
              value={groupsPrivacy}
              onChange={(e) => setGroupsPrivacy(e.target.value)}
              className="max-w-xs w-full p-2 text-sm border border-gray-400 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="public">Public</option>
              <option value="friends">Friends only</option>
              <option value="private">Private</option>
            </select>
          </div>
        </div>
      </div>
    );
  };
  const renderInterfaceTab = () => (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">Interface</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-gradient-to-r from-white to-black dark:bg-gradient-to-r from-gray-800 to-gray-900 border border-gray-400 dark:border-gray-600 p-3 rounded-lg">
            <div className="flex items-center space-x-3">
              {isDark ? <Moon className="w-4 h-4 text-purple-500" /> : <Sun className="w-4 h-4 text-yellow-500" />}
              <div>
                <h4 className="font-medium text-gray-900 dark:text-black text-sm">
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
              }}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                isDark ? "bg-gradient-to-r from-purple-500 to-pink-500" : "bg-gray-300"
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
        return renderInterfaceTab();
      default:
        return renderAccountTab();
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      if (activeTab === 0) {
        await handleSaveAccount();
      } else if (activeTab === 1) {
        // Security tab
        if (securityData.newPassword !== securityData.confirmPassword) {
          showMessage("error", "Passwords do not match!");
          setLoading(false);
          return;
        }
        if (securityData.newPassword && securityData.newPassword.length < 6) {
          showMessage("error", "Password must be at least 6 characters!");
          setLoading(false);
          return;
        }
        // TODO: Gọi API đổi mật khẩu nếu có
        showMessage("success", "Security settings updated!");
      } else if (activeTab === 2) {
        await handleSavePrivacy();
      } else if (activeTab === 3) {
        // Interface tab: nếu có lưu gì thì xử lý ở đây
        showMessage("success", "Interface settings updated!");
      }
    } catch (error) {
      showMessage("error", "Failed to save changes. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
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
                className={`w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 max-h-[95vh] overflow-hidden ${
                  show2FAModal || show2FADisableModal ? "pointer-events-none" : "pointer-events-auto"
                }`}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-[#6700A3] to-[#E02F75]">
                  <Dialog.Title className="text-base font-bold text-white font-poppins">Settings</Dialog.Title>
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
                {activeTab != 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-end space-y-2 sm:space-y-0 sm:space-x-3 p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                    <button
                      onClick={onClose}
                      className="bg-gray-300 w-full rounded-lg sm:w-auto px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={
                        loading || (activeTab === 0 && _.isEqual(accountData, oldAccountData)) || activeTab === 1
                      }
                      className="w-full sm:w-auto bg-purple-700 text-white px-4 py-2 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {loading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      <span>{loading ? "Saving..." : "Save Changes"}</span>
                    </button>
                  </div>
                )}
              </Dialog.Panel>
            </div>
          </Dialog>
        )}
      </AnimatePresence>
      {/* 2FA Disable Modal */}
      <TwoFADisable
        isOpen={show2FADisableModal}
        onClose={() => setShow2FADisableModal(false)}
        onSuccess={() => {
          Swal.fire({
            icon: "success",
            title: "2FA Disabled",
            text: "2FA has been disabled successfully.",
            showConfirmButton: true,
          });
        }}
      />
    </>
  );
};

export default SettingsPopup;
