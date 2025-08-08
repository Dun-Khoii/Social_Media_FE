import React from "react";
import Header from "./Header";

interface AppHeaderLayoutProps {
  children: React.ReactNode;
  onMenuClick?: () => void;
}

const AppHeaderLayout: React.FC<AppHeaderLayoutProps> = ({ children, onMenuClick }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FCCBF0]/20 via-white to-[#E02F75]/10 dark:from-[#010030] dark:via-gray-900 dark:to-[#050C38]via-gray-900 transition-all duration-300">
      {/* Header positioned to align with main feed */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-40 w-full max-w-screen-2xl px-4">
        <div className="lg:ml-[calc(280px+1.5rem)] lg:mr-[calc(280px+1.5rem)] xl:ml-[calc(300px+1.5rem)] xl:mr-[calc(300px+1.5rem)]">
          <Header onMenuClick={onMenuClick} />
        </div>
      </div>
      {/* Main Layout with proper top spacing, đảm bảo không bị thụt lên khi scroll */}
      <div className="max-w-screen-2xl mx-auto pt-[93px] px-4 relative">
        {children}
      </div>
    </div>
  );
};

export default AppHeaderLayout;
