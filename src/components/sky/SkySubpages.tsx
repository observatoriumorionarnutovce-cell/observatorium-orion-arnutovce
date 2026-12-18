import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CONSTELLATIONS_88 } from '../../data/constellations88';
import { STATIC_MAGAZINE_EVENTS } from '../../data/magazineData';
import { evaluateMeteorShowers, MeteorShowerEvaluated } from '../../data/meteorShowersData';
import { Constellation88 } from '../../types/encyclopedia';
import {
  CALENDAR_EVENTS,
  OBSERVATION_SPOTS,
  PROGRAMS_LIST,
  SKY_TONIGHT_OBJECTS,
  WeatherState,
} from '../../data/observatoryData';
import {
  ENCYCLOPEDIA_ARTICLES,
  resolveEncyclopediaArticleId,
} from '../../data/encyclopediaDatabase';
import { NavigateFn, SkySubSection } from '../../types/navigation';
import {
  ARNUTOVCE_COORDS,
  AstronomicalSnapshot,
  computeEquatorialToHorizontal,
  computeLunarMonthCalendar,
  computePlanetEphemeris,
  computeUpcomingLunarMilestones,
} from '../../utils/astronomy';
import { getAstronomicalAlerts } from '../../utils/skyPlanner';
import {
  resolvePlanetariumAssetUrls,
  STELLARIUM_ATTRIBUTION,
} from '../../utils/stellariumPlanetarium';
import { SmartImage } from '../SmartImage';
import { OPTIC_EASE } from '../MotionPrimitives';
import { OrionSkyIntelligence } from './OrionSkyIntelligence';
import { OrionSkyMonitor } from './OrionSkyMonitor';
import { OrionSolarSystem3D } from './OrionSolarSystem3D';
import { StellariumCanvas } from '../planetarium/StellariumCanvas';
import { OrionDeepSkyGallery } from '../planetarium/OrionDeepSkyGallery';
import { AstronomicalObjectOfTheDayCard } from './AstronomicalObjectOfTheDayCard';
import {
  AstronomicalCalendarEvent,
  getActiveCalendarEvents,
} from '../../utils/astronomicalEventsCalendar';

interface SharedSubpageProps {
  onNavigate: NavigateFn;
  onSelectSubSection: (section: SkySubSection) => void;
  weather: WeatherState;
  onRefreshWeather: () => void;
  astroSnapshot: AstronomicalSnapshot;
  now: Date;
}

const SLOVAK_MONTHS = [
  'Január',
  'Február',
  'Marec',
  'Apríl',
  'Máj',
  'Jún',
  'Júl',
  'August',
  'September',
  'Október',
  'November',
  'December',
];

const WEEKDAYS_SK = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];

function MoonDiscSvg({
  illuminationPct,
  ageDays,
  size = 112,
}: {
  illuminationPct: number;
  ageDays: number;
  size?: number;
}) {
  const isWaxing = ageDays <= 14.765;
  const f = Math.max(0, Math.min(1, illuminationPct / 100));
  const r = 44;
  const cx = 50;
  const cy = 50;

  let litPath = '';
  if (f <= 0.01) {
    litPath = '';
  } else if (f >= 0.99) {
    litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  } else {
    const k = Math.abs(2 * f - 1);
    const rxInner = Math.max(0.5, r * k);
    if (isWaxing) {
      // Right limb always lit; inner curve bulges left if >50% or right if <50%
      const sweepInner = f >= 0.5 ? 1 : 0;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${rxInner} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
    } else {
      // Left limb always lit
      const sweepInner = f >= 0.5 ? 0 : 1;
      litPath = `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${rxInner} ${r} 0 0 ${sweepInner} ${cx} ${cy - r} Z`;
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label={`Fáza Mesiaca: ${illuminationPct} % osvetlenia`}
      className="shrink-0 drop-shadow-[0_0_24px_rgba(245,158,11,0.28)]"
    >
      <circle cx={cx} cy={cy} r={r} fill="#060913" stroke="#1E293B" strokeWidth="1.5" />
      {litPath && <path d={litPath} fill="#fde68a" />}
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f59e0b" strokeOpacity="0.35" strokeWidth="1" />
    </svg>
  );
}

/* ============================================================================
 * 1. PREHĽAD OBLOHY
 * ========================================================================== */
export function SkyOverviewSubpage({
  onNavigate,
  onSelectSubSection,
  weather,
  astroSnapshot,
  now,
}: SharedSubpageProps) {
  const planets = useMemo(
    () => computePlanetEphemeris(now, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude),
    [now]
  );
  const visiblePlanets = planets.filter((p) => p.isAboveHorizon);
  const alerts = useMemo(() => getAstronomicalAlerts(now), [now]);

  const moduleTiles: {
    id: SkySubSection;
    title: string;
    desc: string;
    icon: string;
    metric: string;
  }[] = [
    {
      id: 'slnko',
      title: 'Slnko',
      desc: 'Východ, západ, poludnie a všetky fázy súmraku.',
      icon: 'wb_sunny',
      metric: `Západ ${astroSnapshot.sunEvents.sunsetFormatted}`,
    },
    {
      id: 'mesiac',
      title: 'Mesiac',
      desc: 'Aktuálna fáza, osvetlenie, východ a lunárny kalendár.',
      icon: 'dark_mode',
      metric: `${astroSnapshot.moonPhase.illuminationPct} % · ${astroSnapshot.moonPhase.shortPhaseSk}`,
    },
    {
      id: 'planety',
      title: 'Planéty',
      desc: 'Polohy Merkúra po Neptún a 3D Slnečná sústava.',
      icon: 'public',
      metric: `${visiblePlanets.length} nad obzorom`,
    },
    {
      id: 'pozorovacie-podmienky',
      title: 'Pozorovacie podmienky',
      desc: 'Open-Meteo telemetria, seeing a 7-dňová predpoveď.',
      icon: 'thermostat',
      metric: weather.isFallback ? 'Offline' : `${weather.clouds} oblačnosti`,
    },
    {
      id: 'suhvezdia',
      title: 'Súhvezdia',
      desc: 'Ktoré zo 88 súhvezdí vidno práve nad Arnutovcami.',
      icon: 'star',
      metric: '88 súhvezdí IAU',
    },
    {
      id: 'meteoricke-roje',
      title: 'Meteorické roje',
      desc: 'Perzeidy, Geminidy, ZHR a vplyv Mesiaca v maxime.',
      icon: 'auto_awesome',
      metric: '10 hlavných rojov',
    },
    {
      id: 'astronomicke-ukazy',
      title: 'Astronomické úkazy',
      desc: 'Konjunkcie, opozície, zatmenia a výstrahy noci.',
      icon: 'flare',
      metric: `${alerts.length} aktívne tipy`,
    },
    {
      id: 'astronomicky-kalendar',
      title: 'Astronomický kalendár',
      desc: 'Mesačný lunárny kalendár a celoročné úkazy.',
      icon: 'calendar_month',
      metric: SLOVAK_MONTHS[now.getMonth()],
    },
    {
      id: 'mapa-oblohy',
      title: 'Virtuálne planetárium (Stellarium)',
      desc: 'Interaktívna hviezdna obloha v reálnom čase (WebAssembly / WebGL).',
      icon: 'planet',
      metric: 'Arnutovce live',
    },
  ];

  return (
    <div className="flex flex-col gap-10">
      {/* Live Quick Night Summary */}
      <section aria-labelledby="overview-metrics-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="overview-metrics-title" className="font-headline-md text-headline-md text-on-surface">
            Súhrn dnešnej noci v Arnutovciach
          </h2>
          <button
            type="button"
            onClick={() => onSelectSubSection('mapa-oblohy')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#E6AC49] text-[#060913] font-semibold text-xs hover:bg-amber-400 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              planet
            </span>
            <span>Otvoriť Virtuálne planetárium</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onSelectSubSection('mesiac')}
            className="text-left bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 hover:border-[#F59E0B]/55 rounded-xl p-5 transition-colors cursor-pointer flex flex-col gap-1.5"
          >
            <span className="text-[11px] font-mono uppercase text-[#F59E0B]">Fáza Mesiaca</span>
            <span className="font-headline-sm text-xl text-on-surface">
              {astroSnapshot.moonPhase.phaseNameSk}
            </span>
            <span className="text-xs text-on-surface-variant tabular-nums">
              {astroSnapshot.moonPhase.illuminationPct} % osvetlenia ·{' '}
              {astroSnapshot.moonPosition.isAboveHorizon
                ? `výška ${astroSnapshot.moonPosition.altitudeDeg.toFixed(0)}° (${astroSnapshot.moonPosition.compassSk})`
                : 'momentálne pod obzorom'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSubSection('slnko')}
            className="text-left bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 hover:border-[#F59E0B]/55 rounded-xl p-5 transition-colors cursor-pointer flex flex-col gap-1.5"
          >
            <span className="text-[11px] font-mono uppercase text-electric">Astronomická tma</span>
            <span className="font-headline-sm text-xl text-on-surface tabular-nums">
              {astroSnapshot.sunEvents.hasAstronomicalNight
                ? `${astroSnapshot.sunEvents.astronomicalDuskFormatted} – ${astroSnapshot.sunEvents.astronomicalDawnFormatted}`
                : 'Letný súmrak'}
            </span>
            <span className="text-xs text-on-surface-variant tabular-nums">
              {astroSnapshot.sunEvents.astronomicalNightFormatted} · západ {astroSnapshot.sunEvents.sunsetFormatted}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSubSection('pozorovacie-podmienky')}
            className="text-left bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 hover:border-[#F59E0B]/55 rounded-xl p-5 transition-colors cursor-pointer flex flex-col gap-1.5"
          >
            <span className="text-[11px] font-mono uppercase text-emerald-400">Oblačnosť &amp; Stav</span>
            <span className="font-headline-sm text-xl text-on-surface">
              {weather.isFallback ? 'Open-Meteo offline' : weather.statusLabel}
            </span>
            <span className="text-xs text-on-surface-variant tabular-nums">
              {weather.isFallback
                ? 'Skúste obnoviť v podmienkach'
                : `${weather.clouds} oblačnosti · ${weather.temperature} · vietor ${weather.wind}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectSubSection('planety')}
            className="text-left bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 hover:border-[#F59E0B]/55 rounded-xl p-5 transition-colors cursor-pointer flex flex-col gap-1.5"
          >
            <span className="text-[11px] font-mono uppercase text-[#F59E0B]">Planéty teraz</span>
            <span className="font-headline-sm text-xl text-on-surface">
              {visiblePlanets.length} zo 7 nad obzorom
            </span>
            <span className="text-xs text-on-surface-variant truncate">
              {visiblePlanets.length > 0
                ? visiblePlanets.map((p) => p.nameSk).join(', ')
                : 'Najbližšie večerné a ranné okná v detaile'}
            </span>
          </button>
        </div>
      </section>

      {/* Featured Object of the Day */}
      <AstronomicalObjectOfTheDayCard onNavigate={onNavigate} />

      {/* Specialized Obloha Dnes Subpage Grid */}
      <section aria-labelledby="overview-subpages-title" className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="overview-subpages-title" className="font-headline-md text-headline-md text-on-surface">
            Sekcie modulu Obloha dnes
          </h2>
          <p className="text-sm text-on-surface-variant">
            Každá téma má vlastnú prehľadnú podstránku s reálnymi efemeridami pre Arnutovce.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {moduleTiles.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onSelectSubSection(tile.id)}
              className="group text-left bg-surface-container dark:bg-[#0D1323] hover:bg-surface-container-high border border-outline-variant/30 hover:border-[#F59E0B]/50 rounded-xl p-5 transition-all cursor-pointer flex items-start justify-between gap-4"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className="w-10 h-10 rounded-lg bg-[#F59E0B]/15 text-[#F59E0B] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    {tile.icon}
                  </span>
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-title-md text-title-md text-on-surface group-hover:text-[#F59E0B] transition-colors">
                    {tile.title}
                  </span>
                  <span className="text-xs text-on-surface-variant leading-relaxed">{tile.desc}</span>
                  <span className="text-[11px] font-mono text-electric mt-1">{tile.metric}</span>
                </div>
              </div>
              <span
                className="material-symbols-outlined text-[18px] text-on-surface-variant group-hover:text-[#F59E0B] group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Top Tonight Targets for Bresser Spica 130/650 */}
      <section aria-labelledby="overview-targets-title" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="overview-targets-title" className="font-headline-md text-headline-md text-on-surface">
              Odporúčané objekty pre teleskop Bresser 130/650
            </h2>
            <p className="text-sm text-on-surface-variant">
              Najvďačnejšie ciele pre vizuálne pozorovanie z dvora v Arnutovciach.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pozorovanie-astrofotografia', { observingSection: 'planovac' })}
            className="text-xs font-semibold text-electric hover:underline cursor-pointer"
          >
            Otvoriť plánovač pozorovania →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {SKY_TONIGHT_OBJECTS.map((obj) => (
            <motion.article
              key={obj.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.2, ease: OPTIC_EASE }}
              className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/30 rounded-xl overflow-hidden flex flex-col justify-between shadow-md"
            >
              <div className="relative h-44 overflow-hidden">
                <SmartImage
                  src={obj.image}
                  alt={obj.title}
                  fallbackTitle={obj.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1323] via-transparent to-transparent" />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#060913]/85 text-[11px] font-mono text-[#F59E0B] uppercase">
                  {obj.badge}
                </span>
              </div>
              <div className="p-5 flex flex-col gap-3 flex-1 justify-between">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-headline-sm text-lg text-on-surface">{obj.title}</h3>
                    <span className="text-xs font-mono text-[#F59E0B] tabular-nums">{obj.timeWindow}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{obj.desc}</p>
                </div>
                <div className="pt-3 border-t border-outline-variant/25 flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-on-surface-variant">{obj.eyepiece}</span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('aktualne-na-oblohe', {
                          skySection: 'mapa-oblohy',
                          skyTargetArticleId: resolveEncyclopediaArticleId(obj.id),
                        })
                      }
                      className="text-electric hover:underline cursor-pointer font-medium"
                    >
                      Mapa
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('encyklopedia', {
                          encyclopediaArticleId: resolveEncyclopediaArticleId(obj.id),
                        })
                      }
                      className="text-[#F59E0B] hover:underline cursor-pointer font-medium"
                    >
                      Encyklopédia
                    </button>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 2. SLNKO
 * ========================================================================== */
export function SkySunSubpage({ onNavigate, astroSnapshot }: SharedSubpageProps) {
  const { sunEvents, sunPosition } = astroSnapshot;

  return (
    <div className="flex flex-col gap-8">
      {/* Solar Live Telemetry Cards */}
      <section aria-labelledby="sun-metrics-heading" className="flex flex-col gap-4">
        <h2 id="sun-metrics-heading" className="font-headline-md text-headline-md text-on-surface">
          Denný chod Slnka nad Arnutovcami (48.99° N, 20.53° E)
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-xl p-5 flex flex-col gap-1">
            <span className="text-[11px] font-mono uppercase text-[#F59E0B]">Východ Slnka</span>
            <span className="font-headline-md text-2xl text-on-surface tabular-nums">
              {sunEvents.sunriseFormatted}
            </span>
            <span className="text-xs text-on-surface-variant">Horizont −0,833° · CET/CEST</span>
          </div>

          <div className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-xl p-5 flex flex-col gap-1">
            <span className="text-[11px] font-mono uppercase text-[#F59E0B]">Slnečné poludnie</span>
            <span className="font-headline-md text-2xl text-on-surface tabular-nums">
              {sunEvents.solarNoonFormatted}
            </span>
            <span className="text-xs text-on-surface-variant tabular-nums">
              Max. výška {sunEvents.maxSunAltitudeDeg.toFixed(1)}° nad juhom
            </span>
          </div>

          <div className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-xl p-5 flex flex-col gap-1">
            <span className="text-[11px] font-mono uppercase text-[#F59E0B]">Západ Slnka</span>
            <span className="font-headline-md text-2xl text-on-surface tabular-nums">
              {sunEvents.sunsetFormatted}
            </span>
            <span className="text-xs text-on-surface-variant tabular-nums">
              Dĺžka dňa: {sunEvents.dayLengthFormatted}
            </span>
          </div>

          <div className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-xl p-5 flex flex-col gap-1">
            <span className="text-[11px] font-mono uppercase text-electric">Aktuálna poloha teraz</span>
            <span className="font-headline-md text-2xl text-on-surface tabular-nums">
              {sunPosition.altitudeDeg.toFixed(1)}° · {sunPosition.compassSk}
            </span>
            <span className="text-xs text-on-surface-variant tabular-nums">
              Azimut {sunPosition.azimuthDeg.toFixed(0)}° ({sunPosition.isAboveHorizon ? 'nad obzorom' : 'pod obzorom'})
            </span>
          </div>
        </div>
      </section>

      {/* Twilight Phases Table */}
      <section aria-labelledby="twilight-heading" className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 id="twilight-heading" className="font-headline-md text-headline-md text-on-surface">
              Časy súmrakov a prechod do astronomickej noci
            </h2>
            <p className="text-sm text-on-surface-variant">
              Určené podľa presného uhla Slnka pod horizontom pre nadchádzajúcu noc.
            </p>
          </div>
          <span className="text-xs font-mono text-[#F59E0B] bg-[#F59E0B]/10 border border-[#F59E0B]/30 px-3 py-1.5 rounded-lg">
            {sunEvents.hasAstronomicalNight
              ? `Astronomická noc: ${sunEvents.astronomicalNightFormatted}`
              : sunEvents.astronomicalNightFormatted}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-4 flex flex-col gap-2">
            <span className="text-xs font-mono uppercase text-[#F59E0B]">Občiansky súmrak (−6°)</span>
            <p className="text-xs text-on-surface-variant">
              Obloha je ešte svetlá; vidno iba najjasnejšie planéty (Venuša, Jupiter).
            </p>
            <div className="mt-1 flex items-center justify-between text-sm font-mono text-on-surface tabular-nums">
              <span>Večer: {sunEvents.civilDuskFormatted}</span>
              <span>Ráno: {sunEvents.civilDawnFormatted}</span>
            </div>
          </div>

          <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-4 flex flex-col gap-2">
            <span className="text-xs font-mono uppercase text-electric">Nautický súmrak (−12°)</span>
            <p className="text-xs text-on-surface-variant">
              Vyniknú jasné hviezdy a súhvezdia, západný obzor má tmavomodrý nádych.
            </p>
            <div className="mt-1 flex items-center justify-between text-sm font-mono text-on-surface tabular-nums">
              <span>Večer: {sunEvents.nauticalDuskFormatted}</span>
              <span>Ráno: {sunEvents.nauticalDawnFormatted}</span>
            </div>
          </div>

          <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-4 flex flex-col gap-2">
            <span className="text-xs font-mono uppercase text-emerald-400">Astronomická noc (−18°)</span>
            <p className="text-xs text-on-surface-variant">
              Plná tma bez rozptýleného slnečného svetla — ideálna na galaxie a hmloviny.
            </p>
            <div className="mt-1 flex items-center justify-between text-sm font-mono text-on-surface tabular-nums">
              <span>Začiatok: {sunEvents.astronomicalDuskFormatted}</span>
              <span>Koniec: {sunEvents.astronomicalDawnFormatted}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Solar Safety Protocol */}
      <section aria-labelledby="solar-safety-heading" className="bg-amber-950/35 border border-amber-500/45 rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-2xl text-[#F59E0B] shrink-0" aria-hidden="true">
            warning
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 id="solar-safety-heading" className="font-headline-sm text-xl text-amber-100">
              Bezpečnostné pravidlo pozorovania Slnka
            </h2>
            <p className="text-sm text-amber-100/90 leading-relaxed">
              Nikdy nepozerajte na Slnko voľným okom, triédrom ani teleskopom bez certifikovaného
              predného slnečného filtra (napr. <strong>Baader AstroSolar OD 5.0</strong>).
              Okulárové slnečné filtre sú nebezpečné a hľadáčik ďalekohľadu musí byť vždy zakrytý krytkou.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('kontakt', { program: 'Naša najbližšia hviezda' })}
            className="px-4 py-2 rounded-lg bg-[#F59E0B] text-[#060913] font-semibold text-xs hover:bg-amber-400 cursor-pointer"
          >
            Rezervovať sobotné solárne pozorovanie
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pravidla')}
            className="px-4 py-2 rounded-lg bg-[#0D1323] border border-amber-500/40 text-amber-100 text-xs hover:border-[#F59E0B] cursor-pointer"
          >
            Prečítať pravidlá bezpečnosti
          </button>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 3. MESIAC
 * ========================================================================== */
export function SkyMoonSubpage({ onNavigate, astroSnapshot, now }: SharedSubpageProps) {
  const { moonPhase, moonPosition, moonEvents } = astroSnapshot;
  const milestones = useMemo(
    () => computeUpcomingLunarMilestones(now, 8, ARNUTOVCE_COORDS.timeZone),
    [now]
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Main Moon Status Card */}
      <section aria-labelledby="moon-current-heading" className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-6 lg:p-8 flex flex-col lg:flex-row items-center gap-8">
        <div className="flex flex-col items-center gap-3 shrink-0">
          <MoonDiscSvg
            illuminationPct={moonPhase.illuminationPct}
            ageDays={moonPhase.ageDays}
            size={140}
          />
          <span className="text-xs font-mono text-[#F59E0B]">
            Vek: {moonPhase.ageDaysFormatted} dňa z 29,5 d
          </span>
        </div>

        <div className="flex-1 flex flex-col gap-4 w-full">
          <div>
            <span className="text-xs font-mono uppercase text-[#F59E0B]">Aktuálny stav Mesiaca</span>
            <h2 id="moon-current-heading" className="font-headline-lg text-2xl sm:text-3xl text-on-surface mt-0.5">
              {moonPhase.phaseNameSk} ({moonPhase.illuminationPct} %)
            </h2>
            <p className="text-sm text-on-surface-variant mt-1">{moonPhase.observingDetailSk}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-3.5">
              <span className="text-[10px] font-mono uppercase text-on-surface-variant block">Osvetlenie</span>
              <span className="text-lg font-semibold text-[#F59E0B] tabular-nums">
                {moonPhase.illuminationPct} %
              </span>
            </div>
            <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-3.5">
              <span className="text-[10px] font-mono uppercase text-on-surface-variant block">Vzdialenosť</span>
              <span className="text-lg font-semibold text-on-surface tabular-nums">
                {moonPosition.distanceKm.toLocaleString('sk-SK')} km
              </span>
            </div>
            <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-3.5">
              <span className="text-[10px] font-mono uppercase text-on-surface-variant block">Východ / Západ</span>
              <span className="text-sm font-semibold text-on-surface tabular-nums block mt-0.5">
                {moonEvents.moonriseFormatted} / {moonEvents.moonsetFormatted}
              </span>
            </div>
            <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-3.5">
              <span className="text-[10px] font-mono uppercase text-on-surface-variant block">Poloha teraz</span>
              <span className="text-sm font-semibold text-electric tabular-nums block mt-0.5">
                {moonPosition.altitudeDeg.toFixed(1)}° · {moonPosition.compassSk}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/25 text-xs">
            <span className="text-on-surface-variant">{moonPhase.moonInterferenceSk}</span>
            <button
              type="button"
              onClick={() => onNavigate('encyklopedia', { encyclopediaArticleId: 'mesiac' })}
              className="text-[#F59E0B] hover:underline font-semibold cursor-pointer"
            >
              Profil Mesiaca v encyklopédii →
            </button>
          </div>
        </div>
      </section>

      {/* Upcoming Primary Lunar Phases */}
      <section aria-labelledby="moon-milestones-heading" className="flex flex-col gap-4">
        <h2 id="moon-milestones-heading" className="font-headline-md text-headline-md text-on-surface">
          Najbližšie hlavné fázy Mesiaca
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {milestones.map((m) => (
            <div
              key={m.id}
              className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-xl p-4 flex items-center gap-3.5"
            >
              <MoonDiscSvg
                illuminationPct={m.illuminationPct}
                ageDays={m.phaseType === 'last-quarter' ? 22 : 7}
                size={46}
              />
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-mono uppercase text-[#F59E0B]">{m.phaseLabelSk}</span>
                <span className="font-title-md text-sm text-on-surface truncate">{m.dateFormatted}</span>
                <span className="text-xs font-mono text-on-surface-variant tabular-nums">
                  {m.timeFormatted} SEČ/SELČ
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 4. PLANÉTY
 * ========================================================================== */
export function SkyPlanetsSubpage({ onNavigate, now }: SharedSubpageProps) {
  const planets = useMemo(
    () => computePlanetEphemeris(now, ARNUTOVCE_COORDS.latitude, ARNUTOVCE_COORDS.longitude),
    [now]
  );

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="planets-ephemeris-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="planets-ephemeris-heading" className="font-headline-md text-headline-md text-on-surface">
              Aktuálna viditeľnosť planét nad Arnutovcami
            </h2>
            <p className="text-sm text-on-surface-variant">
              Vypočítané z Keplerových dráhových elementov J2000 pre aktuálny čas a polohu observatória.
            </p>
          </div>
          <span className="text-xs font-mono text-electric">
            {planets.filter((p) => p.isAboveHorizon).length} z 7 planét práve nad obzorom
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {planets.map((p) => (
            <article
              key={p.id}
              className={`bg-surface-container dark:bg-[#0D1323] rounded-xl p-5 border flex flex-col justify-between gap-4 ${
                p.isAboveHorizon ? 'border-[#F59E0B]/45' : 'border-outline-variant/30'
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono uppercase text-on-surface-variant block">
                      {p.categorySk}
                    </span>
                    <h3 className="font-headline-sm text-xl text-on-surface">{p.nameSk}</h3>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold ${
                      p.isAboveHorizon
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-surface-container-low text-on-surface-variant border border-outline-variant/30'
                    }`}
                  >
                    {p.isAboveHorizon ? `Nad obzorom · ${p.altitudeDeg}°` : `Pod obzorom (${p.altitudeDeg}°)`}
                  </span>
                </div>

                <span className="text-xs font-semibold text-[#F59E0B]">{p.visibilityStatusSk}</span>
                <p className="text-xs text-on-surface-variant leading-relaxed">{p.observingTipSk}</p>

                <div className="grid grid-cols-2 gap-2 pt-2 text-xs font-mono">
                  <div className="bg-surface-container-low dark:bg-[#060913] rounded-lg px-2.5 py-1.5">
                    <span className="text-[10px] text-on-surface-variant block">Smery / Azimut</span>
                    <span className="text-on-surface tabular-nums">
                      {p.compassSk} ({p.azimuthDeg.toFixed(0)}°)
                    </span>
                  </div>
                  <div className="bg-surface-container-low dark:bg-[#060913] rounded-lg px-2.5 py-1.5">
                    <span className="text-[10px] text-on-surface-variant block">Vzdialenosť od Zeme</span>
                    <span className="text-on-surface tabular-nums">{p.earthDistanceAu} AU</span>
                  </div>
                  <div className="bg-surface-container-low dark:bg-[#060913] rounded-lg px-2.5 py-1.5">
                    <span className="text-[10px] text-on-surface-variant block">RA / Dec</span>
                    <span className="text-on-surface tabular-nums truncate block">{p.raHoursFormatted}</span>
                  </div>
                  <div className="bg-surface-container-low dark:bg-[#060913] rounded-lg px-2.5 py-1.5">
                    <span className="text-[10px] text-on-surface-variant block">Elongácia / Priemer</span>
                    <span className="text-on-surface tabular-nums">
                      {p.solarElongationDeg}° · {p.angularDiameterArcsec}″
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-outline-variant/25 flex items-center justify-between gap-2 text-xs">
                <span className="text-on-surface-variant truncate">{p.recommendedEyepiece}</span>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('encyklopedia', {
                      encyclopediaArticleId: resolveEncyclopediaArticleId(p.encyclopediaArticleId),
                    })
                  }
                  className="text-[#F59E0B] hover:underline font-semibold shrink-0 cursor-pointer"
                >
                  Encyklopédia →
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <OrionSolarSystem3D />
    </div>
  );
}

/* ============================================================================
 * 5. ASTRONOMICKÉ ÚKAZY
 * ========================================================================== */
export function SkyEventsSubpage({ onNavigate, onSelectSubSection, now }: SharedSubpageProps) {
  const alerts = useMemo(() => getAstronomicalAlerts(now), [now]);

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="live-alerts-heading" className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="live-alerts-heading" className="font-headline-md text-headline-md text-on-surface">
            Aktuálne odporúčania a výstrahy pre dnešnú noc
          </h2>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => onSelectSubSection('meteoricke-roje')}
              className="text-[#F59E0B] hover:underline font-semibold cursor-pointer"
            >
              Meteorické roje →
            </button>
            <button
              type="button"
              onClick={() => onSelectSubSection('astronomicky-kalendar')}
              className="text-electric hover:underline font-semibold cursor-pointer"
            >
              Kalendár fáz →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((al) => (
            <article
              key={al.id}
              className="bg-surface-container dark:bg-[#0D1323] border border-[#F59E0B]/35 rounded-xl p-5 flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#F59E0B] uppercase">{al.windowFormatted}</span>
                <span className="text-electric uppercase">{al.badgeSk}</span>
              </div>
              <h3 className="font-headline-sm text-lg text-on-surface">{al.titleSk}</h3>
              <p className="text-sm text-on-surface-variant leading-relaxed">{al.descriptionSk}</p>
              <span className="text-xs text-on-surface-variant">{al.viewingTipSk}</span>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="verified-events-heading" className="flex flex-col gap-4">
        <h2 id="verified-events-heading" className="font-headline-md text-headline-md text-on-surface">
          Overené nadchádzajúce astronomické úkazy
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {STATIC_MAGAZINE_EVENTS.map((ev) => (
            <article
              key={ev.id}
              className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#F59E0B]">{ev.dateDisplay}</span>
                  <span className="text-electric uppercase">{ev.eventType}</span>
                </div>
                <h3 className="font-headline-sm text-lg text-on-surface">{ev.title}</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">{ev.summary}</p>
                <span className="text-[11px] font-mono text-on-surface-variant">
                  Okno: {ev.visibilityWindow} · {ev.locationNote}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-outline-variant/25 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('magazin', { magazineView: 'event-detail', magazineEventSlug: ev.slug })
                  }
                  className="text-[#F59E0B] hover:underline font-semibold cursor-pointer"
                >
                  Detail udalosti →
                </button>
                {ev.skyTargetArticleId && (
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate('aktualne-na-oblohe', {
                        skySection: 'mapa-oblohy',
                        skyTargetArticleId: ev.skyTargetArticleId,
                      })
                    }
                    className="text-electric hover:underline font-semibold cursor-pointer"
                  >
                    Ukázať na mape →
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 6. POZOROVACIE PODMIENKY
 * ========================================================================== */
export function SkyConditionsSubpage({
  onNavigate,
  weather,
  onRefreshWeather,
}: SharedSubpageProps) {
  return (
    <div className="flex flex-col gap-10">
      <OrionSkyMonitor
        id="orion-sky-monitor"
        weather={weather}
        onRefreshWeather={onRefreshWeather}
      />

      <OrionSkyIntelligence
        id="orion-sky-intelligence"
        weather={weather}
        onRefreshWeather={onRefreshWeather}
        onNavigate={onNavigate}
        defaultTab="7day"
        allowedTabs={['7day', 'seeing', 'sites', 'history', 'recommender']}
      />

      <section aria-labelledby="conditions-bortle-heading" className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-mono uppercase text-[#F59E0B]">Kvalita tmavej oblohy na Spiši</span>
          <h2 id="conditions-bortle-heading" className="font-headline-sm text-xl text-on-surface">
            Pozorovacie lokality &amp; Bortle 4 mapa svetelného znečistenia
          </h2>
          <p className="text-xs text-on-surface-variant max-w-2xl">
            Porovnanie lokalít v Arnutovciach ({OBSERVATION_SPOTS.map((s) => s.name).join(', ')}) a interaktívna mapa svetelného znečistenia sú pripravené v sekcii Pozorovanie.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onNavigate('pozorovanie-astrofotografia', { observingSection: 'svetelne-znecistenie' })
            }
            className="px-4 py-2 rounded-lg bg-[#F59E0B] text-[#060913] text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Mapa svetelného znečistenia
          </button>
          <button
            type="button"
            onClick={() => onNavigate('pozorovanie-astrofotografia', { observingSection: 'lokality' })}
            className="px-4 py-2 rounded-lg bg-surface-container-low border border-outline-variant/40 text-xs text-on-surface hover:border-electric cursor-pointer whitespace-nowrap"
          >
            Lokality Arnutovce
          </button>
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 7. SÚHVEZDIA
 * ========================================================================== */
type ConstellationFilterMode = 'visible' | 'above' | 'all';

export function SkyConstellationsSubpage({ onNavigate, onSelectSubSection, now }: SharedSubpageProps) {
  const [filterMode, setFilterMode] = useState<ConstellationFilterMode>('visible');
  const [seasonFilter, setSeasonFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  const evaluated = useMemo(() => {
    return CONSTELLATIONS_88.map((c: Constellation88) => {
      const hz = computeEquatorialToHorizontal(
        c.raHours,
        c.decDeg,
        now,
        ARNUTOVCE_COORDS.latitude,
        ARNUTOVCE_COORDS.longitude
      );
      return { ...c, ...hz };
    }).sort((a, b) => b.altitudeDeg - a.altitudeDeg);
  }, [now]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return evaluated.filter((c) => {
      if (filterMode === 'visible' && c.altitudeDeg < 15) return false;
      if (filterMode === 'above' && !c.isAboveHorizon) return false;
      if (seasonFilter !== 'all' && c.season !== seasonFilter) return false;
      if (
        q &&
        !c.skName.toLowerCase().includes(q) &&
        !c.latinName.toLowerCase().includes(q) &&
        !c.iauCode.toLowerCase().includes(q) &&
        !c.brightestStar.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [evaluated, filterMode, seasonFilter, query]);

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Katalóg 88 súhvezdí nad Arnutovcami
            </h2>
            <p className="text-xs text-on-surface-variant">
              Živý prepočet výšky a svetovej strany každého súhvezdia pre polohu 48.99° N, 20.53° E.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() => onNavigate('encyklopedia', { encyclopediaHubMode: 'atlas' })}
              className="text-[#F59E0B] hover:underline font-semibold cursor-pointer"
            >
              Atlas 88 súhvezdí →
            </button>
            <button
              type="button"
              onClick={() => onSelectSubSection('mapa-oblohy')}
              className="text-electric hover:underline font-semibold cursor-pointer"
            >
              Interaktívna mapa →
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'visible', label: 'Dobre viditeľné (> 15°)' },
              { id: 'above', label: 'Všetky nad obzorom' },
              { id: 'all', label: 'Všetkých 88 súhvezdí' },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setFilterMode(mode.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                filterMode === mode.id
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                  : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-outline-variant/30'
              }`}
            >
              {mode.label}
            </button>
          ))}

          <select
            aria-label="Filtrovať podľa ročného obdobia"
            value={seasonFilter}
            onChange={(e) => setSeasonFilter(e.target.value)}
            className="px-3 py-2 rounded-lg text-xs bg-surface-container-low border border-outline-variant/35 text-on-surface"
          >
            <option value="all">Všetky obdobia</option>
            <option value="Cirkumpolárne">Cirkumpolárne (celoročne)</option>
            <option value="Zima">Zima</option>
            <option value="Jar">Jar</option>
            <option value="Leto">Leto</option>
            <option value="Jeseň">Jeseň</option>
            <option value="Južná obloha">Južná obloha</option>
          </select>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Hľadať súhvezdie alebo hviezdu…"
            aria-label="Hľadať súhvezdie"
            className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg text-xs bg-surface-container-low border border-outline-variant/35 text-on-surface"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.slice(0, 36).map((c) => (
          <article
            key={c.id}
            className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/30 rounded-xl p-4 flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-mono text-[#F59E0B]">
                  {c.iauCode} · {c.season}
                </span>
                <h3 className="font-title-md text-base text-on-surface">{c.skName}</h3>
                <span className="text-xs italic text-on-surface-variant">{c.latinName}</span>
              </div>
              <span
                className={`px-2.5 py-1 rounded-md text-[11px] font-mono tabular-nums ${
                  c.altitudeDeg >= 15
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : c.isAboveHorizon
                    ? 'bg-electric/15 text-electric'
                    : 'bg-surface-container-low text-on-surface-variant'
                }`}
              >
                {c.altitudeDeg.toFixed(0)}° · {c.compassSk}
              </span>
            </div>

            <div className="text-xs text-on-surface-variant space-y-1">
              <div>
                Najjasnejšia hviezda: <strong className="text-on-surface">{c.brightestStar}</strong>
              </div>
              {c.notableObjects.length > 0 && (
                <div className="truncate">Ciele: {c.notableObjects.join(', ')}</div>
              )}
            </div>
          </article>
        ))}
      </div>
      {filtered.length > 36 && (
        <p className="text-xs text-center text-on-surface-variant">
          Zobrazených prvých 36 výsledkov z {filtered.length}. Upresnite vyhľadávanie alebo otvorte{' '}
          <button
            type="button"
            onClick={() => onNavigate('encyklopedia', { encyclopediaHubMode: 'atlas' })}
            className="text-[#F59E0B] underline cursor-pointer"
          >
            Atlas všetkých 88 súhvezdí
          </button>
          .
        </p>
      )}
    </div>
  );
}

/* ============================================================================
 * 8. METEORICKÉ ROJE
 * ========================================================================== */
export function SkyMeteorShowersSubpage({ now }: SharedSubpageProps) {
  const [onlyActiveOrUpcoming, setOnlyActiveOrUpcoming] = useState(false);
  const showers = useMemo(() => evaluateMeteorShowers(now), [now]);

  const list = onlyActiveOrUpcoming
    ? showers.filter((s) => s.status === 'active' || s.daysUntilPeak <= 90)
    : showers;

  const badgeStyle = (s: MeteorShowerEvaluated) => {
    if (s.status === 'active') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
    if (s.daysUntilPeak <= 45) return 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/35';
    return 'bg-surface-container-low text-on-surface-variant border-outline-variant/30';
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Ročný prehľad meteorických rojov (IMO / IAU)
          </h2>
          <p className="text-sm text-on-surface-variant">
            Odhad fázy Mesiaca a rušenia oblohy je prepočítaný automaticky pre najbližšie maximum každého roja.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOnlyActiveOrUpcoming(false)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
              !onlyActiveOrUpcoming
                ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                : 'bg-surface-container text-on-surface-variant border border-outline-variant/30'
            }`}
          >
            Celý rok ({showers.length})
          </button>
          <button
            type="button"
            onClick={() => setOnlyActiveOrUpcoming(true)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium cursor-pointer ${
              onlyActiveOrUpcoming
                ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                : 'bg-surface-container text-on-surface-variant border border-outline-variant/30'
            }`}
          >
            Aktívne &amp; do 90 dní
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {list.map((s) => (
          <article
            key={s.id}
            className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-xl p-5 flex flex-col justify-between gap-3"
          >
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-mono text-[#F59E0B] uppercase">
                    Maximum: {s.peakDateSk}
                  </span>
                  <h3 className="font-headline-sm text-xl text-on-surface">{s.nameSk}</h3>
                  <span className="text-xs text-on-surface-variant">
                    Aktivita: {s.activePeriodSk} · Radiant: {s.radiantConstellationSk}
                  </span>
                </div>
                <span className={`px-2.5 py-1 rounded-md text-[11px] font-mono border ${badgeStyle(s)}`}>
                  {s.status === 'active' ? 'Práve aktívny' : `Za ${s.daysUntilPeak} dní`}
                </span>
              </div>

              <p className="text-xs text-on-surface-variant leading-relaxed">{s.observationTipSk}</p>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-outline-variant/25 text-xs font-mono">
              <div>
                <span className="text-[10px] text-on-surface-variant block">ZHR</span>
                <span className="text-[#F59E0B] font-semibold">{s.zhr} / hod</span>
              </div>
              <div>
                <span className="text-[10px] text-on-surface-variant block">Rýchlosť</span>
                <span className="text-on-surface">{s.velocityKmS} km/s</span>
              </div>
              <div>
                <span className="text-[10px] text-on-surface-variant block">Mesiac v maxime</span>
                <span className="text-electric">{s.peakMoonIlluminationPct} % ({s.peakMoonPhaseSk})</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

/* ============================================================================
 * 9. ASTRONOMICKÝ KALENDÁR
 * ========================================================================== */
export function SkyCalendarSubpage({ onNavigate, now }: SharedSubpageProps) {
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-based
  const [eventCategoryFilter, setEventCategoryFilter] = useState<
    'all' | 'lunar' | 'meteors' | 'planets' | 'deepsky'
  >('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEventDetail, setSelectedEventDetail] = useState<AstronomicalCalendarEvent | null>(null);

  const activeEvents = useMemo(() => getActiveCalendarEvents(now), [now]);

  const filteredEvents = useMemo(() => {
    let list = activeEvents;
    if (eventCategoryFilter === 'lunar') {
      list = list.filter((e) => e.type === 'Lunárny cyklus');
    } else if (eventCategoryFilter === 'meteors') {
      list = list.filter((e) => e.type === 'Meteorický roj');
    } else if (eventCategoryFilter === 'planets') {
      list = list.filter((e) => e.type === 'Planéty' || e.type === 'Slnovrat a rovnodennosť' || e.type === 'Slnko');
    } else if (eventCategoryFilter === 'deepsky') {
      list = list.filter((e) => e.type === 'Hlboký vesmír');
    }

    if (searchQuery.trim().length > 0) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.note.toLowerCase().includes(q) ||
          e.date.toLowerCase().includes(q)
      );
    }
    return list;
  }, [activeEvents, eventCategoryFilter, searchQuery]);

  const calendarDays = useMemo(
    () => computeLunarMonthCalendar(selectedYear, selectedMonth, ARNUTOVCE_COORDS.timeZone),
    [selectedYear, selectedMonth]
  );

  // Monday=0 .. Sunday=6 offset
  const firstDayOffset = useMemo(() => {
    const jsDay = new Date(Date.UTC(selectedYear, selectedMonth - 1, 1)).getUTCDay();
    return (jsDay + 6) % 7;
  }, [selectedYear, selectedMonth]);

  const milestones = useMemo(
    () => computeUpcomingLunarMilestones(now, 6, ARNUTOVCE_COORDS.timeZone),
    [now]
  );

  const shiftMonth = (delta: number) => {
    let nextMonth = selectedMonth + delta;
    let nextYear = selectedYear;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    setSelectedYear(nextYear);
    setSelectedMonth(nextMonth);
  };

  const milestoneBadge = (type: string | null) => {
    if (type === 'new') return { label: 'Nov', cls: 'bg-slate-800 text-slate-200' };
    if (type === 'first-quarter') return { label: '1. štvrť', cls: 'bg-sky-900/70 text-sky-200' };
    if (type === 'full') return { label: 'Spln', cls: 'bg-[#F59E0B] text-[#060913] font-semibold' };
    if (type === 'last-quarter') return { label: '3. štvrť', cls: 'bg-indigo-900/70 text-indigo-200' };
    return null;
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Search & Filter Header Bar */}
      <div className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-on-surface-variant">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">search</span>
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Hľadať astronomický úkaz..."
            className="w-full pl-10 pr-4 py-2.5 bg-surface-container-low dark:bg-[#060913] border border-outline-variant/30 rounded-xl text-xs text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-[#F59E0B]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-on-surface-variant w-full sm:w-auto justify-end">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-low border border-outline-variant/30">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Lokalita: Arnutovce (Bortle 4)</span>
          </span>
        </div>
      </div>

      {/* Interactive Monthly Lunar Calendar */}
      <section aria-labelledby="calendar-monthly-heading" className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-6 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="calendar-monthly-heading" className="font-headline-md text-headline-md text-on-surface">
              Lunárny kalendár: {SLOVAK_MONTHS[selectedMonth - 1]} {selectedYear}
            </h2>
            <p className="text-xs text-on-surface-variant">
              Denné fázy Mesiaca a presné dni Novu (najtmavšia obloha) či Splnu pre plánovanie nocí v Arnutovciach.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Predchádzajúci mesiac"
              className="w-9 h-9 rounded-lg bg-surface-container-low border border-outline-variant/40 flex items-center justify-center hover:border-[#F59E0B] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_left
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedYear(now.getFullYear());
                setSelectedMonth(now.getMonth() + 1);
              }}
              className="px-3 h-9 rounded-lg bg-surface-container-low border border-outline-variant/40 text-xs font-medium hover:border-[#F59E0B] cursor-pointer"
            >
              Tento mesiac
            </button>
            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Nasledujúci mesiac"
              className="w-9 h-9 rounded-lg bg-surface-container-low border border-outline-variant/40 flex items-center justify-center hover:border-[#F59E0B] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKDAYS_SK.map((w) => (
            <div key={w} className="text-center text-[11px] font-mono uppercase text-on-surface-variant py-1">
              {w}
            </div>
          ))}
          {Array.from({ length: firstDayOffset }).map((_, i) => (
            <div key={`pad-${i}`} className="min-h-[64px]" />
          ))}
          {calendarDays.map((day) => {
            const badge = milestoneBadge(day.milestoneType);
            return (
              <div
                key={day.dateIso}
                className={`min-h-[68px] sm:min-h-[78px] rounded-xl p-2 border flex flex-col justify-between ${
                  badge
                    ? 'bg-surface-container-high/70 border-[#F59E0B]/45'
                    : 'bg-surface-container-low dark:bg-[#060913] border-outline-variant/25'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-mono font-semibold text-on-surface tabular-nums">
                    {day.day}
                  </span>
                  <span className="text-[10px] font-mono text-on-surface-variant tabular-nums">
                    {day.illuminationPct}%
                  </span>
                </div>
                {badge ? (
                  <span className={`text-[10px] px-1.5 py-0.5 rounded text-center truncate ${badge.cls}`}>
                    {badge.label}
                  </span>
                ) : (
                  <span className="text-[10px] text-on-surface-variant truncate hidden sm:block">
                    {day.shortPhaseSk}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Upcoming Primary Moon Milestones + Events Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section aria-labelledby="calendar-phases-list" className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-6 flex flex-col gap-4">
          <h2 id="calendar-phases-list" className="font-headline-sm text-xl text-on-surface">
            Najbližšie lunárne míľniky
          </h2>
          <div className="flex flex-col gap-2.5">
            {milestones.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 bg-surface-container-low dark:bg-[#060913] rounded-xl px-4 py-3 border border-outline-variant/25"
              >
                <span className="font-medium text-sm text-[#F59E0B]">{m.phaseLabelSk}</span>
                <span className="text-xs font-mono text-on-surface tabular-nums">
                  {m.dateFormatted} · {m.timeFormatted}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="calendar-annual-events" className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-6 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-outline-variant/20">
            <div>
              <h2 id="calendar-annual-events" className="font-headline-sm text-xl text-on-surface">
                Aktívne nebeské úkazy &amp; lunárne cykly
              </h2>
              <p className="text-xs text-on-surface-variant">
                Kliknutím na udalosť zobrazíte detailné pozorovacie podmienky pre Arnutovce.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('magazin', { magazineView: 'events' })}
              className="text-xs text-[#F59E0B] hover:underline font-semibold cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Všetky udalosti →
            </button>
          </div>

          {/* Event Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              onClick={() => setEventCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                eventCategoryFilter === 'all'
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                  : 'bg-surface-container-low dark:bg-[#060913] text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Všetky ({activeEvents.length})
            </button>
            <button
              type="button"
              onClick={() => setEventCategoryFilter('lunar')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                eventCategoryFilter === 'lunar'
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                  : 'bg-surface-container-low dark:bg-[#060913] text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Lunárne
            </button>
            <button
              type="button"
              onClick={() => setEventCategoryFilter('planets')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                eventCategoryFilter === 'planets'
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                  : 'bg-surface-container-low dark:bg-[#060913] text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Planéty &amp; Slnko
            </button>
            <button
              type="button"
              onClick={() => setEventCategoryFilter('meteors')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                eventCategoryFilter === 'meteors'
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                  : 'bg-surface-container-low dark:bg-[#060913] text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Meteory
            </button>
            <button
              type="button"
              onClick={() => setEventCategoryFilter('deepsky')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                eventCategoryFilter === 'deepsky'
                  ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                  : 'bg-surface-container-low dark:bg-[#060913] text-on-surface-variant hover:text-on-surface'
              }`}
            >
              Hlboký vesmír
            </button>
          </div>

          <div className="flex flex-col gap-2.5 max-h-[520px] overflow-y-auto pr-1">
            {filteredEvents.length === 0 ? (
              <p className="text-xs text-on-surface-variant py-4 text-center">
                Žiadne udalosti nezodpovedajú zvolenému filtru alebo hľadaniu.
              </p>
            ) : (
              filteredEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setSelectedEventDetail(ev)}
                  className="bg-surface-container-low dark:bg-[#060913] rounded-xl px-4 py-3.5 border border-outline-variant/25 flex flex-col gap-1.5 shadow-sm hover:border-[#F59E0B]/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-[#F59E0B] font-semibold">{ev.date}</span>
                    <span className="px-2 py-0.5 rounded bg-surface-container text-electric text-[10px]">
                      {ev.type}
                    </span>
                  </div>
                  <span className="font-semibold text-sm text-on-surface">{ev.title}</span>
                  <span className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">{ev.note}</span>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-outline-variant/15 text-[11px]">
                    <span className="font-mono text-on-surface-variant truncate">
                      Okno: {ev.window}
                    </span>
                    <span className="text-xs text-[#F59E0B] font-medium inline-flex items-center gap-1">
                      <span>Detail úkazu</span>
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">arrow_forward</span>
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Event Detail Modal / Drawer */}
      {selectedEventDetail && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/40 rounded-2xl max-w-xl w-full p-6 sm:p-8 flex flex-col gap-5 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setSelectedEventDetail(null)}
              className="absolute top-4 right-4 w-9 h-9 rounded-full bg-surface-container-low flex items-center justify-center text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg" aria-hidden="true">close</span>
            </button>

            <div className="flex flex-col gap-1 pr-8">
              <span className="text-xs font-mono text-[#F59E0B] uppercase tracking-wider">
                {selectedEventDetail.type} · {selectedEventDetail.date}
              </span>
              <h2 className="font-headline-md text-2xl text-on-surface">
                {selectedEventDetail.title}
              </h2>
            </div>

            <div className="flex flex-col gap-4 text-xs">
              <div className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-4 border border-outline-variant/30 flex flex-col gap-2">
                <span className="font-semibold text-on-surface uppercase font-mono text-[11px]">
                  Pozorovacie podmienky pre Arnutovce
                </span>
                <p className="text-on-surface-variant leading-relaxed">
                  {selectedEventDetail.visibilityArnutovce}
                </p>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-outline-variant/20 font-mono text-[11px]">
                  <div>
                    <span className="text-on-surface-variant block">Optické okno:</span>
                    <strong className="text-on-surface">{selectedEventDetail.window}</strong>
                  </div>
                  {selectedEventDetail.altitudeDeg !== undefined && (
                    <div>
                      <span className="text-on-surface-variant block">Výška nad obzorom:</span>
                      <strong className="text-on-surface">{selectedEventDetail.altitudeDeg}°</strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <strong className="text-on-surface uppercase font-mono text-[11px]">Odborný opis</strong>
                <p className="text-on-surface-variant leading-relaxed text-sm">
                  {selectedEventDetail.note}
                </p>
              </div>

              <div className="flex flex-col gap-1.5">
                <strong className="text-on-surface uppercase font-mono text-[11px]">Odporúčané vybavenie v observatóriu</strong>
                <p className="text-on-surface-variant leading-relaxed">
                  {selectedEventDetail.gearRecommendation}
                </p>
              </div>

              <div className="flex flex-col gap-1 text-[11px] font-mono text-on-surface-variant pt-2 border-t border-outline-variant/20">
                <span>Vedecký zdroj: {selectedEventDetail.source}</span>
                <span>Lokalita: Observatórium Orion, Arnutovce (48.95° N, 20.48° E)</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              {selectedEventDetail.targetId && (
                <button
                  type="button"
                  onClick={() => {
                    const tid = selectedEventDetail.targetId;
                    setSelectedEventDetail(null);
                    onNavigate('aktualne-na-oblohe', {
                      skySection: 'mapa-oblohy',
                      skyTargetArticleId: tid,
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-[#fbbf24] text-[#060913] text-xs font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">planet</span>
                  <span>Zobraziť v planetáriu</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedEventDetail(null)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-low hover:bg-surface-container-high text-on-surface text-xs font-medium cursor-pointer"
              >
                Zavrieť
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Preserved Observing Programs quick booking strip */}
      <section
        aria-labelledby="calendar-programs-heading"
        className="bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 rounded-2xl p-6 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono uppercase text-[#F59E0B]">
              Observatórium Orion · Arnutovce
            </span>
            <h2 id="calendar-programs-heading" className="font-headline-sm text-xl text-on-surface">
              Pozorovacie programy a rezervácia termínu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('kontakt')}
            className="text-xs font-semibold text-[#F59E0B] hover:underline cursor-pointer"
          >
            Prejsť na kontaktný formulár →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PROGRAMS_LIST.map((prog) => (
            <div
              key={prog.id}
              className="bg-surface-container-low dark:bg-[#060913] rounded-xl p-4 border border-outline-variant/25 flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-1">
                <span className="text-[11px] font-mono text-[#F59E0B] uppercase">{prog.code}</span>
                <h3 className="font-title-md text-sm text-on-surface">{prog.title}</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">{prog.shortDesc}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline-variant/20 text-xs">
                <span className="font-mono text-on-surface-variant">{prog.schedule}</span>
                <button
                  type="button"
                  onClick={() => onNavigate('kontakt', { program: prog.id })}
                  className="text-primary font-semibold hover:underline cursor-pointer"
                >
                  Rezervovať →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ============================================================================
 * 10. VIRTUÁLNE PLANETÁRIUM (STELLARIUM WEB ENGINE)
 * ========================================================================== */
export function SkyInteractiveMapSubpage({
  onNavigate,
  focusedArticleId,
}: {
  onNavigate: NavigateFn;
  focusedArticleId?: string;
}) {
  const [activeTab, setActiveTab] = useState<'canvas' | 'gallery'>('canvas');
  const focusFnRef = useRef<((desig: string) => boolean) | null>(null);

  const assets = useMemo(
    () =>
      resolvePlanetariumAssetUrls(
        import.meta.env.BASE_URL || '/',
        typeof window !== 'undefined' ? window.location.href : 'http://localhost:3000/'
      ),
    []
  );

  const targetDesignation = useMemo(() => {
    if (!focusedArticleId) return null;
    const found = ENCYCLOPEDIA_ARTICLES.find((a) => a.id === focusedArticleId);
    return found?.scientificDesignation || found?.name.en || focusedArticleId;
  }, [focusedArticleId]);

  const handleFocusReady = useCallback(
    (focusFn: (desig: string) => boolean) => {
      focusFnRef.current = focusFn;
      if (targetDesignation) {
        window.setTimeout(() => {
          focusFn(targetDesignation);
        }, 200);
      }
    },
    [targetDesignation]
  );

  useEffect(() => {
    if (targetDesignation && focusFnRef.current) {
      setActiveTab('canvas');
      focusFnRef.current(targetDesignation);
    }
  }, [targetDesignation]);

  const handleFocusDesignationFromGallery = useCallback((designation: string) => {
    setActiveTab('canvas');
    window.setTimeout(() => {
      if (focusFnRef.current) {
        focusFnRef.current(designation);
      }
    }, 250);
  }, []);

  return (
    <div id="interactive-sky-map" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-surface-container p-1 rounded-xl border border-outline-variant/45">
          <button
            type="button"
            onClick={() => setActiveTab('canvas')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
              activeTab === 'canvas'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              mode_of_travel
            </span>
            <span>Planetárium</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('gallery')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${
              activeTab === 'gallery'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              cyclone
            </span>
            <span>Galéria hlbokého vesmíru</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('encyklopedia')}
          className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/45 hover:border-primary/60 text-xs font-semibold text-on-surface inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
            menu_book
          </span>
          <span>Otvoriť Encyklopédiu</span>
        </button>
      </div>

      {activeTab === 'canvas' ? (
        <div className="space-y-4">
          <StellariumCanvas onFocusReady={handleFocusReady} onNavigate={onNavigate} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-surface-container dark:bg-[#0D1323] border border-outline-variant/45 dark:border-[#18243A] p-4 space-y-2">
              <h2 className="text-sm font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                  touch_app
                </span>
                <span>Ovládanie planetária</span>
              </h2>
              <ul className="text-xs text-on-surface-variant space-y-1.5 leading-relaxed">
                <li>• Ťahaním myši, prstom alebo šípkami na klávesnici otáčate pohľad po oblohe.</li>
                <li>• Kolieskom myši alebo klávesmi +/− plynulo približujete planéty aj objekty hlbokého vesmíru.</li>
                <li>• Kliknutím na objekt otvoríte vedeckú kartu; klávesy C, A, L, D, G prepínajú vrstvy.</li>
              </ul>
            </div>

            <div className="lg:col-span-2 rounded-2xl bg-surface-container dark:bg-[#0D1323] border border-outline-variant/45 dark:border-[#18243A] p-4 space-y-2">
              <h2 className="text-sm font-semibold text-on-surface flex items-center gap-2">
                <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
                  gavel
                </span>
                <span>Licencia AGPL-3.0 a zdroje astronomických dát</span>
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Toto planetárium využíva{' '}
                <strong className="text-on-surface">{STELLARIUM_ATTRIBUTION.engineName}</strong> (
                {STELLARIUM_ATTRIBUTION.copyright}), šírené pod licenciou{' '}
                <a
                  href={assets.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline hover:text-primary-container"
                >
                  {STELLARIUM_ATTRIBUTION.licenseName}
                </a>
                . {STELLARIUM_ATTRIBUTION.modificationsNote}
              </p>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                {STELLARIUM_ATTRIBUTION.dataSourcesNote}
              </p>
              <div className="flex flex-wrap gap-4 pt-1 text-xs">
                <a
                  href={STELLARIUM_ATTRIBUTION.upstreamUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-nebula-cyan hover:underline"
                >
                  Oficiálny repozitár Stellarium Web Engine
                </a>
                <a
                  href={STELLARIUM_ATTRIBUTION.projectSourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-nebula-cyan hover:underline"
                >
                  Zdrojový kód projektu Observatórium Orion
                </a>
                <a
                  href={assets.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-nebula-cyan hover:underline"
                >
                  Text licencie AGPL-3.0
                </a>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <OrionDeepSkyGallery
          onNavigate={onNavigate}
          onFocusDesignation={handleFocusDesignationFromGallery}
        />
      )}
    </div>
  );
}
