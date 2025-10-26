import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  Save,
  X,
  Shield,
  Users,
  Lock,
  Unlock,
  Trash2,
} from "lucide-react";
import { updateGroup, UpdateGroupData, deleteGroup } from "../../../api/groups";
import DeleteConfirmationModal from "../PopupNoti/DeleteConfirmationModal";
import SuccessModal from "../PopupNoti/SuccessModal";
import ImageCropModal from "../../ImageCropModal";
import Swal from "sweetalert2";
import { toast } from "react-toastify";

interface GroupSettingsProps {
  group: {
    id: number | string;
    name: string;
    description: string;
    coverImage: string;
    privacy?: "Public" | "Private";
    postApproval?: boolean;
  };
  onSave?: (updatedGroup: any) => void;
  onDelete?: () => void;
}

const GroupSettings: React.FC<GroupSettingsProps> = ({
  group,
  onSave,
  onDelete,
}) => {
  const navigate = useNavigate();
  const [groupName, setGroupName] = useState(group.name);
  const [description, setDescription] = useState(group.description);
  const [coverImage, setCoverImage] = useState(group.coverImage);
  const [privacy, setPrivacy] = useState(group.privacy || "Public");
  const [postApproval, setPostApproval] = useState(group.postApproval || false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Success modal states
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successTitle, setSuccessTitle] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [showCropModal, setShowCropModal] = useState(false);
  const [tempImageSrc, setTempImageSrc] = useState<string | null>(null);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file size (limit to 5MB)
      if (file.size > 5 * 1024 * 1024) {
        Swal.fire({
          icon: "error",
          title: "File Too Large",
          text: "Please select an image smaller than 5MB.",
          showConfirmButton: true,
        });
        event.target.value = "";
        return;
      }

      // Check file type
      if (!file.type.startsWith("image/")) {
        Swal.fire({
          icon: "error",
          title: "Invalid File Type",
          text: "Please select an image file.",
          showConfirmButton: true,
        });
        event.target.value = "";
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setTempImageSrc(result);
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
      event.target.value = "";
    }
  };
  const handleCropComplete = (croppedBlob: Blob) => {
    // Convert blob to file
    const file = new File([croppedBlob], "cover-image.jpg", {
      type: "image/jpeg",
    });
    setSelectedFile(file);

    // Create preview URL
    const previewUrl = URL.createObjectURL(croppedBlob);
    setPreviewImage(previewUrl);
  };
  const handleCropModalClose = () => {
    setShowCropModal(false);
    setTempImageSrc(null);
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      const updateData: UpdateGroupData = {
        name: groupName,
        description,
        privacy,
        post_approval: postApproval,
      };

      if (selectedFile) {
        updateData.media = [selectedFile];
      }

      const response = await updateGroup(group.id.toString(), updateData);

      const newCoverImage =
        response.data.group.coverImage ||
        response.data.group.cover_url ||
        response.data.group.cover_image;

      if (newCoverImage) {
        setCoverImage(newCoverImage);
      }

      if (onSave) {
        onSave(response.data.group);
      }

      setIsEditing(false);
      setPreviewImage(null);
      setSelectedFile(null);

      setSuccessTitle("Update Successful");
      setSuccessMessage("Group settings have been updated successfully!");
      setShowSuccessModal(true);
    } catch (error: any) {
      console.error("Failed to update group settings:", error);
      let errorMessage = "Failed to update group settings. Please try again.";

      if (error.response?.status === 403) {
        errorMessage = "You don't have permission to update group settings.";
      } else if (error.response?.status === 404) {
        errorMessage = "Group not found.";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }

      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setGroupName(group.name);
    setDescription(group.description);
    setCoverImage(group.coverImage);
    setPrivacy(group.privacy || "Public");
    setPostApproval(group.postApproval || false);
    setPreviewImage(null);
    setSelectedFile(null);
    setIsEditing(false);
  };

  const handleDeleteGroup = async () => {
    try {
      setDeleting(true);
      await deleteGroup(group.id.toString());

      setShowDeleteModal(false);

      // Gọi callback nếu có
      if (onDelete) {
        onDelete();
      }

      // Show success modal instead of alert
      setSuccessTitle("Group Deleted");
      setSuccessMessage("The group has been deleted successfully!");
      setShowSuccessModal(true);
    } catch (error: any) {
      console.error("Failed to delete group:", error);
      let errorMessage = "Failed to delete group. Please try again.";

      if (error.response?.status === 403) {
        errorMessage = "Only the group creator can delete the group.";
      } else if (error.response?.status === 404) {
        errorMessage = "Group not found.";
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      }

      toast.error(errorMessage);
    } finally {
      setDeleting(false);
    }
  };

  const handleSuccessModalClose = () => {
    setShowSuccessModal(false);

    // If it was a delete success, navigate to groups page
    if (successTitle === "Group Deleted") {
      navigate("/group");
    }
  };

  const deletedItems = [
    "All group posts and comments",
    "All member data and roles",
    "All group media and files",
    "Join requests and pending invitations",
    "Group settings and configuration",
  ];

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Group Settings
          </h3>
          {!isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105"
            >
              Edit
            </button>
          )}
        </div>

        <div className="space-y-6">
          {/* Cover Image Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Cover Image
            </label>
            <div className="relative">
              <div className="w-full h-72 bg-gray-200 dark:bg-gray-700 rounded-xl overflow-hidden">
                <img
                  src={previewImage || coverImage}
                  alt="Group cover"
                  loading="lazy"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.src = "/api/placeholder/400/128";
                  }}
                />
              </div>
              {isEditing && (
                <div className="absolute bottom-3 right-3">
                  <input
                    id="cover-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <label
                    htmlFor="cover-image-upload"
                    className="flex items-center justify-center bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-full shadow-lg cursor-pointer hover:shadow-xl transition-all duration-200 hover:scale-105 border-2 border-white dark:border-gray-800"
                  >
                    <Camera className="w-5 h-5 text-white" />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Group Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Group Name
            </label>
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
              readOnly={!isEditing}
              placeholder="Enter group name"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full p-3 border border-gray-200 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
              readOnly={!isEditing}
              placeholder="Enter group description"
            />
          </div>

          {/* Privacy Settings */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Privacy Settings
            </label>
            <div className="space-y-3">
              <div
                className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                  privacy === "Public"
                    ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                    : "border-gray-200 dark:border-gray-600"
                } ${!isEditing ? "cursor-not-allowed opacity-60" : ""}`}
                onClick={() => isEditing && setPrivacy("Public")}
              >
                <div className="flex items-center space-x-3">
                  <Unlock
                    className={`w-5 h-5 ${
                      privacy === "Public" ? "text-purple-600" : "text-gray-400"
                    }`}
                  />
                  <div>
                    <p
                      className={`font-medium ${
                        privacy === "Public"
                          ? "text-purple-900 dark:text-purple-100"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      Public Group
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Anyone can find and join this group
                    </p>
                  </div>
                </div>
              </div>

              <div
                className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                  privacy === "Private"
                    ? "border-purple-500 bg-purple-50 dark:bg-purple-900/20"
                    : "border-gray-200 dark:border-gray-600"
                } ${!isEditing ? "cursor-not-allowed opacity-60" : ""}`}
                onClick={() => isEditing && setPrivacy("Private")}
              >
                <div className="flex items-center space-x-3">
                  <Lock
                    className={`w-5 h-5 ${
                      privacy === "Private"
                        ? "text-purple-600"
                        : "text-gray-400"
                    }`}
                  />
                  <div>
                    <p
                      className={`font-medium ${
                        privacy === "Private"
                          ? "text-purple-900 dark:text-purple-100"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      Private Group
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Only members can see posts and join by invitation
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Post Approval Settings */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Post Moderation
            </label>
            <div
              className={`p-4 border rounded-xl transition-all duration-200 ${
                postApproval
                  ? "border-orange-500 bg-orange-50 dark:bg-orange-900/20"
                  : "border-gray-200 dark:border-gray-600"
              } ${!isEditing ? "opacity-60" : ""}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Shield
                    className={`w-5 h-5 ${
                      postApproval ? "text-orange-600" : "text-gray-400"
                    }`}
                  />
                  <div>
                    <p
                      className={`font-medium ${
                        postApproval
                          ? "text-orange-900 dark:text-orange-100"
                          : "text-gray-900 dark:text-white"
                      }`}
                    >
                      Require Post Approval
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      All posts must be approved by admins before being visible
                    </p>
                  </div>
                </div>
                {isEditing && (
                  <button
                    onClick={() => setPostApproval(!postApproval)}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      postApproval
                        ? "bg-orange-600"
                        : "bg-gray-200 dark:bg-gray-700"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        postApproval ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h4 className="text-lg font-semibold text-red-600 dark:text-red-400 mb-4">
              Danger Zone
            </h4>
            <div className="p-4 border border-red-200 dark:border-red-800 rounded-xl bg-red-50 dark:bg-red-900/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-xl font-medium transition-colors duration-200"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Delete Group</span>
                  </button>
                  <div className="border-l border-red-300 dark:border-red-700 pl-4">
                    <h5 className="font-medium text-red-900 dark:text-red-100 mb-1">
                      Permanently delete this group
                    </h5>
                    <p className="text-sm text-red-700 dark:text-red-300">
                      Once you delete this group, there is no going back. Please
                      be certain.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleCancel}
                disabled={loading}
                className="flex items-center space-x-2 bg-gray-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
              >
                <Save className="w-4 h-4" />
                <span>{loading ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
      {tempImageSrc && (
        <ImageCropModal
          isOpen={showCropModal}
          imageSrc={tempImageSrc}
          onClose={handleCropModalClose}
          onCropComplete={handleCropComplete}
          aspectRatio={16 / 5.5}
        />
      )}
      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteGroup}
        title="Delete Group"
        itemName={groupName}
        itemType="group"
        deletedItems={deletedItems}
        loading={deleting}
      />

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={handleSuccessModalClose}
        title={successTitle}
        message={successMessage}
      />
    </>
  );
};

export default GroupSettings;
