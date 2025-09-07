import React, { useEffect, useState, useMemo } from "react";
import { getPostsAvailableForAds } from "../../api/ads";
import type { PostAvailableForAds } from "../../api/ads";
import {
  Check,
  Image as ImageIcon,
  Video as VideoIcon,
  Search,
  Eye,
  ChevronDown,
} from "lucide-react";
import { MediaZoomModal } from "./MediaZoomModal";

interface PostPreviewProps {
  userId?: string;
  onSelectPost: (postId: string) => void;
  selectedPostId?: string;
  limit?: number;
  cols?: { base?: number; sm?: number; md?: number; lg?: number; xl?: number };
}

type Media = { type: string; url: string; filename?: string };
type Item = { _id: string; content: string; media: Media[] };

const PostPreview: React.FC<PostPreviewProps> = ({
  onSelectPost,
  selectedPostId,
  limit = 100,
  cols = { base: 1, sm: 3, md: 3, lg: 3, xl: 3 },
}) => {
  const [allPosts, setAllPosts] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleRows, setVisibleRows] = useState(3);

  // Updated to store all media and current index
  const [selectedMedia, setSelectedMedia] = useState<{
    mediaList: { url: string; type: "image" | "video" }[];
    currentIndex: number;
  } | null>(null);

  const POSTS_PER_ROW = 3;
  const ROWS_TO_LOAD = 3;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const res = await getPostsAvailableForAds();
        const data = (res?.data?.data || []).map((p: PostAvailableForAds) => ({
          _id: p._id,
          content: p.content,
          media: p.media || [],
        }));
        if (mounted) setAllPosts(data);
      } catch (e) {
        if (mounted) setAllPosts([]);
        console.error("Error fetching available posts for ads:", e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Filter posts based on search query
  const filteredPosts = useMemo(() => {
    if (!searchQuery.trim()) return allPosts;
    return allPosts.filter((post) =>
      post.content.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [allPosts, searchQuery]);

  // Get visible posts based on visible rows
  const visiblePosts = useMemo(() => {
    const maxPosts = visibleRows * POSTS_PER_ROW;
    return filteredPosts.slice(0, maxPosts);
  }, [filteredPosts, visibleRows]);

  const canShowMore = filteredPosts.length > visiblePosts.length;

  const handleShowMore = () => {
    setVisibleRows((prev) => prev + ROWS_TO_LOAD);
  };

  // Updated to handle all media of a post
  const handleMediaClick = (post: Item, clickedMediaIndex: number = 0) => {
    const mediaList = post.media
      .filter((media) => media.type === "image" || media.type === "video")
      .map((media) => ({
        url: media.url,
        type:
          media.type === "image" || media.type === "video"
            ? media.type
            : ("image" as "image" | "video"),
      }));

    if (mediaList.length > 0) {
      setSelectedMedia({
        mediaList,
        currentIndex: Math.min(clickedMediaIndex, mediaList.length - 1),
      });
    }
  };

  const closeMediaModal = () => {
    setSelectedMedia(null);
  };

  // Navigation functions for media modal
  const goToNextMedia = () => {
    if (!selectedMedia) return;
    setSelectedMedia((prev) =>
      prev
        ? {
            ...prev,
            currentIndex: (prev.currentIndex + 1) % prev.mediaList.length,
          }
        : null
    );
  };

  const goToPrevMedia = () => {
    if (!selectedMedia) return;
    setSelectedMedia((prev) =>
      prev
        ? {
            ...prev,
            currentIndex:
              prev.currentIndex === 0
                ? prev.mediaList.length - 1
                : prev.currentIndex - 1,
          }
        : null
    );
  };

  const gridCols = "grid grid-cols-1 sm:grid-cols-3";

  return (
    <>
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
        <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">
          Choose a Post to Promote
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Posts with media that are available for advertising
        </p>

        {/* Search Bar */}
        <div className="relative mb-6">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search posts by content..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        {/* Loading skeleton */}
        {loading && (
          <ul className={`${gridCols} gap-4`}>
            {Array.from({ length: 9 }).map((_, i) => (
              <li
                key={i}
                className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-600 animate-pulse"
              >
                <div className="w-full h-56 sm:h-64 bg-gray-200 dark:bg-gray-700" />
                <div className="p-4 space-y-3">
                  <div className="h-3.5 w-5/6 bg-gray-200 dark:bg-gray-700 rounded" />
                  <div className="h-3.5 w-2/3 bg-gray-200 dark:bg-gray-700 rounded" />
                </div>
              </li>
            ))}
          </ul>
        )}

        {!loading && filteredPosts.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            {searchQuery ? (
              <>
                <p>No posts found for "{searchQuery}"</p>
                <p className="text-sm mt-2">Try a different search term</p>
              </>
            ) : (
              <>
                <p>No posts available for advertising</p>
                <p className="text-sm mt-2">
                  Create posts with photos/videos or check if existing posts
                  already have active ads
                </p>
              </>
            )}
          </div>
        )}

        {/* Grid cards */}
        {!loading && visiblePosts.length > 0 && (
          <>
            <ul className={`${gridCols} gap-4`}>
              {visiblePosts.map((post) => {
                const selected = selectedPostId === post._id;
                const first = post.media?.[0] as Media | undefined;
                const isImage = first?.type === "image";
                const isVideo = first?.type === "video";
                const extra = Math.max((post.media?.length || 0) - 1, 0);

                return (
                  <li
                    key={post._id}
                    role="button"
                    tabIndex={0}
                    onClick={() => onSelectPost(post._id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ")
                        onSelectPost(post._id);
                    }}
                    aria-selected={!!selected}
                    className={[
                      "group relative overflow-hidden rounded-2xl border transition-all duration-150 focus:outline-none",
                      selected
                        ? "border-purple-500 ring-2 ring-purple-200 dark:ring-purple-500/20 bg-purple-50/40 dark:bg-purple-500/5"
                        : "border-gray-200 dark:border-gray-600 hover:border-purple-400 hover:shadow-md",
                    ].join(" ")}
                  >
                    {/* Media */}
                    <div className="relative w-full h-56 sm:h-64 bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                      {isImage && (
                        <img
                          src={first!.url}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover"
                          loading="lazy"
                        />
                      )}
                      {!isImage && isVideo && (
                        <video
                          src={first!.url}
                          className="absolute inset-0 w-full h-full object-cover"
                          muted
                          playsInline
                          poster=""
                        />
                      )}
                      {!isImage && !isVideo && (
                        <ImageIcon className="w-10 h-10 text-gray-600 dark:text-gray-300" />
                      )}

                      {/* View Media Button - Updated to pass whole post */}
                      {first && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMediaClick(post, 0);
                          }}
                          className="absolute bottom-2 left-2 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                          title={`View all media (${post.media.length})`}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}

                      {/* Media type indicator */}
                      <div className="absolute top-2 left-2">
                        {isImage && (
                          <div className="flex items-center space-x-1 text-white bg-black/50 px-2 py-1 rounded text-xs">
                            <ImageIcon className="w-3 h-3" />
                            <span>Photo</span>
                          </div>
                        )}
                        {isVideo && (
                          <div className="flex items-center space-x-1 text-white bg-black/50 px-2 py-1 rounded text-xs">
                            <VideoIcon className="w-3 h-3" />
                            <span>Video</span>
                          </div>
                        )}
                      </div>

                      {extra > 0 && (
                        <span className="absolute bottom-2 right-2 text-[11px] px-2 py-0.5 rounded bg-black/60 text-white">
                          +{extra}
                        </span>
                      )}

                      <div
                        className={[
                          "absolute top-2 right-2 w-7 h-7 rounded-full border flex items-center justify-center transition-colors",
                          selected
                            ? "bg-purple-600 border-purple-600 text-white"
                            : "bg-white/80 dark:bg-gray-800/80 border-gray-300 dark:border-gray-600 text-transparent group-hover:text-gray-400",
                        ].join(" ")}
                        aria-hidden="true"
                      >
                        <Check className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4">
                      <p className="text-[15px] leading-snug text-gray-900 dark:text-white line-clamp-3 break-words">
                        {post.content?.trim() || "No content"}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Show More Button */}
            {canShowMore && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={handleShowMore}
                  className="flex items-center space-x-2 px-6 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-xl transition-all duration-200 hover:shadow-md"
                >
                  <span>Show More Posts</span>
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Results Info */}
            <div className="text-center mt-4 text-sm text-gray-500 dark:text-gray-400">
              Showing {visiblePosts.length} of {filteredPosts.length} posts
              {searchQuery && ` for "${searchQuery}"`}
            </div>
          </>
        )}
      </div>

      {/* Media Modal với navigation */}
      {selectedMedia && (
        <div
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/80 backdrop-blur-sm"
          style={{ marginTop: "0px" }}
          onClick={closeMediaModal}
        >
          <MediaZoomModal
            media={selectedMedia.mediaList[selectedMedia.currentIndex]}
            onClose={closeMediaModal}
            showNavigation={selectedMedia.mediaList.length > 1}
            currentIndex={selectedMedia.currentIndex}
            totalCount={selectedMedia.mediaList.length}
            onNext={goToNextMedia}
            onPrev={goToPrevMedia}
          />
        </div>
      )}
    </>
  );
};

export default PostPreview;
