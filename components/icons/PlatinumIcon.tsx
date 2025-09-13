
import React from 'react';

export const PlatinumIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="platGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#F5F5F5' }} />
        <stop offset="100%" style={{ stopColor: '#B0B0B0' }} />
      </linearGradient>
    </defs>
    <path
      d="M50 10 L10 50 L50 90 L90 50 Z"
      fill="url(#platGrad)"
      stroke="#708090"
      strokeWidth="4"
    />
    <path
      d="M50 15 L15 50 L50 85 L85 50 Z"
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="2"
      opacity="0.8"
    />
    <path
      d="M10 50 L90 50 M50 10 L50 90"
      fill="none"
      stroke="#E5E4E2"
      strokeWidth="2"
    />
  </svg>
);
