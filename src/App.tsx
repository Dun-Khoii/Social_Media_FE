import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import AuthPage from "./page/AuthPage";
import HomePage from "./page/HomePage";
import GroupPage from "./page/GroupPage";
import EntertainmentPage from "./page/EntertainmentPage";
import AdsPage from "./page/AdsPage";
import PhotosPage from "./components/PhotosPage";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider, useApp } from "./contexts/AppContext";
import ChangePasswordPage from "./page/changepassword";
import PrivateRoute from "./components/PrivateRoute";
import GroupManagementPage from "./page/GroupManagementPage";
import FlutterEmbed from "./page/GamePage";
import SearchResultsPage from "./page/SearchResultsPage";
import GroupAdminView from "./components/Group/Admin/GroupAdminView";
import AdminProtectedRoute from "./components/ProtectedRoute/AdminProtectedRoute";

import AdsOverview from "./components/Ads/AdsOverview";
import AdsCampaigns from "./components/Ads/AdsCampaigns";
import CreateAd from "./components/Ads/CreateAd";
import PaymentSuccessPage from "./page/PaymentSuccessPage";
import PaymentCancelPage from "./page/PaymentCancelPage";
import ChatWidget from "./components/ChatWidget";
import ProfilePage from "./page/ProfilePage";
import ViewMyStoriesPage from "./page/ViewMyStoriesPage";
import CreateStoryPage from "./page/CreateStoryPage";
import CallNotification from "./components/Call/CallNotification";
import PublicRoute from "./components/PublicRoute";
import CommentPopup from "./components/CommentPopup";
import ImageZoomPopup from "./components/ImageZoomPopup";
import PostPopup from "./components/PostPopup";

function LayoutWithGlobalComponents({ children }) {
  const location = useLocation();

  // Nếu đang ở trang login thì không render global components
  const hideGlobal = location.pathname === "/login";
  const {
    showPostPopup,
    setShowPostPopup,
    showCommentPopup,
    selectedPost,
    setShowCommentPopup,
    showImageZoom,
    setShowImageZoom,
    selectedImage,
  } = useApp();
  return (
    <>
      {children}
      {!hideGlobal && (
        <>
          <ChatWidget />
          <CallNotification />
          <PostPopup
            isOpen={showPostPopup}
            onClose={() => setShowPostPopup(false)}
          />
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
      )}
    </>
  );
}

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
              element={<PrivateRoute>{<HomePage />}</PrivateRoute>}
            />
            <Route
              path="/profile/:userId"
              element={
                <PrivateRoute>
                  <ProfilePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <PrivateRoute>
                  <ProfilePage />
                </PrivateRoute>
              }
            />
            <Route
              path="/profile/photos"
              element={<PrivateRoute>{<PhotosPage />}</PrivateRoute>}
            />
            <Route
              path="/group/:groupId"
              element={<PrivateRoute>{<GroupPage />}</PrivateRoute>}
            />
            <Route
              path="/group"
              element={
                <PrivateRoute>{<GroupManagementPage />}</PrivateRoute>
              }
            />
            <Route
              path="/groups/create"
              element={
                <PrivateRoute>{<GroupManagementPage />}</PrivateRoute>
              }
            />
            <Route
              path="/entertainment"
              element={<PrivateRoute>{<EntertainmentPage />}</PrivateRoute>}
            />
            <Route
              path="/changepassword"
              element={
                <PrivateRoute>{<ChangePasswordPage />}</PrivateRoute>
              }
            />
            <Route
              path="/ads"
              element={<PrivateRoute>{<AdsPage />}</PrivateRoute>}
            >
              <Route index element={<AdsOverview />} />
              <Route path="campaigns" element={<AdsCampaigns />} />
              <Route path="create" element={<CreateAd />} />
            </Route>
            <Route
              path="/view-my-stories"
              element={<PrivateRoute>{<ViewMyStoriesPage />}</PrivateRoute>}
            />
            <Route
              path="/search"
              element={<PrivateRoute>{<SearchResultsPage />}</PrivateRoute>}
            />
            <Route path="/create-story" element={<CreateStoryPage />} />
            <Route
              path="/ads/payment/success"
              element={<PaymentSuccessPage />}
            />
            <Route path="/ads/payment/cancel" element={<PaymentCancelPage />} />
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
