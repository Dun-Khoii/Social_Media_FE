import React, { useState } from "react";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  Rocket,
  AlertCircle,
} from "lucide-react";
import { validateEmail } from "../utils/validation";
import { register } from "../api";
import TermsPopup from "./TermsPopup";
import { useNavigate } from "react-router-dom";

interface RegisterFormProps {
  onToggleMode: () => void;
}

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  day: string;
  month: string;
  year: string;
  gender: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
  dateOfBirth?: string;
  gender?: string;
}

const inputClasses =
  "block w-full pl-7 pr-3 py-2 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm";
const defaultFormData: FormData = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  day: "1",
  month: "1",
  year: `${new Date().getFullYear()}`,
  gender: "",
};
const RegisterForm = ({ onToggleMode }: RegisterFormProps) => {
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsPopup, setShowTermsPopup] = useState(false);
  const navigate = useNavigate();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (
      formData.fullName.length < 3 ||
      !/^[a-zA-ZÀ-ỹ\s]+$/.test(formData.fullName)
    ) {
      newErrors.fullName =
        "Full name must be at least 3 characters and contain only letters/spaces";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email)) {
      newErrors.email = "Please enter a valid email";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (
      !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])/.test(formData.password)
    ) {
      newErrors.password =
        "Password must include special characters, uppercase, lowercase letters and numbers";
    }

    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    const age = new Date().getFullYear() - parseInt(formData.year);
    if (age < 13) {
      newErrors.dateOfBirth = "You must be at least 13 years old to register";
    }

    if (!formData.gender) {
      newErrors.gender = "Please select your gender";
    }

    if (!acceptedTerms) {
      newErrors.general = "You must accept the Terms of Service";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const dob = `${formData.year}-${String(formData.month).padStart(
        2,
        "0"
      )}-${String(formData.day).padStart(2, "0")}`;
      const response = await register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        dateOfBirth: new Date(dob),
        gender: formData.gender,
      });
      if (response.status === 201) {
        navigate("/verification-pending", {
          state: {
            email: formData.email,
            message: "Registration successful! Please verify your email to continue.",
          },
        });
        setFormData(defaultFormData);
        setAcceptedTerms(false);
        setErrors({});
      }
    } catch (error: any) {
      setErrors({
        general: error.response?.data?.message || "Registration failed",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const renderInput = (
    name: keyof FormData,
    type: string,
    placeholder: string,
    icon: React.ReactNode,
    showToggle?: boolean,
    showValue?: boolean,
    toggleFunc?: () => void
  ) => (
    <div className="space-y-1">
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
          {icon}
        </div>
        <input
          type={showValue ? "text" : type}
          id={name}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className={`${inputClasses} ${
            errors[name]
              ? "border-red-500 bg-red-50 focus:ring-red-500"
              : "border-gray-300"
          } ${showToggle ? "pr-7" : ""}`}
          autoComplete={type === "password" ? "new-password" : "off"}
        />
        {showToggle && toggleFunc && (
          <button
            type="button"
            tabIndex={-1}
            onClick={toggleFunc}
            className="absolute inset-y-0 right-0 pr-2 flex items-center transition-colors duration-200"
          >
            {showValue ? (
              <EyeOff className="h-3 w-3 text-gray-400 hover:text-gray-600" />
            ) : (
              <Eye className="h-3 w-3 text-gray-400 hover:text-gray-600" />
            )}
          </button>
        )}
        {errors[name] && (
          <div
            className="absolute inset-y-0 right-0 pr-2 flex items-center"
            title={errors[name]}
          >
            <AlertCircle className="w-5 h-5 text-white bg-red-500 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-2 font-sans">
      <div className="text-center mb-3">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 font-poppins">
          Create Account
        </h3>
        <p className="text-gray-600 mt-1 text-sm">
          Join the DailyVibe community
        </p>
      </div>

      {renderInput(
        "fullName",
        "text",
        "Enter your full name",
        <User className="h-3 w-3 text-gray-400" />
      )}
      {renderInput(
        "email",
        "email",
        "Enter your email",
        <Mail className="h-3 w-3 text-gray-400" />
      )}

      {/* Date of Birth */}
      <div className="space-y-2">
        <label className="block text-sm text-gray-500 relative">
          Date of Birth
          {errors.dateOfBirth && (
            <div
              className="absolute inset-y-0 right-0 pr-2 flex items-center"
              title={errors.dateOfBirth}
            >
              <AlertCircle className="text-white bg-red-500 rounded-full w-5 h-5" />
            </div>
          )}
        </label>
        <div className="flex gap-3">
          <select
            name="day"
            value={formData.day}
            onChange={handleChange}
            className={`w-1/3 px-3 py-2 border rounded-lg text-sm border-gray-300 focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent ${
              errors.dateOfBirth ? "border-red-500" : "border-gray-300"
            }`}
          >
            {Array.from({ length: 31 }, (_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
          <select
            name="month"
            value={formData.month}
            onChange={handleChange}
            className={`w-1/3 px-3 py-2 border rounded-lg text-sm border-gray-300 focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent ${
              errors.dateOfBirth ? "border-red-500" : "border-gray-300"
            }`}
          >
            {[
              "January",
              "February",
              "March",
              "April",
              "May",
              "June",
              "July",
              "August",
              "September",
              "October",
              "November",
              "December",
            ].map((m, i) => (
              <option key={i + 1} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            name="year"
            value={formData.year}
            onChange={handleChange}
            className={`w-1/3 px-3 py-2 border rounded-lg text-sm border-gray-300 focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent ${
              errors.dateOfBirth ? "border-red-500" : "border-gray-300"
            }`}
          >
            {Array.from({ length: 70 }, (_, i) => {
              const y = new Date().getFullYear() - i;
              return (
                <option key={y} value={y}>
                  {y}
                </option>
              );
            })}
          </select>
        </div>
      </div>

      {/* Gender */}
      <div className="space-y-1">
        <label className="block text-sm text-gray-500">
          Gender
          {errors.gender && (
            <div
              className="absolute inset-y-0 right-0 pr-2 flex items-center"
              title={errors.gender}
            >
              <AlertCircle className="text-white bg-red-500 rounded-full w-5 h-5" />
            </div>
          )}
        </label>
        <div className="flex justify-between gap-4">
          {["male", "female", "other"].map((g) => (
            <label
              key={g}
              className={`flex items-center space-x-1 border rounded-lg px-3 py-2 cursor-pointer hover:shadow-md transition-shadow duration-200 w-full justify-between ${
                errors.gender ? "border-red-500" : "border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="gender"
                value={g}
                checked={formData.gender === g}
                onChange={handleChange}
                className="h-4 w-4 text-[#6a0dad] border-gray-300 focus:ring-[#6a0dad]"
              />
              <span className="text-sm font-medium text-gray-700">
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </span>
            </label>
          ))}
        </div>
      </div>

      {renderInput(
        "password",
        "password",
        "Create a strong password",
        <Lock className="h-3 w-3 text-gray-400" />,
        true,
        showPassword,
        () => setShowPassword(!showPassword)
      )}
      {renderInput(
        "confirmPassword",
        "password",
        "Confirm your password",
        <Lock className="h-3 w-3 text-gray-400" />,
        true,
        showConfirmPassword,
        () => setShowConfirmPassword(!showConfirmPassword)
      )}

      {/* Submit */}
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
            <span className="text-sm">Join DailyVibe</span>
          </>
        )}
      </button>

      {/* Terms */}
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
              Terms
            </button>{" "}
            and{" "}
            <button
              type="button"
              onClick={() => setShowTermsPopup(true)}
              className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
            >
              Privacy Policy
            </button>{" "}
            of DailyVibe.
          </label>
        </div>
      </div>

      <div className="text-center pt-2">
        <p className="text-xs text-gray-600">
          Already have a DailyVibe account?{" "}
          <button
            type="button"
            onClick={onToggleMode}
            className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
          >
            Log in here
          </button>
        </p>
      </div>

      <TermsPopup
        isOpen={showTermsPopup}
        onClose={() => setShowTermsPopup(false)}
      />
    </form>
  );
};

export default RegisterForm;
