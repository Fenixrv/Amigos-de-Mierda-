import React from 'react';

interface CrownGraphicProps {
  className?: string;
  color?: string;
  accentColor?: string;
}

export const CrownGraphic: React.FC<CrownGraphicProps> = ({
  className = 'w-28 h-20',
  color = '#0A0A0A',
  accentColor = '#E12D8B',
}) => {
  return (
    <svg
      viewBox="0 0 180 115"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Corona de Amigos de Mierda"
    >
      {/* Radiating hand-drawn lines */}
      <path
        d="M35 38L16 25M28 56L10 52M145 38L164 25M152 56L170 52"
        stroke={accentColor}
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Jagged brush-style crown matching official logo */}
      <path
        d="M42 86L34 36L66 58L90 20L114 58L146 36L138 86H42Z"
        stroke={color}
        strokeWidth="7"
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="#FFFFFF"
      />
      {/* Brush base stroke */}
      <path
        d="M36 98C68 93 112 93 144 98"
        stroke={color}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      {/* Center jewel diamond */}
      <path
        d="M90 54L97 64L90 74L83 64L90 54Z"
        fill={accentColor}
      />
    </svg>
  );
};
