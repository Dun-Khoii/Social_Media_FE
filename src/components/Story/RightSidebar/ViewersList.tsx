const ViewersList = ({ viewers }) => {
  return (
    <div className="space-y-3">
      {viewers.map((viewer, index) => (
        <div
          key={index}
          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          <img
            src={viewer.avatar}
            alt={viewer.name}
            className="w-10 h-10 rounded-full object-cover"
            loading="lazy"
          />
          <div className="flex-1">
            <h4 className="text-gray-900 dark:text-gray-100 font-medium text-sm">
              {viewer.name}
            </h4>
            <p className="text-gray-500 dark:text-gray-400 text-xs">
              {viewer.time}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
export default ViewersList;
