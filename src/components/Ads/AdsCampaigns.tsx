import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit3,
  Play,
  Pause,
  Trash2,
  Loader2,
  Eye,
  Calendar,
  DollarSign,
  TrendingUp,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";
import {
  getAllAdsForCurrentUser,
  Ad,
  updateAdStatus,
  updateAd,
  deleteAd,
} from "../../api/ads";
import { useNavigate } from "react-router-dom";
import ConfirmModal from "./Modal/ConfirmModal";
import PostPreviewModal from "./Modal/PostPreViewModal";
import EditCampaignModal, { EditCampaignData } from "./Modal/EditCampaignModal";
import EditConfirmModal from "./Modal/EditConfirmModal";
import DeleteCampaignModal from "./Modal/DeleteCampaignModal";

const AdsCampaigns: React.FC = () => {
  const navigate = useNavigate();
  const [adCampaigns, setAdCampaigns] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedLocations, setExpandedLocations] = useState<{
    [key: string]: boolean;
  }>({});

  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedCampaign, setSelectedCampaign] = useState<Ad | null>(null);
  const [pendingAction, setPendingAction] = useState<"pause" | "play" | null>(
    null
  );
  const [actionLoading, setActionLoading] = useState(false);

  // Post Preview Modal states
  const [showPostPreviewModal, setShowPostPreviewModal] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);

  // Edit Campaign Modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [showEditConfirmModal, setShowEditConfirmModal] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [pendingEditData, setPendingEditData] =
    useState<EditCampaignData | null>(null);

  // Delete Campaign Modal states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleEditCampaign = (campaign: Ad) => {
    setSelectedCampaign(campaign);
    setShowEditModal(true);
  };

  const handleEditModalClose = () => {
    if (editLoading) return;
    setShowEditModal(false);
    setSelectedCampaign(null);
    setPendingEditData(null);
  };

  const handleEditConfirm = (updatedData: EditCampaignData) => {
    setPendingEditData(updatedData);
    setShowEditModal(false);
    setShowEditConfirmModal(true);
  };

  const handleEditConfirmModalClose = () => {
    if (editLoading) return;
    setShowEditConfirmModal(false);
    setPendingEditData(null);
    // Reopen edit modal if user cancels confirmation
    if (selectedCampaign) {
      setShowEditModal(true);
    }
  };

  const handleFinalEditConfirm = async () => {
    if (!selectedCampaign || !pendingEditData) return;

    try {
      setEditLoading(true);

      // Call API to update campaign
      await updateAd(selectedCampaign._id, pendingEditData);

      // Update local state
      setAdCampaigns((prev) =>
        prev.map((campaign) =>
          campaign._id === selectedCampaign._id
            ? {
                ...campaign,
                ...pendingEditData,
                updated_at: new Date().toISOString(),
              }
            : campaign
        )
      );

      // Close modals and reset states
      setShowEditConfirmModal(false);
      setSelectedCampaign(null);
      setPendingEditData(null);

      console.log("Campaign updated successfully");
    } catch (error) {
      console.error("Error updating campaign:", error);
      setError("Failed to update campaign");
    } finally {
      setEditLoading(false);
    }
  };

  // Delete Campaign Functions
  const handleDeleteCampaign = (campaign: Ad) => {
    setSelectedCampaign(campaign);
    setShowDeleteModal(true);
  };

  const handleDeleteModalClose = () => {
    if (deleteLoading) return;
    setShowDeleteModal(false);
    setSelectedCampaign(null);
  };

  const handleConfirmDelete = async () => {
    if (!selectedCampaign) return;

    try {
      setDeleteLoading(true);

      // Call API to delete campaign
      await deleteAd(selectedCampaign._id);

      // Update local state - remove the deleted campaign
      setAdCampaigns((prev) =>
        prev.filter((campaign) => campaign._id !== selectedCampaign._id)
      );

      // Close modal and reset states
      setShowDeleteModal(false);
      setSelectedCampaign(null);

      console.log("Campaign deleted successfully");
    } catch (error) {
      console.error("Error deleting campaign:", error);
      setError("Failed to delete campaign");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCreateCampaign = () => {
    navigate("/ads/create");
  };
  const toggleLocationExpansion = (campaignId: string) => {
    setExpandedLocations((prev) => ({
      ...prev,
      [campaignId]: !prev[campaignId],
    }));
  };

  const handlePausePlay = (campaign: Ad, action: "pause" | "play") => {
    setSelectedCampaign(campaign);
    setPendingAction(action);
    setShowConfirmModal(true);
  };

  const handleContinuePayment = (paymentLink: string) => {
    if (paymentLink) {
      window.open(paymentLink, "_blank");
    } else {
      console.error("Payment link is not available");
    }
  };

  const handleViewDetails = (campaign: Ad) => {
    const postId = campaign.post_id;

    if (postId && typeof postId === "string") {
      setSelectedPostId(postId);
      setShowPostPreviewModal(true);
    } else {
      console.error("Post ID is not available for this campaign", postId);
    }
  };

  const closePostPreviewModal = () => {
    setShowPostPreviewModal(false);
    setSelectedPostId(null);
  };

  const confirmAction = async () => {
    if (!selectedCampaign || !pendingAction) return;

    try {
      setActionLoading(true);

      const newStatus = pendingAction === "pause" ? "paused" : "active";
      await updateAdStatus(selectedCampaign._id, { status: newStatus });

      // Update local state
      setAdCampaigns((prev) =>
        prev.map((campaign) =>
          campaign._id === selectedCampaign._id
            ? { ...campaign, status: newStatus }
            : campaign
        )
      );

      // Close modal and reset states
      setShowConfirmModal(false);
      setSelectedCampaign(null);
      setPendingAction(null);

      console.log(
        `Campaign ${
          pendingAction === "pause" ? "paused" : "resumed"
        } successfully`
      );
    } catch (error) {
      console.error("Error updating campaign status:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const closeModal = () => {
    if (actionLoading) return;
    setShowConfirmModal(false);
    setSelectedCampaign(null);
    setPendingAction(null);
  };

  const getEditAvailability = (startedAt: string | undefined) => {
    if (!startedAt) return { canEdit: false, daysLeft: 0 };

    const startDate = new Date(startedAt);
    const currentDate = new Date();

    // Check if date is valid
    if (isNaN(startDate.getTime())) {
      return { canEdit: false, daysLeft: 0 };
    }

    const diffInMs = currentDate.getTime() - startDate.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const daysLeft = 3 - diffInDays;

    return {
      canEdit: daysLeft > 0,
      daysLeft: Math.max(0, daysLeft),
    };
  };

  useEffect(() => {
    const fetchAds = async () => {
      try {
        setLoading(true);
        const response = await getAllAdsForCurrentUser();

        if (response.data.success) {
          setAdCampaigns(response.data.data);
        } else {
          setError("Failed to fetch ad campaigns");
        }
      } catch (err) {
        setError("Error loading ad campaigns");
        console.error("Error fetching ads:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-gradient-to-r from-green-100 to-green-200 text-green-800 dark:from-green-900/30 dark:to-green-800/30 dark:text-green-400 border border-green-200 dark:border-green-700";
      case "paused":
        return "bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 dark:from-yellow-900/30 dark:to-yellow-800/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-700";
      case "completed":
        return "bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 dark:from-blue-900/30 dark:to-blue-800/30 dark:text-blue-400 border border-blue-200 dark:border-blue-700";
      case "waiting_payment":
        return "bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 dark:from-orange-900/30 dark:to-orange-800/30 dark:text-orange-400 border border-orange-200 dark:border-orange-700";
      case "pending_review":
        return "bg-gradient-to-r from-purple-100 to-purple-200 text-purple-800 dark:from-purple-900/30 dark:to-purple-800/30 dark:text-purple-400 border border-purple-200 dark:border-purple-700";
      case "payment_processing":
        return "bg-gradient-to-r from-indigo-100 to-indigo-200 text-indigo-800 dark:from-indigo-900/30 dark:to-indigo-800/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-700";
      case "payment_failed":
        return "bg-gradient-to-r from-red-100 to-red-200 text-red-800 dark:from-red-900/30 dark:to-red-800/30 dark:text-red-400 border border-red-200 dark:border-red-700";
      case "canceled":
        return "bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 dark:from-gray-700/30 dark:to-gray-600/30 dark:text-gray-400 border border-gray-200 dark:border-gray-600";
      default:
        return "bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 dark:from-gray-700/30 dark:to-gray-600/30 dark:text-gray-400 border border-gray-200 dark:border-gray-600";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "active":
        return "Active";
      case "paused":
        return "Paused";
      case "completed":
        return "Completed";
      case "waiting_payment":
        return "Waiting Payment";
      case "pending_review":
        return "Pending Review";
      case "payment_processing":
        return "Processing Payment";
      case "payment_failed":
        return "Payment Failed";
      case "canceled":
        return "Canceled";
      default:
        return "Unknown";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const calculateProgressPercentage = (
    currentViews: number,
    targetViews: number
  ) => {
    if (targetViews === 0) return 0;
    const percentage = (currentViews / targetViews) * 100;
    return Math.floor(percentage * 10) / 10;
  };

  const formatCurrency = (amount: number, currency: string) => {
    switch (currency) {
      case "VND":
        return `${amount.toLocaleString("vi-VN")} ₫`;
      case "USD":
        return `$${(amount / 100).toFixed(2)}`;
      default:
        return `${amount.toLocaleString()} ${currency}`;
    }
  };

  const formatTargetAudience = (campaign: Ad) => {
    const locations = campaign.target_location;
    const isExpanded = expandedLocations[campaign._id];
    // Show first 2 locations by default
    const displayLocations = isExpanded ? locations : locations.slice(0, 2);
    const hasMoreLocations = locations.length > 2;

    const locationText = displayLocations.join(", ");
    const hiddenCount = locations.length - 2;

    // Format gender
    const formatGenders = (genders: ("male" | "female" | "other")[]) => {
      if (genders.length === 3) return "All genders";
      if (genders.length === 0) return "No gender selected";
      return genders
        .map((g) => g.charAt(0).toUpperCase() + g.slice(1))
        .join(", ");
    };

    // Format age
    const formatAge = (ageRange: { min: number; max: number }) => {
      if (ageRange.min === ageRange.max) {
        return `${ageRange.min} years old`;
      }
      return `${ageRange.min}-${ageRange.max} years old`;
    };

    return {
      gender: formatGenders(campaign.target_gender),
      age: formatAge(campaign.target_age),
      location: locationText,
      hasMoreLocations,
      hiddenCount,
      isExpanded,
    };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins">
              Ad Campaigns
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage and monitor your advertising campaigns
            </p>
          </div>
          <button
            onClick={handleCreateCampaign}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-2xl font-medium hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create New Campaign</span>
          </button>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-3xl p-12 border border-purple-100 dark:border-purple-800">
          <div className="flex flex-col items-center justify-center">
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
              <Loader2 className="w-8 h-8 animate-spin text-white" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Loading Campaigns
            </h4>
            <p className="text-gray-600 dark:text-gray-400">
              Please wait while we fetch your campaigns...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins">
              Ad Campaigns
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Manage and monitor your advertising campaigns
            </p>
          </div>
          <button
            onClick={handleCreateCampaign}
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-2xl font-medium hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Create New Campaign</span>
          </button>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20 rounded-3xl p-8 border border-red-200 dark:border-red-800">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
              <svg
                className="w-6 h-6 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
          </div>
          <h4 className="text-lg font-semibold text-red-800 dark:text-red-400 text-center mb-2">
            Something went wrong
          </h4>
          <p className="text-red-600 dark:text-red-400 text-center mb-6">
            {error}
          </p>
          <div className="flex justify-center">
            <button
              onClick={() => window.location.reload()}
              className="bg-red-500 text-white px-6 py-3 rounded-xl font-medium hover:bg-red-600 transition-all duration-200 hover:shadow-lg"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white font-poppins">
            Ad Campaigns
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Manage and monitor your advertising campaigns
          </p>
        </div>
        <button
          onClick={handleCreateCampaign}
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 rounded-2xl font-medium hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Campaign</span>
        </button>
      </div>

      {adCampaigns.length === 0 ? (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-12 border border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                className="w-10 h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
            </div>
            <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
              No campaigns yet
            </h4>
            <p className="text-gray-600 dark:text-gray-400 mb-8 max-w-md mx-auto">
              Create your first ad campaign to start promoting your content and
              reaching your target audience.
            </p>
            <button
              onClick={handleCreateCampaign}
              className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-4 rounded-2xl font-medium hover:shadow-xl transition-all duration-300 hover:scale-105 flex items-center space-x-3 mx-auto"
            >
              <Plus className="w-5 h-5" />
              <span>Create First Campaign</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid gap-8">
          {adCampaigns.map((campaign) => {
            const editAvailability = getEditAvailability(campaign.started_at);
            return (
              <div
                key={campaign._id}
                className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-3xl p-8 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300"
              >
                {/* Header Section */}
                <div className="flex items-start justify-between mb-6">
                  <div className="flex-1">
                    <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
                      {campaign.campaign_name}
                    </h4>
                    <div className="flex items-center space-x-4">
                      <span
                        className={`px-4 py-2 rounded-xl text-sm font-semibold ${getStatusColor(
                          campaign.status
                        )}`}
                      >
                        {getStatusText(campaign.status)}
                      </span>
                      <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-4 py-2 rounded-xl">
                        <Calendar className="w-4 h-4 mr-2" />
                        Created {formatDate(campaign.created_at)}
                      </div>

                      {/* Edit notification - only for active/paused campaigns */}
                      {campaign.started_at &&
                        (campaign.status === "active" ||
                          campaign.status === "paused") && (
                          <div>
                            {editAvailability.canEdit ? (
                              <div className="flex items-center text-xs text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 px-3 py-1 rounded-lg border border-orange-200 dark:border-orange-700">
                                <Clock className="w-3 h-3 mr-1" />
                                <span>
                                  {editAvailability.daysLeft} days left to edit
                                </span>
                              </div>
                            ) : (
                              <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-3 py-1 rounded-lg border border-gray-200 dark:border-gray-600">
                                <Clock className="w-3 h-3 mr-1" />
                                <span>Edit time expired</span>
                              </div>
                            )}
                          </div>
                        )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {/* View Details */}
                    <button
                      onClick={() => handleViewDetails(campaign)}
                      className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700 text-gray-700 dark:text-gray-200 rounded-xl border border-gray-300 dark:border-gray-600 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-200 group"
                    >
                      <Eye className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      <span className="font-medium">View Details</span>
                    </button>

                    {/* Continue Payment */}
                    {campaign.status === "waiting_payment" &&
                      campaign.payment?.paylink && (
                        <button
                          onClick={() =>
                            handleContinuePayment(campaign.payment.paylink)
                          }
                          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-xl shadow-md hover:shadow-lg hover:scale-[1.03] transition-all duration-200 group"
                        >
                          <DollarSign className="w-4 h-4 group-hover:scale-110 transition-transform" />
                          <span className="font-medium">Continue Payment</span>
                        </button>
                      )}

                    {/* Edit */}
                    {editAvailability.canEdit &&
                      !["canceled", "payment_failed", "completed"].includes(
                        campaign.status
                      ) && (
                        <button
                          onClick={() => handleEditCampaign(campaign)}
                          className="flex items-center justify-center w-10 h-10 bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 rounded-xl border border-blue-200 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50 hover:scale-110 shadow-sm transition-all duration-200"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}

                    {/* Pause/Play */}
                    {(campaign.status === "active" ||
                      campaign.status === "paused") && (
                      <button
                        onClick={() =>
                          handlePausePlay(
                            campaign,
                            campaign.status === "active" ? "pause" : "play"
                          )
                        }
                        className="flex items-center justify-center w-10 h-10 bg-green-50 dark:bg-green-900/30 text-green-500 dark:text-green-400 rounded-xl border border-green-200 dark:border-green-700 hover:bg-green-100 dark:hover:bg-green-900/50 hover:scale-110 shadow-sm transition-all duration-200"
                      >
                        {campaign.status === "active" ? (
                          <Pause className="w-4 h-4" />
                        ) : (
                          <Play className="w-4 h-4" />
                        )}
                      </button>
                    )}

                    {/* Delete */}
                    {campaign.status !== "active" &&
                      campaign.status !== "completed" && (
                        <button
                          onClick={() => handleDeleteCampaign(campaign)}
                          className="flex items-center justify-center w-10 h-10 bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 rounded-xl border border-red-200 dark:border-red-700 hover:bg-red-100 dark:hover:bg-red-900/50 hover:scale-110 shadow-sm transition-all duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                  {/* Budget */}
                  <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-purple-100 to-purple-200 dark:from-purple-900/30 dark:to-purple-800/30 border border-purple-300 dark:border-purple-700 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <DollarSign className="w-6 h-6 text-white" />
                      </div>
                      <p className="ml-3 text-sm font-semibold text-purple-700 dark:text-purple-300 tracking-wide uppercase">
                        Budget
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-purple-900 dark:text-purple-200">
                      {campaign.payment?.amount && campaign.payment?.currency
                        ? formatCurrency(
                            campaign.payment.amount,
                            campaign.payment.currency
                          )
                        : "N/A"}
                    </p>
                  </div>

                  {/* Target Views */}
                  <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/30 dark:to-blue-800/30 border border-blue-300 dark:border-blue-700 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <TrendingUp className="w-6 h-6 text-white" />
                      </div>
                      <p className="ml-3 text-sm font-semibold text-blue-700 dark:text-blue-300 tracking-wide uppercase">
                        Target Views
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-blue-900 dark:text-blue-200">
                      {campaign.target_views.toLocaleString()}
                    </p>
                  </div>

                  {/* Current Views */}
                  <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-900/30 dark:to-emerald-800/30 border border-emerald-300 dark:border-emerald-700 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <Eye className="w-6 h-6 text-white" />
                      </div>
                      <p className="ml-3 text-sm font-semibold text-emerald-700 dark:text-emerald-300 tracking-wide uppercase">
                        Current Views
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-emerald-900 dark:text-emerald-200">
                      {campaign.current_views.toLocaleString()}
                    </p>
                  </div>

                  {/* Interactions */}
                  <div className="group relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br from-rose-100 to-rose-200 dark:from-rose-900/30 dark:to-rose-800/30 border border-rose-300 dark:border-rose-700 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-300">
                    <div className="flex items-center mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-rose-500 to-rose-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform">
                        <svg
                          className="w-6 h-6 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                          />
                        </svg>
                      </div>
                      <p className="ml-3 text-sm font-semibold text-rose-700 dark:text-rose-300 tracking-wide uppercase">
                        Interactions
                      </p>
                    </div>
                    <p className="text-3xl font-extrabold text-rose-900 dark:text-rose-200">
                      {(campaign.total_interactions || 0).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Campaign Progress Only */}
                  <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-2xl p-6 border border-blue-100 dark:border-blue-800">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center mr-3">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                            />
                          </svg>
                        </div>
                        <div>
                          <h5 className="text-base font-bold text-gray-800 dark:text-gray-200">
                            Campaign Progress
                          </h5>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {campaign.current_views.toLocaleString()} of{" "}
                            {campaign.target_views.toLocaleString()} views
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          {calculateProgressPercentage(
                            campaign.current_views,
                            campaign.target_views
                          ).toFixed(1)}
                          %
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 font-medium">
                          Completed
                        </div>
                      </div>
                    </div>

                    <div className="relative mb-1">
                      <div className="w-full bg-gray-300 dark:bg-gray-600 rounded-full h-3 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-600 h-3 rounded-full transition-all duration-500 relative"
                          style={{
                            width: `${Math.max(
                              calculateProgressPercentage(
                                campaign.current_views,
                                campaign.target_views
                              ),
                              2
                            )}%`,
                          }}
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse"></div>
                        </div>
                      </div>
                      <div className="flex justify-between mt-2 text-xs text-gray-500 dark:text-gray-400 font-medium">
                        <span>0</span>
                        <span>{campaign.target_views.toLocaleString()}</span>
                      </div>
                    </div>

                    {/* Target Audience Info - Compact */}
                    <div className="border-t border-blue-200/30 dark:border-blue-700/30 pt-1">
                      <div className="space-y-1">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          <span className="font-medium">Target:</span>{" "}
                          {formatTargetAudience(campaign).gender},{" "}
                          {formatTargetAudience(campaign).age}
                        </p>
                        <div className="flex items-center">
                          <p className="text-xs text-gray-500 dark:text-gray-400 flex-1">
                            <span className="font-medium">Locations:</span>{" "}
                            {formatTargetAudience(campaign).location}
                            {formatTargetAudience(campaign).hasMoreLocations &&
                              !formatTargetAudience(campaign).isExpanded && (
                                <span className="text-gray-400 dark:text-gray-500">
                                  {" "}
                                  and{" "}
                                  {
                                    formatTargetAudience(campaign).hiddenCount
                                  }{" "}
                                  more
                                </span>
                              )}
                          </p>
                          {formatTargetAudience(campaign).hasMoreLocations && (
                            <button
                              onClick={() =>
                                toggleLocationExpansion(campaign._id)
                              }
                              className="flex items-center space-x-1 text-xs text-blue-500 dark:text-blue-400 hover:text-blue-600 dark:hover:text-blue-300 font-medium transition-colors duration-200 ml-2"
                            >
                              <span>
                                {formatTargetAudience(campaign).isExpanded
                                  ? "less"
                                  : "more"}
                              </span>
                              {formatTargetAudience(campaign).isExpanded ? (
                                <ChevronUp className="w-3 h-3" />
                              ) : (
                                <ChevronDown className="w-3 h-3" />
                              )}
                            </button>
                          )}
                          {/*  Modal */}

                          {/* Confirm Modal */}
                          {selectedCampaign && pendingAction && (
                            <ConfirmModal
                              isOpen={showConfirmModal}
                              onClose={closeModal}
                              onConfirm={confirmAction}
                              campaign={selectedCampaign}
                              action={pendingAction}
                              loading={actionLoading}
                            />
                          )}
                          {/* Post Preview Modal */}
                          <PostPreviewModal
                            isOpen={showPostPreviewModal}
                            onClose={closePostPreviewModal}
                            postId={selectedPostId}
                          />

                          {/* Edit Modals */}
                          <EditCampaignModal
                            isOpen={showEditModal}
                            onClose={handleEditModalClose}
                            onConfirm={handleEditConfirm}
                            campaign={selectedCampaign}
                            loading={editLoading}
                          />

                          <EditConfirmModal
                            isOpen={showEditConfirmModal}
                            onClose={handleEditConfirmModalClose}
                            onConfirm={handleFinalEditConfirm}
                            campaign={selectedCampaign}
                            updatedData={pendingEditData}
                            loading={editLoading}
                          />

                          {/* Delete Modal */}
                          <DeleteCampaignModal
                            isOpen={showDeleteModal}
                            onClose={handleDeleteModalClose}
                            onConfirm={handleConfirmDelete}
                            campaign={selectedCampaign}
                            loading={deleteLoading}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdsCampaigns;
