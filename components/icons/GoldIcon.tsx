
import React from 'react';

export const GoldIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#FFF2A8' }} />
        <stop offset="100%" style={{ stopColor: '#FFD700' }} />
      </linearGradient>
      <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="1" result="coloredBlur" />
        <feMerge>
          <feMergeNode in="coloredBlur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g filter="url(#goldGlow)">
      <path
        d="M50 10 C 20 20, 20 80, 50 90 C 80 80, 80 20, 50 10 Z"
        fill="url(#goldGrad)"
        stroke="#B8860B"
        strokeWidth="4"
      />
      <path
        d="M50 15 C 30 25, 30 75, 50 85 C 70 75, 70 25, 50 15 Z"
        fill="none"
        stroke="#FFF"
        strokeWidth="1.5"
        strokeOpacity="0.7"
      />
      <circle cx="50" cy="50" r="10" fill="#FFF2A8" stroke="#B8860B" strokeWidth="2" />
    </g>
  </svg>
);
