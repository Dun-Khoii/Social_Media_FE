// import React from 'react';
// import { Edit3 } from 'lucide-react';
// import DefaultAvatar from './DefaultAvatar';

// interface UserProfileCardProps {
//   user?: {
//     name: string;
//     email: string;
//     username: string;
//     followers: number;
//     following: number;
//   };
//   showEditButton?: boolean;
//   showPremiumUpgrade?: boolean;
//   className?: string;
//   compact?: boolean;
// }

// const UserProfileCard: React.FC<UserProfileCardProps> = ({ 
//   user = {
//     name: 'Dat Dev',
//     email: 'datdev@pekoda.com',
//     username: '@datdev',
//     followers: 1984,
//     following: 1002
//   },
//   showEditButton = true,
//   showPremiumUpgrade = false,
//   className = '',
//   compact = false
// }) => {

//   // Compact version for sidebar
//   if (compact) {
//     return (
//       <div className={`max-w-sm bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
//         {/* Compact Cover Background */}
//         <div className="relative h-20 bg-gradient-to-br from-gray-800 via-gray-900 to-black overflow-hidden rounded-xl mb-3">
//           {/* Simplified Decorative Pattern */}
//           <div className="absolute inset-0">
//             <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
//               <div className="w-16 h-16 border-2 border-yellow-400 rounded-full opacity-60 animate-pulse"></div>
//               <div className="absolute inset-1 w-14 h-14 border-2 border-yellow-300 rounded-full opacity-40 animate-pulse delay-300"></div>
//             </div>
//           </div>
//         </div>

//         {/* Compact Profile Content */}
//         <div className="relative">
//           {/* Avatar Section - Smaller and positioned differently */}
//           <div className="flex justify-center -mt-12 mb-3">
//             <div className="relative">
//               <div className="w-16 h-16 bg-white dark:bg-gray-800 rounded-xl p-0.5 shadow-lg border-2 border-white dark:border-gray-800">
//                 <div className="w-full h-full rounded-lg overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
//                   <DefaultAvatar name={user.name} size="md" className="w-full h-full rounded-lg" />
//                 </div>
//               </div>
//             </div>
//           </div>

//           {/* Compact Stats Row */}
//           <div className="flex items-center justify-center space-x-8 mb-4">
//             <div className="text-center">
//               <div className="text-lg font-bold text-gray-900 dark:text-white">
//                 {user.followers > 999 ? `${(user.followers/1000).toFixed(1)}k` : user.followers}
//               </div>
//               <div className="text-xs text-gray-500 dark:text-gray-400">
//                 Theo dõi
//               </div>
//             </div>
//             <div className="text-center">
//               <div className="text-lg font-bold text-gray-900 dark:text-white">
//                 {user.following > 999 ? `${(user.following/1000).toFixed(1)}k` : user.following}
//               </div>
//               <div className="text-xs text-gray-500 dark:text-gray-400">
//                 Đang theo dõi
//               </div>
//             </div>
//           </div>

//           {/* Compact User Information */}
//           <div className="text-center mb-4">
//             <div className="flex items-center justify-center gap-1 mb-1">
//               <h3 className="text-lg font-bold text-gray-900 dark:text-white font-poppins truncate">
//                 {user.name}
//               </h3>
//             </div>
            
//             <p className="text-gray-500 dark:text-gray-400 text-sm mb-2 truncate">
//               {user.username}
//             </p>

//             {/* Compact Bio */}
//             <p className="text-gray-700 dark:text-gray-300 text-xs leading-relaxed line-clamp-2">
//               ⭐ Nhà thiết kế UX/UI. Sẵn sàng cho dự án mới. ⭐
//             </p>
//           </div>

//           {/* Compact Action Buttons */}
//           <div className="space-y-2">
//             {showEditButton && (
//               <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-2 px-4 rounded-lg font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2 text-sm">
//                 <Edit3 className="w-3.5 h-3.5" />
//                 <span>Hồ sơ của tôi</span>
//               </button>
//             )}
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // Full version for profile page
//   return (
//     <div className={`bg-white dark:bg-gray-800 rounded-3xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden ${className}`}>
//       {/* Cover Background with Decorative Elements */}
//       <div className="relative h-32 md:h-40 bg-gradient-to-br from-gray-800 via-gray-900 to-black overflow-hidden">
//         {/* Decorative Background Pattern */}
//         <div className="absolute inset-0">
//           {/* Animated Circles/Arcs */}
//           <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
//             <div className="w-32 h-32 md:w-40 md:h-40 border-4 border-yellow-400 rounded-full opacity-80 animate-pulse"></div>
//             <div className="absolute inset-2 w-28 h-28 md:w-36 md:h-36 border-4 border-yellow-300 rounded-full opacity-60 animate-pulse delay-300"></div>
//             <div className="absolute inset-4 w-24 h-24 md:w-32 md:h-32 border-4 border-yellow-200 rounded-full opacity-40 animate-pulse delay-700"></div>
//           </div>
          
//           {/* Additional Decorative Elements */}
//           <div className="absolute top-4 right-4 w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
//           <div className="absolute top-8 right-8 w-1 h-1 bg-yellow-300 rounded-full animate-pulse delay-500"></div>
//           <div className="absolute bottom-4 left-4 w-2 h-2 bg-yellow-400 rounded-full animate-pulse delay-1000"></div>
//         </div>
//       </div>

//       {/* Profile Content */}
//       <div className="relative px-6 pb-6">
//         {/* Avatar Section - Overlapping the cover */}
//         <div className="flex justify-center -mt-12 md:-mt-16 mb-4">
//           <div className="relative">
//             {/* Square Avatar with Border */}
//             <div className="w-20 h-20 md:w-24 md:h-24 bg-white dark:bg-gray-800 rounded-2xl p-1 shadow-xl border-4 border-white dark:border-gray-800">
//               <div className="w-full h-full rounded-xl overflow-hidden bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
//                 <DefaultAvatar name={user.name} size="lg" className="w-full h-full rounded-xl" />
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Stats Row - Followers and Following */}
//         <div className="flex items-center justify-center space-x-12 md:space-x-16 mb-6">
//           {/* Followers */}
//           <div className="text-center">
//             <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
//               {user.followers.toLocaleString()}
//             </div>
//             <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
//               Người theo dõi
//             </div>
//           </div>

//           {/* Following */}
//           <div className="text-center">
//             <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
//               {user.following.toLocaleString()}
//             </div>
//             <div className="text-sm text-gray-500 dark:text-gray-400 font-medium">
//               Đang theo dõi
//             </div>
//           </div>
//         </div>

//         {/* User Information */}
//         <div className="text-center mb-6">
//           {/* Name */}
//           <div className="flex items-center justify-center gap-2 mb-2">
//             <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white font-poppins">
//               {user.name}
//             </h2>
//           </div>
          
//           {/* Username */}
//           <p className="text-gray-500 dark:text-gray-400 text-sm md:text-base mb-3">
//             {user.username}
//           </p>

//           {/* Bio */}
//           <div className="max-w-xs mx-auto">
//             <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
//               ⭐ Xin chào, tôi là nhà thiết kế UX/UI. Sẵn sàng cho các dự án mới. ⭐
//             </p>
//           </div>
//         </div>

//         {/* Action Buttons */}
//         <div className="space-y-3">
//           {showEditButton && (
//             <button className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 px-6 rounded-xl font-medium hover:shadow-lg transition-all duration-200 hover:scale-105 flex items-center justify-center space-x-2">
//               <Edit3 className="w-4 h-4" />
//               <span>Hồ sơ của tôi</span>
//             </button>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UserProfileCard;