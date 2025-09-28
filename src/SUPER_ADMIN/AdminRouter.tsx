import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Dashboard from "./Home.admin";
import Analytics from "./pages/Analytics";
import UsersManagement from "./pages/UsersManagement";
import PostsManagement from "./pages/PostsManagement";
import MediaManagement from "./pages/MediaManagement";
import CommentsManagement from "./pages/CommentsManagement";
import ReportsManagement from "./pages/ReportsManagement";
import ModerationManagement from "./pages/ModerationManagement";
import VerificationManagement from "./pages/VerificationManagement";
import AdminSettings from "./pages/AdminSettings";

const AdminRouter: React.FC = () => {
  return (
    <Routes>
      {/* Dashboard */}
      <Route path="/" element={<Dashboard />} />

      {/* Analytics */}
      <Route path="/analytics" element={<Analytics />} />

      {/* User Management */}
      <Route path="/users" element={<UsersManagement />} />

      {/* Content Management */}
      <Route path="/posts" element={<PostsManagement />} />
      <Route path="/media" element={<MediaManagement />} />
      <Route path="/comments" element={<CommentsManagement />} />

      {/* Moderation */}
      <Route path="/reports" element={<ReportsManagement />} />
      <Route path="/moderation" element={<ModerationManagement />} />
      <Route path="/verification" element={<VerificationManagement />} />

      {/* Settings */}
      <Route path="/settings" element={<AdminSettings />} />

      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
};

export default AdminRouter;
