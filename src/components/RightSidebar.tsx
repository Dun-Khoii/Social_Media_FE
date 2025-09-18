import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Suggestions from "./Suggestions";
import { Download } from "lucide-react";
import { getUnfriendedUsers } from "../api";

const RightSidebar = () => {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    // Fetch unfriended users for suggestions
    const fetchSuggestions = async () => {
      try {
        const response = await getUnfriendedUsers();
        if (response.status === 200) {
          setSuggestions(response.data);
        }
      } catch (error) {
        console.error("Error fetching suggestions:", error);
      }
    };

    fetchSuggestions();
  }, []);

  return (
    <motion.div
      initial={{ x: 100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      className="h-full bg-gradient-to-b from-white/95 via-[#FCCBF0]/20 to-white/90 dark:from-gray-800/95 dark:via-[#1B2062]/30 dark:to-gray-800/90 backdrop-blur-xl p-5 transition-all duration-300 rounded-2xl"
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
        className="mb-6"
      >
        <div
          style={{
            maxWidth: "100%",
            maxHeight: "320px",
            overflowY: "auto",
          }}
        >
          <Suggestions suggestions={suggestions} />
        </div>
      </motion.div>

      {/* Download App */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        whileHover={{
          scale: 1.02,
          boxShadow: "0 20px 40px rgba(224, 47, 117, 0.15)",
        }}
        className="mt-2 bg-gradient-to-br from-[#FCCBF0]/40 to-[#FF5A57]/20 dark:from-[#1B2062]/30 dark:to-[#6700A3]/20 backdrop-blur-sm rounded-2xl p-4 text-center border border-[#E02F75]/20 dark:border-[#6700A3]/30"
        style={{
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
        }}
      >
        <motion.div
          whileHover={{
            rotate: 360,
            scale: 1.1,
          }}
          transition={{ duration: 0.6 }}
          className="w-12 h-12 bg-gradient-to-br from-black to-[#FF5A57]/20 rounded-xl mx-auto mb-3 flex items-center justify-center shadow-lg"
        >
          <Download className="w-6 h-6 text-white" />
        </motion.div>
        <h4 className="font-semibold text-gray-900 dark:text-white mb-2 font-poppins">
          Download the App
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Experience the full Pekoda on mobile devices
        </p>
        <button className="group group-hover:before:duration-500 group-hover:after:duration-500 after:duration-500 hover:border-rose-300 hover:before:[box-shadow:_20px_20px_20px_30px_#a21caf] duration-500 before:duration-500 hover:duration-500 underline underline-offset-2 hover:after:-right-8 hover:before:right-12 hover:before:-bottom-8 hover:before:blur hover:underline hover:underline-offset-4 origin-left hover:decoration-2 hover:text-rose-300 relative bg-neutral-800 h-12 w-52 border text-left p-3 text-gray-50 text-base font-bold rounded-lg overflow-hidden before:absolute before:w-12 before:h-12 before:content[''] before:right-1 before:top-1 before:z-10 before:bg-violet-500 before:rounded-full before:blur-lg after:absolute after:z-10 after:w-20 after:h-20 after:content[''] after:bg-rose-300 after:right-8 after:top-3 after:rounded-full after:blur-lg">
          Download App
        </button>
      </motion.div>
    </motion.div>
  );
};

export default RightSidebar;
