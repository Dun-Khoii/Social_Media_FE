import React from "react";
import { Dialog } from "@headlessui/react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
} from "lucide-react";

interface ImageZoomPopupProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageTitle?: string;
  imageDescription?: string;
}

const ImageZoomPopup: React.FC<ImageZoomPopupProps> = ({
  isOpen,
  onClose,
  imageUrl,
  imageTitle = "Image",
  imageDescription,
}) => {
  // NOTE: merge BE nếu muốn lưu trạng thái like/share/download/rotate ảnh

  const [zoomLevel, setZoomLevel] = React.useState(1);
  const [rotation, setRotation] = React.useState(0);

  return (
    <AnimatePresence>
      {isOpen && (
        <Dialog
          as={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          open={isOpen}
          onClose={onClose}
          className="relative z-50"
        >
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/90 backdrop-blur-sm" />

          <div className="fixed inset-0 flex items-center justify-center">
            <Dialog.Panel
              as={motion.div}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full h-full flex flex-col"
            >
              {/* Header */}
              <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/50 to-transparent p-4 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h2 className="text-white font-semibold text-lg sm:text-xl truncate">
                      {imageTitle}
                    </h2>
                    {imageDescription && (
                      <p className="text-white/80 text-sm mt-1 line-clamp-2">
                        {imageDescription}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={onClose}
                    className="ml-4 p-2 text-white/80 hover:text-white hover:bg-white/20 rounded-full transition-all duration-200 hover:scale-110"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Image Container */}
              <div className="flex-1 flex items-center justify-center p-4 sm:p-8 pt-20 pb-20">
                <div className="relative max-w-full max-h-full">
                  <motion.img
                    src={imageUrl}
                    alt={imageTitle}
                    className="max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                    style={{
                      transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                      transition: "transform 0.3s ease-in-out",
                    }}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: zoomLevel, opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>


              {/* Mobile Swipe Indicator */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 sm:hidden">
                <div className="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-xs">
                  Pinch to zoom • Tap to close
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </Dialog>
      )}
    </AnimatePresence>
  );
};

export default ImageZoomPopup;
