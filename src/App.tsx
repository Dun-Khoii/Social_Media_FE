import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useParams,
  Navigate,
} from "react-router-dom";
import { useEffect, useState } from "react";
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
import CreateStoryPage from "./page/CreateStoryPage";
import CallNotification from "./components/Call/CallNotification";
import PublicRoute from "./components/PublicRoute";
import CommentPopup from "./components/CommentPopup";
import PostPopup from "./components/PostPopup";
import { MediaZoomModal } from "./components/Ads/MediaZoomModal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import StoryLayout from "./components/Story/StoryLayout";

function LayoutWithGlobalComponents({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  // Nếu đang ở trang login thì không render global components
  const hideGlobal =
    location.pathname === "/login" ||
    location.pathname.startsWith("/admin") ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/reset-password";
  const {
    showPostPopup,
    setShowPostPopup,
    showCommentPopup,
    selectedPost,
    setShowCommentPopup,
    setSelectedPost,
    showMediaGallery,
    mediaGallery,
    currentMediaIndex,
    setShowMediaGallery,
    setShowEditPostPopup,
    showEditPostPopup,
  } = useApp();
  const { show2FAModal } = useAuth();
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
          {showEditPostPopup && (
            <EditPostPopup
              post={selectedPost}
              isOpen={showEditPostPopup}
              onClose={() => {
                setShowEditPostPopup(false);
                setSelectedPost(null);
                navigate("/", { replace: true });
              }}
            />
          )}
          {showCommentPopup && (
            <CommentPopup
              isOpen={showCommentPopup}
              onClose={() => {
                setShowCommentPopup(false);
                setSelectedPost(null);
              }}
              post={selectedPost}
            />
          )}
          {/* Media Gallery Modal */}
          {showMediaGallery && mediaGallery.length > 0 && (
            <div
              className="fixed inset-0 w-full h-full bg-black/80 backdrop-blur-sm flex items-center justify-center z-[60] overflow-y-hidden"
              onClick={() => setShowMediaGallery(false)}
            >
              <MediaZoomModal
                media={mediaGallery[currentMediaIndex]}
                showNavigation={mediaGallery.length > 1}
                currentIndex={currentMediaIndex}
                totalCount={mediaGallery.length}
              />
            </div>
          )}
          {show2FAModal && <TwoFactorEnable />}
        </>
      )}
    </>
  );
}
import LoadingScreen from "../src/components/Load/LoadingScreen";
import { useAuth } from "./contexts/AuthContext";
import TwoFactorEnable from "./components/2FA/2FAEnable";
import AdminRouter from "./SUPER_ADMIN/AdminRouter";
import ForgotPasswordPage from "./page/forgotPasswordPage";
import ResetPasswordPage from "./page/ResetPassword";
import EditPostPopup from "./components/UpdatePost";
import EmailVerificationSuccess from "./components/EmailVerificationSuccess";
import DriveMad from "./page/Game/drive-mad";

function AppContent() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#431c66] to-[#a83279]">
      <Router>
        <ToastContainer position="top-right" autoClose={3000} />
        <LayoutWithGlobalComponents>
          <Routes>
            <Route
              path="/login"
              element={<PublicRoute>{<AuthPage />}</PublicRoute>}
            />
            <Route
              path="/verify-email"
              element={
                <PublicRoute>{<EmailVerificationSuccess />}</PublicRoute>
              }
            />
            <Route
              path="/forgot-password"
              element={<PublicRoute>{<ForgotPasswordPage />}</PublicRoute>}
            />
            <Route
              path="/reset-password"
              element={<PublicRoute>{<ResetPasswordPage />}</PublicRoute>}
            />
            <Route path="/game" element={<FlutterEmbed />} />
            <Route path="/game/drive-mad" element={<DriveMad />} />
            <Route
              path="/"
              element={<PrivateRoute>{<HomePage />}</PrivateRoute>}
            />
            <Route
              path="/post/:postId"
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
              element={<PrivateRoute>{<GroupManagementPage />}</PrivateRoute>}
            />
            <Route
              path="/groups/create"
              element={<PrivateRoute>{<GroupManagementPage />}</PrivateRoute>}
            />
            <Route
              path="/entertainment"
              element={<PrivateRoute>{<EntertainmentPage />}</PrivateRoute>}
            />
            <Route
              path="/changepassword"
              element={<PrivateRoute>{<ChangePasswordPage />}</PrivateRoute>}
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
              path="/stories/:storyId"
              element={<PrivateRoute>{<StoryLayout />}</PrivateRoute>}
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
            <Route
              path="/ads/payment/success"
              element={<PaymentSuccessPage />}
            />
            <Route path="/ads/payment/cancel" element={<PaymentCancelPage />} />
            <Route path="/admin/*" element={<AdminRouter />} />
          </Routes>
        </LayoutWithGlobalComponents>
      </Router>
    </div>
  );
}

function App() {
  const { loading } = useAuth();
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFade(true);
      setTimeout(() => setLoading(false), 1000);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    const msg = localStorage.getItem("toastMsg");
    if (msg) {
      toast.success(msg);
      localStorage.removeItem("toastMsg");
    }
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
