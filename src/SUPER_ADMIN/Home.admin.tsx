import React, { useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { motion } from "framer-motion";
import {
  Users,
  FileText,
  MessageSquare,
  Eye,
  TrendingUp,
  TrendingDown,
  Activity,
  Shield,
} from "lucide-react";
import AdminLayout from "./components/AdminLayout";

// Sample data - replace with real API calls
const userGrowthData = [
  { month: "Jan", users: 1200, newUsers: 400, activeUsers: 800 },
  { month: "Feb", users: 1800, newUsers: 600, activeUsers: 1200 },
  { month: "Mar", users: 2400, newUsers: 600, activeUsers: 1800 },
  { month: "Apr", users: 3200, newUsers: 800, activeUsers: 2400 },
  { month: "May", users: 4100, newUsers: 900, activeUsers: 3200 },
  { month: "Jun", users: 5200, newUsers: 1100, activeUsers: 4100 },
];

const postData = [
  { name: "Text Posts", value: 2400, color: "#8B5CF6" },
  { name: "Images", value: 1800, color: "#06B6D4" },
  { name: "Videos", value: 1200, color: "#10B981" },
  { name: "Stories", value: 800, color: "#F59E0B" },
];

const dailyInteractionsData = [
  { day: "Mon", likes: 1200, comments: 400, shares: 200 },
  { day: "Tue", likes: 1800, comments: 600, shares: 300 },
  { day: "Wed", likes: 1400, comments: 500, shares: 250 },
  { day: "Thu", likes: 2200, comments: 800, shares: 400 },
  { day: "Fri", likes: 2800, comments: 1000, shares: 500 },
  { day: "Sat", likes: 2400, comments: 900, shares: 450 },
  { day: "Sun", likes: 2000, comments: 700, shares: 350 },
];

const moderationData = [
  { hour: "00", reported: 5, resolved: 4, pending: 1 },
  { hour: "04", reported: 8, resolved: 6, pending: 2 },
  { hour: "08", reported: 15, resolved: 12, pending: 3 },
  { hour: "12", reported: 25, resolved: 20, pending: 5 },
  { hour: "16", reported: 30, resolved: 25, pending: 5 },
  { hour: "20", reported: 20, resolved: 18, pending: 2 },
];

interface StatCardProps {
  title: string;
  value: string | number;
  change: number;
  icon: React.ComponentType<any>;
  color: string;
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  icon: Icon,
  color,
}) => {
  const isPositive = change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-all duration-200"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
            {title}
          </p>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">
            {typeof value === "number" ? value.toLocaleString() : value}
          </p>
          <div className="flex items-center mt-2">
            {isPositive ? (
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
            )}
            <span
              className={`text-sm font-medium ${
                isPositive
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
              }`}
            >
              {isPositive ? "+" : ""}
              {change}%
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
              vs last month
            </span>
          </div>
        </div>
        <div className={`p-3 rounded-2xl ${color}`}>
          <Icon className="w-8 h-8 text-white" />
        </div>
      </div>
    </motion.div>
  );
};

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalUsers: 15742,
    totalPosts: 8921,
    totalComments: 24683,
    totalViews: 156420,
  });

  const [changes] = useState({
    users: 12.5,
    posts: 8.2,
    comments: 15.3,
    views: 23.1,
  });

  return (
    <AdminLayout
      title="Dashboard"
      breadcrumbs={[{ label: "Admin", href: "/admin" }, { label: "Dashboard" }]}
    >
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Users"
            value={stats.totalUsers}
            change={changes.users}
            icon={Users}
            color="bg-gradient-to-r from-blue-500 to-blue-600"
          />
          <StatCard
            title="Total Posts"
            value={stats.totalPosts}
            change={changes.posts}
            icon={FileText}
            color="bg-gradient-to-r from-purple-500 to-purple-600"
          />
          <StatCard
            title="Total Comments"
            value={stats.totalComments}
            change={changes.comments}
            icon={MessageSquare}
            color="bg-gradient-to-r from-green-500 to-green-600"
          />
          <StatCard
            title="Total Views"
            value={stats.totalViews}
            change={changes.views}
            icon={Eye}
            color="bg-gradient-to-r from-orange-500 to-orange-600"
          />
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Growth Chart */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                User Growth
              </h2>
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-purple-500" />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Last 6 months
                </span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <AreaChart data={userGrowthData}>
                <defs>
                  <linearGradient id="userGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  opacity={0.3}
                />
                <XAxis
                  dataKey="month"
                  stroke="#6B7280"
                  tick={{ fill: "#6B7280" }}
                />
                <YAxis stroke="#6B7280" tick={{ fill: "#6B7280" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#F9FAFB",
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#userGradient)"
                  name="Total Users"
                />
                <Line
                  type="monotone"
                  dataKey="newUsers"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  name="New Users"
                />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Post Types Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Content Distribution
              </h2>
              <FileText className="w-5 h-5 text-green-500" />
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <PieChart>
                <Pie
                  data={postData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  innerRadius={60}
                  label={({ name, percent }) =>
                    `${name}: ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {postData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#F9FAFB",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Interactions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Daily Interactions
              </h2>
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={dailyInteractionsData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  opacity={0.3}
                />
                <XAxis
                  dataKey="day"
                  stroke="#6B7280"
                  tick={{ fill: "#6B7280" }}
                />
                <YAxis stroke="#6B7280" tick={{ fill: "#6B7280" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#F9FAFB",
                  }}
                />
                <Legend />
                <Bar
                  dataKey="likes"
                  fill="#EF4444"
                  name="Likes"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="comments"
                  fill="#10B981"
                  name="Comments"
                  radius={[2, 2, 0, 0]}
                />
                <Bar
                  dataKey="shares"
                  fill="#F59E0B"
                  name="Shares"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Moderation Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-700"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Moderation Activity
              </h2>
              <Shield className="w-5 h-5 text-red-500" />
            </div>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={moderationData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#374151"
                  opacity={0.3}
                />
                <XAxis
                  dataKey="hour"
                  stroke="#6B7280"
                  tick={{ fill: "#6B7280" }}
                />
                <YAxis stroke="#6B7280" tick={{ fill: "#6B7280" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1F2937",
                    border: "none",
                    borderRadius: "8px",
                    color: "#F9FAFB",
                  }}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="reported"
                  stroke="#EF4444"
                  strokeWidth={3}
                  name="Reported"
                  dot={{ fill: "#EF4444", strokeWidth: 2, r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="resolved"
                  stroke="#10B981"
                  strokeWidth={3}
                  name="Resolved"
                  dot={{ fill: "#10B981", strokeWidth: 2, r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="pending"
                  stroke="#F59E0B"
                  strokeWidth={3}
                  name="Pending"
                  dot={{ fill: "#F59E0B", strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}
