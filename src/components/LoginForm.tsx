import React, { useState } from "react";
import { Mail, Lock, Eye, EyeOff, Loader2, ArrowRight } from "lucide-react";
import { validateEmail } from "../utils/validation";

interface LoginFormProps {
  onToggleMode: () => void;
  onSuccess: (userData: any) => void;
}

interface FormData {
  email: string;
  password: string;
}

interface FormErrors {
  email?: string;
  password?: string;
  general?: string;
}

const LoginForm: React.FC<LoginFormProps> = ({ onToggleMode, onSuccess }) => {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Allow any valid email/password combination to login
      if (formData.email && formData.password) {
        const userData = {
          id: 1,
          name: "Dat Dev",
          email: formData.email,
          username: "datdev",
        };
        onSuccess(userData);
      } else {
        setErrors({ general: "Invalid login information" });
      }
    } catch (error) {
      setErrors({ general: "An error occurred. Please try again." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 font-sans">
      <div className="text-center mb-4">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 font-poppins">
          Login
        </h3>
        <p className="text-gray-600 mt-1 text-sm">Access your Pekoda account</p>
      </div>

      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-2 sm:p-3 text-red-600 text-xs sm:text-sm animate-slide-up">
          {errors.general}
        </div>
      )}

      {/* Email Field */}
      <div className="space-y-1">
        <label
          htmlFor="email"
          className="block text-xs sm:text-sm font-medium text-gray-700"
        >
          Email Address
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
            <Mail className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </div>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`block w-full pl-8 sm:pl-10 pr-3 py-2 sm:py-2.5 border rounded-lg sm:rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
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
          className="block text-xs sm:text-sm font-medium text-gray-700"
        >
          Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
            <Lock className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`block w-full pl-8 sm:pl-10 pr-8 sm:pr-10 py-2 sm:py-2.5 border rounded-lg sm:rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.password
                ? "border-red-300 bg-red-50 focus:ring-red-500"
                : "border-gray-300 focus:ring-[#6a0dad]"
            }`}
            placeholder="Enter your password"
          />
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
        </div>
        {errors.password && (
          <p className="text-xs text-red-600 animate-slide-up">
            {errors.password}
          </p>
        )}
      </div>

      {/* Forgot Password Link */}
      <div className="text-right">
        <button
          type="button"
          onClick={() => (window.location.href = "/forgot-password")}
          className="text-xs sm:text-sm text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
        >
          Forgot Password?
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
