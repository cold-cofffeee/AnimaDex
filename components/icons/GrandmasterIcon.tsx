
import React from 'react';

export const GrandmasterIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="gmGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#FFC0CB', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#FF7EB9', stopOpacity: 1 }} />
      </linearGradient>
      <filter id="gmGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="3" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#gmGlow)">
      <path d="M50 10 L70 35 L60 65 L40 65 L30 35 Z" fill="url(#gmGrad)" stroke="#C71585" strokeWidth="3" />
      <path d="M50 10 L15 80 L85 80 Z" fill="none" stroke="url(#gmGrad)" strokeWidth="2.5" />
      <circle cx="50" cy="55" r="12" fill="none" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M20 90 L80 90" stroke="#FFC0CB" strokeWidth="4" strokeLinecap="round" />
    </g>
  </svg>
);
