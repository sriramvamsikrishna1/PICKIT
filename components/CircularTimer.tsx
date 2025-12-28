
import React from 'react';

interface CircularTimerProps {
  minutes: number;
  totalMinutes: number;
}

export const CircularTimer: React.FC<CircularTimerProps> = ({ minutes, totalMinutes }) => {
  const radius = 15.9155;
  const circumference = 2 * Math.PI * radius;
  const percentage = (minutes / totalMinutes) * 100;
  const strokeDasharray = `${percentage}, 100`;

  return (
    <div className="flex justify-center py-8">
      <div className="relative size-60">
        <svg className="size-full -rotate-90" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
          {/* Background Ring */}
          <path
            className="text-gray-100"
            d={`M18 2.0845 a ${radius} ${radius} 0 0 1 0 31.831 a ${radius} ${radius} 0 0 1 0 -31.831`}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          />
          {/* Progress Ring */}
          <path
            className="text-primary transition-all duration-1000 ease-out"
            d={`M18 2.0845 a ${radius} ${radius} 0 0 1 0 31.831 a ${radius} ${radius} 0 0 1 0 -31.831`}
            fill="none"
            stroke="currentColor"
            strokeDasharray={strokeDasharray}
            strokeLinecap="round"
            strokeWidth="2.5"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[#616189] text-sm font-medium">Ready in</span>
          <div className="text-5xl font-bold text-[#111118] tracking-tighter my-1">
            {minutes.toString().padStart(2, '0')}
          </div>
          <span className="text-[#616189] text-sm font-medium">mins</span>
        </div>
      </div>
    </div>
  );
};
