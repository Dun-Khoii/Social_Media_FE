import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getMe } from "../api/auth";

export interface OnboardingStatus {
  isEmailVerified: boolean;
  hasCompletedProfile: boolean;
  needsOnboarding: boolean;
}

export const useOnboardingStatus = () => {
  const { user } = useAuth();
  const [status, setStatus] = useState<OnboardingStatus>({
    isEmailVerified: false,
    hasCompletedProfile: false,
    needsOnboarding: true,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkOnboardingStatus = () => {
      if (!user) {
        setStatus({
          isEmailVerified: false,
          hasCompletedProfile: false,
          needsOnboarding: true,
        });
        setIsLoading(false);
        return;
      }

      const isEmailVerified = user.EmailVerified || false;

      // Check if user has completed basic profile information
      const hasCompletedProfile = !!(
        user.username &&
        user.fullName &&
        user.username.length >= 3 &&
        user.fullName.length >= 2
      );

      const needsOnboarding = isEmailVerified && !hasCompletedProfile;

      setStatus({
        isEmailVerified,
        hasCompletedProfile,
        needsOnboarding,
      });

      setIsLoading(false);
    };

    checkOnboardingStatus();
  }, [user]);

  const refreshUserData = async () => {
    try {
      setIsLoading(true);
      const response = await getMe();
      if (response.data.success) {
        // This would typically update the user in AuthContext
        // The status will be recalculated on the next useEffect run
      }
    } catch (error) {
      console.error("Failed to refresh user data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    status,
    isLoading,
    refreshUserData,
  };
};
