import { useState } from "react";
import { X, Play } from "lucide-react";

function FilePreview({ selectedFiles, removeSelectedFile }) {
  return (
    <div>
      {selectedFiles.length > 0 && (
        <div className="mb-2 flex gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
          {selectedFiles.map((file, index) => {
            if (file.type.startsWith("image/")) {
              return (
                <div
                  key={index}
                  className="relative flex-shrink-0 w-20 h-20 group"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    loading="lazy"
                    className="w-20 h-20 object-cover rounded-md border border-gray-200 dark:border-gray-600"
                  />
                  <button
                    onClick={() => removeSelectedFile(index)}
                    className="absolute -top-1 -right-1 p-1 bg-gray-200 dark:bg-gray-600 hover:bg-red-500 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-gray-700 dark:text-gray-200" />
                  </button>
                </div>
              );
            } else if (file.type.startsWith("video/")) {
              return (
                <VideoPreview
                  key={index}
                  file={file}
                  onRemove={() => removeSelectedFile(index)}
                />
              );
            }
            return null;
          })}
        </div>
      )}
    </div>
  );
}

function VideoPreview({ file, onRemove }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      {/* Thumbnail nhỏ */}
      <div className="relative flex-shrink-0 w-20 h-20 group">
        <video
          src={URL.createObjectURL(file)}
          className="w-20 h-20 object-cover rounded-md border border-gray-200 dark:border-gray-600"
          muted
          playsInline
        />
        <div
          onClick={() => setShowModal(true)}
          className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-md cursor-pointer"
        >
          <Play className="w-6 h-6 text-white" />
        </div>
        <button
          onClick={onRemove}
          className="absolute -top-1 -right-1 p-1 bg-gray-200 dark:bg-gray-600 hover:bg-red-500 rounded-full transition-colors"
        >
          <X className="w-3 h-3 text-gray-700 dark:text-gray-200" />
        </button>
      </div>

      {/* Modal video */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="relative bg-black rounded-lg max-w-3xl w-full mx-4">
            <video
              src={URL.createObjectURL(file)}
              className="w-full h-auto rounded-lg"
              controls
              autoPlay
            />
            <button
              onClick={() => setShowModal(false)}
              className="absolute top-2 right-2 p-2 bg-gray-700 hover:bg-red-500 rounded-full"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default FilePreview;
