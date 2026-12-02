import React from 'react';

interface GeometricCardFrameProps {
  variant?: 'classic' | 'pink';
  children: React.ReactNode;
  className?: string;
}

/**
 * Marco estilo carta fiel al PDF oficial (doble borde geométrico con esquinas en triángulo/rombo).
 */
export const GeometricCardFrame: React.FC<GeometricCardFrameProps> = ({
  variant = 'classic',
  children,
  className = '',
}) => {
  const stroke = variant === 'pink' ? '#E12D8B' : '#0A0A0A';
  const outerShadow =
    variant === 'pink'
      ? 'shadow-[0_24px_60px_-15px_rgba(225,45,139,0.4)]'
      : 'shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)]';

  return (
    <div
      className={`relative bg-white text-[#0A0A0A] rounded-[20px] p-2.5 ${outerShadow} ${className}`}
      style={{ border: `6px solid ${stroke}` }}
    >
      <div
        className="relative rounded-[12px] h-full w-full flex flex-col items-center justify-between overflow-hidden"
        style={{ border: `3px solid ${stroke}` }}
      >
        {/* Corner geometric triangles matching the PDF papercraft cards */}
        <svg
          className="pointer-events-none absolute top-0 left-0 w-9 h-9"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 0H32L0 32V0Z" fill={stroke} />
          <path d="M5 5H20L5 20V5Z" fill="#FFFFFF" />
          <path d="M8 8H15L8 15V8Z" fill={stroke} />
        </svg>

        <svg
          className="pointer-events-none absolute top-0 right-0 w-9 h-9"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <path d="M36 0H4L36 32V0Z" fill={stroke} />
          <path d="M31 5H16L31 20V5Z" fill="#FFFFFF" />
          <path d="M28 8H21L28 15V8Z" fill={stroke} />
        </svg>

        <svg
          className="pointer-events-none absolute bottom-0 left-0 w-9 h-9"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <path d="M0 36H32L0 4V36Z" fill={stroke} />
          <path d="M5 31H20L5 16V31Z" fill="#FFFFFF" />
          <path d="M8 28H15L8 21V28Z" fill={stroke} />
        </svg>

        <svg
          className="pointer-events-none absolute bottom-0 right-0 w-9 h-9"
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
        >
          <path d="M36 36H4L36 4V36Z" fill={stroke} />
          <path d="M31 31H16L31 16V31Z" fill="#FFFFFF" />
          <path d="M28 28H21L28 21V28Z" fill={stroke} />
        </svg>

        {children}
      </div>
    </div>
  );
};
