
import React from 'react';

export const SilverIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#F0F0F0' }} />
        <stop offset="100%" style={{ stopColor: '#B0B0B0' }} />
      </linearGradient>
    </defs>
    <path
      d="M50 10 L95 50 L50 90 L5 50 Z"
      fill="url(#silverGrad)"
      stroke="#808080"
      strokeWidth="4"
    />
    <path
      d="M50 15 L90 50 L50 85 L10 50 Z"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2"
    />
  </svg>
);
