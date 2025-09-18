import { ArrowLeft } from "lucide-react";
import { usePreviousPath } from "../../../hooks/usePreviousPath";
import { useNavigate } from "react-router-dom";

const SidebarHeader = ({ user }) => {
  const prevPath = usePreviousPath();
  const navigate = useNavigate();
  const handleBack = () => {
    if (prevPath) {
      navigate(prevPath);
    } else {
      navigate("/"); // fallback nếu không có prevPath
    }
  };

  return (
    <>
      <div className="flex items-center gap-2 mb-6 flex-shrink-0">
        <ArrowLeft
          onClick={handleBack}
          className="w-5 h-5 text-gray-600 dark:text-gray-300 cursor-pointer"
        />
      </div>
      <div
        className="flex items-center space-x-3 mb-4 flex-shrink-0"
        onClick={() => navigate(`/profile/${user?._id}`)}
      >
        <img
          src={user?.avatar_url}
          alt={user?.fullName}
          className="w-10 h-10 rounded-full object-cover cursor-pointer"
          loading="lazy"
        />
        <p className="text-lg font-semibold cursor-pointer hover:underline">
          {user?.fullName}
        </p>
      </div>
    </>
  );
};
export default SidebarHeader;
