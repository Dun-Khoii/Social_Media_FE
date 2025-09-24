import React, { useState } from "react";
import { User, Mail, Lock, Eye, EyeOff, Loader2, Rocket } from "lucide-react";
import { validateEmail } from "../utils/validation";
import { register } from "../api";
import { useNavigate } from "react-router-dom";
import TermsPopup from "./TermsPopup";

interface RegisterFormProps {
  onToggleMode: () => void;
}

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

const RegisterForm = ({ onToggleMode }: RegisterFormProps) => {
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsPopup, setShowTermsPopup] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (
      formData.fullName.length < 3 &&
      !/^[a-zA-Z\s]+$/.test(formData.fullName)
    ) {
      newErrors.fullName =
        "Full name must be at least 3 characters long and contain only letters and spaces";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password.trim()) {
      ("Username can only contain letters, numbers, and underscores");
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters long";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password =
        "Password must contain at least one lowercase letter, one uppercase letter, and one number";
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    if (!acceptedTerms) {
      newErrors.general = "Bạn phải đồng ý với Điều khoản dịch vụ để tiếp tục";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Call the register API
      const response = await register({
        fullName: formData.fullName,
        password: formData.password,
        email: formData.email,
      });

      if (response.status === 201) {
        // Registration successful, handle success
        alert(
          "Registration successful! Please check your email to verify your account."
        );
        // Optionally, you can redirect or clear the form
        navigate("/", { replace: true });
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message ||
        "Registration failed. Please try again.";
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2 font-sans scroll-auto">
      <div className="text-center mb-3">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 font-poppins">
          Create Account
        </h3>
        <p className="text-gray-600 mt-1 text-sm">Join the Pekoda community</p>
      </div>

      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-2 text-red-600 text-xs animate-slide-up">
          {errors.general}
        </div>
      )}

      {/* Username Field */}
      <div className="space-y-1">
        <label
          htmlFor="username"
          className="block text-xs font-medium text-gray-700"
        >
          Full Name
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
            <User className="h-3 w-3 text-gray-400" />
          </div>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            className={`block w-full pl-7 pr-3 py-2 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.fullName
                ? "border-red-300 bg-red-50 focus:ring-red-500"
                : "border-gray-300 focus:ring-[#6a0dad]"
            }`}
            placeholder="Enter your full name"
          />
        </div>
        {errors.fullName && (
          <p className="text-xs text-red-600 animate-slide-up">
            {errors.fullName}
          </p>
        )}
      </div>

      {/* Email Field */}
      <div className="space-y-1">
        <label
          htmlFor="email"
          className="block text-xs font-medium text-gray-700"
        >
          Email Address
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
            <Mail className="h-3 w-3 text-gray-400" />
          </div>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`block w-full pl-7 pr-3 py-2 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.email
                ? "border-red-300 bg-red-50 focus:ring-red-500"
                : "border-gray-300 focus:ring-[#6a0dad]"
            }`}
            placeholder="Enter your email"
          />
        </div>
        {errors.email && (
          <p className="text-xs text-red-600 animate-slide-up">
            {errors.email}
          </p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-1">
        <label
          htmlFor="password"
          className="block text-xs font-medium text-gray-700"
        >
          Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
            <Lock className="h-3 w-3 text-gray-400" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`block w-full pl-7 pr-7 py-2 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.password
                ? "border-red-300 bg-red-50 focus:ring-red-500"
                : "border-gray-300 focus:ring-[#6a0dad]"
            }`}
            placeholder="Create a strong password"
          />
          <button
            type="button"
            title={showPassword ? "Hide Password" : "Show Password"}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 pr-2 flex items-center transition-colors duration-200"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOff className="h-3 w-3 text-gray-400 hover:text-gray-600" />
            ) : (
              <Eye className="h-3 w-3 text-gray-400 hover:text-gray-600" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-xs text-red-600 animate-slide-up">
            {errors.password}
          </p>
        )}
      </div>

      {/* Confirm Password Field */}
      <div className="space-y-1">
        <label
          htmlFor="confirmPassword"
          className="block text-xs font-medium text-gray-700"
        >
          Confirm Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
            <Lock className="h-3 w-3 text-gray-400" />
          </div>
          <input
            type={showConfirmPassword ? "text" : "password"}
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={`block w-full pl-7 pr-7 py-2 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.confirmPassword
                ? "border-red-300 bg-red-50 focus:ring-red-500"
                : "border-gray-300 focus:ring-[#6a0dad]"
            }`}
            placeholder="Confirm your password"
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-2 flex items-center transition-colors duration-200"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? (
              <EyeOff className="h-3 w-3 text-gray-400 hover:text-gray-600" />
            ) : (
              <Eye className="h-3 w-3 text-gray-400 hover:text-gray-600" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-red-600 animate-slide-up">
            {errors.confirmPassword}
          </p>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !acceptedTerms}
        className="w-full flex justify-center items-center px-3 py-2 border border-transparent rounded-lg shadow-xl text-sm font-medium text-white bg-[#6a0dad] hover:bg-[#4b0082] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#6a0dad] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 ease-in-out hover:scale-105 hover:shadow-2xl transform"
      >
        {isLoading ? (
          <>
            <Loader2 className="animate-spin -ml-1 mr-2 h-3 w-3" />
            <span className="text-xs">Creating account...</span>
          </>
        ) : (
          <>
            <Rocket className="mr-1 h-3 w-3" />
            <span className="text-sm">Join Pekoda</span>
          </>
        )}
      </button>
      {/* Terms of Service Checkbox */}
      <div className="space-y-3">
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            id="terms"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
            className="mt-1 w-4 h-4 text-[#6a0dad] bg-gray-100 border-gray-300 rounded focus:ring-[#6a0dad] focus:ring-2"
          />
          <label
            htmlFor="terms"
            className="text-xs sm:text-sm text-gray-600 leading-relaxed"
          >
            I agree with{" "}
            <button
              type="button"
              onClick={() => setShowTermsPopup(true)}
              className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
            >
              Terms of Service
            </button>{" "}
            and{" "}
            <button
              type="button"
              onClick={() => setShowTermsPopup(true)}
              className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
            >
              Privacy Policy
            </button>{" "}
            of Pekoda.
          </label>
        </div>
      </div>

      {/* Toggle to Login */}
      <div className="text-center pt-2">
        <p className="text-xs text-gray-600">
          Already have a Pekoda account?{" "}
          <button
            type="button"
            onClick={onToggleMode}
            className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
          >
            Log in here
          </button>
        </p>
      </div>
      {/* Terms Popup */}
      <TermsPopup
        isOpen={showTermsPopup}
        onClose={() => setShowTermsPopup(false)}
      />
    </form>
  );
};

export default RegisterForm;
