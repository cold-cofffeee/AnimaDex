
import React from 'react';

export const MythicIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="mythicGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#B3E5FC', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#4D4DFF', stopOpacity: 1 }} />
      </linearGradient>
      <filter id="mythicGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3.5" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#mythicGlow)">
      <path d="M50,10 C 100,10 100,90 50,90 C 0,90 0,10 50,10 Z" fill="url(#mythicGrad)" stroke="#0000B3" strokeWidth="2.5" />
      <path d="M50,20 C 80,20 80,80 50,80 C 20,80 20,20 50,20 Z" fill="none" stroke="#FFFFFF" strokeWidth="1.5" />
      <path d="M30,50 A 20,20 0 0,1 70,50 A 20,20 0 0,1 30,50" fill="#E1F5FE" opacity="0.7" />
    </g>
  </svg>
);
