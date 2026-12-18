import { motion } from 'motion/react';

interface StarSpec {
  id: number;
  cx: string;
  cy: string;
  r: number;
  color: string;
  duration: number;
  delay: number;
  minOpacity: number;
  maxOpacity: number;
}

const STARS: StarSpec[] = [
  { id: 1, cx: '8%', cy: '14%', r: 1.2, color: '#F4F6FC', duration: 4.5, delay: 0.2, minOpacity: 0.15, maxOpacity: 0.65 },
  { id: 2, cx: '17%', cy: '32%', r: 1.5, color: '#49E6DA', duration: 5.8, delay: 1.1, minOpacity: 0.12, maxOpacity: 0.55 },
  { id: 3, cx: '26%', cy: '9%', r: 1.0, color: '#E6AC49', duration: 6.2, delay: 0.6, minOpacity: 0.18, maxOpacity: 0.7 },
  { id: 4, cx: '39%', cy: '24%', r: 1.3, color: '#F4F6FC', duration: 4.9, delay: 2.0, minOpacity: 0.1, maxOpacity: 0.5 },
  { id: 5, cx: '52%', cy: '11%', r: 1.6, color: '#E6AC49', duration: 5.4, delay: 0.4, minOpacity: 0.16, maxOpacity: 0.72 },
  { id: 6, cx: '63%', cy: '29%', r: 1.1, color: '#E649C4', duration: 4.2, delay: 1.7, minOpacity: 0.14, maxOpacity: 0.52 },
  { id: 7, cx: '75%', cy: '16%', r: 1.4, color: '#49E6DA', duration: 6.0, delay: 0.8, minOpacity: 0.15, maxOpacity: 0.6 },
  { id: 8, cx: '88%', cy: '22%', r: 1.2, color: '#F4F6FC', duration: 5.1, delay: 1.9, minOpacity: 0.12, maxOpacity: 0.58 },
  { id: 9, cx: '94%', cy: '44%', r: 1.5, color: '#4969E6', duration: 4.7, delay: 0.5, minOpacity: 0.15, maxOpacity: 0.65 },
  { id: 10, cx: '12%', cy: '62%', r: 1.2, color: '#F4F6FC', duration: 5.5, delay: 1.3, minOpacity: 0.1, maxOpacity: 0.48 },
  { id: 11, cx: '31%', cy: '74%', r: 1.4, color: '#96E649', duration: 6.4, delay: 0.9, minOpacity: 0.12, maxOpacity: 0.5 },
  { id: 12, cx: '69%', cy: '68%', r: 1.3, color: '#E6AC49', duration: 4.8, delay: 2.2, minOpacity: 0.14, maxOpacity: 0.56 },
  { id: 13, cx: '84%', cy: '78%', r: 1.1, color: '#F4F6FC', duration: 5.7, delay: 1.4, minOpacity: 0.1, maxOpacity: 0.48 },
  { id: 14, cx: '46%', cy: '86%', r: 1.4, color: '#49E6DA', duration: 6.1, delay: 0.3, minOpacity: 0.12, maxOpacity: 0.52 },
];

/**
 * Subtle ambient astronomical starfield layer.
 * Uses only compositor opacity animations; pointer-events-none so it never interferes with interaction.
 */
export function StarfieldBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden print:hidden"
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        {STARS.map((star) => (
          <motion.circle
            key={star.id}
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={star.color}
            initial={{ opacity: star.minOpacity }}
            animate={{
              opacity: [star.minOpacity, star.maxOpacity, star.minOpacity],
            }}
            transition={{
              duration: star.duration,
              delay: star.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </svg>
    </div>
  );
}
