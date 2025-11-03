import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";
import React, { useEffect, Suspense } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AppProvider, useApp } from "./contexts/AppContext";
import PrivateRoute from "./components/PrivateRoute";
import GroupAdminView from "./components/Group/Admin/GroupAdminView";
import AdminProtectedRoute from "./components/ProtectedRoute/AdminProtectedRoute";

import AdsOverview from "./components/Ads/AdsOverview";
import AdsCampaigns from "./components/Ads/AdsCampaigns";
import CreateAd from "./components/Ads/CreateAd";
import ChatWidget from "./components/ChatWidget";
import CallNotification from "./components/Call/CallNotification";
import PublicRoute from "./components/PublicRoute";
import CommentPopup from "./components/CommentPopup";
import PostPopup from "./components/PostPopup";
import { MediaZoomModal } from "./components/Ads/MediaZoomModal";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import StoryLayout from "./components/Story/StoryLayout";

const AuthPage = React.lazy(() => import("./page/AuthPage"));
const HomePage = React.lazy(() => import("./page/HomePage"));
const GroupPage = React.lazy(() => import("./page/GroupPage"));
const AdsPage = React.lazy(() => import("./page/AdsPage"));
const ChangePasswordPage = React.lazy(() => import("./page/changepassword"));
const GroupManagementPage = React.lazy(
  () => import("./page/GroupManagementPage")
);
const SearchResultsPage = React.lazy(() => import("./page/SearchResultsPage"));
const ProfilePage = React.lazy(() => import("./page/ProfilePage"));
const CreateStoryPage = React.lazy(() => import("./page/CreateStoryPage"));
const PaymentSuccessPage = React.lazy(
  () => import("./page/PaymentSuccessPage")
);
const PaymentCancelPage = React.lazy(() => import("./page/PaymentCancelPage"));

function LayoutWithGlobalComponents({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  // Nếu đang ở trang login thì không render global components
  const hideGlobal =
    location.pathname === "/login" ||
    location.pathname.startsWith("/admin") ||
    location.pathname === "/forgot-password" ||
    location.pathname === "/reset-password" ||
    location.pathname === "/resend-verification" ||
    location.pathname === "/verification-pending" ||
    location.pathname === "/verify-email";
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
                navigate("/", { replace: true });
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
import PaymentResultPage from "./page/PaymentResultPage";
import { useAuth } from "./contexts/AuthContext";
import TwoFactorEnable from "./components/2FA/2FAEnable";
import ForgotPasswordPage from "./page/forgotPasswordPage";
import ResetPasswordPage from "./page/ResetPassword";
import EditPostPopup from "./components/UpdatePost";
import EmailVerificationSuccess from "./components/EmailVerificationSuccess";
import DriveMad from "./page/Game/drive-mad";
import ResendVerificationPage from "./page/ResendVerificationPage";
import VerificationPendingPage from "./page/VerificationPendingPage";
import StickHero from "./page/Game/stick-hero";
import TheCube from "./page/Game/the-cube";
import ColoronGame from "./page/Game/coloron-game";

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
              path="/resend-verification"
              element={<ResendVerificationPage />}
            />
            <Route
              path="/verification-pending"
              element={<VerificationPendingPage />}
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
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/game/drive-mad" element={<DriveMad />} />
            <Route path="/game/stick-hero" element={<StickHero />} />
            <Route path="/game/the-cube" element={<TheCube />} />
            <Route path="/game/coloron-game" element={<ColoronGame />} />
            <Route
              path="/"
              element={<PrivateRoute>{<HomePage />}</PrivateRoute>}
            />
            <Route
              path="/post/:postId"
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
            <Route path="/ads/payment/result" element={<PaymentResultPage />} />
            <Route
              path="/ads/payment/success"
              element={<PaymentSuccessPage />}
            />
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
  const { loading } = useAuth();

  useEffect(() => {
    const msg = localStorage.getItem("toastMsg");
    if (msg) {
      toast.success(msg);
      localStorage.removeItem("toastMsg");
    }
    const unlockAudio = () => {
      const audio = new Audio();
      audio.play().catch(() => {});
      window.removeEventListener("click", unlockAudio);
    };
    window.addEventListener("click", unlockAudio);
  }, []);

  return (
    <AppProvider>
      <ThemeProvider>
        <Suspense fallback={<LoadingScreen />}>
          {loading ? <LoadingScreen /> : <AppContent />}
        </Suspense>
      </ThemeProvider>
    </AppProvider>
  );
}

export default App;
