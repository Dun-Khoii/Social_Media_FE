import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import PekodaLogo from "../components/PekodaLogo";
import { Stars, Sparkles } from "lucide-react";
import { useApp } from "../contexts/AppContext";

const AuthPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const navigate = useNavigate();
  const { setIsAuthenticated, setCurrentUser } = useApp();

  const toggleMode = () => {
    setIsLogin(!isLogin);
  };

  const handleAuthSuccess = (userData: any) => {
    setIsAuthenticated(true);
    setCurrentUser(userData);
    navigate("/home");
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-2 sm:p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 text-white/10 animate-pulse-slow">
          <Stars size={20} />
        </div>
        <div className="absolute top-40 right-20 text-white/10 animate-pulse-slow delay-1000">
          <Sparkles size={16} />
        </div>
        <div className="absolute bottom-32 left-20 text-white/10 animate-pulse-slow delay-2000">
          <Stars size={24} />
        </div>
        <div className="absolute bottom-20 right-10 text-white/10 animate-pulse-slow delay-500">
          <Sparkles size={14} />
        </div>
      </div>

      <div className="w-full max-w-5xl mx-auto">
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden animate-slide-up">
          <div className="flex flex-col lg:flex-row min-h-[500px] max-h-[85vh]">
            {/* Left side - Brand illustration */}
            <div className="lg:w-1/2 bg-gradient-to-br from-[#431c66] via-[#6a0dad] to-[#a83279] p-4 sm:p-6 lg:p-8 flex flex-col justify-center items-center relative overflow-hidden">
              {/* Decorative background elements */}
              <div className="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-pink-400/20"></div>
              <div className="absolute top-10 left-10 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse-slow"></div>
              <div className="absolute bottom-20 right-10 w-24 h-24 bg-white/5 rounded-full blur-2xl animate-pulse-slow delay-1000"></div>

              {/* Pekoda logo with enhanced animations */}
              <div className="relative z-10 text-center animate-slide-in-left">
                <div className="mb-4 sm:mb-6 animate-float">
                  <div className="relative">
                    {/* Glow effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full blur-xl opacity-30 animate-pulse-slow"></div>
                    {/* Logo with multiple animations */}
                    <div className="relative transform hover:scale-110 transition-all duration-500 animate-bounce-slow">
                      <PekodaLogo
                        size="lg"
                        showText={true}
                        textColor="text-white"
                        className="animate-glow"
                      />
                    </div>
                  </div>
                </div>

                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white mb-2 sm:mb-3 font-poppins animate-fade-in-up">
                  Welcome to Pekoda
                </h1>
                <p className="text-white/90 text-sm sm:text-base lg:text-lg font-medium mb-3 sm:mb-4 animate-fade-in-up delay-200">
                  Modern design combined with innovative technology
                </p>

                {/* Feature highlights */}
                <div className="space-y-2 text-left max-w-xs animate-fade-in-up delay-400">
                  <div className="flex items-center text-white/80">
                    <div className="w-2 h-2 bg-white rounded-full mr-3 animate-pulse"></div>
                    <span className="text-xs sm:text-sm">
                      Creative design solutions
                    </span>
                  </div>
                  <div className="flex items-center text-white/80">
                    <div className="w-2 h-2 bg-white rounded-full mr-3 animate-pulse delay-300"></div>
                    <span className="text-xs sm:text-sm">
                      Advanced technology
                    </span>
                  </div>
                  <div className="flex items-center text-white/80">
                    <div className="w-2 h-2 bg-white rounded-full mr-3 animate-pulse delay-500"></div>
                    <span className="text-xs sm:text-sm">
                      Professional quality
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side - Auth forms */}
            <div className="lg:w-1/2 p-3 sm:p-4 lg:p-6 flex flex-col justify-center animate-slide-in-right bg-white overflow-y-hidden">
              <div className="w-full max-w-sm mx-auto">
                {/* Header */}
                <div className="text-center mb-3 sm:mb-4">
                  <div className="inline-flex items-center justify-center mb-2 sm:mb-3">
                    <div className="animate-pulse-slow">
                      <PekodaLogo
                        size="md"
                        className="shadow-lg hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1 font-poppins">
                    Pekoda
                  </h2>
                  <p className="text-gray-600 text-sm">
                  </p>
                </div>

                {/* Auth Forms with transition */}
                <div className="relative">
                  <div
                    className={`transition-all duration-500 ease-in-out ${
                      isLogin
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 translate-x-4 absolute inset-0 pointer-events-none"
                    }`}
                  >
                    {isLogin && (
                      <LoginForm
                        onToggleMode={toggleMode}
                        onSuccess={handleAuthSuccess}
                      />
                    )}
                  </div>

                  <div
                    className={`transition-all duration-500 ease-in-out ${
                      !isLogin
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-4 absolute inset-0 pointer-events-none"
                    }`}
                  >
                    {!isLogin && (
                      <RegisterForm
                        onToggleMode={toggleMode}
                        onSuccess={handleAuthSuccess}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-3 sm:mt-4 text-white/70">
          <p className="text-xs">© 2025 Pekoda.</p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
