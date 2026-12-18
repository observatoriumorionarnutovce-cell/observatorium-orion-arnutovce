import { ReactNode, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

const FALLBACK_ASTRONOMY_PHOTO =
  'https://esahubble.org/media/archives/images/screen/heic0601a.jpg';

function resolveParallaxImage(src: string): string {
  if (!src) return FALLBACK_ASTRONOMY_PHOTO;
  if (src.startsWith('/src/assets/')) {
    return `${import.meta.env.BASE_URL ?? '/'}${src.slice(1)}`;
  }
  return src;
}

interface OrionParallaxHeroProps {
  title: ReactNode;
  subtitle?: string;
  description?: ReactNode;
  bgImage: string;
  bgAlt?: string;
  heightClass?: string;
  zoomEffect?: boolean;
  align?: 'center' | 'left';
  children?: ReactNode;
  rightSlot?: ReactNode;
  photoCaption?: string;
  badgeText?: string;
  badgeIcon?: string;
  bgSpeed?: number;
}

export function OrionParallaxHero({
  title,
  subtitle,
  description,
  bgImage,
  bgAlt,
  heightClass = 'min-h-[460px] sm:min-h-[540px]',
  zoomEffect = true,
  align = 'center',
  children,
  rightSlot,
  photoCaption,
  badgeText,
  badgeIcon = 'auto_awesome',
  bgSpeed = 28,
}: OrionParallaxHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imgSrc, setImgSrc] = useState(() => resolveParallaxImage(bgImage));

  useEffect(() => {
    setImgSrc(resolveParallaxImage(bgImage));
  }, [bgImage]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Layer 1: Deep astronomical photo moves slower than page scroll (bidirectional up/down)
  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', `${bgSpeed}%`]
  );

  // Smooth Background Zoom effect on scroll
  const bgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : [1.03, zoomEffect ? 1.16 : 1.03]
  );

  // Layer 2: Mid cosmic starlight / dust parallax layer at a distinct intermediate speed
  const midLayerY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['-4%', '16%']
  );

  // Layer 3: Foreground content gentle parallax lift while keeping crisp readability
  const contentY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : ['0%', '10%']
  );
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.9],
    prefersReducedMotion ? [1, 1] : [1, 0.82]
  );

  const isLeft = align === 'left' || Boolean(rightSlot);

  return (
    <section
      ref={containerRef}
      className={`relative w-full ${heightClass} overflow-hidden flex items-center px-4 sm:px-6 py-16 sm:py-24 bg-[#060913]`}
    >
      {/* Layer 1: Deep Space Photography with Parallax & Background Zoom */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-x-0 -top-24 -bottom-24 h-[138%] w-full z-0 pointer-events-none will-change-transform"
      >
        <img
          src={imgSrc}
          alt={bgAlt || (typeof title === 'string' ? title : 'Astronomická snímka vesmíru')}
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc !== FALLBACK_ASTRONOMY_PHOTO) {
              setImgSrc(FALLBACK_ASTRONOMY_PHOTO);
            }
          }}
          className="w-full h-full object-cover object-center brightness-[0.88] contrast-[1.06]"
        />
        {/* Measured Dark Cosmic Overlay: preserves space photography clarity & strong text legibility in both dark & light themes */}
        <div
          className={
            isLeft
              ? 'absolute inset-0 bg-gradient-to-r from-[#060913]/88 via-[#060913]/55 to-[#060913]/25'
              : 'absolute inset-0 bg-gradient-to-b from-[#060913]/65 via-[#060913]/45 to-[#060913]/88'
          }
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-transparent to-[#060913]/35" />
      </motion.div>

      {/* Layer 2: Mid-Depth Starlight Parallax Layer (distinct speed) */}
      <motion.div
        aria-hidden="true"
        style={{ y: midLayerY }}
        className="absolute inset-0 z-[1] pointer-events-none will-change-transform opacity-75"
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12%" cy="18%" r="1.2" fill="#f8fafc" fillOpacity="0.6" />
          <circle cx="24%" cy="68%" r="1.4" fill="#F59E0B" fillOpacity="0.55" />
          <circle cx="38%" cy="28%" r="1.0" fill="#38bdf8" fillOpacity="0.5" />
          <circle cx="62%" cy="16%" r="1.3" fill="#f8fafc" fillOpacity="0.65" />
          <circle cx="77%" cy="54%" r="1.5" fill="#F59E0B" fillOpacity="0.55" />
          <circle cx="89%" cy="26%" r="1.2" fill="#38bdf8" fillOpacity="0.55" />
          <circle cx="52%" cy="79%" r="1.1" fill="#f8fafc" fillOpacity="0.45" />
        </svg>
      </motion.div>

      {/* Layer 3: Foreground Content */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 w-full max-w-7xl mx-auto px-2 sm:px-margin will-change-transform"
      >
        <div
          className={
            rightSlot
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 items-end'
              : isLeft
                ? 'max-w-3xl flex flex-col items-start text-left gap-4 sm:gap-5'
                : 'max-w-4xl mx-auto flex flex-col items-center text-center gap-4 sm:gap-6'
          }
        >
          <div
            className={
              rightSlot
                ? 'lg:col-span-8 flex flex-col items-start text-left gap-4 sm:gap-5'
                : 'contents'
            }
          >
            {badgeText && (
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-[#fde68a]">
                <span className="material-symbols-outlined text-sm text-[#D4AF37]" aria-hidden="true">
                  {badgeIcon}
                </span>
                <span>{badgeText}</span>
              </div>
            )}

            {subtitle && (
              <span className="font-mono text-xs sm:text-sm text-[#D4AF37] uppercase tracking-[0.2em] astro-heading-shadow">
                {subtitle}
              </span>
            )}

            <h1 className="font-display-lg text-display-lg text-[#FFFFFF] astro-heading-shadow">
              {title}
            </h1>

            {description && (
              <p
                className={`font-body-lg text-body-lg text-[#e2e8f0] text-balance astro-heading-shadow ${
                  isLeft ? 'max-w-2xl' : 'max-w-2xl'
                }`}
              >
                {description}
              </p>
            )}

            {children && (
              <div
                className={`mt-2 flex flex-wrap items-center gap-3 ${
                  isLeft ? 'justify-start' : 'justify-center'
                }`}
              >
                {children}
              </div>
            )}
          </div>

          {rightSlot && <div className="lg:col-span-4 w-full">{rightSlot}</div>}
        </div>
      </motion.div>

      {/* Subtle Photo Credit / Astronomical Caption */}
      {photoCaption && (
        <div className="hidden md:flex items-center gap-2 absolute top-4 right-6 z-10 text-right pointer-events-none">
          <span className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#cbd5e1]/80 astro-heading-shadow">
            {photoCaption}
          </span>
        </div>
      )}
    </section>
  );
}
