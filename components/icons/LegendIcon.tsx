
import React from 'react';

export const LegendIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <radialGradient id="legendGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" style={{ stopColor: '#FF8A8A' }} />
        <stop offset="100%" style={{ stopColor: '#FF5252' }} />
      </radialGradient>
      <filter id="legendGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#legendGlow)">
      <path d="M50 10 L90 50 L50 90 L10 50 Z" fill="url(#legendGrad)" stroke="#B71C1C" strokeWidth="3" />
      <path d="M50 15 L20 50 L50 85 L80 50 Z" fill="none" stroke="#FFCDD2" strokeWidth="2" />
      <path d="M35 35 L65 65 M65 35 L35 65" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
    </g>
  </svg>
);
