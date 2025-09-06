import { memo } from "react";
import { motion } from "framer-motion";
import {
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";

// Component cho nút điều khiển cuộc gọi
const CallControlButton = memo(
  ({
    icon,
    activeIcon,
    isActive,
    onClick,
    className,
    dangerMode = false,
  }: {
    icon: React.ReactNode;
    activeIcon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
    className?: string;
    dangerMode?: boolean;
  }) => {
    const baseClassName = `p-5 rounded-full shadow-xl transition ${
      className || ""
    } ${
      dangerMode
        ? "bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600"
        : isActive
        ? "bg-gray-700/90 hover:bg-gray-600/90"
        : "bg-red-600/90 hover:bg-red-500/90"
    }`;

    return (
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onClick}
        className={baseClassName}
      >
        {isActive ? activeIcon : icon}
      </motion.button>
    );
  }
);

// Component hiển thị thông tin người dùng từ xa
const RemoteUserDisplay = memo(
  ({
    isVideoOn,
    user,
    avatar,
    name,
  }: {
    isVideoOn: boolean;
    user: any;
    avatar: string;
    name: string;
  }) => {
    if (isVideoOn) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 1.1 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="absolute inset-0 bg-black"
        >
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
          {/* Lớp mờ để overlay chữ */}
          <div className="absolute inset-0 bg-black/20 pointer-events-none" />
        </motion.div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center space-y-4">
        <motion.img
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 15 }}
          src={avatar}
          alt={name}
          className="w-28 h-28 rounded-full border-4 border-white/20 shadow-lg"
        />
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg font-semibold"
        >
          {name}
        </motion.p>
      </div>
    );
  }
);

// Component hiển thị video của người dùng hiện tại
const LocalVideoDisplay = memo(
  ({
    localVideoRef,
    isAudioEnabled,
  }: {
    localVideoRef: React.RefObject<HTMLDivElement>;
    isAudioEnabled: boolean;
  }) => {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20 }}
        drag
        dragConstraints={{
          left: 20,
          right: -280,
          top: 20,
          bottom: -200,
        }}
        className="absolute bottom-6 right-6 w-64 h-40 bg-gray-900 rounded-2xl overflow-hidden border border-white/20 shadow-2xl cursor-move"
      >
        <div ref={localVideoRef} className="w-full h-full" />

        {/* Overlay thông tin bản thân */}
        <div className="absolute bottom-2 left-2 bg-black/70 px-2 py-1 rounded-md text-xs flex items-center space-x-1">
          <span>Bạn</span>
          {isAudioEnabled ? (
            <Mic className="w-3 h-3 text-green-400" />
          ) : (
            <MicOff className="w-3 h-3 text-red-400" />
          )}
        </div>
      </motion.div>
    );
  }
);

// Component chính
const PrivateVideoCall = memo(
  ({
    remoteUsers,
    localVideoRef,
    chatName,
    chatAvatar,
    isVideoEnabled,
    isAudioEnabled,
    toggleAudio,
    toggleVideo,
    handleEndCall,
    callDuration,
    setIsMinimized,
    isMinimized,
  }: any) => {
    const isConnected = remoteUsers.length > 0;
    const remoteUser = isConnected ? remoteUsers[0] : null;
    const isRemoteVideoOn = remoteUser?.videoTrack;

    return (
      <div className="flex flex-col h-full py-10 text-white relative">
        {/* 🔘 Nút thu nhỏ */}
        <motion.button
          whileHover={{ scale: 1.1 }}
          onClick={() => setIsMinimized(!isMinimized)}
          className="absolute top-4 right-4 z-10 p-2 bg-black/40 hover:bg-black/60 rounded-full transition backdrop-blur-sm"
        >
          <Minimize2 className="w-5 h-5 text-white" />
        </motion.button>

        {/* 📺 Khu vực hiển thị chính */}
        <div className="flex flex-col items-center space-y-4 flex-1 justify-center relative">
          {isConnected ? (
            <>
              {/* Hiển thị người dùng từ xa */}
              <RemoteUserDisplay
                isVideoOn={isRemoteVideoOn}
                user={remoteUser}
                avatar={chatAvatar}
                name={chatName}
              />

              {/* 🏷️ Overlay tên + thời gian luôn hiển thị */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute top-6 left-6 bg-black/50 backdrop-blur-md px-4 py-3 rounded-xl z-10 space-y-1"
              >
                {/* Tên + thời gian */}
                <div>
                  <p className="text-white text-sm font-semibold">{chatName}</p>
                  <p className="text-gray-300 text-xs">{callDuration}</p>
                </div>

                {/* Trạng thái mic */}
                <div className="flex items-center space-x-2">
                  {remoteUsers[0].audioTrack ? (
                    <>
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                      <span className="text-green-400 text-xs">Đang nói</span>
                    </>
                  ) : (
                    <>
                      <MicOff className="w-3 h-3 text-red-400" />
                      <span className="text-red-400 text-xs">Đã tắt mic</span>
                    </>
                  )}
                </div>
              </motion.div>

              {/* Local video (nếu bật) */}
              {isVideoEnabled && (
                <LocalVideoDisplay
                  localVideoRef={localVideoRef}
                  isAudioEnabled={isAudioEnabled}
                />
              )}
            </>
          ) : (
            // Khi chưa kết nối
            <div className="flex flex-col items-center justify-center space-y-4">
              <motion.div
                animate={{
                  scale: [1, 1.05, 1],
                  opacity: [0.8, 1, 0.8],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2,
                }}
              >
                <Video className="w-16 h-16" />
              </motion.div>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Đang gọi {chatName}...
              </motion.p>
            </div>
          )}
        </div>

        {/* 🎛 Thanh điều khiển */}
        {isConnected && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, type: "spring", damping: 20 }}
            className="flex items-center justify-center space-x-8 sm:space-x-12 pb-6 mt-4"
          >
            {/* Mic */}
            <CallControlButton
              icon={<MicOff className="w-7 h-7 text-white" />}
              activeIcon={<Mic className="w-7 h-7 text-white" />}
              isActive={isAudioEnabled}
              onClick={toggleAudio}
            />

            {/* Video */}
            <CallControlButton
              icon={<VideoOff className="w-7 h-7 text-white" />}
              activeIcon={<Video className="w-7 h-7 text-white" />}
              isActive={isVideoEnabled}
              onClick={toggleVideo}
            />

            {/* End Call */}
            <CallControlButton
              icon={<PhoneOff className="w-7 h-7 text-white" />}
              activeIcon={<PhoneOff className="w-7 h-7 text-white" />}
              isActive={true}
              onClick={handleEndCall}
              dangerMode={true}
              className="p-6"
            />
          </motion.div>
        )}
      </div>
    );
  }
);

export default PrivateVideoCall;
