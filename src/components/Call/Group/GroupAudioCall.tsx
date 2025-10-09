import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  User,
  Users,
} from "lucide-react";
import { useRef, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext";

export default function GroupAudioCall({
  remoteUsers,
  chatName,
  chatAvatar,
  isAudioEnabled,
  toggleAudio,
  handleEndCall,
  isMinimized,
  setIsMinimized,
  callDuration,
}: any) {
  const getGridLayout = (count) => {
    if (count === 0) return "grid-cols-1 grid-rows-1";
    if (count === 1) return "grid-cols-1 grid-rows-1"; // full
    if (count === 2) return "grid-cols-2 grid-rows-1"; // 2 bên
    if (count === 3) return "grid-cols-2 grid-rows-2"; // 2 trên 1 dưới
    if (count === 4) return "grid-cols-2 grid-rows-2"; // 2x2
    return "";
  };
  const [currentPage, setCurrentPage] = useState(0);
  const { user } = useAuth();
  // Chia remoteUsers thành từng nhóm 4
  const chunkedUsers = [];
  for (let i = 0; i < remoteUsers.length; i += 4) {
    chunkedUsers.push(remoteUsers.slice(i, i + 4));
  }

  const totalPages = chunkedUsers.length;

  const handlePrev = () => {
    setCurrentPage((prev) => (prev > 0 ? prev - 1 : prev));
  };

  const handleNext = () => {
    setCurrentPage((prev) => (prev < totalPages - 1 ? prev + 1 : prev));
  };

  const isConnected = remoteUsers.length > 0;
  return (
    <div className="flex flex-col h-full py-10 text-white relative">
      {/* Info góc trái */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="absolute top-6 left-6 bg-black/50 backdrop-blur-md px-4 py-3 rounded-xl z-10 space-y-1"
      >
        <img src={chatAvatar} alt="" loading="lazy" className="w-12 h-12 rounded-full" />
        <div>
          <p className="text-white text-sm font-semibold">{chatName}</p>
          <p className="text-gray-300 text-xs">{callDuration}</p>
        </div>
      </motion.div>

      {/* Nút thu nhỏ */}
      <button
        onClick={() => setIsMinimized(!isMinimized)}
        className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/60 rounded-full transition"
      >
        <Minimize2 className="w-5 h-5 text-white" />
      </button>

      {/* Remote users grid */}
      {remoteUsers.length > 0 ? (
        remoteUsers.length <= 4 ? (
          <div
            className={`h-full p-4 grid gap-4 place-items-center ${getGridLayout(
              Math.min(remoteUsers.length, 4)
            )}`}
          >
            {remoteUsers.map((user, index) => (
              <motion.div
                key={user.uid}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 
                       backdrop-blur-sm rounded-2xl overflow-hidden border 
                       border-gray-700/50 hover:border-gray-600/70 shadow-xl 
                       hover:shadow-2xl transition-all duration-300 group flex 
                       items-center justify-center h-full w-full"
              >
                {/* Avatar */}
                <div className="relative z-10 flex flex-col items-center">
                  <div className="relative mb-4">
                    <img
                      src={user.avatar}
                      alt=""
                      loading="lazy"
                      className="w-16 h-16 rounded-full border-4 border-white/20 shadow-lg"
                    />
                    {user.audioTrack && (
                      <div className="absolute inset-0 rounded-full border-4 border-green-500 animate-pulse"></div>
                    )}
                  </div>
                  <p className="text-white font-semibold text-lg mb-2 group-hover:text-blue-400 transition-colors">
                    {user.name}
                  </p>
                  <div className="flex items-center space-x-2">
                    {user.audioTrack ? (
                      <>
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-green-400 text-sm">Đang nói</span>
                      </>
                    ) : (
                      <>
                        <MicOff className="w-4 h-4 text-red-400" />
                        <span className="text-red-400 text-sm">Mic Off</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Mic indicator góc phải */}
                <div className="absolute top-3 right-3">
                  {user.audioTrack ? (
                    <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/30 p-2 rounded-full">
                      <Mic className="w-4 h-4 text-green-400" />
                    </div>
                  ) : (
                    <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/30 p-2 rounded-full">
                      <MicOff className="w-4 h-4 text-red-400" />
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <>
            <div
              className="flex transition-transform duration-500 ease-in-out h-full"
              style={{ transform: `translateX(-${currentPage * 100}%)` }}
            >
              {chunkedUsers.map((group, pageIndex) => (
                <div
                  key={pageIndex}
                  className="w-full h-full flex-shrink-0 p-4 grid gap-4 place-items-center grid-cols-2 grid-rows-2"
                >
                  {group.map((user, index) => (
                    <motion.div
                      key={user.uid}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative bg-gradient-to-br from-gray-800/90 to-gray-900/90 
                       backdrop-blur-sm rounded-2xl overflow-hidden border 
                       border-gray-700/50 hover:border-gray-600/70 shadow-xl 
                       hover:shadow-2xl transition-all duration-300 group flex 
                       items-center justify-center h-full w-full"
                    >
                      {/* Avatar */}
                      <div className="relative z-10 flex flex-col items-center">
                        <div className="relative mb-4">
                          <img
                            src={user.avatar}
                            alt=""
                            loading="lazy"
                            className="w-16 h-16 rounded-full border-4 border-white/20 shadow-lg"
                          />
                          {user.audioTrack && (
                            <div className="absolute inset-0 rounded-full border-4 border-green-500 animate-pulse"></div>
                          )}
                        </div>
                        <p className="text-white font-semibold text-lg mb-2 group-hover:text-blue-400 transition-colors">
                          {user.name}
                        </p>
                        <div className="flex items-center space-x-2">
                          {user.audioTrack ? (
                            <>
                              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                              <span className="text-green-400 text-sm">
                                Đang nói
                              </span>
                            </>
                          ) : (
                            <>
                              <MicOff className="w-4 h-4 text-red-400" />
                              <span className="text-red-400 text-sm">
                                Mic Off
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Mic indicator góc phải */}
                      <div className="absolute top-3 right-3">
                        {user.audioTrack ? (
                          <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/30 p-2 rounded-full">
                            <Mic className="w-4 h-4 text-green-400" />
                          </div>
                        ) : (
                          <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/30 p-2 rounded-full">
                            <MicOff className="w-4 h-4 text-red-400" />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              ))}
            </div>
            {/* Nút Prev / Next */}
            {currentPage > 0 && (
              <button
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 
                         text-white p-2 rounded-full shadow-lg"
              >
                <ChevronLeft size={24} />
              </button>
            )}
            {currentPage < totalPages - 1 && (
              <button
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 
                         text-white p-2 rounded-full shadow-lg"
              >
                <ChevronRight size={24} />
              </button>
            )}
          </>
        )
      ) : (
        <>
          <div className="h-full flex flex-col items-center justify-center text-gray-400">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2 }}
              className="mb-6"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <Users className="w-12 h-12 text-white" />
              </div>
            </motion.div>
            <h3 className="text-xl font-semibold text-white mb-2">
              Waiting for others to join...
            </h3>
          </div>
          <div className="flex items-center justify-center space-x-12 pb-6">
            {/* End Call */}
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={handleEndCall}
              className="relative p-6 bg-gradient-to-br from-red-600 via-red-700 to-red-800 hover:from-red-500 hover:to-red-600 rounded-full transition-all duration-300 shadow-2xl group"
            >
              <PhoneOff className="w-7 h-7 text-white" />
              <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-red-900/90 px-3 py-1 rounded-md text-xs text-white opacity-0 group-hover:opacity-100 transition">
                End Call
              </div>
            </motion.button>
          </div>
        </>
      )}

      {/* Local User Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8, x: 50 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        className="absolute bottom-6 right-6 w-64 h-44 bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl hover:shadow-3xl group hover:scale-105 transition-all duration-300 flex items-center justify-center"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 to-purple-900/30"></div>
        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-2">
            <img
              src={user?.avatar_url || chatAvatar}
              alt=""
              loading="lazy"
              className="w-16 h-16 rounded-full border-4 border-white/20 shadow-lg"
            />
            {isAudioEnabled && (
              <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-pulse"></div>
            )}
          </div>
          <span className="text-white text-sm font-medium mb-1">You</span>
          <div className="flex items-center space-x-1">
            {isAudioEnabled ? (
              <>
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-400 text-xs">Mic On</span>
              </>
            ) : (
              <>
                <MicOff className="w-3 h-3 text-red-400" />
                <span className="text-red-400 text-xs">Mic Off</span>
              </>
            )}
          </div>
        </div>
        <div className="absolute top-2 right-2">
          {isAudioEnabled ? (
            <div className="bg-green-500/20 backdrop-blur-sm border border-green-500/30 p-1 rounded-full">
              <Mic className="w-3 h-3 text-green-400" />
            </div>
          ) : (
            <div className="bg-red-500/20 backdrop-blur-sm border border-red-500/30 p-1 rounded-full">
              <MicOff className="w-3 h-3 text-red-400" />
            </div>
          )}
        </div>
      </motion.div>

      {/* Controls */}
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
            <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-black/90 px-3 py-1 rounded-md text-xs text-white opacity-0 group-hover:opacity-100 transition">
              {isAudioEnabled ? "Turn off Mic" : "Turn on Mic"}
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
            <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-red-900/90 px-3 py-1 rounded-md text-xs text-white opacity-0 group-hover:opacity-100 transition">
              End Call
            </div>
          </motion.button>
        </div>
      )}
    </div>
  );
}
