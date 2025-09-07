import {
  BrowserRouter as Router,
  Routes,
  Route,
  useParams,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";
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
import { useAuth } from "./contexts/AuthContext";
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

import ChatWidget from "./components/ChatWidget";

function LayoutWithGlobalComponents({ children }) {
  const location = useLocation();

  // Nếu đang ở trang login thì không render global components
  const hideGlobal = location.pathname === "/login";

  return (
    <>
      {children}
      {!hideGlobal && (
        <>
          <ChatWidget />
          <CallNotification />
        </>
      )}
    </>
  );
}
import ProfilePage from "./page/ProfilePage";
import ViewMyStoriesPage from "./page/ViewMyStoriesPage";
import CreateStoryPage from "./page/CreateStoryPage";
import CallNotification from "./components/Call/CallNotification";
import PublicRoute from "./components/PublicRoute";

function AppContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#431c66] to-[#a83279]">
      <Router>
        <LayoutWithGlobalComponents>
          <Routes>
            <Route
              path="/login"
              element={<PublicRoute>{<AuthPage />}</PublicRoute>}
            />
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
              element={<ProtectedRoute>{<GroupPage />}</ProtectedRoute>}
            />
            <Route
              path="/group"
              element={
                <ProtectedRoute>{<GroupManagementPage />}</ProtectedRoute>
              }
            />
            <Route
              path="/groups/create"
              element={
                <ProtectedRoute>{<GroupManagementPage />}</ProtectedRoute>
              }
            />
            <Route
              path="/entertainment"
              element={<ProtectedRoute>{<EntertainmentPage />}</ProtectedRoute>}
            />
            <Route
              path="/changepassword"
              element={
                <ProtectedRoute>{<ChangePasswordPage />}</ProtectedRoute>
              }
            />
            <Route
              path="/ads"
              element={<ProtectedRoute>{<AdsPage />}</ProtectedRoute>}
            />
            <Route
              path="/view-my-stories"
              element={<ProtectedRoute>{<ViewMyStoriesPage />}</ProtectedRoute>}
            />
            <Route
              path="/search"
              element={<ProtectedRoute>{<SearchResultsPage />}</ProtectedRoute>}
            />
            <Route path="/create-story" element={<CreateStoryPage />} />
          </Routes>
        </LayoutWithGlobalComponents>
      </Router>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AppProvider>
  );
}

export default App;
