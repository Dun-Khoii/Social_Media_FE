import { useState } from "react";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";
import PekodaLogo from "../components/PekodaLogo";
import { Stars, Sparkles, Download } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "react-toastify";
import { useAuth } from "../contexts/AuthContext";
import Verify2FA from "../components/2FA/Verify2FA";

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { show2FAModal, setShow2FAModal, pendingUser } = useAuth();

  const toggleMode = () => {
    setIsLogin(!isLogin);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-2 sm:p-4 relative overflow-hidden">
      {/* Background decorative elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 text-white/10 animate-pulse-slow">
          <Stars size={40} />
        </div>
        <div className="absolute top-40 right-20 text-white/10 animate-pulse-slow delay-1000">
          <Sparkles size={32} />
        </div>
        <div className="absolute bottom-32 left-20 text-white/10 animate-pulse-slow delay-2000">
          <Stars size={40} />
        </div>
        <div className="absolute bottom-20 right-10 text-white/10 animate-pulse-slow delay-500">
          <Sparkles size={20} />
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
                <div className="mb-4 sm:mb-2 animate-float">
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
                  Experience the full Pekoda on mobile devices
                </p>

                {/* Download App */}
                <motion.div
                  className="mt-2 bg-gradient-to-br from-[#FCCBF0]/40 to-[#FF5A57]/20 dark:from-[#1B2062]/30 dark:to-[#6700A3]/20 backdrop-blur-sm rounded-2xl p-4 text-center border border-[#E02F75]/20 dark:border-[#6700A3]/30"
                  style={{
                    backdropFilter: "blur(10px)",
                    WebkitBackdropFilter: "blur(10px)",
                  }}
                >
                  <motion.div
                    transition={{ duration: 0.6 }}
                    className="w-12 h-12 bg-gradient-to-br from-[#E02F75] to-[#6700A3] rounded-xl mx-auto mb-3 flex items-center justify-center shadow-lg"
                  >
                    <Download className="w-6 h-6 text-white" />
                  </motion.div>
                  <h4 className="font-semibold text-gray-900 dark:text-white mb-2 font-poppins">
                    Download the App
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Experience the full Pekoda on mobile devices
                  </p>
                  <motion.button
                    whileHover={{
                      scale: 1.05,
                      boxShadow: "0 10px 25px rgba(224, 47, 117, 0.4)",
                    }}
                    onClick={() => {
                      toast.info("This feature is coming soon!");
                    }}
                    whileTap={{ scale: 0.95 }}
                    className="w-full bg-gradient-to-r from-[#E02F75] to-[#6700A3] text-white py-2.5 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-[#E02F75]/25"
                  >
                    Download
                  </motion.button>
                </motion.div>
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
                    {isLogin ? "Welcome back!" : "Join our community"}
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
                    {isLogin && <LoginForm onToggleMode={toggleMode} />}
                  </div>

                  <div
                    className={`transition-all duration-500 ease-in-out ${
                      !isLogin
                        ? "opacity-100 translate-x-0"
                        : "opacity-0 -translate-x-4 absolute inset-0 pointer-events-none"
                    }`}
                  >
                    {!isLogin && <RegisterForm onToggleMode={toggleMode} />}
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
      <Verify2FA
        isOpen={show2FAModal}
        onClose={() => setShow2FAModal(false)}
        actionType="login"
        userId={pendingUser?.userId}
      />
    </div>
  );
};

export default AuthPage;
