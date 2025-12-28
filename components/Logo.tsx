
import React from 'react';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = '', showTagline = false, size = 'md' }) => {
  const scale = size === 'sm' ? 0.6 : size === 'lg' ? 1.5 : 1;
  
  return (
    <div className={`flex flex-col items-center ${className}`}>
      <div className="flex items-center gap-3">
        {/* SVG Icon matching the logo */}
        <svg 
          width={40 * scale} 
          height={40 * scale} 
          viewBox="0 0 40 40" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          className="shrink-0"
        >
          <circle cx="20" cy="20" r="18" fill="#1e1b4b" />
          <path 
            d="M12 20L17 25L28 14" 
            stroke="#10b981" 
            strokeWidth="4" 
            strokeLinecap="round" 
            strokeLinejoin="round" 
          />
          <path 
            d="M10 28C10 28 12 32 20 32C28 32 30 28 30 28" 
            stroke="white" 
            strokeWidth="2" 
            strokeLinecap="round" 
            opacity="0.3"
          />
        </svg>
        
        {/* Brand Text */}
        <div className="flex font-black tracking-tight" style={{ fontSize: `${24 * scale}px` }}>
          <span className="text-[#1e1b4b] dark:text-white">Pick</span>
          <span className="text-[#10b981]">IT</span>
        </div>
      </div>
      
      {showTagline && (
        <p 
          className="text-gray-500 font-medium tracking-tight mt-1" 
          style={{ fontSize: `${12 * scale}px` }}
        >
          From Request to Ready.
        </p>
      )}
    </div>
  );
};
