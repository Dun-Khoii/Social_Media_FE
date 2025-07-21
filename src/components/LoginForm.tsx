import React, { useState, useCallback } from "react";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { validateEmail } from "../utils/validation";
import { forgotPassword } from "../api";
import { LoginData } from "../api";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

interface LoginFormProps {
  onToggleMode: () => void;
}

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

// Constants
const MIN_PASSWORD_LENGTH = 6;

const FIELD_CLASSES = {
  base: "block w-full py-2 sm:py-2.5 border rounded-lg sm:rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm",
  normal: "border-gray-300",
  error: "border-red-300 bg-red-50 focus:ring-red-500",
  focus: "focus:ring-[#6a0dad]",
} as const;

// Separate InputField component to prevent re-render issues
const InputField = React.memo(
  ({
    icon: Icon,
    type,
    name,
    label,
    placeholder,
    value,
    error,
    rightElement,
    onChange,
  }: {
    icon: any;
    type: string;
    name: string;
    label: string;
    placeholder: string;
    value: string;
    error?: string;
    rightElement?: React.ReactNode;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  }) => {
    const getInputClassName = (hasError: boolean, extraClasses = "") => {
      const errorClasses = hasError
        ? FIELD_CLASSES.error
        : FIELD_CLASSES.normal;
      return `${FIELD_CLASSES.base} ${errorClasses} ${FIELD_CLASSES.focus} ${extraClasses}`;
    };

    return (
      <div className="space-y-1">
        <label
          htmlFor={name}
          className="block text-xs sm:text-sm font-medium text-gray-700"
        >
          {label}
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
            <Icon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </div>
          <input
            type={type}
            id={name}
            name={name}
            value={value}
            onChange={onChange}
            className={getInputClassName(
              !!error,
              rightElement
                ? "pl-8 sm:pl-10 pr-8 sm:pr-10"
                : "pl-8 sm:pl-10 pr-3"
            )}
            placeholder={placeholder}
            autoComplete={
              name === "email"
                ? "email"
                : name === "password"
                ? "current-password"
                : "off"
            }
          />
          {rightElement}
        </div>
        {error && (
          <p className="text-xs text-red-600 animate-slide-up">{error}</p>
        )}
      </div>
    );
  }
);

const LoginForm = ({ onToggleMode }: LoginFormProps) => {
  const [formData, setFormData] = useState<LoginData>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  // Helper functions
  const clearFieldError = useCallback((fieldName: string) => {
    setErrors((prev) => {
      if (prev[fieldName as keyof FormErrors]) {
        return { ...prev, [fieldName]: undefined };
      }
      return prev;
    });
  }, []);

  const handleApiError = useCallback((error: any, defaultMessage: string) => {
    const errorMessage = error.response?.data?.message || defaultMessage;
    setErrors({ general: errorMessage });
  }, []);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));
      clearFieldError(name);
    },
    [clearFieldError]
  );

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < MIN_PASSWORD_LENGTH) {
      newErrors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await login(formData.email, formData.password);

      navigate("/", { replace: true });
    } catch (error: any) {
      console.error("Login error:", error);
      handleApiError(error, "Invalid login credentials");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email.trim()) {
      setErrors({ email: "Please enter your email address" });
      return;
    }

    if (!validateEmail(formData.email)) {
      setErrors({ email: "Please enter a valid email address" });
      return;
    }

    setForgotPasswordLoading(true);
    try {
      await forgotPassword({ email: formData.email });
      setErrors({
        general: "Password reset instructions have been sent to your email.",
      });
    } catch (error: any) {
      handleApiError(error, "Failed to send reset email. Please try again.");
    } finally {
      setForgotPasswordLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 font-sans">
      {/* Header */}
      <div className="text-center mb-4">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 font-poppins">
          Login
        </h3>
        <p className="text-gray-600 mt-1 text-sm">Access your Pekoda account</p>
      </div>

      {/* General Error Message */}
      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-2 sm:p-3 text-red-600 text-xs sm:text-sm animate-slide-up">
          {errors.general}
        </div>
      )}

      {/* Email Field */}
      <InputField
        icon={Mail}
        type="email"
        name="email"
        label="Email Address"
        placeholder="Enter your email"
        value={formData.email}
        error={errors.email}
        onChange={handleChange}
      />

      {/* Password Field */}
      <InputField
        icon={Lock}
        type={showPassword ? "text" : "password"}
        name="password"
        label="Password"
        placeholder="Enter your password"
        value={formData.password}
        error={errors.password}
        onChange={handleChange}
        rightElement={
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-2 sm:pr-3 flex items-center transition-colors duration-200"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 hover:text-gray-600" />
            ) : (
              <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 hover:text-gray-600" />
            )}
          </button>
        }
      />

      {/* Forgot Password Link */}
      <div className="text-right">
        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={forgotPasswordLoading}
          className="text-xs sm:text-sm text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline disabled:opacity-50"
        >
          {forgotPasswordLoading ? "Sending..." : "Forgot password?"}
        </button>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full flex justify-center items-center px-3 sm:px-4 py-2 sm:py-2.5 border border-transparent rounded-lg sm:rounded-xl shadow-xl text-sm font-medium text-white bg-[#6a0dad] hover:bg-[#4b0082] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6a0dad] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ease-in-out hover:scale-105 hover:shadow-2xl transform"
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin -ml-1 mr-2 h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-xs sm:text-sm">Logging in...</span>
          </>
        ) : (
          <>
            <span className="text-sm">Login</span>
            <ArrowRight className="ml-1 sm:ml-2 h-3 w-3 sm:h-4 sm:w-4" />
          </>
        )}
      </button>

      {/* Toggle to Register */}
      <div className="text-center pt-2">
        <p className="text-xs sm:text-sm text-gray-600">
          New to Pekoda?{" "}
          <button
            type="button"
            onClick={onToggleMode}
            className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
          >
            Create your account
          </button>
        </p>
      </div>
    </form>
  );
};

export default LoginForm;
