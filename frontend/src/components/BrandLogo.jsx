import React from 'react';
import sdietLogo from '../assets/sdiet-logo.jpg';

/**
 * BrandLogo — Official emblem and wordmark for SKILLHUB & SDIET
 * Renders the authentic Satyug Darshan Institute of Engineering & Technology logo.
 */
export const BrandLogo = ({
  size = 'md', // 'sm' | 'md' | 'lg' | 'xl'
  showSubtitle = true,
  variant = 'dark', // 'dark' (for white bg) | 'light' (for dark/navy bg)
  className = '',
}) => {
  const sizeMap = {
    sm: { img: 'h-8 w-auto', title: 'text-sm', sub: 'text-[9px]' },
    md: { img: 'h-10 w-auto', title: 'text-base', sub: 'text-[10px]' },
    lg: { img: 'h-12 w-auto', title: 'text-lg', sub: 'text-xs' },
    xl: { img: 'h-16 w-auto', title: 'text-xl', sub: 'text-xs' },
  };

  const currentSize = sizeMap[size] || sizeMap.md;
  const isLight = variant === 'light';

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Official SDIET Logo Image */}
      <div className="shrink-0 bg-white rounded-lg p-0.5 shadow-xs border border-slate-200/60 flex items-center justify-center">
        <img
          src={sdietLogo}
          alt="SDIET Official Logo"
          className={`${currentSize.img} max-w-[120px] object-contain block`}
          loading="eager"
        />
      </div>

      {/* Collegiate Wordmark */}
      <div className="leading-tight">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-black tracking-tight ${currentSize.title} ${
              isLight ? 'text-white' : 'text-slate-900'
            }`}
          >
            SKILLHUB
          </span>
          <span
            className={`text-[9px] font-bold px-1.5 py-0.5 rounded tracking-wider uppercase ${
              isLight
                ? 'bg-blue-500/20 text-blue-200 border border-blue-400/30'
                : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}
          >
            SDIET
          </span>
        </div>
        {showSubtitle && (
          <span
            className={`block truncate font-medium ${currentSize.sub} ${
              isLight ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Satyug Darshan Institute of Engg. & Tech.
          </span>
        )}
      </div>
    </div>
  );
};

export default BrandLogo;
