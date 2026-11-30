import React from 'react';

interface SushantLogoProps {
  variant?: 'banner' | 'emblem' | 'compact';
  className?: string;
}

/**
 * Custom vector logo faithfully modeled on Sushant Mobile's official branding:
 * - "banner": Poster wordmark with smartphone silhouette, orange swoop arc & "iPhone & Android Specialist"
 * - "emblem": Circular Instagram profile badge with smartphone + blue wrench & orange screwdriver
 * - "compact": Tight horizontal mark for mobile/desktop navbars (supports light & dark themes)
 */
export const SushantLogo: React.FC<SushantLogoProps> = ({
  variant = 'banner',
  className = '',
}) => {
  if (variant === 'emblem') {
    return (
      <div className={`inline-flex items-center gap-3 select-none ${className}`}>
        <svg
          viewBox="0 0 120 120"
          className="h-12 w-12 shrink-0 drop-shadow-[0_4px_12px_rgba(249,115,22,0.3)]"
          aria-label="Sushant Mobile Emblem"
        >
          <defs>
            <linearGradient id="smRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fb923c" />
              <stop offset="55%" stopColor="#f97316" />
              <stop offset="100%" stopColor="#0ea5e9" />
            </linearGradient>
            <linearGradient id="smBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#111827" />
              <stop offset="100%" stopColor="#030712" />
            </linearGradient>
          </defs>
          <circle cx="60" cy="60" r="57" fill="url(#smBg)" stroke="url(#smRing)" strokeWidth="4" />
          <circle cx="60" cy="60" r="51" fill="none" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="1" />

          {/* Phone outline on left */}
          <g transform="translate(18, 28)">
            <rect
              x="2"
              y="2"
              width="28"
              height="52"
              rx="5"
              fill="#0b1120"
              stroke="#f8fafc"
              strokeWidth="2.6"
            />
            <rect x="11" y="5.5" width="10" height="2" rx="1" fill="#94a3b8" />
            <circle cx="16" cy="48.5" r="2" fill="#f8fafc" />
            {/* Blue Wrench */}
            <path
              d="M9 38 L24 23 C25.5 21.5 28 22 29 20 C30 18 28.5 16 26.5 17 L24 19.5 L21.5 17 L24 14.5 C22 13.5 19.5 15 19 17.5 C18.5 19.5 19 21 17.5 22.5 L6 34 Z"
              fill="#38bdf8"
            />
            {/* Orange Screwdriver */}
            <path
              d="M7 18 L25 36"
              stroke="#f97316"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <circle cx="25.5" cy="36.5" r="3.2" fill="#fb923c" />
          </g>

          {/* Wordmark inside emblem */}
          <text
            x="53"
            y="53"
            fill="#ffffff"
            fontSize="12.5"
            fontWeight="800"
            letterSpacing="0.5"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            SUSHANT
          </text>
          <text
            x="53"
            y="68"
            fill="#f97316"
            fontSize="12.5"
            fontWeight="800"
            letterSpacing="0.8"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            MOBILE
          </text>
          <text
            x="53"
            y="80"
            fill="#cbd5e1"
            fontSize="5.4"
            fontWeight="600"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            iPhone &amp; Repair Center
          </text>
        </svg>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <svg
          viewBox="0 0 64 64"
          className="h-10 w-10 shrink-0 drop-shadow-[0_4px_10px_rgba(249,115,22,0.28)]"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="3"
            width="58"
            height="58"
            rx="15"
            fill="#0b101d"
            stroke="#f97316"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <g transform="rotate(-10 32 32)">
            <rect
              x="20"
              y="10"
              width="22"
              height="40"
              rx="4"
              fill="#0f172a"
              stroke="#f8fafc"
              strokeWidth="2.5"
            />
            <rect x="27" y="13.5" width="8" height="1.8" rx="0.9" fill="#94a3b8" />
            <circle cx="31" cy="45" r="1.6" fill="#f8fafc" />
          </g>
          <path
            d="M14 42 C 9 29, 17 16, 33 15 C 47 14, 54 24, 49 36 C 45 45, 31 50, 19 46"
            fill="none"
            stroke="#f97316"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="48" cy="18" r="3" fill="#38bdf8" />
        </svg>
        <div className="leading-none">
          <div className="flex items-baseline gap-1">
            <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white italic">
              SUSHANT
            </span>
            <span className="text-base font-extrabold tracking-tight text-orange-500 italic">
              MOBILE
            </span>
          </div>
          <p className="mt-0.5 text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
            iPhone &amp; Android Specialist
          </p>
        </div>
      </div>
    );
  }

  // Banner variant matching the poster top-left black-and-orange badge
  return (
    <div
      className={`inline-flex items-center gap-3 rounded-2xl border border-orange-500/45 bg-gradient-to-br from-slate-950 via-slate-900 to-black px-4 py-2.5 shadow-[0_10px_28px_rgba(15,23,42,0.25)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.6),0_0_25px_rgba(249,115,22,0.18)] select-none ${className}`}
    >
      <svg viewBox="0 0 76 76" className="h-12 w-12 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="swoopGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <g transform="rotate(-10 36 38)">
          <rect
            x="22"
            y="9"
            width="28"
            height="52"
            rx="5.5"
            fill="#090d16"
            stroke="#ffffff"
            strokeWidth="3.2"
          />
          <rect x="31" y="13.5" width="10" height="2.4" rx="1.2" fill="#cbd5e1" />
          <path
            d="M31 39 L41 29"
            stroke="#38bdf8"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="36" cy="54.5" r="2" fill="#ffffff" />
        </g>
        <path
          d="M15 51 C 7 34, 15 17, 36 16 C 55 15, 66 28, 60 44 C 55 57, 36 63, 21 57"
          fill="none"
          stroke="url(#swoopGrad)"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col">
        <div className="text-xl font-black tracking-tight text-white italic leading-none sm:text-2xl">
          SUSHANT
        </div>
        <div className="mt-0.5 text-lg font-black tracking-wide text-orange-500 italic leading-none sm:text-xl">
          MOBILE
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="h-[1.5px] w-3 bg-orange-500" />
          <span className="text-[9px] font-semibold tracking-wider text-slate-300 uppercase whitespace-nowrap">
            iPhone &amp; Android Specialist
          </span>
          <span className="h-[1.5px] w-3 bg-orange-500" />
        </div>
      </div>
    </div>
  );
};
