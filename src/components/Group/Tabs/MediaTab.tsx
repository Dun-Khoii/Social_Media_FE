import React, { useState } from "react";
import { Video, Play, X } from "lucide-react";

interface Media {
  id: number | string;
  type: string;
  url: string;
  title: string;
  duration?: string;
}

interface MediaTabProps {
  media: Media[];
}

const MediaTab: React.FC<MediaTabProps> = ({ media }) => {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedVideo(null);
      setSelectedImage(null);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
        Media ({media.length})
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {media.map((item) => (
          <div
            key={item.id}
            className="relative group cursor-pointer rounded-xl overflow-hidden"
            onClick={() => {
              if (item.type === "video") setSelectedVideo(item.url);
              if (item.type === "image") setSelectedImage(item.url);
            }}
          >
            {item.type === "video" ? (
              <video
                src={item.url}
                className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200 bg-black"
                muted
                preload="metadata"
              />
            ) : (
              <img
                src={item.url}
                alt={item.title}
                loading="lazy"
                className="w-full h-32 object-cover group-hover:scale-105 transition-transform duration-200"
              />
            )}
            {item.type === "video" && (
              <>
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-200 flex items-center justify-center">
                  <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                    <Play className="w-6 h-6 text-gray-800 ml-1" />
                  </div>
                </div>
                {item.duration && (
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                    {item.duration}
                  </div>
                )}
              </>
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
              <p className="text-white text-xs font-medium truncate">
                {item.title}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Modal xem video lớn */}
      {selectedVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
          onClick={handleBackdropClick}
          style={{ marginTop: 0 }}
        >
          <div className="relative max-w-4xl w-full h-full flex items-center justify-center p-4">
            {/* Video player with controls */}
            <video
              src={selectedVideo}
              autoPlay
              controls
              className="max-w-full max-h-full rounded-xl bg-black"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}

      {/* Modal xem ảnh lớn */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90"
          onClick={handleBackdropClick}
          style={{ marginTop: 0 }}
        >
          <div className="relative max-w-4xl w-full h-full flex items-center justify-center p-4">
            <img
              src={selectedImage}
              alt="Preview"
              loading="lazy"
              className="max-w-full max-h-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaTab;