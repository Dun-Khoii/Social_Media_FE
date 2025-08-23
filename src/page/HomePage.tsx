import { useState, useEffect } from "react";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import DrawerSidebar from "../components/DrawerSidebar";
import MainFeed from "../components/MainFeed";
import RightSidebar from "../components/RightSidebar";
import PostPopup from "../components/PostPopup";
import { useApp } from "../contexts/AppContext";
import CommentPopup from "../components/CommentPopup";
import ChatWidget from "../components/ChatWidget";
import ImageZoomPopup from "../components/ImageZoomPopup";

const HomePage = () => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const {
    error,
    showPostPopup,
    setShowPostPopup,
    showCommentPopup,
    selectedPost,
    setShowCommentPopup,
    showImageZoom,
    setShowImageZoom,
    selectedImage,
  } = useApp();

  const handleMenuClick = () => {
    setIsDrawerOpen(true);
  };

  const handleDrawerClose = () => {
    setIsDrawerOpen(false);
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38]via-gray-900 transition-all duration-300">
        {/* Error Message */}
        {error && (
          <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg">
            {error}
          </div>
        )}
        {/* Drawer Sidebar for Mobile/Tablet */}
        <DrawerSidebar isOpen={isDrawerOpen} onClose={handleDrawerClose} />

        {/* Header positioned to align with main feed */}
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4">
          <div className="lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)] xl:ml-[calc(300px+1.5rem)] xl:mr-[calc(300px+1.5rem)]">
            <Header />
          </div>
        </div>

        {/* Main Layout with proper top spacing */}
        <div className="max-w-screen-2xl mx-auto pt-24 sm:pt-22 px-4">
          {/* Desktop Layout */}
          <div className="hidden lg:grid lg:grid-cols-[280px_1fr_280px] xl:grid-cols-[300px_1fr_300px] gap-6">
            {/* Left Sidebar */}
            <div className="sticky top-28 h-[calc(100vh-8rem)] rounded-2xl shadow-[0px_8px_16px_rgba(0,0,0,0.2),-6px_-6px_12px_rgba(255,255,255,0.6)] overflow-hidden">
              <div className="h-full rounded-2xl">
                <Sidebar />
              </div>
            </div>

            {/* Main Content */}
            <div className="bg-transparent overflow-y-auto min-h-screen">
              <MainFeed />
            </div>

            {/* Right Sidebar */}
            <div className="sticky top-28 h-[calc(100vh-8rem)] rounded-2xl shadow-[0px_8px_16px_rgba(0,0,0,0.2),-6px_-6px_12px_rgba(255,255,255,0.6)] overflow-hidden">
              <div className="h-full bg-gradient-to-b from-white/90 to-[#FCCBF0]/20 dark:from-gray-800/90 dark:to-[#1B2062]/50 rounded-2xl">
                <div className="h-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                  <RightSidebar />
                </div>
              </div>
            </div>
          </div>

          {/* Mobile and Tablet Layout - Only Main Feed */}
          <div className="block lg:hidden">
            <MainFeed />
          </div>
        </div>

        {/* Post Popup */}
        <PostPopup
          isOpen={showPostPopup}
          onClose={() => setShowPostPopup(false)}
        />
      </div>
      <ChatWidget />
      {showCommentPopup && (
        <CommentPopup
          isOpen={showCommentPopup}
          onClose={() => setShowCommentPopup(false)}
          post={selectedPost}
        />
      )}
      {showImageZoom && (
        <ImageZoomPopup
          isOpen={showImageZoom}
          onClose={() => setShowImageZoom(false)}
          imageUrl={selectedImage}
        />
      )}
    </>
  );
};

export default HomePage;
