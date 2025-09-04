import { BrowserRouter as Router, Routes, Route, useParams, useNavigate } from "react-router-dom";
import AuthPage from "./page/AuthPage";
import HomePage from "./page/HomePage";
import ProfilePage from "./page/ProfilePage";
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
import CreateStoryPage from "./components/CreateStoryPage";
import OtherUserProfilePage from "./components/OtherUserProfilePage";
import SearchResultsPage from "./page/SearchResultsPage";
import GroupAdminView from "./components/Group/Admin/GroupAdminView";
import AdminProtectedRoute from "./components/ProtectedRoute/AdminProtectedRoute";
import CallNotification from "./components/CallNotification";
import AdsOverview from "./components/Ads/AdsOverview";
import AdsCampaigns from "./components/Ads/AdsCampaigns";
import CreateAd from "./components/Ads/CreateAd";
import AdsAnalytics from "./components/Ads/AdsAnalytics";
import PaymentSuccessPage from './page/PaymentSuccessPage';
import PaymentCancelPage from './page/PaymentCancelPage';

function AppContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#431c66] to-[#a83279]">
      <Router>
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
            element={<ProtectedRoute><GroupPage /></ProtectedRoute>}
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
          >
            <Route index element={<AdsOverview />} />
            <Route path="campaigns" element={<AdsCampaigns />} />
            <Route path="create" element={<CreateAd />} />
            <Route path="analytics" element={<AdsAnalytics />} />
          </Route>
          <Route
            path="/stories"
            element={<ProtectedRoute>{<CreateStoryPage />}</ProtectedRoute>}
          />
          <Route
            path="/search"
            element={<ProtectedRoute>{<SearchResultsPage />}</ProtectedRoute>}
          />
          <Route path="/ads/payment/success" element={<PaymentSuccessPage />} />
          <Route path="/ads/payment/cancel" element={<PaymentCancelPage />} />
        </Routes>

        {/* Global Call Notification Component */}
        <CallNotification />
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
