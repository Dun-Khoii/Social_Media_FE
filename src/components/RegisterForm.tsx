import React, { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, Loader2, Rocket } from 'lucide-react';
import { validateEmail } from '../utils/validation';

interface RegisterFormProps {
  onToggleMode: () => void;
  onSuccess: (userData: any) => void;
}

interface FormData {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface FormErrors {
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onToggleMode, onSuccess }) => {
  const [formData, setFormData] = useState<FormData>({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    } else if (!/^[a-zA-Z0-9_]+$/.test(formData.username)) {
      newErrors.username = 'Username can only contain letters, numbers, and underscores';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful registration
      const userData = {
        id: Date.now(),
        name: formData.username,
        email: formData.email,
        username: formData.username
      };
      
      onSuccess(userData);
    } catch (error) {
      setErrors({ general: 'An error occurred. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 font-sans">
      <div className="text-center mb-4">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 font-poppins">Create Account</h3>
        {/* <p className="text-gray-600 mt-1 text-sm">Join the Pekoda community</p> */}
      </div>

      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-2 sm:p-3 text-red-600 text-xs sm:text-sm animate-slide-up">
          {errors.general}
        </div>
      )}

      {/* Username Field */}
      <div className="space-y-1">
        <label htmlFor="username" className="block text-xs sm:text-sm font-medium text-gray-700">
          Username
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
            <User className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </div>
          <input
            type="text"
            id="username"
            name="username"
            value={formData.username}
            onChange={handleChange}
            className={`block w-full pl-8 sm:pl-10 pr-3 py-2 sm:py-2.5 border rounded-lg sm:rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.username 
                ? 'border-red-300 bg-red-50 focus:ring-red-500' 
                : 'border-gray-300 focus:ring-[#6a0dad]'
            }`}
            placeholder="Choose your username"
          />
        </div>
        {errors.username && (
          <p className="text-xs text-red-600 animate-slide-up">{errors.username}</p>
        )}
      </div>

      {/* Email Field */}
      <div className="space-y-1">
        <label htmlFor="email" className="block text-xs sm:text-sm font-medium text-gray-700">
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
                ? 'border-red-300 bg-red-50 focus:ring-red-500' 
                : 'border-gray-300 focus:ring-[#6a0dad]'
            }`}
            placeholder="Enter your email"
          />
        </div>
        {errors.email && (
          <p className="text-xs text-red-600 animate-slide-up">{errors.email}</p>
        )}
      </div>

      {/* Password Field */}
      <div className="space-y-1">
        <label htmlFor="password" className="block text-xs sm:text-sm font-medium text-gray-700">
          Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
            <Lock className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </div>
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`block w-full pl-8 sm:pl-10 pr-8 sm:pr-10 py-2 sm:py-2.5 border rounded-lg sm:rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.password 
                ? 'border-red-300 bg-red-50 focus:ring-red-500' 
                : 'border-gray-300 focus:ring-[#6a0dad]'
            }`}
            placeholder="Create a strong password"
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
          <p className="text-xs text-red-600 animate-slide-up">{errors.password}</p>
        )}
      </div>

      {/* Confirm Password Field */}
      <div className="space-y-1">
        <label htmlFor="confirmPassword" className="block text-xs sm:text-sm font-medium text-gray-700">
          Confirm Password
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
            <Lock className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
          </div>
          <input
            type={showConfirmPassword ? 'text' : 'password'}
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={`block w-full pl-8 sm:pl-10 pr-8 sm:pr-10 py-2 sm:py-2.5 border rounded-lg sm:rounded-xl shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm ${
              errors.confirmPassword 
                ? 'border-red-300 bg-red-50 focus:ring-red-500' 
                : 'border-gray-300 focus:ring-[#6a0dad]'
            }`}
            placeholder="Confirm your password"
          />
          <button
            type="button"
            className="absolute inset-y-0 right-0 pr-2 sm:pr-3 flex items-center transition-colors duration-200"
            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          >
            {showConfirmPassword ? (
              <EyeOff className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 hover:text-gray-600" />
            ) : (
              <Eye className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 hover:text-gray-600" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-red-600 animate-slide-up">{errors.confirmPassword}</p>
        )}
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
            <span className="text-xs sm:text-sm">Creating account...</span>
          </>
        ) : (
          <>
            <Rocket className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
            <span className="text-sm">Join Pekoda</span>
          </>
        )}
      </button>

      {/* Toggle to Login */}
      <div className="text-center pt-2">
        <p className="text-xs sm:text-sm text-gray-600">
          Already have a Pekoda account?{' '}
          <button
            type="button"
            onClick={onToggleMode}
            className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
          >
            Log in here
          </button>
        </p>
      </div>
    </form>
  );
};

export default RegisterForm;
