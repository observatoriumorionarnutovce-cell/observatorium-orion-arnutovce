import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MainPageId, NavigateFn } from '../types/navigation';
import {
  acceptCookiesAndStorage,
  acceptNecessaryOnlyAndStorage,
  ConsentStatus,
  declineCookiesAndStorage,
  getConsentPreferences,
  getConsentStatus,
  saveConsentPreferences,
  shouldShowConsentPrompt,
  subscribeConsent,
  subscribePreferencesOpen,
} from '../utils/cookieConsent';
import { OPTIC_EASE } from './MotionPrimitives';

export function useCookieConsentStatus(): ConsentStatus {
  const [status, setStatus] = useState<ConsentStatus>(() => getConsentStatus());

  useEffect(() => {
    setStatus(getConsentStatus());
    return subscribeConsent((next) => setStatus(next));
  }, []);

  return status;
}

interface CookieConsentBannerProps {
  currentPage?: MainPageId;
  onNavigate?: NavigateFn;
}

const LEGAL_READING_PAGES = new Set<MainPageId>([
  'ochrana-osobnych-udajov',
  'podmienky-pouzivania',
  'zasady-cookies',
  'pravidla-zrusenia-rezervacie',
  'pristupnost',
  'identifikacia-prevadzkovatela',
]);

export function CookieConsentBanner({ currentPage, onNavigate }: CookieConsentBannerProps) {
  const status = useCookieConsentStatus();
  const [manualOpen, setManualOpen] = useState(false);
  const [showGranular, setShowGranular] = useState(false);
  const [functionalEnabled, setFunctionalEnabled] = useState(false);
  const dialogRef = useRef<HTMLElement>(null);
  const prevFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    return subscribePreferencesOpen(() => {
      const prefs = getConsentPreferences();
      setFunctionalEnabled(prefs.functionalPreferences);
      setShowGranular(true);
      setManualOpen(true);
    });
  }, []);

  const isReadingLegalDoc = Boolean(currentPage && LEGAL_READING_PAGES.has(currentPage));
  const isVisible = (shouldShowConsentPrompt(status) && !isReadingLegalDoc) || manualOpen;

  useEffect(() => {
    if (!isVisible) return;
    prevFocusedRef.current = document.activeElement as HTMLElement | null;

    const timer = window.setTimeout(() => {
      const container = dialogRef.current;
      if (!container) return;
      const focusable = container.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        container.focus();
      }
    }, 30);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && manualOpen && status !== 'pending') {
        e.preventDefault();
        setManualOpen(false);
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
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
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      prevFocusedRef.current?.focus?.();
    };
  }, [isVisible, manualOpen, status]);

  const handleAcceptAll = () => {
    acceptCookiesAndStorage();
    setManualOpen(false);
  };

  const handleNecessaryOnly = () => {
    acceptNecessaryOnlyAndStorage();
    setManualOpen(false);
  };

  const handleZeroStorageWipe = () => {
    declineCookiesAndStorage();
    setManualOpen(false);
  };

  const handleSaveCustom = () => {
    saveConsentPreferences({ functionalPreferences: functionalEnabled });
    setManualOpen(false);
  };

  const handleOpenPolicy = (page: 'zasady-cookies' | 'ochrana-osobnych-udajov') => {
    setManualOpen(false);
    if (onNavigate) {
      onNavigate(page);
    } else {
      window.location.hash = page;
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="cookie-consent-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: OPTIC_EASE }}
          className="fixed inset-0 z-[70] bg-black/65 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 print:hidden overflow-y-auto"
        >
          <motion.section
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-consent-title"
            aria-describedby="cookie-consent-desc"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: OPTIC_EASE }}
            className="w-full max-w-xl bg-surface-container-low border border-outline-variant/45 rounded-2xl shadow-2xl p-6 sm:p-7 flex flex-col gap-5 my-auto"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-primary text-2xl shrink-0 mt-0.5"
                >
                  cookie
                </span>
                <div className="flex flex-col gap-1">
                  <h2
                    id="cookie-consent-title"
                    className="font-headline-sm text-lg sm:text-xl text-on-surface"
                  >
                    Nastavenia súkromia, cookies a úložiska
                  </h2>
                  <span className="font-mono text-xs text-on-surface-variant">
                    Observatórium Orion – Arnutovce · Bez reklamy a trackerov
                  </span>
                </div>
              </div>

              {manualOpen && status !== 'pending' && (
                <button
                  type="button"
                  onClick={() => setManualOpen(false)}
                  aria-label="Zavrieť nastavenia cookies"
                  className="w-9 h-9 rounded-lg hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface flex items-center justify-center cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">
                    close
                  </span>
                </button>
              )}
            </div>

            <div id="cookie-consent-desc" className="flex flex-col gap-3 text-sm text-on-surface-variant leading-relaxed">
              <p>
                Web nepoužíva žiadne reklamné ani analytické trackery tretích strán. S vaším
                súhlasom ukladá do prehliadača iba váš denník pozorovaní, záložky, profil a chat.
                Výber môžete kedykoľvek zmeniť v pätičke stránky.
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => handleOpenPolicy('zasady-cookies')}
                  className="text-primary underline hover:text-electric cursor-pointer font-medium"
                >
                  Prečítať Zásady cookies
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenPolicy('ochrana-osobnych-udajov')}
                  className="text-primary underline hover:text-electric cursor-pointer font-medium"
                >
                  Ochrana osobných údajov
                </button>
                <button
                  type="button"
                  onClick={() => setShowGranular((prev) => !prev)}
                  aria-expanded={showGranular}
                  className="text-electric underline hover:text-primary cursor-pointer font-medium ml-auto"
                >
                  {showGranular ? 'Skryť kategórie' : 'Podrobné kategórie'}
                </button>
              </div>

              {showGranular && (
                <div className="flex flex-col gap-2.5 pt-2 border-t border-outline-variant/25">
                  <div className="bg-surface-container rounded-xl border border-outline-variant/30 p-3.5 flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-0.5 text-xs">
                      <span className="font-semibold text-on-surface">
                        1. Nevyhnutné technické úložisko
                      </span>
                      <span className="text-on-surface-variant">
                        Zapamätanie vašej voľby cookies (<code>orion_cookie_consent_v1</code>) a
                        prísne technická relácia pri prihlásení administrátora.
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-primary shrink-0 font-semibold">
                      Technické
                    </span>
                  </div>

                  <div className="bg-surface-container rounded-xl border border-outline-variant/30 p-3.5 flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-0.5 text-xs">
                      <label htmlFor="consent-toggle-functional" className="font-semibold text-on-surface cursor-pointer">
                        2. Funkčné a vzdelávacie preferencie
                      </label>
                      <span className="text-on-surface-variant">
                        Denník pozorovaní, obľúbené články magazínu a lokálny profil.
                      </span>
                    </div>
                    <input
                      id="consent-toggle-functional"
                      type="checkbox"
                      checked={functionalEnabled}
                      onChange={(e) => setFunctionalEnabled(e.target.checked)}
                      className="mt-1 w-5 h-5 accent-primary rounded cursor-pointer shrink-0"
                    />
                  </div>

                  <div className="bg-surface-container/60 rounded-xl border border-outline-variant/20 p-3 flex items-center justify-between gap-3 text-xs">
                    <span className="text-on-surface-variant">
                      3. Analytika a marketing tretích strán
                    </span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      Nepoužíva sa (0)
                    </span>
                  </div>
                </div>
              )}

              {manualOpen && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs font-mono">
                  <span>
                    Aktuálny stav:{' '}
                    <span className={status === 'accepted' ? 'text-primary font-semibold' : 'text-error font-semibold'}>
                      {status === 'accepted'
                        ? 'Povolené všetko'
                        : status === 'necessary'
                        ? 'Iba nevyhnutné (voliteľné zablokované)'
                        : status === 'declined'
                        ? 'Nulové ukladanie (všetko vymazané)'
                        : 'Čaká na rozhodnutie'}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleZeroStorageWipe}
                    className="text-error underline hover:opacity-80 cursor-pointer"
                  >
                    Vymazať úplne všetko (0 B)
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleNecessaryOnly}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-bright border border-outline-variant/45 text-on-surface font-title-md text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Iba nevyhnutné
              </button>
              {showGranular && (
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl bg-surface-container-high hover:bg-surface-bright border border-primary/45 text-on-surface font-title-md text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  Uložiť môj výber
                </button>
              )}
              <button
                type="button"
                onClick={handleAcceptAll}
                className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-primary hover:bg-primary-container text-on-primary hover:text-on-primary-container font-title-md text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                Povoliť všetko
              </button>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
