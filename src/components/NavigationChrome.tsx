import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MainPageId, NavigateFn } from '../types/navigation';
import {
  BreadcrumbItem,
  getAdjacentFlowPages,
} from '../utils/navigationCatalog';
import { OPTIC_EASE } from './MotionPrimitives';

export function SkipToContentLink() {
  return (
    <a
      href="#main-content"
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-primary focus:text-on-primary focus:font-title-md focus:text-sm focus:shadow-xl"
    >
      Preskočiť na hlavný obsah
    </a>
  );
}

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const scrollMax = doc.scrollHeight - window.innerHeight;
      if (scrollMax <= 20) {
        setProgress(0);
        return;
      }
      const next = Math.min(1, Math.max(0, window.scrollY / scrollMax));
      setProgress(next);
    };
    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  if (progress <= 0.005) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none bg-transparent print:hidden"
    >
      <div
        className="h-full w-full origin-left bg-gradient-to-r from-celestial-gold via-primary to-electric transition-transform duration-100 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

interface BreadcrumbContextBarProps {
  breadcrumbs: BreadcrumbItem[];
  canGoBackInHistory: boolean;
  onGoBack: () => void;
  onNavigate: NavigateFn;
  onOpenQuickNav: () => void;
}

export function BreadcrumbContextBar({
  breadcrumbs,
  canGoBackInHistory,
  onGoBack,
  onNavigate,
  onOpenQuickNav,
}: BreadcrumbContextBarProps) {
  return (
    <motion.div
      key="breadcrumb-bar"
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18, ease: OPTIC_EASE }}
      className="relative z-30 w-full bg-surface-container-lowest/92 border-b border-outline-variant/25 print:hidden"
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 py-2 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/35 text-on-surface transition-colors cursor-pointer shrink-0 group min-h-[34px]"
          >
            <span
              className="material-symbols-outlined text-[15px] group-hover:-translate-x-0.5 transition-transform"
              aria-hidden="true"
            >
              arrow_back
            </span>
            <span>{canGoBackInHistory ? 'Späť' : 'Na úvod'}</span>
          </button>

          <nav
            aria-label="Navigačná cesta"
            className="flex items-center gap-1.5 min-w-0 overflow-x-auto py-0.5"
          >
            {breadcrumbs.map((crumb, idx) => (
              <div
                key={`${crumb.label}-${idx}`}
                className="flex items-center gap-1.5 min-w-0 shrink-0 last:min-w-0 last:shrink"
              >
                {idx > 0 && (
                  <span className="text-outline/75 select-none" aria-hidden="true">
                    /
                  </span>
                )}
                {crumb.isCurrent || !crumb.page ? (
                  <span
                    aria-current={crumb.isCurrent ? 'location' : undefined}
                    className="text-on-surface font-semibold truncate max-w-[44vw] sm:max-w-[340px]"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate(crumb.page!, crumb.options)}
                    className="text-on-surface-variant hover:text-on-surface hover:underline transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {crumb.label}
                  </button>
                )}
              </div>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={onOpenQuickNav}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high border border-outline-variant/35 text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer shrink-0 min-h-[34px]"
          title="Otvoriť rýchlu navigáciu (Ctrl+K)"
        >
          <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
            search
          </span>
          <span>Rýchly skok</span>
          <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface-container-lowest border border-outline-variant/40 text-on-surface-variant">
            ⌘K
          </kbd>
        </button>
      </div>
    </motion.div>
  );
}

interface SectionFlowBarProps {
  currentPage: MainPageId;
  onNavigate: NavigateFn;
  onOpenQuickNav: () => void;
}

export function SectionFlowBar({
  currentPage,
  onNavigate,
  onOpenQuickNav,
}: SectionFlowBarProps) {
  const { prev, next } = getAdjacentFlowPages(currentPage);
  if (!prev && !next) return null;

  return (
    <aside
      aria-label="Pokračovať na ďalšiu sekciu"
      className="relative z-10 w-full bg-surface-container-low/75 border-t border-outline-variant/20 print:hidden"
    >
      <div className="max-w-7xl mx-auto px-margin py-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          {prev && (
            <button
              type="button"
              onClick={() => onNavigate(prev.id)}
              className="w-full sm:w-auto text-left px-4 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 hover:border-primary/45 transition-colors flex items-center gap-3 cursor-pointer group min-h-[52px]"
            >
              <span
                className="material-symbols-outlined text-on-surface-variant group-hover:text-on-surface group-hover:-translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              >
                arrow_back
              </span>
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant">
                  Predchádzajúca sekcia
                </span>
                <span className="font-title-md text-sm text-on-surface truncate">
                  {prev.shortLabel}
                </span>
              </div>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenQuickNav}
          className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest/80 hover:bg-surface-container-high border border-outline-variant/25 text-xs font-medium text-on-surface-variant hover:text-on-surface transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 min-h-[44px] whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            apps
          </span>
          <span>Všetky sekcie</span>
        </button>

        <div className="flex-1 min-w-0 flex sm:justify-end">
          {next && (
            <button
              type="button"
              onClick={() => onNavigate(next.id)}
              className="w-full sm:w-auto text-right px-4 py-3 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/25 hover:border-primary/45 transition-colors flex items-center justify-end gap-3 cursor-pointer group min-h-[52px]"
            >
              <div className="flex flex-col items-end min-w-0">
                <span className="text-[10px] font-mono uppercase tracking-wider text-on-surface-variant">
                  Ďalšia sekcia
                </span>
                <span className="font-title-md text-sm text-on-surface truncate">
                  {next.shortLabel}
                </span>
              </div>
              <span
                className="material-symbols-outlined text-on-surface-variant group-hover:text-on-surface group-hover:translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 380);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.94 }}
          transition={{ duration: 0.18, ease: OPTIC_EASE }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Späť na začiatok stránky"
          title="Späť hore"
          className="fixed bottom-4 left-4 sm:bottom-5 sm:left-6 z-40 h-11 px-3.5 rounded-full bg-surface-container-low/95 hover:bg-surface-container-high text-on-surface border border-outline-variant/55 shadow-xl backdrop-blur-md inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer print:hidden"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_upward
          </span>
          <span className="hidden sm:inline">Späť hore</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
