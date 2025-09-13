
import React from 'react';

export const MasterIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="masterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#D1C4E9' }} />
        <stop offset="100%" style={{ stopColor: '#A076F2' }} />
      </linearGradient>
      <filter id="masterGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#masterGlow)">
      <path d="M50 10 L20 30 L20 70 L50 90 L80 70 L80 30 Z" fill="url(#masterGrad)" stroke="#673AB7" strokeWidth="3" />
      <path d="M50 10 L50 90 M20 30 L80 70 M20 70 L80 30" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeOpacity="0.8" />
    </g>
  </svg>
);
