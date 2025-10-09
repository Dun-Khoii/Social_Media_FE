import { useState, useCallback } from "react";
import { resendVerificationEmail } from "../api/auth";

interface UseResendVerificationOptions {
  onSuccess?: (email: string) => void;
  onError?: (error: string) => void;
  cooldownDuration?: number; // in seconds
}

export const useResendVerification = (
  options: UseResendVerificationOptions = {}
) => {
  const { onSuccess, onError, cooldownDuration = 60 } = options;

  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string>("");
  const [countdown, setCountdown] = useState(0);
  const [lastSentTime, setLastSentTime] = useState<number | null>(null);

  const resetState = useCallback(() => {
    setIsSuccess(false);
    setError("");
  }, []);

  const startCountdown = useCallback(() => {
    setCountdown(cooldownDuration);
    setLastSentTime(Date.now());

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldownDuration]);

  const resendEmail = useCallback(
    async (email: string) => {
      if (isLoading || countdown > 0) {
        return { success: false, message: "Please wait before resending" };
      }

      setIsLoading(true);
      setError("");
      setIsSuccess(false);

      try {
        const response = await resendVerificationEmail(email);

        if (response.data.success) {
          setIsSuccess(true);
          startCountdown();
          onSuccess?.(email);
          return { success: true, message: response.data.message };
        } else {
          const errorMessage =
            response.data.message || "Failed to send verification email";
          setError(errorMessage);
          onError?.(errorMessage);
          return { success: false, message: errorMessage };
        }
      } catch (error: any) {
        const errorMessage =
          error.response?.data?.message ||
          "An error occurred while sending email";
        setError(errorMessage);
        onError?.(errorMessage);
        return { success: false, message: errorMessage };
      } finally {
        setIsLoading(false);
      }
    },
    [isLoading, countdown, startCountdown, onSuccess, onError]
  );

  const canResend = !isLoading && countdown === 0;

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return {
    // State
    isLoading,
    isSuccess,
    error,
    countdown,
    canResend,
    lastSentTime,

    // Actions
    resendEmail,
    resetState,

    // Utilities
    formatCountdown,
  };
};
