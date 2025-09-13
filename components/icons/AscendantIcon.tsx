
import React from 'react';

export const AscendantIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <radialGradient id="ascendantGrad" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
        <stop offset="0%" style={{ stopColor: '#80FFFF', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#00FFFF', stopOpacity: 1 }} />
      </radialGradient>
      <filter id="ascendantGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#ascendantGlow)">
      <path d="M50 10 L60 25 L90 25 L65 45 L75 70 L50 55 L25 70 L35 45 L10 25 L40 25 Z" fill="url(#ascendantGrad)" stroke="#E0FFFF" strokeWidth="2" />
      <path d="M50 10 L55 25 L70 25 L60 40 L65 55 L50 45 L35 55 L40 40 L30 25 L45 25 Z" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M20 85 Q50 75 80 85" fill="none" stroke="url(#ascendantGrad)" strokeWidth="2" />
      <path d="M25 90 Q50 80 75 90" fill="none" stroke="#E0FFFF" strokeWidth="1.5" />
    </g>
  </svg>
);
