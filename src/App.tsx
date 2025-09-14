import { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthPage from "./page/AuthPage";
import HomePage from "./page/HomePage";
import GroupPage from "./page/GroupPage";
import EntertainmentPage from "./page/EntertainmentPage";
import AdsPage from "./page/AdsPage";
import PhotosPage from "./components/PhotosPage";
import ProtectedRoute from "./components/PrivateRoute";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider } from "./contexts/AppContext";
import ChangePasswordPage from "./page/changepassword";
import PrivateRoute from "./components/PrivateRoute";
import PostPopup from "./components/PostPopup";
import MessagingPopup from "./components/MessagingPopup";
import CommentPopup from "./components/CommentPopup";
import SettingsPopup from "./components/SettingsPopup";
import PremiumUpgradePopup from "./components/PremiumUpgradePopup";
import GroupManagementPage from "./page/GroupManagementPage";
import FlutterEmbed from "./page/GamePage";
import OtherUserProfilePage from "./components/OtherUserProfilePage";
import SearchResultsPage from "./page/SearchResultsPage";
import GroupAdminView from "./components/Group/Admin/GroupAdminView";
import AdminProtectedRoute from "./components/ProtectedRoute/AdminProtectedRoute";
import CallNotification from "./components/CallNotification";
import ProfilePage from "./page/ProfilePage";
import ViewMyStoriesPage from "./page/ViewMyStoriesPage";
import CreateStoryPage from "./page/CreateStoryPage";

import LoadingScreen from "../src/components/Load/LoadingScreen";

function AppContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#431c66] to-[#a83279]">
      <Router
        future={{
          v7_relativeSplatPath: true,
          v7_startTransition: true,
        }}
      >
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route path="/game" element={<FlutterEmbed />} />
          <Route
            path="/"
            element={<PrivateRoute>{<HomePage />}</PrivateRoute>}
          />
          <Route
            path="/home"
            element={<ProtectedRoute>{<HomePage />}</ProtectedRoute>}
          />
          <Route
            path="/profile/:userId"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile/photos"
            element={<ProtectedRoute>{<PhotosPage />}</ProtectedRoute>}
          />
          <Route
            path="/group/:groupId"
            element={
              <ProtectedRoute>
                <GroupPage />
              </ProtectedRoute>
            }
          >
            <Route
              path="admin"
              element={
                <AdminProtectedRoute>
                  <GroupAdminView />
                </AdminProtectedRoute>
              }
            />
          </Route>
          <Route
            path="/group"
            element={<ProtectedRoute>{<GroupManagementPage />}</ProtectedRoute>}
          />
          <Route
            path="/groups/create"
            element={<ProtectedRoute>{<GroupManagementPage />}</ProtectedRoute>}
          />
          <Route
            path="/entertainment"
            element={<ProtectedRoute>{<EntertainmentPage />}</ProtectedRoute>}
          />
          <Route
            path="/changepassword"
            element={<ProtectedRoute>{<ChangePasswordPage />}</ProtectedRoute>}
          />
          <Route
            path="/ads"
            element={<ProtectedRoute>{<AdsPage />}</ProtectedRoute>}
          />
          <Route
            path="/create-story"
            element={<ProtectedRoute>{<CreateStoryPage />}</ProtectedRoute>}
          />
          <Route
            path="/view-my-stories"
            element={<ProtectedRoute>{<ViewMyStoriesPage />}</ProtectedRoute>}
          />
          <Route
            path="/search"
            element={<ProtectedRoute>{<SearchResultsPage />}</ProtectedRoute>}
          />
        </Routes>

        {/* Global Call Notification Component */}
        <CallNotification />
      </Router>
    </div>
  );
}

function App() {
  const [loading, setLoading] = useState(true);
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFade(true);
      setTimeout(() => setLoading(false), 1000); 
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <AppProvider>
      <ThemeProvider>
        {loading ? <LoadingScreen isFading={fade} /> : <AppContent />}
      </ThemeProvider>
    </AppProvider>
  );
}

export default App;
