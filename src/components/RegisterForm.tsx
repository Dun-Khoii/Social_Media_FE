import { Listbox } from "@headlessui/react";
import { AlertCircle, ChevronDown, Eye, EyeOff, Loader2, Lock, Mail, Rocket, User } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { register } from "../api";
import { VIETNAM_PROVINCES } from "../constants/vietnamProvinces";
import { validateEmail } from "../utils/validation";
import PrivacyPopup from "./PrivacyPopup";
import TermsPopup from "./TermsPopup";

interface RegisterFormProps {
  onToggleMode: () => void;
}

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  day: number;
  month: number;
  year: number;
  gender: string;
  dateOfBirth?: string;
  location: string;
}

interface FormErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
  dateOfBirth?: string;
  gender?: string;
  day?: string;
  month?: string;
  year?: string;
  location?: string;
}

const months = [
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
];

const inputClasses =
  "block w-full pl-7 pr-3 py-2 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6a0dad] focus:border-transparent transition-all duration-200 ease-in-out hover:shadow-md text-sm";
const defaultFormData: FormData = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  day: 1,
  month: 1,
  year: new Date().getFullYear(),
  gender: "",
  location: "",
};
const locationOptions = [
  ...VIETNAM_PROVINCES.map((province) => ({
    value: province,
    label: province,
  })),
];
const RegisterForm = ({ onToggleMode }: RegisterFormProps) => {
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [errors, setErrors] = useState<FormErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showTermsPopup, setShowTermsPopup] = useState(false);
  const [showPrivacyPopup, setShowPrivacyPopup] = useState(false);
  const [daysInMonth, setDaysInMonth] = useState(31);
  const [submitted, setSubmitted] = useState(false);
  const [searchLocationQuery, setSearchLocationQuery] = useState("");
  const filteredLocations = locationOptions.filter((loc) =>
    loc.label.toLowerCase().includes(searchLocationQuery.toLowerCase())
  );

  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    // Validate Full Name
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full name is required";
    } else if (formData.fullName.trim().length < 3) {
      newErrors.fullName = "Full name must be at least 3 characters";
    } else if (!/^[a-zA-ZÀ-ỹ\s]+$/.test(formData.fullName.trim())) {
      newErrors.fullName = "Full name can only contain letters and spaces";
    }

    // Validate Email
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!validateEmail(formData.email.trim())) {
      newErrors.email = "Please enter a valid email";
    }

    // Validate Password
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (!/(?=.*[a-z])/.test(formData.password)) {
      newErrors.password = "Password must include at least one lowercase letter";
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      newErrors.password = "Password must include at least one uppercase letter";
    } else if (!/(?=.*\d)/.test(formData.password)) {
      newErrors.password = "Password must include at least one number";
    } else if (!/(?=.*[!@#$%^&*])/.test(formData.password)) {
      newErrors.password = "Password must include at least one special character (!@#$%^&*)";
    }

    // Validate Confirm Password
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    // Validate Date of Birth
    if (!formData.year || !formData.month || !formData.day) {
      newErrors.dateOfBirth = "Please enter your complete date of birth";
    } else {
      const birthDate = new Date(formData.year, formData.month - 1, formData.day);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const dayDiff = today.getDate() - birthDate.getDate();

      // Calculate actual age considering month and day
      const actualAge = monthDiff < 0 || (monthDiff === 0 && dayDiff < 0) ? age - 1 : age;

      if (birthDate > today) {
        newErrors.dateOfBirth = "Date of birth cannot be in the future";
      } else if (actualAge < 13) {
        newErrors.dateOfBirth = "You must be at least 13 years old to register";
      } else if (actualAge > 120) {
        newErrors.dateOfBirth = "Please enter a valid date of birth";
      }
    }

    // Validate Gender
    if (!formData.gender) {
      newErrors.gender = "Please select your gender";
    }

    if (!formData.location || formData.location.trim() === "") {
      newErrors.location = "Please select your location";
    }

    // Validate Terms Acceptance
    if (!acceptedTerms) {
      newErrors.general = "You must accept the Terms of Service";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (!validateForm()) return;

    setIsLoading(true);

    try {
      const dob = `${formData.year}-${String(formData.month).padStart(2, "0")}-${String(formData.day).padStart(
        2,
        "0"
      )}`;
      const response = await register({
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
        dateOfBirth: new Date(dob),
        gender: formData.gender,
        location: formData.location,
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
        setSubmitted(false);
      }
    } catch (error: any) {
      setErrors({
        general: error.response?.data?.message || "Registration failed",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const month = formData.month;
    const year = formData.year;
    if (!month || !year) return;

    const days = new Date(year, month, 0).getDate();
    setDaysInMonth(days);

    if (formData.day > days) {
      setFormData((prev) => ({
        ...prev,
        day: 1,
      }));
    }
  }, [formData.month, formData.year]);

  useEffect(() => {
    if (submitted) {
      validateForm();
    }
  }, [formData]);

  const years = Array.from({ length: 70 }, (_, i) => new Date().getFullYear() - i);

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
        <div className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">{icon}</div>
        <input
          type={showValue ? "text" : type}
          id={name}
          name={name}
          value={formData[name]}
          onChange={handleChange}
          placeholder={placeholder}
          className={`${inputClasses} ${
            errors[name] ? "border-red-500 bg-red-50 focus:ring-red-500" : "border-gray-300"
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
          <div className="absolute inset-y-0 right-0 pr-2 items-center group z-10 flex">
            <div className="relative">
              <AlertCircle className="w-5 h-5 text-white bg-red-500 rounded-full cursor-pointer" />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 w-max max-w-xs break-words overflow-hidden pointer-events-none">
                <div className="line-clamp-2">{errors[name]}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-2 font-sans">
      <div className="text-center mb-3">
        <h3 className="text-lg sm:text-xl font-semibold text-gray-900 font-poppins">Create Account</h3>
        <p className="text-gray-600 mt-1 text-sm">Join the DailyVibe community</p>
      </div>

      {/* General error */}
      {errors.general && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded-lg text-sm" role="alert">
          {errors.general}
        </div>
      )}

      {renderInput("fullName", "text", "Enter your full name", <User className="h-3 w-3 text-gray-400" />)}
      {renderInput("email", "email", "Enter your email", <Mail className="h-3 w-3 text-gray-400" />)}

      {/* Date of Birth */}
      <div className="space-y-2">
        <label className="block text-sm text-gray-500 relative">
          Date of Birth
          {errors.dateOfBirth && (
            <div
              className="absolute inset-y-0 right-0 pr-2 flex items-center cursor-pointer"
              title={errors.dateOfBirth}
            >
              <AlertCircle className="text-white bg-red-500 rounded-full w-5 h-5" />
            </div>
          )}
        </label>
        <div className="flex gap-3">
          <Listbox
            value={formData.day}
            onChange={(day) =>
              setFormData((prev) => ({
                ...prev,
                day: day,
              }))
            }
          >
            <div className="relative w-1/3">
              <Listbox.Button className="w-full border px-3 py-2 rounded-lg bg-white dark:bg-gray-700 flex justify-between items-center">
                <span>{formData.day || "Day"}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </Listbox.Button>
              <Listbox.Options className="absolute mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white dark:bg-gray-700 z-10 shadow-lg scrollbar-thin">
                {Array.from({ length: daysInMonth }, (_, i) => (
                  <Listbox.Option
                    key={i + 1}
                    value={i + 1}
                    className={({ active }) =>
                      `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                    }
                  >
                    {i + 1}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </div>
          </Listbox>
          {/* Month */}
          <Listbox
            value={formData.month}
            onChange={(month) =>
              setFormData((prev) => ({
                ...prev,
                month: month,
              }))
            }
          >
            <div className="relative w-1/3">
              <Listbox.Button className="w-full border px-3 py-2 rounded-lg bg-white flex justify-between items-center">
                <span>{months[formData.month - 1]}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </Listbox.Button>
              <Listbox.Options className="absolute mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white shadow-lg z-10 scrollbar-thin">
                {months.map((m, i) => (
                  <Listbox.Option
                    key={i + 1}
                    value={i + 1}
                    className={({ active }) =>
                      `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                    }
                  >
                    {m}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </div>
          </Listbox>

          {/* Year */}
          <Listbox
            value={formData.year}
            onChange={(year) =>
              setFormData((prev) => ({
                ...prev,
                year: year,
              }))
            }
          >
            <div className="relative w-1/3">
              <Listbox.Button
                className={`w-full border px-3 py-2 rounded-lg dark:bg-gray-700 flex justify-between items-center ${
                  errors.dateOfBirth ? "border-red-500 bg-red-50 focus:ring-red-500" : "border-gray-300"
                }`}
              >
                <span>{formData.year || "Year"}</span>
                <ChevronDown className="w-5 h-5 text-gray-400" />
              </Listbox.Button>
              <Listbox.Options className="absolute mt-1 max-h-40 w-full overflow-y-auto rounded-lg bg-white shadow-lg z-10 scrollbar-thin">
                {years.map((y) => (
                  <Listbox.Option
                    key={y}
                    value={y}
                    className={({ active }) =>
                      `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                    }
                  >
                    {y}
                  </Listbox.Option>
                ))}
              </Listbox.Options>
            </div>
          </Listbox>
        </div>
      </div>

      {/* Gender */}
      <div className="space-y-1">
        <label className="block text-sm text-gray-500 relative">
          Gender
          {errors.gender && (
            <div className="absolute inset-y-0 right-0 pr-2 flex items-center cursor-pointer" title={errors.gender}>
              <AlertCircle className="text-white bg-red-500 rounded-full w-5 h-5" />
            </div>
          )}
        </label>
        <div className="flex justify-between gap-4">
          {["male", "female", "other"].map((g) => (
            <label
              key={g}
              className={`flex items-center space-x-1 border rounded-lg px-3 py-2 cursor-pointer hover:shadow-md transition-shadow duration-200 w-full justify-between ${
                errors.gender ? "border-red-500 bg-red-50 focus:ring-red-500" : "border-gray-300"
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
              <span className="text-sm font-medium text-gray-700">{g.charAt(0).toUpperCase() + g.slice(1)}</span>
            </label>
          ))}
        </div>
      </div>
      <div className="space-y-1">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 relative">
          Location{" "}
          {errors.location && (
            <div className="absolute inset-y-0 right-0 pr-2 flex items-center cursor-pointer" title={errors.location}>
              <AlertCircle className="text-white bg-red-500 rounded-full w-5 h-5" />
            </div>
          )}
        </label>
        <Listbox
          value={formData.location || ""}
          onChange={(location) => setFormData((prev) => ({ ...prev, location }))}
        >
          <div className="relative w-full focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
            <Listbox.Button
              className={`w-full border px-3 py-2 rounded-lg dark:bg-gray-700 flex justify-between items-center ${
                errors.location ? "border-red-500 bg-red-50 focus:ring-red-500" : "border-gray-300"
              }`}
            >
              <span>{formData.location || "Select location"}</span>
              <ChevronDown className="w-5 h-5 text-gray-400" />
            </Listbox.Button>
            <Listbox.Options className="absolute z-50 mt-1 max-h-52 w-full overflow-y-auto rounded-lg bg-white dark:bg-gray-700 shadow-lg scrollbar-thin">
              <div className="sticky top-0 bg-white dark:bg-gray-700 px-3 py-2 border-b border-gray-200 dark:border-gray-600">
                <input
                  type="text"
                  placeholder="Search location..."
                  value={searchLocationQuery}
                  onChange={(e) => setSearchLocationQuery(e.target.value)}
                  className="w-full px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md outline-none bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                />
              </div>
              {filteredLocations.map((location) => (
                <Listbox.Option
                  key={location.value}
                  value={location.value}
                  className={({ active }) =>
                    `cursor-pointer select-none px-4 py-2 ${active ? "bg-purple-500 text-white" : "text-gray-900"}`
                  }
                >
                  {location.label}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </div>
        </Listbox>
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
          <label htmlFor="terms" className="text-xs sm:text-sm text-gray-600 leading-relaxed">
            I agree with{" "}
            <button
              type="button"
              onClick={() => setShowTermsPopup(true)}
              tabIndex={-1}
              className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
            >
              Terms
            </button>{" "}
            and{" "}
            <button
              type="button"
              onClick={() => setShowPrivacyPopup(true)}
              tabIndex={-1}
              className="font-medium text-[#6a0dad] hover:text-[#4b0082] transition-colors duration-200 hover:underline"
            >
              Privacy Policy
            </button>{" "}
            of DailyVibe.
          </label>
        </div>
      </div>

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

      <TermsPopup isOpen={showTermsPopup} onClose={() => setShowTermsPopup(false)} />
      <PrivacyPopup isOpen={showPrivacyPopup} onClose={() => setShowPrivacyPopup(false)} />
    </form>
  );
};

export default RegisterForm;
