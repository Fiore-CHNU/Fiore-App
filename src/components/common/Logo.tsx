import React from 'react';
import logoUrl from '../../assets/logo.svg';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const isLarge = size === 'lg';

  return (
    <div className={`inline-flex items-center gap-3 cursor-pointer select-none group ${className}`}>
      {/* Stylized Butterfly matching Figma */}
      <img src={logoUrl} alt="Fiore Logo" className={`w-10 h-10 ${isLarge ? 'md:w-12 md:h-12' : ''}`} />

      {/* Typography: Fiore */}
      <span
        className={`font-serif tracking-wide text-white transition-colors group-hover:text-[#F5B2E2] ${
          isLarge ? 'text-4xl md:text-5xl font-normal' : 'text-2xl md:text-3xl font-medium'
        }`}
        style={{ letterSpacing: '0.05em' }}
      >
      Fiore
      </span>
    </div>
  );
};
