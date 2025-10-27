import React from "react";
import { Upload, Camera, Save, X, Globe, Lock } from "lucide-react";
import { createGroup, CreateGroupData } from "../../api/groups";
import TermsModal from "./PopupNoti/TermsModal";
import ImageCropModal from "../ImageCropModal";

interface GroupFormProps {
  onSubmit: (groupData: any) => void;
  onCancel: () => void;
}

const GroupForm: React.FC<GroupFormProps> = ({ onSubmit, onCancel }) => {
  // State cho các trường form
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [privacy, setPrivacy] = React.useState<"public" | "private">("public");
  const [mediaFiles, setMediaFiles] = React.useState<File[]>([]);
  const [mediaPreview, setMediaPreview] = React.useState<string>("");
  const [loading, setLoading] = React.useState(false);
  const [errors, setErrors] = React.useState<{ [key: string]: string }>({});
  const [showTermsModal, setShowTermsModal] = React.useState(false);

  // States for image cropping
  const [showCropModal, setShowCropModal] = React.useState(false);
  const [tempImageSrc, setTempImageSrc] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Validate form
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!name.trim()) {
      newErrors.name = "Group name is required";
    }

    if (!description.trim()) {
      newErrors.description = "Group description is required";
    }

    if (mediaFiles.length === 0) {
      newErrors.media = "Cover image is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Xử lý chọn file media
  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Kiểm tra định dạng file
      if (!file.type.startsWith("image/")) {
        setErrors({ ...errors, media: "Please select an image file" });
        e.target.value = "";
        return;
      }

      // Kiểm tra kích thước file (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ ...errors, media: "File size must be less than 5MB" });
        e.target.value = "";
        return;
      }

      setErrors({ ...errors, media: "" }); // Clear error

      // Read file and show crop modal
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setTempImageSrc(result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);

      // Reset input value để có thể chọn lại cùng file
      e.target.value = "";
    }
  };

  const handleCropComplete = (croppedBlob: Blob) => {
    // Convert blob to file
    const file = new File([croppedBlob], "cover-image.jpg", {
      type: "image/jpeg",
    });
    setMediaFiles([file]);

    // Create preview URL
    const previewUrl = URL.createObjectURL(croppedBlob);
    setMediaPreview(previewUrl);

    setErrors({ ...errors, media: "" }); // Clear error
  };

  const handleCropModalClose = () => {
    setShowCropModal(false);
  };

  // Mở dialog chọn file
  const handleMediaClick = () => {
    fileInputRef.current?.click();
  };

  // Xóa media đã chọn
  const handleRemoveMedia = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMediaFiles([]);
    setMediaPreview("");
    setTempImageSrc(null);
    setErrors({ ...errors, media: "Cover image is required" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form trước khi hiện terms modal
    if (!validateForm()) {
      return;
    }

    // Hiện terms modal thay vì tạo group ngay
    setShowTermsModal(true);
  };

  const handleCreateGroup = async () => {
    setLoading(true);

    try {
      const groupData: CreateGroupData = {
        name: name.trim(),
        description: description.trim(),
        privacy,
        media: mediaFiles,
      };

      const response = await createGroup(groupData);

      // Gọi callback với response data
      onSubmit(response.data);
    } catch (error: any) {
      console.error("Error creating group:", error);

      // Đóng terms modal và hiện error
      setShowTermsModal(false);

      // Xử lý error từ BE
      if (error.response?.data?.message) {
        setErrors({ general: error.response.data.message });
      } else {
        setErrors({ general: "Failed to create group. Please try again." });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins">
            Create New Group
          </h2>
          <button
            onClick={onCancel}
            disabled={loading}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* General error message */}
        {errors.general && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-600 dark:text-red-400 text-sm">
              {errors.general}
            </p>
          </div>
        )}

        <form onSubmit={handleFormSubmit} className="space-y-6">
          {/* Cover Image/Media - bắt buộc */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Group Cover Image *
            </label>
            <div className="relative">
              <div
                onClick={handleMediaClick}
                className={`w-full h-72 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors overflow-hidden border-2 border-dashed ${
                  errors.media
                    ? "border-red-300 dark:border-red-600"
                    : "border-gray-300 dark:border-gray-600 hover:border-purple-400 dark:hover:border-purple-500"
                }`}
              >
                {mediaPreview ? (
                  <img
                    src={mediaPreview}
                    alt="Cover preview"
                    loading="lazy"
                    className="w-full h-full object-cover rounded-2xl"
                  />
                ) : (
                  <div className="text-center">
                    <Upload className="w-12 h-12 text-gray-400 dark:text-gray-500 mx-auto mb-2" />
                    <p className="text-gray-500 dark:text-gray-400 font-medium">
                      Click to upload cover image
                    </p>
                    <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                      PNG, JPG, GIF up to 5MB
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleMediaClick}
                disabled={loading}
                className="absolute bottom-4 right-4 p-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Camera className="w-5 h-5" />
              </button>

              {mediaPreview && (
                <button
                  type="button"
                  onClick={handleRemoveMedia}
                  disabled={loading}
                  className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleMediaChange}
              disabled={loading}
              className="hidden"
            />

            {errors.media && (
              <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                {errors.media}
              </p>
            )}

            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
              Recommended size: 2400x900px • Max file size: 5MB
            </p>
          </div>

          {/* Tên nhóm - bắt buộc */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Group Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: "" });
              }}
              placeholder="Enter group name"
              disabled={loading}
              className={`w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 disabled:opacity-50 ${
                errors.name
                  ? "border-red-300 dark:border-red-600"
                  : "border-gray-200 dark:border-gray-600"
              }`}
              required
            />
            {errors.name && (
              <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                {errors.name}
              </p>
            )}
          </div>

          {/* Mô tả nhóm - bắt buộc */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Group Description *
            </label>
            <textarea
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description)
                  setErrors({ ...errors, description: "" });
              }}
              placeholder="What is this group about..."
              rows={4}
              disabled={loading}
              className={`w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none disabled:opacity-50 ${
                errors.description
                  ? "border-red-300 dark:border-red-600"
                  : "border-gray-200 dark:border-gray-600"
              }`}
              required
            />
            {errors.description && (
              <p className="text-red-500 dark:text-red-400 text-xs mt-1">
                {errors.description}
              </p>
            )}
          </div>

          {/* Quyền riêng tư nhóm */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Privacy
            </label>
            <div className="space-y-3">
              <div
                onClick={() => !loading && setPrivacy("public")}
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                  loading ? "opacity-50 cursor-not-allowed" : ""
                } ${
                  privacy === "public"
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
                onClick={() => !loading && setPrivacy("private")}
                className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
                  loading ? "opacity-50 cursor-not-allowed" : ""
                } ${
                  privacy === "private"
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

          {/* Nút submit/cancel */}
          <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="flex-1 px-6 py-3 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              <Save className="w-4 h-4" />
              <span>Review & Create</span>
            </button>
          </div>
        </form>
      </div>

      {/* Image Crop Modal */}
      {tempImageSrc && (
        <ImageCropModal
          isOpen={showCropModal}
          imageSrc={tempImageSrc}
          onClose={handleCropModalClose}
          onCropComplete={handleCropComplete}
          aspectRatio={16 / 5.5}
        />
      )}

      {/* Terms Modal */}
      <TermsModal
        isOpen={showTermsModal}
        onClose={() => setShowTermsModal(false)}
        onAccept={handleCreateGroup}
        loading={loading}
        groupName={name}
      />
    </>
  );
};

export default GroupForm;
