import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import AuthPage from "./page/AuthPage";
import HomePage from "./page/HomePage";
import ProfilePage from "./page/ProfilePage";
import GroupPage from "./page/GroupPage";
import EntertainmentPage from "./page/EntertainmentPage";
import AdsPage from "./page/AdsPage";
import PhotosPage from "./components/PhotosPage";
import ProtectedRoute from "./components/PrivateRoute";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider, useApp } from "./contexts/AppContext";
import ChangePasswordPage from "./page/changepassword";
import PrivateRoute from "./components/PrivateRoute";
import { useAuth } from "./contexts/AuthContext";
import PostPopup from "./components/PostPopup";
import MessagingPopup from "./components/MessagingPopup";
import CommentPopup from "./components/CommentPopup";
import SettingsPopup from "./components/SettingsPopup";
import PremiumUpgradePopup from "./components/PremiumUpgradePopup";
import GroupManagementPage from "./page/GroupManagementPage";

function AppContent() {
  //gắn tạm logout
  const { logout } = useAuth();
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#431c66] to-[#a83279]">
      <Router>
        <Routes>
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="/"
            element={<PrivateRoute>{<HomePage />}</PrivateRoute>}
          />
          <Route
            path="/logout"
            element={
              <PrivateRoute>
                <button
                  onClick={() => {
                    logout();
                  }}
                  className="bg-red-500 text-white px-4 py-2 rounded"
                >
                  Logout
                </button>
              </PrivateRoute>
            }
          />
          <Route
            path="/home"
            element={<ProtectedRoute>{<HomePage />}</ProtectedRoute>}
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
        </Routes>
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
