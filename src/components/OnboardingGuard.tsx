import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useOnboardingStatus } from "../hooks/useOnboardingStatus";
import { Loader2 } from "lucide-react";

interface OnboardingGuardProps {
  children: React.ReactNode;
}

/**
 * OnboardingGuard component handles the onboarding flow:
 * 1. If user is not logged in -> redirect to login
 * 2. If email is not verified -> allow access to verify page
 * 3. If email is verified but profile incomplete -> redirect to input-information
 * 4. If everything is complete -> allow normal access
 */
const OnboardingGuard: React.FC<OnboardingGuardProps> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();
  const { status, isLoading: statusLoading } = useOnboardingStatus();
  const location = useLocation();

  // Show loading while checking auth and onboarding status
  if (authLoading || statusLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto mb-4" />
          <p className="text-gray-600">Đang tải...</p>
        </div>
      </div>
    );
  }

  // If not logged in, redirect to login
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If email is not verified, allow access to verification-related pages
  if (!status.isEmailVerified) {
    const allowedPaths = ["/verify-email", "/resend-verification"];
    const currentPath = location.pathname;

    if (!allowedPaths.includes(currentPath)) {
      return <Navigate to="/verify-email" replace />;
    }

    return <>{children}</>;
  }

  // If email is verified but profile is incomplete
  if (status.needsOnboarding) {
    const currentPath = location.pathname;

    // Allow access to the input-information page and logout
    if (currentPath !== "/input-information" && currentPath !== "/logout") {
      return <Navigate to="/input-information" replace />;
    }
  }

  // User has completed onboarding, allow normal access
  return <>{children}</>;
};

export default OnboardingGuard;
