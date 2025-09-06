import { motion } from "framer-motion";
import { Mic, MicOff, Phone, PhoneOff, Minimize2 } from "lucide-react";

export default function PrivateAudioCall({
  remoteUsers,
  chatName,
  chatAvatar,
  isAudioEnabled,
  toggleAudio,
  handleEndCall,
  callDuration,
  setIsMinimized,
  isMinimized
}: any) {
  const isConnected = remoteUsers.length > 0;

  return (
    <div className="flex flex-col h-full py-10 text-white relative">
      {/* Nút thu nhỏ - góc phải trên */}
      <button
        onClick={() => setIsMinimized(!isMinimized)}
        className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 rounded-full transition"
      >
        <Minimize2 className="w-5 h-5 text-white" />
      </button>

      {/* Top Section */}
      <div className="flex flex-col items-center space-y-4 flex-1 justify-center">
        {isConnected ? (
          <>
            <motion.img
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              src={chatAvatar}
              alt={chatName}
              className="w-32 h-32 rounded-full object-cover shadow-xl"
            />
            <h2 className="text-xl font-semibold">{chatName}</h2>
            <p className="text-sm text-gray-300">Đang trò chuyện</p>

            {/* Thời gian cuộc gọi */}
            {callDuration && (
              <span className="text-sm text-green-400 font-medium">
                {callDuration}
              </span>
            )}

            <div className="flex items-center space-x-2 text-sm">
              {isAudioEnabled ? <Mic size={16} /> : <MicOff size={16} />}
              <span>{isAudioEnabled ? "Mic bật" : "Mic tắt"}</span>
            </div>
          </>
        ) : (
          <>
            <Phone className="w-14 h-14 text-gray-400 animate-pulse" />
            <p className="text-gray-300">Đang gọi {chatName}...</p>
          </>
        )}
      </div>

      {/* Bottom Control Bar */}
      {isConnected && (
        <div className="flex items-center justify-center space-x-12 pb-6">
          {/* Toggle Mic */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={toggleAudio}
            className={`relative p-5 rounded-full transition-all duration-300 shadow-xl group ${
              isAudioEnabled
                ? "bg-gray-700/90 hover:bg-gray-600/90 border border-gray-500/40"
                : "bg-red-600/90 hover:bg-red-500/90 border border-red-400/40"
            }`}
          >
            {isAudioEnabled ? (
              <Mic className="w-7 h-7 text-white" />
            ) : (
              <MicOff className="w-7 h-7 text-white" />
            )}

            {/* Tooltip */}
            <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-black/90 px-3 py-1 rounded-md text-xs text-white opacity-0 group-hover:opacity-100 transition">
              {isAudioEnabled ? "Tắt mic" : "Bật mic"}
            </div>
          </motion.button>

          {/* End Call */}
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleEndCall}
            className="relative p-6 bg-gradient-to-br from-red-600 via-red-700 to-red-800 hover:from-red-500 hover:to-red-600 rounded-full transition-all duration-300 shadow-2xl group"
          >
            <PhoneOff className="w-7 h-7 text-white" />

            {/* Tooltip */}
            <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-red-900/90 px-3 py-1 rounded-md text-xs text-white opacity-0 group-hover:opacity-100 transition">
              Kết thúc
            </div>
          </motion.button>
        </div>
      )}
    </div>
  );
}
