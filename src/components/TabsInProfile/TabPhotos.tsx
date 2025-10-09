import { MediaItem } from "../../api";
import { motion } from "framer-motion";

const TabPhotos = ({
  loading,
  userPhotos,
}: {
  loading: boolean;
  userPhotos: MediaItem[];
}) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
      {loading ? (
        <div className="col-span-full flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
        </div>
      ) : userPhotos.length > 0 ? (
        userPhotos.map((photo) => (
          <motion.div
            key={photo._id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="group cursor-pointer"
          >
            <div className="relative rounded-xl overflow-hidden bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200">
              <img
                src={photo.url}
                alt={`Photo from ${photo.post.user.fullName}`}
                loading="lazy"
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-200"></div>
              <div className="p-3">
                <h4 className="font-medium text-gray-900 dark:text-white text-sm line-clamp-1 mb-2">
                  {photo.post.content || "Photo"}
                </h4>
                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>{new Date(photo.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))
      ) : (
        <div className="col-span-full text-center py-8 text-gray-500 dark:text-gray-400">
          No photos yet
        </div>
      )}
    </div>
  );
};

export default TabPhotos;
