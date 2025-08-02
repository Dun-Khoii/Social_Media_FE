import { MessageCircle } from "lucide-react";
import { motion } from "framer-motion";

const FloatingButton = ({ openWidget, totalUnread }: any) => {
  return (
    <motion.div
      className='fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50'
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      exit={{ scale: 0, rotate: 180 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <motion.button
        onClick={openWidget}
        whileHover={{
          scale: 1.1,
          boxShadow: "0 10px 25px rgba(147, 51, 234, 0.4)",
        }}
        whileTap={{ scale: 0.9 }}
        className='w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg transition-all duration-200 flex items-center justify-center relative backdrop-blur-sm'
        style={{
          boxShadow: "0 8px 32px rgba(147, 51, 234, 0.3)",
        }}
      >
        <MessageCircle className='w-5 h-5 sm:w-6 sm:h-6' />

        {totalUnread > 0 && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className='absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center font-bold shadow-lg'
          >
            {totalUnread > 9 ? "9+" : totalUnread}
          </motion.span>
        )}
      </motion.button>
    </motion.div>
  );
};

export default FloatingButton;
