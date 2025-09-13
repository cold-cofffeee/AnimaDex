
import React from 'react';

export const BronzeIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" {...props}>
    <defs>
      <linearGradient id="bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#D98F4E' }} />
        <stop offset="100%" style={{ stopColor: '#A66A39' }} />
      </linearGradient>
    </defs>
    <path
      d="M50 10 L90 30 V70 L50 90 L10 70 V30 Z"
      fill="url(#bronzeGrad)"
      stroke="#734A26"
      strokeWidth="4"
    />
    <path
      d="M50 15 L85 32.5 V67.5 L50 85 L15 67.5 V32.5 Z"
      fill="none"
      stroke="#FFC89E"
      strokeWidth="2"
    />
  </svg>
);
