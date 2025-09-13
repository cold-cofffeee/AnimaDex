
import React from 'react';

export const DiamondIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <radialGradient id="diamondGrad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
        <stop offset="0%" style={{ stopColor: '#EFFFFF' }} />
        <stop offset="100%" style={{ stopColor: '#B9F2FF' }} />
      </radialGradient>
      <filter id="diamondGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#diamondGlow)">
      <path
        d="M50 10 L15 40 L50 90 L85 40 Z"
        fill="url(#diamondGrad)"
        stroke="#7FD0E2"
        strokeWidth="3"
      />
      <path d="M50 10 L15 40 L85 40 Z" fill="#D6F8FF" opacity="0.7" />
      <path d="M15 40 L50 90 L50 40 Z" fill="#B9F2FF" opacity="0.7" />
      <path d="M85 40 L50 90 L50 40 Z" fill="#A0E0EF" opacity="0.7" />
      <path d="M50 10 L15 40 L50 90 L85 40 Z" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
    </g>
  </svg>
);
