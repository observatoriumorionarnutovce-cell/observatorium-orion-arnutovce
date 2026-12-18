import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { NavigateFn } from '../types/navigation';
import {
  NavSearchTarget,
  searchNavigationTargets,
} from '../utils/navigationCatalog';
import { OPTIC_EASE } from './MotionPrimitives';

interface QuickNavModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: NavigateFn;
  onToggleTheme?: () => void;
}

export function QuickNavModal({
  isOpen,
  onClose,
  onNavigate,
  onToggleTheme,
}: QuickNavModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const results = useMemo(() => searchNavigationTargets(query, 12), [query]);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActiveIndex(0);
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => {
      window.clearTimeout(timer);
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const executeTarget = (target: NavSearchTarget) => {
    onClose();
    if (target.kind === 'action') {
      if (target.action === 'toggle-theme') {
        onToggleTheme?.();
      }
      return;
    }
    if (target.page) {
      onNavigate(target.page, target.options);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (results.length > 0) {
          setActiveIndex((prev) => (prev + 1) % results.length);
        }
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (results.length > 0) {
          setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
        }
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }
      if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        executeTarget(results[activeIndex]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Rýchla navigácia po stránke"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[70] bg-[#060913]/80 backdrop-blur-sm flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-4 print:hidden"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: OPTIC_EASE }}
            className="w-full max-w-2xl bg-surface-container border border-outline-variant/45 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Search Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-outline-variant/35 bg-surface-container-lowest/70">
              <span
                className="material-symbols-outlined text-on-surface text-[22px] shrink-0"
                aria-hidden="true"
              >
                search
              </span>
              <input
                ref={inputRef}
                type="text"
                inputMode="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Kam sa chcete presunúť? (napr. planéty, planetárium, Bresser, pravidlá…)"
                aria-label="Hľadať sekciu alebo nástroj"
                className="flex-1 min-w-0 bg-transparent text-sm sm:text-base text-on-surface placeholder:text-on-surface-variant/75 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Vymazať vyhľadávanie"
                  className="text-xs font-mono text-on-surface-variant hover:text-on-surface px-2 py-1 rounded cursor-pointer"
                >
                  Vymazať
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Zavrieť rýchlu navigáciu"
                className="px-2 py-1 rounded border border-outline-variant/45 text-[11px] font-mono text-on-surface-variant hover:text-on-surface cursor-pointer shrink-0"
              >
                ESC
              </button>
            </div>

            {/* Results List */}
            <div
              role="listbox"
              aria-label="Navigačné výsledky"
              className="max-h-[60vh] overflow-y-auto p-2 flex flex-col gap-1"
            >
              <div className="px-3 py-1.5 flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-on-surface-variant">
                <span>
                  {query.trim()
                    ? `Nájdené sekcie (${results.length})`
                    : 'Odporúčané skratky a sekcie'}
                </span>
                <span className="hidden sm:inline">↑↓ výber · Enter otvorenie</span>
              </div>

              {results.length === 0 ? (
                <div className="px-4 py-10 text-center flex flex-col items-center gap-2">
                  <span
                    className="material-symbols-outlined text-3xl text-on-surface-variant/60"
                    aria-hidden="true"
                  >
                    travel_explore
                  </span>
                  <p className="text-sm text-on-surface-variant">
                    Pre výraz „{query}“ sme nenašli žiadnu sekciu. Skúste iné kľúčové slovo.
                  </p>
                </div>
              ) : (
                results.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => executeTarget(item)}
                      className={`w-full text-left px-3.5 py-3 rounded-xl transition-colors flex items-center gap-3.5 cursor-pointer min-h-[48px] ${
                        isSelected
                          ? 'bg-primary/15 border border-celestial-gold/45 text-on-surface'
                          : 'border border-transparent hover:bg-surface-container-high/70 text-on-surface'
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-primary text-on-primary'
                            : 'bg-surface-container text-on-surface-variant'
                        }`}
                        aria-hidden="true"
                      >
                        <span className="material-symbols-outlined text-[20px]">
                          {item.icon}
                        </span>
                      </span>

                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title-md text-sm text-on-surface truncate">
                            {item.label}
                          </span>
                          <span className="text-[10px] font-mono text-on-surface-variant shrink-0 hidden sm:inline">
                            {item.breadcrumbLabel}
                          </span>
                        </div>
                        <span className="text-xs text-on-surface-variant line-clamp-1">
                          {item.description}
                        </span>
                      </div>

                      <span
                        className={`material-symbols-outlined text-[18px] shrink-0 transition-transform ${
                          isSelected
                            ? 'text-primary translate-x-0.5'
                            : 'text-on-surface-variant/50'
                        }`}
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
