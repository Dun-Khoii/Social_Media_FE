import React, { useEffect, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { getGroupDetail } from "../../api/groups";
import { useAuth } from "../../contexts/AuthContext";

interface AdminProtectedRouteProps {
  children: React.ReactNode;
}

const AdminProtectedRoute: React.FC<AdminProtectedRouteProps> = ({ children }) => {
  const { groupId } = useParams();
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!groupId || !user) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        const response = await getGroupDetail(groupId);
        const group = response.data.group;
        setIsAdmin(group.isAdmin);
      } catch (error) {
        console.error("Failed to check admin status:", error);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };

    checkAdminStatus();
  }, [groupId, user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">
            Checking permissions...
          </p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    // Redirect to group main page if not admin
    return <Navigate to={`/group/${groupId}`} replace />;
  }

  return <>{children}</>;
};

export default AdminProtectedRoute;