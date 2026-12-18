import { ReactNode, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

const FALLBACK_ASTRONOMY_PHOTO =
  'https://cdn.eso.org/images/screen/eso0932a.jpg';

function resolveParallaxImage(src: string): string {
  if (!src) return FALLBACK_ASTRONOMY_PHOTO;
  if (src.startsWith('/src/assets/')) {
    return `${import.meta.env.BASE_URL ?? '/'}${src.slice(1)}`;
  }
  return src;
}

interface OrionParallaxSectionProps {
  id?: string;
  bgImage: string;
  bgAlt?: string;
  className?: string;
  children: ReactNode;
  overlayClassName?: string;
  speed?: number; // e.g. 0.14 to 0.30
  zoomRange?: [number, number];
  photoCaption?: string;
}

export function OrionParallaxSection({
  id,
  bgImage,
  bgAlt = 'Astronomická fotografia v pozadí sekcie',
  className = '',
  children,
  overlayClassName = 'bg-gradient-to-b from-[#060b1b]/80 via-[#060b1b]/62 to-[#060b1b]/84',
  speed = 0.22,
  zoomRange = [1.04, 1.11],
  photoCaption,
}: OrionParallaxSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [imgSrc, setImgSrc] = useState(() => resolveParallaxImage(bgImage));

  useEffect(() => {
    setImgSrc(resolveParallaxImage(bgImage));
  }, [bgImage]);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Layer 1: Primary astronomical background moving smoothly in both scroll directions
  const bgY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : [`-${speed * 75}%`, `${speed * 75}%`]
  );
  const bgScale = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [1, 1] : zoomRange
  );

  // Layer 2: Ambient starlight / depth layer moving at an independent differential rate
  const midY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? ['0%', '0%'] : [`${speed * 35}%`, `-${speed * 35}%`]
  );

  return (
    <section
      id={id}
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-[#060b1b] ${className}`}
    >
      {/* Layer 1: Parallax Astronomical Photo */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-x-0 -top-28 -bottom-28 h-[142%] w-full z-0 pointer-events-none will-change-transform"
      >
        <img
          src={imgSrc}
          alt={bgAlt}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => {
            if (imgSrc !== FALLBACK_ASTRONOMY_PHOTO) {
              setImgSrc(FALLBACK_ASTRONOMY_PHOTO);
            }
          }}
          className="w-full h-full object-cover object-center brightness-[0.86] contrast-[1.06]"
        />
        <div className={`absolute inset-0 ${overlayClassName}`} />
      </motion.div>

      {/* Layer 2: Differential Mid-Depth Cosmic Dust & Starlight */}
      <motion.div
        aria-hidden="true"
        style={{ y: midY }}
        className="absolute inset-0 z-[1] pointer-events-none will-change-transform opacity-60"
      >
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <circle cx="9%" cy="22%" r="1.2" fill="#f8fafc" fillOpacity="0.55" />
          <circle cx="28%" cy="76%" r="1.3" fill="#ffd165" fillOpacity="0.45" />
          <circle cx="56%" cy="19%" r="1.1" fill="#38bdf8" fillOpacity="0.5" />
          <circle cx="81%" cy="62%" r="1.4" fill="#f8fafc" fillOpacity="0.5" />
          <circle cx="92%" cy="28%" r="1.0" fill="#ffd165" fillOpacity="0.5" />
        </svg>
      </motion.div>

      {/* Layer 3: Foreground Section Content */}
      <div className="relative z-10 w-full">{children}</div>

      {photoCaption && (
        <div className="hidden sm:block absolute bottom-3 right-5 z-10 pointer-events-none">
          <span className="font-mono text-[10px] tracking-[0.12em] uppercase text-[#cbd5e1]/75">
            {photoCaption}
          </span>
        </div>
      )}
    </section>
  );
}
