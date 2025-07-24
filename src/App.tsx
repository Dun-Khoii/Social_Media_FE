import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import AuthPage from "./page/AuthPage";
import HomePage from "./page/HomePage";
import ProfilePage from "./page/ProfilePage";
import GroupPage from "./page/GroupPage";
import EntertainmentPage from "./page/EntertainmentPage";
import PremiumPage from "./components/PremiumPage";
import AdsPage from "./page/AdsPage";
import PhotosPage from "./components/PhotosPage";
import ChatManager from "./components/ChatManager";
import PostPopup from "./components/PostPopup";
import MessagingPopup from "./components/MessagingPopup";
import SettingsPopup from "./components/SettingsPopup";
import CommentPopup from "./components/CommentPopup";
import PremiumUpgradePopup from "./components/PremiumUpgradePopup";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider, useApp } from "./contexts/AppContext";
import ChangePasswordPage from "./page/changepassword";
import ForgotPasswordPage from "./page/forgotPasswordPage";
import GroupManagementPage from "./page/GroupManagementPage";
import SearchResultsPage from "./page/SearchResultsPage";
import OtherUserProfilePage from "./components/OtherUserProfilePage";
import SharePopup from "./components/SharePopup";

function AppContent() {
  const {
    isAuthenticated,
    showPostPopup,
    setShowPostPopup,
    showMessagingPopup,
    setShowMessagingPopup,
    showSettingsPopup,
    setShowSettingsPopup,
    showCommentPopup,
    setShowCommentPopup,
    showPremiumPopup,
    setShowPremiumPopup,
    selectedPost,
    showSharePopup,
    setShowSharePopup,
    posts,
    addPost,
  } = useApp();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#431c66] to-[#a83279]">
      <Router>
        <Routes>
          <Route
            path="/auth"
            element={
              !isAuthenticated ? <AuthPage /> : <Navigate to="/home" replace />
            }
          />
          <Route
            path="/home"
            element={
              isAuthenticated ? <HomePage /> : <Navigate to="/auth" replace />
            }
          />
          <Route
            path="/profile"
            element={
              isAuthenticated ? (
                <ProfilePage />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
          <Route
            path="/profile/photos"
            element={
              isAuthenticated ? <PhotosPage /> : <Navigate to="/auth" replace />
            }
          />
          <Route
            path="/group/:groupId?"
            element={
              isAuthenticated ? <GroupPage /> : <Navigate to="/auth" replace />
            }
          />
          <Route
            path="/entertainment"
            element={
              isAuthenticated ? (
                <EntertainmentPage />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
          <Route path="/changepassword" element={<ChangePasswordPage />} />
          <Route
            path="/ads"
            element={
              isAuthenticated ? <AdsPage /> : <Navigate to="/auth" replace />
            }
          />
          <Route
            path="/forgot-password"
            element={
              !isAuthenticated ? (
                <ForgotPasswordPage />
              ) : (
                <Navigate to="/home" replace />
              )
            }
          />
          <Route
            path="/groups"
            element={
              isAuthenticated ? (
                <GroupManagementPage />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
          <Route path="/search" element={<SearchResultsPage />} />
          <Route
            path="/user/:userId"
            element={
              isAuthenticated ? (
                <OtherUserProfilePage />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
          <Route
            path="/user/:userId"
            element={
              isAuthenticated ? (
                <OtherUserProfilePage />
              ) : (
                <Navigate to="/auth" replace />
              )
            }
          />
          <Route
            path="/"
            element={
              <Navigate to={isAuthenticated ? "/home" : "/auth"} replace />
            }
          />
        </Routes>

        {/* Global Components */}
        {isAuthenticated && <ChatManager />}

        {/* Popups */}
        <PostPopup
          isOpen={showPostPopup}
          onClose={() => setShowPostPopup(false)}
          onPost={addPost}
        />
        <MessagingPopup
          isOpen={showMessagingPopup}
          onClose={() => setShowMessagingPopup(false)}
        />
        <SettingsPopup
          isOpen={showSettingsPopup}
          onClose={() => setShowSettingsPopup(false)}
        />
        <CommentPopup
          isOpen={showCommentPopup}
          onClose={() => setShowCommentPopup(false)}
          post={selectedPost}
        />
        <PremiumUpgradePopup
          isOpen={showPremiumPopup}
          onClose={() => setShowPremiumPopup(false)}
        />
        <SharePopup
          isOpen={showSharePopup}
          onClose={() => setShowSharePopup(false)}
          post={selectedPost}
        />
      </Router>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  );
}

export default App;
