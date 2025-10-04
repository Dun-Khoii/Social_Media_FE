import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Suggestions from "./Suggestions";
import { Download } from "lucide-react";
import { getUnfriendedUsers } from "../api";
import { toast } from "react-toastify";

const RightSidebar = () => {
  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="h-full flex flex-col bg-gradient-to-b from-white/95 via-[#FCCBF0]/20 to-white/90 dark:from-gray-800/95 dark:via-[#1B2062]/30 dark:to-gray-800/90 backdrop-blur-xl p-5 transition-all duration-300 rounded-2xl"
      style={{
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
      }}
    >
      {/* Suggestions */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-4 max-w-full flex-1 overflow-y-hidden relative"
      >
        <Suggestions />
      </motion.div>

      {/* Download App */}
      <div
        className="mt-2 flex-initial bg-gradient-to-br from-[#FCCBF0]/40 to-[#FF5A57]/20 dark:from-[#1B2062]/30 dark:to-[#6700A3]/20 backdrop-blur-sm rounded-2xl p-4 text-center border border-[#E02F75]/20 dark:border-[#6700A3]/30"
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
          Experience the full DailyVibe on mobile devices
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
      </div>
    </motion.div>
  );
};

export default RightSidebar;
