import React from 'react';

export function ThetaLogo({ size = 'md', className = '' }) {
  const sizeMap = {
    xs: 'w-5 h-5',
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${currentSize} ${className}`}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_2px_12px_rgba(217,119,6,0.35)]"
      >
        <defs>
          <linearGradient id="thetaGrad" x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="thetaBarGrad" x1="26" y1="50" x2="74" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Outer Ring */}
        <circle
          cx="50"
          cy="50"
          r="38"
          stroke="url(#thetaGrad)"
          strokeWidth="8.5"
          strokeLinecap="round"
        />

        {/* Horizontal Center Bar */}
        <line
          x1="26"
          y1="50"
          x2="74"
          y2="50"
          stroke="url(#thetaBarGrad)"
          strokeWidth="7"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
