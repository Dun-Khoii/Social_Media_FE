import React, { useEffect, useState } from "react";
import { Flag, MoreHorizontal } from "lucide-react";
import HandlerReportModal from "../PopupNoti/HandlerReportModal";
import DeleteReportedPostModal from "../PopupNoti/DeleteReportedPostModal";
import {
  getReportedPostsInGroup,
  getReportsForPost,
  handleGroupPostReport,
} from "../../../api/groupPosts";
import { restrictMember, banMember } from "../../../api/groups";


type Post = {
  _id: string;
  user_id: {
    _id: string;
    username: string;
    fullName: string;
    avatar_url: string;
  };
  content: string;
  media?: Array<{ url: string; type: string }>;
  created_at: string;
  report_count?: number;
};

type Report = {
  _id: string;
  reporter_id: {
    username: string;
    fullName: string;
  };
  reason: string;
  description?: string;
  created_at: string;
};

interface ReportedPostListProps {
  groupId: string;
}

const ReportedPostList: React.FC<ReportedPostListProps> = ({ groupId }) => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [reports, setReports] = useState<Record<string, Report[]>>({});
  const [confirmApproveOpen, setConfirmApproveOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [approveLoading, setApproveLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const openApproveModal = (postId: string) => {
    setSelectedPostId(postId);
    setConfirmApproveOpen(true);
  };

  const openDeleteModal = (post: Post) => {
    setSelectedPost(post);
    setConfirmDeleteOpen(true);
  };

  const handleApprove = async () => {
    if (!selectedPostId) return;
    setApproveLoading(true);
    try {
      await handleGroupPostReport(selectedPostId, "dismiss_reports");
      setPosts((prev) => prev.filter((p) => p._id !== selectedPostId));
      setExpandedPostId(null);
    } finally {
      setApproveLoading(false);
      setConfirmApproveOpen(false);
    }
  };

  const handleDelete = async (
    action: "delete_only" | "delete_restrict" | "delete_ban"
  ) => {
    if (!selectedPost) return;
    setDeleteLoading(true);

    try {
      // Always delete the post first (this handles deletion and marks violation)
      await handleGroupPostReport(selectedPost._id, "delete_post");

      // Then apply additional actions if needed
      if (action === "delete_restrict") {
        await restrictMember({
          group_id: groupId,
          user_id: selectedPost.user_id._id,
          days: 3,
          restrict_reason: "Posted content that violated group rules",
        });
      } else if (action === "delete_ban") {
        await banMember({
          group_id: groupId,
          user_id: selectedPost.user_id._id,
          ban_reason: "Posted content that violated group rules",
        });
      }

      // Remove post from list
      setPosts((prev) => prev.filter((p) => p._id !== selectedPost._id));
      setExpandedPostId(null);
    } finally {
      setDeleteLoading(false);
      setConfirmDeleteOpen(false);
      setSelectedPost(null);
    }
  };

  useEffect(() => {
    const fetchReportedPosts = async () => {
      setLoading(true);
      try {
        const res = await getReportedPostsInGroup(groupId, 1, 10);
        setPosts(res.data.posts || []);
      } catch (err) {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchReportedPosts();
  }, [groupId]);

  const handleExpand = async (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }
    setExpandedPostId(postId);
    if (!reports[postId]) {
      try {
        const res = await getReportsForPost(postId, 1, 10);
        setReports((prev) => ({ ...prev, [postId]: res.data.reports || [] }));
      } catch {
        setReports((prev) => ({ ...prev, [postId]: [] }));
      }
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white">
        Reported Posts ({posts.length})
      </h3>
      <div className="grid grid-cols-1 gap-4">
        {posts.map((post) => (
          <div
            key={post._id}
            className="relative bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl p-4 shadow-sm min-h-[200px]"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center space-x-3">
                <img
                  src={post.user_id.avatar_url}
                  alt={post.user_id.fullName}
                  loading="lazy"
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white text-sm">
                      {post.user_id.fullName}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(post.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
            <p className="text-gray-900 dark:text-white text-sm mb-3 leading-relaxed">
              {post.content}
            </p>
            {/* Media Preview */}
            {post.media && post.media.length > 0 && (
              <div className="mb-4 rounded-xl overflow-hidden">
                {post.media.length === 1 ? (
                  <div
                    className="relative bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden flex items-center justify-center"
                    style={{ maxHeight: 480 }}
                  >
                    {post.media[0].type === "image" ? (
                      <img
                        src={post.media[0].url}
                        alt="Post content"
                        className="object-contain max-h-[480px] w-auto"
                        loading="lazy"
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display =
                            "none";
                        }}
                      />
                    ) : (
                      <video
                        src={post.media[0].url}
                        controls
                        preload="metadata"
                        className="object-contain max-h-[480px] w-auto"
                        onError={() =>
                          console.error(
                            "Video failed to load:",
                            post.media[0].url
                          )
                        }
                      />
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {post.media.slice(0, 4).map((media, index) => (
                      <div
                        key={index}
                        className={`relative bg-gray-100 dark:bg-gray-700 rounded-lg overflow-hidden flex items-center justify-center ${
                          post.media.length === 3 && index === 0
                            ? "row-span-2 h-56 sm:h-64"
                            : "h-40 sm:h-48"
                        }`}
                      >
                        {media.type === "image" ? (
                          <img
                            src={media.url}
                            alt={`Post content ${index + 1}`}
                            className="max-h-full max-w-full object-contain"
                            loading="lazy"
                            onError={(e) => {
                              (
                                e.currentTarget as HTMLImageElement
                              ).style.display = "none";
                            }}
                          />
                        ) : (
                          <video
                            src={media.url}
                            controls
                            preload="metadata"
                            className="max-h-full max-w-full object-contain"
                            onError={() =>
                              console.error("Video failed to load:", media.url)
                            }
                          />
                        )}

                        {/* Count overlay */}
                        {post.media.length > 4 && index === 3 && (
                          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                            <span className="text-white text-lg font-bold">
                              +{post.media.length - 4}
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            {/* Reports summary */}
            <div className="mb-2 flex items-center">
              <button
                className={`flex items-center px-3 py-1 rounded-full transition-colors text-xs font-medium
      ${
        expandedPostId === post._id
          ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300 border border-red-300"
          : "bg-red-100 text-red-600 dark:bg-red-800 dark:text-red-400 border border-red-300"
      }
      hover:bg-red-200 dark:hover:bg-red-800`}
                onClick={() => handleExpand(post._id)}
              >
                <Flag className="w-3 h-3 mr-1 text-red-500" />
                {expandedPostId === post._id ? "Hide reports" : "View reports"}
                <span className="ml-2 px-2 py-0.5 rounded-full bg-red-200 text-red-800 dark:bg-red-700 dark:text-white font-bold">
                  {post.report_count || 0}
                </span>
              </button>
            </div>
            {/* Reports detail */}
            {expandedPostId === post._id && reports[post._id] && (
              <div className="mb-3">
                <div className="font-semibold text-sm text-red-700 dark:text-red-400 mb-1">
                  Reports:
                </div>
                <div className="space-y-2">
                  {reports[post._id].map((report) => (
                    <div
                      key={report._id}
                      className="p-2 rounded-lg bg-red-100 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-gray-900 dark:text-white">
                            {report.reporter_id.fullName}
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            ({report.reporter_id.username})
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-red-200 dark:bg-red-800 text-red-700 dark:text-red-400 ml-2">
                            {report.reason}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">
                          {new Date(report.created_at).toLocaleString()}
                        </span>
                      </div>
                      {report.description && (
                        <div className="mt-1 text-xs text-gray-700 dark:text-gray-300">
                          <span className="font-semibold">Description:</span>{" "}
                          {report.description}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Actions */}
            <div className="mt-4 flex justify-end space-x-2">
              <button
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg text-sm font-medium rounded-lg"
                onClick={() => openApproveModal(post._id)}
              >
                Approve
              </button>
              <button
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg"
                onClick={() => openDeleteModal(post)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
      <HandlerReportModal
        isOpen={confirmApproveOpen}
        onClose={() => setConfirmApproveOpen(false)}
        onConfirm={handleApprove}
        loading={approveLoading}
        title="Confirm Approve"
        description="Are you sure you want to approve and dismiss all reports for this post?"
        confirmText="Approve"
      />

      {/* Delete Modal */}
      <DeleteReportedPostModal
        isOpen={confirmDeleteOpen}
        onClose={() => {
          setConfirmDeleteOpen(false);
          setSelectedPost(null);
        }}
        onConfirm={handleDelete}
        loading={deleteLoading}
        memberName={selectedPost?.user_id.fullName || ""}
        postContent={selectedPost?.content || ""}
      />
    </div>
  );
};

export default ReportedPostList;
