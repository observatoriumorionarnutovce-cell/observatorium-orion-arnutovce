import { useId } from 'react';
import { buildFourPointStarPath } from '../utils/orionBrandSvg';

export type OrionBrandLogoVariant = 'vertical' | 'horizontal' | 'symbol';
export type OrionBrandLogoTone =
  | 'auto'
  | 'light-on-dark'
  | 'dark-on-light'
  | 'mono-light'
  | 'mono-dark';

interface OrionBrandLogoProps {
  variant?: OrionBrandLogoVariant;
  tone?: OrionBrandLogoTone;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showLocation?: boolean;
  className?: string;
}

const SYMBOL_STAR_DATA = {
  s1: { x: 112, y: 20, r: 10.6 },
  s2: { x: 141, y: 34, r: 8.8 },
  s3: { x: 120, y: 69, r: 9.8 },
  s4: { x: 117.5, y: 92.5, r: 5.4 },
};

const S1_PATH = buildFourPointStarPath(
  SYMBOL_STAR_DATA.s1.x,
  SYMBOL_STAR_DATA.s1.y,
  SYMBOL_STAR_DATA.s1.r
);
const S2_PATH = buildFourPointStarPath(
  SYMBOL_STAR_DATA.s2.x,
  SYMBOL_STAR_DATA.s2.y,
  SYMBOL_STAR_DATA.s2.r
);
const S3_PATH = buildFourPointStarPath(
  SYMBOL_STAR_DATA.s3.x,
  SYMBOL_STAR_DATA.s3.y,
  SYMBOL_STAR_DATA.s3.r
);
const S4_PATH = buildFourPointStarPath(
  SYMBOL_STAR_DATA.s4.x,
  SYMBOL_STAR_DATA.s4.y,
  SYMBOL_STAR_DATA.s4.r,
  0.25
);

export function OrionBrandSymbolSvg({
  tone = 'auto',
  className = 'w-10 h-10',
  strokeWidth = 4.9,
}: {
  tone?: OrionBrandLogoTone;
  className?: string;
  strokeWidth?: number;
}) {
  const uid = useId().replace(/:/g, '');
  const darkGoldGradId = `orion-gold-dark-${uid}`;
  const lightGoldGradId = `orion-gold-light-${uid}`;
  const glowId = `orion-glow-${uid}`;

  const structureStrokeClass =
    tone === 'light-on-dark' || tone === 'mono-light'
      ? 'text-[#F8FAFC]'
      : tone === 'dark-on-light' || tone === 'mono-dark'
      ? 'text-[#0B172E]'
      : 'text-[#0B172E] dark:text-[#F8FAFC]';

  const isMono = tone === 'mono-light' || tone === 'mono-dark';

  const starDarkFill =
    tone === 'mono-light'
      ? '#F8FAFC'
      : tone === 'mono-dark'
      ? '#0B172E'
      : `url(#${darkGoldGradId})`;
  const starLightFill =
    tone === 'mono-light'
      ? '#F8FAFC'
      : tone === 'mono-dark'
      ? '#0B172E'
      : `url(#${lightGoldGradId})`;

  const lineClass =
    tone === 'mono-light'
      ? 'stroke-[#F8FAFC]'
      : tone === 'mono-dark'
      ? 'stroke-[#0B172E]'
      : tone === 'light-on-dark'
      ? 'stroke-[#DFB656]'
      : tone === 'dark-on-light'
      ? 'stroke-[#A6741A]'
      : 'stroke-[#A6741A] dark:stroke-[#DFB656]';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="16 2 168 184"
      fill="none"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
      className={`${structureStrokeClass} ${className}`}
    >
      <defs>
        <linearGradient id={darkGoldGradId} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#F6DA86" />
          <stop offset="52%" stopColor="#D9AE4E" />
          <stop offset="100%" stopColor="#B7862D" />
        </linearGradient>
        <linearGradient id={lightGoldGradId} x1="15%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#C99229" />
          <stop offset="55%" stopColor="#A6741A" />
          <stop offset="100%" stopColor="#85580D" />
        </linearGradient>
        {!isMono && (
          <filter id={glowId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.6" result="blur" />
            <feColorMatrix
              in="blur"
              type="matrix"
              values="1 0 0 0 0.08  0 0.9 0 0 0.04  0 0 0.5 0 0  0 0 0 0.45 0"
              result="warmBlur"
            />
            <feMerge>
              <feMergeNode in="warmBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        )}
      </defs>

      <g
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M 48 140 L 48 131 C 48 103 69 82 92 78 C 108 90 119 109 122 129 L 138 129 C 137 112 133 97 125 84 C 142 93 152 110 152 131 L 152 140 Z" />
        <path d="M 92 78 C 76 92 69 114 69 140" />
        <path d="M 48 140 L 152 140 L 152 152.5 L 48 152.5 Z" strokeLinejoin="miter" />
        <path d="M 52 152.5 L 52 162 L 36 177 L 164 177 L 148 162 L 148 152.5" strokeLinejoin="miter" strokeMiterlimit={6} />
        <path d="M 79 177 L 83 168.5 L 143 152.5" strokeLinejoin="miter" />
      </g>

      {/* Constellation lines */}
      <g
        className={lineClass}
        strokeWidth={2.15}
        strokeLinecap="round"
        opacity={0.94}
      >
        <line x1="120.5" y1="24.1" x2="133.4" y2="30.3" />
        <line x1="113.7" y1="30.4" x2="118.4" y2="59.1" />
        <line x1="136.4" y1="41.8" x2="124.9" y2="60.9" />
        <line x1="118.9" y1="78.9" x2="118.1" y2="86.5" />
      </g>

      {/* Constellation stars (light / auto / dark pair so light mode preserves high contrast) */}
      {tone === 'auto' ? (
        <>
          <g className="hidden dark:inline" filter={`url(#${glowId})`}>
            <path d={S1_PATH} fill={starDarkFill} />
            <path d={S2_PATH} fill={starDarkFill} />
            <path d={S3_PATH} fill={starDarkFill} />
            <path d={S4_PATH} fill={starDarkFill} />
          </g>
          <g className="dark:hidden">
            <path d={S1_PATH} fill={starLightFill} />
            <path d={S2_PATH} fill={starLightFill} />
            <path d={S3_PATH} fill={starLightFill} />
            <path d={S4_PATH} fill={starLightFill} />
          </g>
        </>
      ) : (
        <g
          filter={
            tone === 'light-on-dark' ? `url(#${glowId})` : undefined
          }
        >
          <path
            d={S1_PATH}
            fill={tone === 'dark-on-light' ? starLightFill : starDarkFill}
          />
          <path
            d={S2_PATH}
            fill={tone === 'dark-on-light' ? starLightFill : starDarkFill}
          />
          <path
            d={S3_PATH}
            fill={tone === 'dark-on-light' ? starLightFill : starDarkFill}
          />
          <path
            d={S4_PATH}
            fill={tone === 'dark-on-light' ? starLightFill : starDarkFill}
          />
        </g>
      )}
    </svg>
  );
}

export function OrionBrandLogo({
  variant = 'horizontal',
  tone = 'auto',
  size = 'md',
  showLocation = true,
  className = '',
}: OrionBrandLogoProps) {
  const titleToneClass =
    tone === 'mono-light'
      ? 'text-[#F8FAFC]'
      : tone === 'mono-dark'
      ? 'text-[#0B172E]'
      : tone === 'light-on-dark'
      ? 'bg-gradient-to-br from-[#F7DC88] via-[#D9AE4E] to-[#B7862D] bg-clip-text text-transparent'
      : tone === 'dark-on-light'
      ? 'bg-gradient-to-br from-[#BA841F] via-[#9C6C14] to-[#79510B] bg-clip-text text-transparent'
      : 'bg-gradient-to-br from-[#BA841F] via-[#9C6C14] to-[#79510B] dark:from-[#F7DC88] dark:via-[#D9AE4E] dark:to-[#B7862D] bg-clip-text text-transparent';

  const subtitleToneClass =
    tone === 'light-on-dark' || tone === 'mono-light'
      ? 'text-[#F8FAFC]'
      : tone === 'dark-on-light' || tone === 'mono-dark'
      ? 'text-[#0B172E]'
      : 'text-[#0B172E] dark:text-[#F8FAFC]';

  if (variant === 'symbol') {
    const symbolSizeMap = {
      xs: 'w-7 h-7',
      sm: 'w-9 h-9',
      md: 'w-11 h-11',
      lg: 'w-16 h-16',
      xl: 'w-24 h-24',
    };
    return (
      <OrionBrandSymbolSvg
        tone={tone}
        strokeWidth={size === 'xs' || size === 'sm' ? 5.6 : 4.8}
        className={`${symbolSizeMap[size]} shrink-0 ${className}`}
      />
    );
  }

  if (variant === 'vertical') {
    const verticalSizing = {
      xs: { icon: 'w-16 h-16', title: 'text-xs', sub: 'text-[7px] tracking-[0.42em]', gap: 'gap-1.5' },
      sm: { icon: 'w-20 h-20', title: 'text-sm', sub: 'text-[8px] tracking-[0.44em]', gap: 'gap-2' },
      md: { icon: 'w-24 h-24', title: 'text-base sm:text-lg', sub: 'text-[9px] sm:text-[10px] tracking-[0.46em]', gap: 'gap-2.5' },
      lg: { icon: 'w-32 h-32', title: 'text-xl sm:text-2xl', sub: 'text-[11px] tracking-[0.48em]', gap: 'gap-3' },
      xl: { icon: 'w-40 h-40', title: 'text-2xl sm:text-3xl', sub: 'text-xs tracking-[0.5em]', gap: 'gap-3.5' },
    }[size];

    return (
      <div
        className={`inline-flex flex-col items-center text-center select-none ${verticalSizing.gap} ${className}`}
      >
        <OrionBrandSymbolSvg tone={tone} className={verticalSizing.icon} />
        <div className="flex flex-col items-center leading-none">
          <span
            className={`font-['Space_Grotesk',system-ui,sans-serif] font-bold uppercase tracking-[0.03em] whitespace-nowrap ${verticalSizing.title} ${titleToneClass}`}
          >
            OBSERVATÓRIUM ORION
          </span>
          {showLocation && (
            <span
              className={`font-['Space_Grotesk',system-ui,sans-serif] font-semibold uppercase mt-1.5 whitespace-nowrap ${verticalSizing.sub} ${subtitleToneClass}`}
            >
              ARNUTOVCE
            </span>
          )}
        </div>
      </div>
    );
  }

  // Horizontal lockup
  const horizSizing = {
    xs: { icon: 'w-7 h-7', title: 'text-[11.5px]', sub: 'text-[7px] tracking-[0.36em]', gap: 'gap-2', stroke: 5.5 },
    sm: { icon: 'w-9 h-9', title: 'text-[13px] sm:text-[14.5px]', sub: 'text-[7.5px] sm:text-[8.5px] tracking-[0.4em]', gap: 'gap-2.5', stroke: 5.3 },
    md: { icon: 'w-11 h-11', title: 'text-[15px] sm:text-[17px]', sub: 'text-[9px] tracking-[0.42em]', gap: 'gap-3', stroke: 5.0 },
    lg: { icon: 'w-14 h-14', title: 'text-lg sm:text-xl', sub: 'text-[10px] tracking-[0.45em]', gap: 'gap-3.5', stroke: 4.8 },
    xl: { icon: 'w-16 h-16', title: 'text-xl sm:text-2xl', sub: 'text-[11px] tracking-[0.46em]', gap: 'gap-4', stroke: 4.7 },
  }[size];

  return (
    <div
      className={`inline-flex items-center text-left select-none ${horizSizing.gap} ${className}`}
    >
      <OrionBrandSymbolSvg
        tone={tone}
        strokeWidth={horizSizing.stroke}
        className={`${horizSizing.icon} shrink-0`}
      />
      <div className="flex flex-col items-start justify-center leading-none min-w-0">
        <span
          className={`font-['Space_Grotesk',system-ui,sans-serif] font-bold uppercase tracking-[0.03em] whitespace-nowrap ${horizSizing.title} ${titleToneClass}`}
        >
          OBSERVATÓRIUM ORION
        </span>
        {showLocation && (
          <span
            className={`font-['Space_Grotesk',system-ui,sans-serif] font-semibold uppercase mt-1 whitespace-nowrap ${horizSizing.sub} ${subtitleToneClass}`}
          >
            ARNUTOVCE
          </span>
        )}
      </div>
    </div>
  );
}
