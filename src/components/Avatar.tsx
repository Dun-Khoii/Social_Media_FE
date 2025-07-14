import React from 'react';
import DefaultAvatar from './DefaultAvatar';

interface AvatarProps {
  src?: string | null;
  alt: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showOnlineStatus?: boolean;
  isOnline?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({ 
  src, 
  alt, 
  name,
  size = 'md',
  className = '',
  showOnlineStatus = false,
  isOnline = false
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const onlineIndicatorSizes = {
    sm: 'w-2 h-2 -bottom-0 -right-0',
    md: 'w-3 h-3 -bottom-0.5 -right-0.5',
    lg: 'w-4 h-4 -bottom-1 -right-1',
    xl: 'w-6 h-6 -bottom-1 -right-1'
  };

  if (!src) {
    return (
      <div className="relative">
        <DefaultAvatar 
          name={name || alt} 
          size={size} 
          className={className}
        />
        {showOnlineStatus && isOnline && (
          <div className={`absolute ${onlineIndicatorSizes[size]} bg-green-500 border-2 border-white dark:border-gray-800 rounded-full`}></div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <img 
        src={src}
        alt={alt}
        className={`${sizeClasses[size]} ${className} rounded-full object-cover`}
      />
      {showOnlineStatus && isOnline && (
        <div className={`absolute ${onlineIndicatorSizes[size]} bg-green-500 border-2 border-white dark:border-gray-800 rounded-full`}></div>
      )}
    </div>
  );
};

export default Avatar;