import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  Users,
  Video,
  VideoOff,
} from "lucide-react";
import { memo, useState } from "react";
import { useAuth } from "../../../contexts/AuthContext";

// Component cho nút điều khiển cuộc gọi
const CallControlButton = memo(
  ({
    icon,
    activeIcon,
    isActive,
    onClick,
    className,
    dangerMode = false,
    tooltip,
  }: {
    icon: React.ReactNode;
    activeIcon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
    className?: string;
    dangerMode?: boolean;
    tooltip: string;
  }) => {
    const baseClassName = `relative ${
      className || ""
    } rounded-full transition-all duration-300 shadow-xl group ${
      dangerMode
        ? "bg-gradient-to-br from-red-600 via-red-700 to-red-800 hover:from-red-500 hover:to-red-600"
        : isActive
        ? "bg-gray-700/90 hover:bg-gray-600/90 border border-gray-500/40"
        : "bg-red-600/90 hover:bg-red-500/90 border border-red-400/40"
    }`;

    return (
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onClick}
        className={baseClassName}
      >
        {isActive ? activeIcon : icon}
        <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-black/90 px-3 py-1 rounded-md text-xs text-white opacity-0 group-hover:opacity-100 transition">
          {tooltip}
        </div>
      </motion.button>
    );
  }
);

// Component hiển thị thông tin người dùng từ xa
const RemoteUserDisplay = memo(
  ({ user, index }: { user: any; index: number }) => {
    const hasVideo = user.videoTrack && user.videoTrack.enabled !== false;

    return (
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
        {/* Video container (if video is enabled) */}
        {hasVideo && (
          <div className="absolute inset-0 bg-black z-0">
            <div
              id={`remote-video-${user.uid}`}
              className="w-full h-full object-cover"
              ref={(el) => {
                if (el) {
                  el.innerHTML = "";
                  user.videoTrack.play(el);
                }
              }}
            />
            {/* Overlay to make text readable */}
            <div className="absolute inset-0 bg-black/30 pointer-events-none" />
          </div>
        )}

        {/* Avatar and user info */}
        {!hasVideo && (
          <div className="relative z-10 flex flex-col items-center">
            <div className="relative mb-4">
              <img
                src={user.avatar}
                alt=""
                className="w-16 h-16 rounded-full border-4 border-white/20 shadow-lg"
              />
              {user.audioTrack && (
                <div className="absolute inset-0 rounded-full border-4 border-green-500 animate-pulse"></div>
              )}
            </div>
            <p className="text-white font-semibold text-lg mb-2 group-hover:text-blue-400 transition-colors">
              {user.name}
            </p>
          </div>
        )}

        {/* Mic indicator góc phải */}
        <div className="absolute top-3 right-3 z-20">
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

        {hasVideo && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-black/50 px-3 py-1 rounded-md text-sm text-white opacity-80">
            {user.name}
          </div>
        )}
      </motion.div>
    );
  }
);

// Component hiển thị thông tin người dùng local
const LocalUserDisplay = memo(
  ({
    avatar,
    isAudioEnabled,
    isVideoEnabled = false,
    localVideoRef = null,
  }: {
    avatar: string;
    isAudioEnabled: boolean;
    isVideoEnabled?: boolean;
    localVideoRef?: React.RefObject<HTMLDivElement> | null;
  }) => {
    const { user } = useAuth();
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8, x: 50 }}
        animate={{ opacity: 1, scale: 1, x: 0 }}
        className="absolute bottom-6 right-6 w-64 h-44 bg-gradient-to-br from-gray-800/90 to-gray-900/90 backdrop-blur-sm rounded-2xl overflow-hidden border-2 border-white/20 shadow-2xl hover:shadow-3xl group hover:scale-105 transition-all duration-300 flex items-center justify-center"
      >
        <div className="relative w-full h-full">
          {/* Video container if video is enabled */}
          {isVideoEnabled && localVideoRef && (
            <div className="absolute inset-0 bg-black z-0">
              <div ref={localVideoRef} className="w-full h-full object-cover" />
              {/* Overlay for better text readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
            </div>
          )}

          {/* Background gradient when no video */}
          {(!isVideoEnabled || !localVideoRef) && (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 to-purple-900/30"></div>
          )}

          <div
            className={`relative z-10 flex flex-col items-center ${
              isVideoEnabled ? "absolute top-0" : "top-1/2 -translate-y-1/2"
            }`}
          >
            {/* Only show avatar when video is off */}
            {(!isVideoEnabled || !localVideoRef) && (
              <div className="relative mb-2">
                <img
                  src={user?.avatar_url || avatar}
                  alt=""
                  className="w-16 h-16 rounded-full border-4 border-white/20 shadow-lg"
                />
                {isAudioEnabled && (
                  <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-pulse"></div>
                )}
              </div>
            )}
            <span className="text-white text-sm font-medium mb-1">You</span>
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
        </div>
      </motion.div>
    );
  }
);

// Component hiển thị khi chưa có ai tham gia
const WaitingForUsersDisplay = memo(
  ({
    handleEndCall,
  }: {
    handleEndCall: () => void;
    handleLeaveCall?: () => void;
  }) => {
    return (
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
          <CallControlButton
            icon={<PhoneOff className="w-7 h-7 text-white" />}
            activeIcon={<PhoneOff className="w-7 h-7 text-white" />}
            isActive={true}
            onClick={handleEndCall}
            dangerMode={true}
            className="p-6"
            tooltip="End Call"
          />
        </div>
      </>
    );
  }
);

const GroupVideoCall = memo(
  ({
    remoteUsers,
    chatName,
    chatAvatar,
    isAudioEnabled,
    isVideoEnabled,
    toggleAudio,
    toggleVideo,
    handleEndCall,
    handleLeaveCall,
    isMinimized,
    setIsMinimized,
    callDuration,
    localVideoRef,
  }: any) => {
    const getGridLayout = (count: number): string => {
      if (count === 0) return "grid-cols-1 grid-rows-1";
      if (count === 1) return "grid-cols-1 grid-rows-1"; // full
      if (count === 2) return "grid-cols-2 grid-rows-1"; // 2 bên
      if (count === 3) return "grid-cols-2 grid-rows-2"; // 2 trên 1 dưới
      if (count === 4) return "grid-cols-2 grid-rows-2"; // 2x2
      return "";
    };
    const [currentPage, setCurrentPage] = useState(0);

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
          <img src={chatAvatar} alt="" className="w-12 h-12 rounded-full" />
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
              {remoteUsers.map((user: any, index: number) => (
                <RemoteUserDisplay key={user.uid} user={user} index={index} />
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
                    {group.map((user: any, index: number) => (
                      <RemoteUserDisplay
                        key={user.uid}
                        user={user}
                        index={index}
                      />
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
          <WaitingForUsersDisplay
            handleEndCall={handleEndCall}
            handleLeaveCall={handleLeaveCall}
          />
        )}

        {/* Local User Card */}
        <LocalUserDisplay
          avatar={chatAvatar}
          isAudioEnabled={isAudioEnabled}
          isVideoEnabled={isVideoEnabled}
          localVideoRef={localVideoRef}
        />

        {/* Controls */}
        {isConnected && (
          <div className="flex items-center justify-center space-x-12 pb-6">
            {/* Toggle Mic */}
            <CallControlButton
              icon={<MicOff className="w-7 h-7 text-white" />}
              activeIcon={<Mic className="w-7 h-7 text-white" />}
              isActive={isAudioEnabled}
              onClick={toggleAudio}
              className="p-5"
              tooltip={isAudioEnabled ? "Turn Off Mic" : "Turn On Mic"}
            />

            {/* Toggle Video (only show if video calling is enabled) */}
            {toggleVideo && (
              <CallControlButton
                icon={<VideoOff className="w-7 h-7 text-white" />}
                activeIcon={<Video className="w-7 h-7 text-white" />}
                isActive={isVideoEnabled}
                onClick={toggleVideo}
                className="p-5"
                tooltip={isVideoEnabled ? "Turn Off Camera" : "Turn On Camera"}
              />
            )}

            {/* End Call - conditional behavior based on participant count */}
            <CallControlButton
              icon={<PhoneOff className="w-7 h-7 text-white" />}
              activeIcon={<PhoneOff className="w-7 h-7 text-white" />}
              isActive={true}
              onClick={() => {
                // If total participants (including local user) is more than 2, just leave call
                // Otherwise end the call for everyone
                if (remoteUsers.length > 1) {
                  console.log("Remote users present, leaving call ", remoteUsers);
                  handleLeaveCall();
                } else {
                  console.log(
                    "Remote users present, end call ",
                    remoteUsers
                  );
                  handleEndCall();
                }
              }}
              dangerMode={true}
              className="p-6"
              tooltip={
                remoteUsers.length > 1 ? "Leave Call" : "End Call"
              }
            />
          </div>
        )}
      </div>
    );
  }
);

export default GroupVideoCall;
