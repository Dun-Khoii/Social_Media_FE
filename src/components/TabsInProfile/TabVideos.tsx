import { Eye, Heart } from "lucide-react";
import { MediaItem } from "../../api";
import { motion } from "framer-motion";

const TabVideos = ({
  loading,
  userVideos,
}: {
  loading: boolean;
  userVideos: MediaItem[];
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {loading ? (
        <div className="col-span-full flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      ) : userVideos.length > 0 ? (
        userVideos.map((video) => (
          <motion.div
            key={video._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group cursor-pointer"
          >
            <div className="relative rounded-xl overflow-hidden mb-3">
              <video
                src={video.url}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                controls
              />
              <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs font-medium">
                {/* {video.duration} */}
              </div>
            </div>
            <div className="space-y-2">
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm line-clamp-2 group-hover:text-purple-500 transition-colors">
                {/* {video.title} */}
              </h4>
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <div className="flex items-center space-x-3">
                  <span className="flex items-center space-x-1">
                    <Eye className="w-3 h-3" />
                    {/* <span>{video.views.toLocaleString()}</span> */}
                  </span>
                  <span className="flex items-center space-x-1">
                    <Heart className="w-3 h-3" />
                    {/* <span>{video.likes}</span> */}
                  </span>
                </div>
                {/* <span>{video.uploadTime}</span> */}
              </div>
            </div>
          </motion.div>
        ))
      ) : (
        <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
          No videos yet
        </div>
      )}
    </div>
  );
};

export default TabVideos;
