import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { WeatherState } from '../data/observatoryData';
import { NavigateFn, SkySubSection } from '../types/navigation';
import { OPTIC_EASE } from '../components/MotionPrimitives';
import {
  ARNUTOVCE_COORDS,
  computeAstronomicalSnapshot,
} from '../utils/astronomy';
import {
  SkyCalendarSubpage,
  SkyConditionsSubpage,
  SkyConstellationsSubpage,
  SkyEventsSubpage,
  SkyInteractiveMapSubpage,
  SkyMeteorShowersSubpage,
  SkyMoonSubpage,
  SkyOverviewSubpage,
  SkyPlanetsSubpage,
  SkySunSubpage,
} from '../components/sky/SkySubpages';

interface AktualneNaOblohePageProps {
  onNavigate: NavigateFn;
  activeSubSection: SkySubSection;
  onSelectSubSection: (section: SkySubSection) => void;
  weather: WeatherState;
  onRefreshWeather: () => void;
  targetArticleId?: string;
}

interface SkySubpageMeta {
  id: SkySubSection;
  tabLabel: string;
  title: string;
  subtitle: string;
  icon: string;
}

const SKY_SUBPAGES: SkySubpageMeta[] = [
  {
    id: 'prehlad',
    tabLabel: 'Prehľad',
    title: 'Obloha dnes · Prehľad oblohy',
    subtitle: 'Súhrn dnešnej noci, astronomická tma, aktuálna fáza Mesiaca a viditeľné ciele nad Spišom.',
    icon: 'dashboard',
  },
  {
    id: 'slnko',
    tabLabel: 'Slnko',
    title: 'Slnko a slnečné údaje',
    subtitle: 'Východ, západ, poludnie, občiansky, námorný a astronomický súmrak pre Arnutovce.',
    icon: 'wb_sunny',
  },
  {
    id: 'mesiac',
    tabLabel: 'Mesiac',
    title: 'Mesiac a lunárne fázy',
    subtitle: 'Aktuálne osvetlenie, vek Mesiaca, východ/západ a najbližšie hlavné lunárne míľniky.',
    icon: 'dark_mode',
  },
  {
    id: 'planety',
    tabLabel: 'Planéty',
    title: 'Planéty na dnešnej oblohe',
    subtitle: 'Vypočítané efemeridy planét Slnečnej sústavy (J2000) a interaktívny 3D model.',
    icon: 'public',
  },
  {
    id: 'astronomicke-ukazy',
    tabLabel: 'Úkazy',
    title: 'Astronomické úkazy a výstrahy',
    subtitle: 'Nočné výstrahy oblohy, kalendár úkazov a pozorovacie udalosti v regióne.',
    icon: 'auto_awesome',
  },
  {
    id: 'pozorovacie-podmienky',
    tabLabel: 'Podmienky',
    title: 'Pozorovacie podmienky',
    subtitle: 'Live telemetria Open-Meteo, oblačnosť, seeing, rosný bod a 7-dňový výhľad pre Arnutovce.',
    icon: 'thermostat',
  },
  {
    id: 'suhvezdia',
    tabLabel: 'Súhvezdia',
    title: 'Súhvezdia nad Arnutovcami',
    subtitle: 'Živá pozorovateľnosť všetkých 88 oficiálnych súhvezdí IAU podľa výšky nad obzorom.',
    icon: 'auto_fix_high',
  },
  {
    id: 'meteoricke-roje',
    tabLabel: 'Meteory',
    title: 'Meteorické roje',
    subtitle: 'Ročné meteorické roje IMO/IAU, ich aktivita, ZHR a vplyv fázy Mesiaca pri maxime.',
    icon: 'flare',
  },
  {
    id: 'astronomicky-kalendar',
    tabLabel: 'Kalendár',
    title: 'Astronomický kalendár',
    subtitle: 'Interaktívny mesačný lunárny kalendár, hlavné fázy a sezónne astronomické momenty.',
    icon: 'calendar_month',
  },
  {
    id: 'mapa-oblohy',
    tabLabel: 'Planetárium',
    title: 'Obloha dnes · Virtuálne planetárium (Stellarium)',
    subtitle: 'Realistická simulácia hviezdnej oblohy v reálnom čase (WebAssembly / WebGL) s galériou objektov hlbokého vesmíru.',
    icon: 'planet',
  },
];

export function AktualneNaOblohePage({
  onNavigate,
  activeSubSection,
  onSelectSubSection,
  weather,
  onRefreshWeather,
  targetArticleId,
}: AktualneNaOblohePageProps) {
  const [focusedMapArticleId, setFocusedMapArticleId] = useState<string | undefined>(
    targetArticleId
  );

  // Use stable minute-level timestamp synced on subpage switches
  const now = useMemo(() => new Date(), [activeSubSection, weather.lastUpdated]);
  const astroSnapshot = useMemo(() => computeAstronomicalSnapshot(now), [now]);

  const bratislavaNowLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat('sk-SK', {
        timeZone: ARNUTOVCE_COORDS.timeZone,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(now);
    } catch {
      return now.toLocaleString('sk-SK');
    }
  }, [now]);

  useEffect(() => {
    if (!targetArticleId) return;
    setFocusedMapArticleId(targetArticleId);
    const timer = window.setTimeout(() => {
      const mapEl = document.getElementById('interactive-sky-map');
      mapEl?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [targetArticleId]);

  const activeMeta =
    SKY_SUBPAGES.find((s) => s.id === activeSubSection) ?? SKY_SUBPAGES[0];

  const sharedProps = {
    onNavigate,
    onSelectSubSection,
    weather,
    onRefreshWeather,
    astroSnapshot,
    now,
  };

  return (
    <div className="flex flex-col w-full bg-surface">
      {/* Compact Cosmic Banner (Single H1 per active subpage) */}
      <header className="relative overflow-hidden bg-[#060913] text-[#f8fafc] border-b border-[#1e293b]">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top_right,rgba(245,158,11,0.16),transparent_52%),radial-gradient(ellipse_at_bottom_left,rgba(56,189,248,0.12),transparent_58%)]"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-margin py-8 sm:py-10 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <div className="inline-flex items-center gap-2 text-[#E6AC49] uppercase tracking-wider">
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                {activeMeta.icon}
              </span>
              <span>
                Obloha dnes · Arnutovce ({ARNUTOVCE_COORDS.latitude.toFixed(2)}° N,{' '}
                {ARNUTOVCE_COORDS.longitude.toFixed(2)}° E · {ARNUTOVCE_COORDS.elevationM} m · Bortle 4)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[#cbd5e1]">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#38bdf8]" aria-hidden="true">
                  schedule
                </span>
                <span>{bratislavaNowLabel}</span>
              </span>
              <span className="text-[#475569]" aria-hidden="true">·</span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wide ${
                  weather.isFallback
                    ? 'text-red-300'
                    : weather.isGood
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  {weather.isFallback ? 'cloud_off' : weather.isGood ? 'cloud_done' : 'cloud'}
                </span>
                <span>
                  {weather.isFallback ? 'Počasie nedostupné' : `${weather.clouds} oblačnosti · ${weather.temperature}`}
                </span>
              </span>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex flex-col gap-2 max-w-3xl">
              <h1 className="font-headline-lg text-headline-lg text-[#FFFFFF] tracking-tight">
                {activeMeta.title}
              </h1>
              <p className="font-body-md text-body-md sm:text-body-lg text-[#cbd5e1]">
                {activeMeta.subtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onRefreshWeather}
                disabled={weather.loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[42px] rounded-lg bg-[#0D1323] hover:bg-[#18243A] border border-[#18243A] text-xs font-medium text-[#FFFFFF] transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-base text-[#F59E0B]" aria-hidden="true">
                  refresh
                </span>
                <span>{weather.loading ? 'Načítavam…' : 'Aktualizovať počasie'}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pozorovanie-astrofotografia', { observingSection: 'planovac' })}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[42px] rounded-lg bg-[#F59E0B] hover:bg-[#fbbf24] text-[#060913] text-xs font-semibold transition-colors cursor-pointer shadow-md whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  photo_camera
                </span>
                <span>Plánovač pozorovania</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky Subpage Navigation Strip */}
      <nav
        aria-label="Podstránky sekcie Obloha dnes"
        className="md:sticky md:top-16 z-30 bg-[#0D1323]/95 dark:bg-[#0D1323]/95 text-[#f8fafc] backdrop-blur-xl border-b border-[#1e293b]"
      >
        <div className="max-w-7xl mx-auto px-margin py-2 flex items-center gap-1 overflow-x-auto">
          {SKY_SUBPAGES.map((tab) => {
            const isActive = activeSubSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectSubSection(tab.id)}
                className={`relative inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[38px] rounded-lg text-[11.5px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#F59E0B] ${
                  isActive
                    ? 'text-[#060913] font-semibold'
                    : 'text-[#cbd5e1] hover:text-[#f8fafc] hover:bg-[#172038]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="sky-subpage-active-tab"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-lg bg-[#F59E0B] pointer-events-none"
                  />
                )}
                <span
                  className={`material-symbols-outlined text-[16px] relative z-10 ${
                    isActive ? 'text-[#060913]' : 'text-[#F59E0B]'
                  }`}
                  aria-hidden="true"
                >
                  {tab.icon}
                </span>
                <span className="relative z-10">{tab.tabLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active Focused Subpage Content */}
      <div
        id="sky-subpage-content"
        className="max-w-7xl w-full mx-auto px-margin py-8 sm:py-10"
      >
        <motion.div
          key={activeSubSection}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.14, ease: OPTIC_EASE }}
          className="w-full"
        >
          {activeSubSection === 'prehlad' && <SkyOverviewSubpage {...sharedProps} />}
          {activeSubSection === 'slnko' && <SkySunSubpage {...sharedProps} />}
          {activeSubSection === 'mesiac' && <SkyMoonSubpage {...sharedProps} />}
          {activeSubSection === 'planety' && <SkyPlanetsSubpage {...sharedProps} />}
          {activeSubSection === 'astronomicke-ukazy' && <SkyEventsSubpage {...sharedProps} />}
          {activeSubSection === 'pozorovacie-podmienky' && <SkyConditionsSubpage {...sharedProps} />}
          {activeSubSection === 'suhvezdia' && <SkyConstellationsSubpage {...sharedProps} />}
          {activeSubSection === 'meteoricke-roje' && <SkyMeteorShowersSubpage {...sharedProps} />}
          {activeSubSection === 'astronomicky-kalendar' && <SkyCalendarSubpage {...sharedProps} />}
          {activeSubSection === 'mapa-oblohy' && (
            <SkyInteractiveMapSubpage
              onNavigate={onNavigate}
              focusedArticleId={focusedMapArticleId}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}
