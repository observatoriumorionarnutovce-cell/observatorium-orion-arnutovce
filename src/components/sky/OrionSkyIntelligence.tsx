import { useMemo, useState } from 'react';
import {
  DailyWeatherPoint,
  WeatherState,
} from '../../data/observatoryData';
import { OBSERVING_SITES } from '../../data/observingData';
import { NavigateFn } from '../../types/navigation';
import {
  ARNUTOVCE_COORDS,
  computeAstronomicalSnapshot,
} from '../../utils/astronomy';
import {
  getAstronomicalAlerts,
  generateEveningPlan,
  PlanTheme,
} from '../../utils/skyPlanner';
import {
  InstrumentType,
  recommendSkyObjects,
  TargetCategory,
} from '../../utils/skyRecommender';
import {
  loadSkyQualityHistory,
  recordCurrentWeatherSession,
  SkyHistoryPoint,
} from '../../utils/skyHistory';

export type IntelligenceTabId =
  | 'recommender'
  | '7day'
  | 'seeing'
  | 'plan'
  | 'alerts'
  | 'sites'
  | 'bortle'
  | 'history';

interface OrionSkyIntelligenceProps {
  weather: WeatherState;
  onRefreshWeather: () => void;
  onNavigate: NavigateFn;
  id?: string;
  defaultTab?: IntelligenceTabId;
  allowedTabs?: IntelligenceTabId[];
}

const TABS: { id: IntelligenceTabId; label: string; icon: string }[] = [
  { id: 'recommender', label: 'Odporúčanie cieľov', icon: 'auto_awesome' },
  { id: '7day', label: '7-dňová predpoveď', icon: 'calendar_month' },
  { id: 'seeing', label: 'Seeing a priehľadnosť', icon: 'lens_blur' },
  { id: 'plan', label: 'Plán večera', icon: 'schedule' },
  { id: 'alerts', label: 'Astronomické úkazy', icon: 'notifications_active' },
  { id: 'sites', label: 'Porovnanie 3 lokalít', icon: 'compare_arrows' },
  { id: 'bortle', label: 'Svetelné znečistenie', icon: 'brightness_6' },
  { id: 'history', label: 'História kvality', icon: 'history' },
];

export function OrionSkyIntelligence({
  weather,
  onRefreshWeather,
  onNavigate,
  id = 'orion-sky-intelligence',
  defaultTab = 'recommender',
  allowedTabs,
}: OrionSkyIntelligenceProps) {
  const visibleTabs = useMemo(
    () => (allowedTabs ? TABS.filter((t) => allowedTabs.includes(t.id)) : TABS),
    [allowedTabs]
  );
  const [activeTab, setActiveTab] = useState<IntelligenceTabId>(
    visibleTabs.some((t) => t.id === defaultTab) ? defaultTab : visibleTabs[0]?.id || 'recommender'
  );

  // Recommender filters
  const [instrument, setInstrument] = useState<InstrumentType>('all');
  const [targetCategory, setTargetCategory] = useState<TargetCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Planner state
  const [planSiteId, setPlanSiteId] = useState<string>(OBSERVING_SITES[0].id);
  const [planTheme, setPlanTheme] = useState<PlanTheme>('all');
  const [copiedPlan, setCopiedPlan] = useState(false);

  // History state
  const [historyPoints, setHistoryPoints] = useState<SkyHistoryPoint[]>(() =>
    loadSkyQualityHistory()
  );
  const [recordedNotice, setRecordedNotice] = useState<string | null>(null);

  const astro = useMemo(() => computeAstronomicalSnapshot(new Date()), []);
  const alerts = useMemo(() => getAstronomicalAlerts(new Date()), []);

  const recommendedObjects = useMemo(
    () =>
      recommendSkyObjects({
        date: new Date(),
        instrument,
        category: targetCategory,
        searchQuery,
        minAltitudeDeg: 18,
        maxResults: 24,
      }),
    [instrument, targetCategory, searchQuery]
  );

  const eveningPlan = useMemo(
    () =>
      generateEveningPlan({
        date: new Date(),
        siteId: planSiteId,
        theme: planTheme,
        weather,
      }),
    [planSiteId, planTheme, weather]
  );

  const handleCopyPlan = async () => {
    try {
      await navigator.clipboard.writeText(eveningPlan.printableText);
      setCopiedPlan(true);
      setTimeout(() => setCopiedPlan(false), 2400);
    } catch {
      // Fallback
    }
  };

  const handleRecordSession = () => {
    const updated = recordCurrentWeatherSession(weather, eveningPlan.site.name);
    setHistoryPoints(updated);
    setRecordedNotice('Aktuálna relácia bola zaznamenaná do lokálnej histórie.');
    setTimeout(() => setRecordedNotice(null), 3000);
  };

  const handleExportHistory = () => {
    const json = JSON.stringify(historyPoints, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `observatorium-orion-historia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id={id}
      aria-labelledby="sky-intelligence-heading"
      className="w-full py-space-xl bg-surface-container-low border-b border-outline-variant/20 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-margin flex flex-col gap-space-lg">
        {/* Module Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md pb-5 border-b border-outline-variant/20">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 telemetry-label">
              <span className="text-primary font-bold">ORION SKY INTELLIGENCE</span>
              <span aria-hidden="true" className="text-outline">·</span>
              <span className="text-electric telemetry-value">2 000 OBJEKTOV ENCYKLOPÉDIE</span>
              <span aria-hidden="true" className="text-outline">·</span>
              <span className="text-on-surface-variant">ARNUTOVCE · 515 M</span>
            </div>
            <h2
              id="sky-intelligence-heading"
              className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow"
            >
              Inteligentný plánovač a sprievodca oblohou
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
              Dynamické odporúčanie objektov z celej databázy podľa aktuálnej výšky na oblohe a fázy
              Mesiaca, 7-dňová predpoveď nocí, model seeingu, večerný plán a porovnanie lokalít.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-on-surface-variant shrink-0">
            <span className="material-symbols-outlined text-electric text-[18px]">verified</span>
            <span>Vedecké efemeridy · Bez generovaných odhadov</span>
          </div>
        </div>

        {/* Tab Navigation */}
        <div
          role="tablist"
          aria-label="Navigácia modulu Orion Sky Intelligence"
          className="flex gap-1.5 overflow-x-auto pb-2 border-b border-outline-variant/15"
        >
          {visibleTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs font-label-md uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary font-semibold'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
              >
                <span className="material-symbols-outlined text-[17px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: INTELIGENTNÉ ODPORÚČANIE OBJEKTOV */}
        {activeTab === 'recommender' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="telemetry-label text-primary">
                  1 · Odporúčané ciele na dnešnú noc v Arnutovciach
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Čo sa práve oplatí namieriť do okulára Bresser Spica 130/650
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Objekty sú filtrované podľa minimálnej výšky 18° nad obzorom, fázy Mesiaca a
                  atmosférickej extinkcie. Kliknutím otvoríte podrobný vedecký článok.
                </p>
              </div>

              {/* Search input */}
              <div className="relative w-full md:w-72">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Hľadať objekt alebo súhvezdie..."
                  className="w-full bg-surface-container-low border border-outline-variant/25 rounded-lg pl-9 pr-3 py-2 text-xs text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none focus:border-primary"
                />
                <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-on-surface-variant text-[17px]">
                  search
                </span>
              </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-surface-container rounded-xl p-4 border border-outline-variant/15 flex flex-wrap items-center justify-between gap-3 text-xs">
              {/* Instrument filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-on-surface-variant uppercase mr-1">Prístroj:</span>
                {(
                  [
                    { id: 'all', label: 'Všetko' },
                    { id: 'bresser_130', label: 'Bresser Spica 130/650' },
                    { id: 'binoculars', label: 'Triéder 10×50' },
                    { id: 'naked_eye', label: 'Voľné oko' },
                    { id: 'astrophoto', label: 'Astrofoto' },
                  ] as const
                ).map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setInstrument(btn.id)}
                    className={`px-2.5 py-1.5 rounded-md font-mono uppercase text-[11px] transition-colors cursor-pointer ${
                      instrument === btn.id
                        ? 'bg-electric text-on-primary font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              {/* Category filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-mono text-on-surface-variant uppercase mr-1">Kategória:</span>
                {(
                  [
                    { id: 'all', label: 'Všetko' },
                    { id: 'planets_moon', label: 'Planéty & Mesiac' },
                    { id: 'galaxies', label: 'Galaxie' },
                    { id: 'nebulae', label: 'Hmloviny' },
                    { id: 'clusters', label: 'Hviezdokopy' },
                    { id: 'stars_doubles', label: 'Hviezdy' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setTargetCategory(cat.id)}
                    className={`px-2.5 py-1.5 rounded-md font-mono uppercase text-[11px] transition-colors cursor-pointer ${
                      targetCategory === cat.id
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendedObjects.length === 0 ? (
                <div className="col-span-full bg-surface-container rounded-xl p-8 text-center text-on-surface-variant">
                  Pre zvolený filter a hľadaný výraz sa nenašli žiadne objekty nad obzorom (min. 18°).
                </div>
              ) : (
                recommendedObjects.map((item) => (
                  <article
                    key={item.article.id}
                    className="bg-surface-container rounded-xl p-5 border border-outline-variant/20 hover:border-primary/45 transition-colors flex flex-col justify-between gap-4 group"
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col">
                          <span className="telemetry-label text-electric">
                            {item.article.objectType.sk}
                          </span>
                          <h4 className="font-title-lg text-title-lg text-on-surface group-hover:text-primary transition-colors">
                            {item.article.name.sk}
                          </h4>
                          <span className="text-xs font-mono text-on-surface-variant">
                            {item.article.scientificDesignation}
                          </span>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="font-mono text-base font-bold text-primary tabular-nums block">
                            {item.suitabilityScore}/100
                          </span>
                          <span className="text-[10px] font-mono uppercase text-electric">
                            {item.suitabilityRatingSk}
                          </span>
                        </div>
                      </div>

                      {/* Coordinates & Position Tile */}
                      <div className="bg-surface-container-lowest rounded-lg p-3 grid grid-cols-3 gap-2 text-center text-xs font-mono">
                        <div>
                          <span className="text-[10px] text-on-surface-variant uppercase block">Výška</span>
                          <span className="text-primary font-semibold tabular-nums block mt-0.5">
                            {item.altitudeDeg.toFixed(0)}°
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-on-surface-variant uppercase block">Azimut</span>
                          <span className="text-on-surface font-semibold tabular-nums block mt-0.5">
                            {Math.round(item.azimuthDeg)}° {item.compassSk}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-on-surface-variant uppercase block">Jasnosť</span>
                          <span className="text-on-surface tabular-nums block mt-0.5">
                            {typeof item.article.apparentMag === 'number'
                              ? `${item.article.apparentMag.toFixed(1)} m`
                              : '—'}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {item.recommendationReasonSk}
                      </p>

                      <div className="bg-surface-container-low rounded-lg p-2.5 text-xs text-on-surface flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-[17px] shrink-0 mt-0.5">
                          search
                        </span>
                        <span className="font-mono text-[11px] leading-snug">
                          {item.eyepieceTipSk}
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-outline-variant/15 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-on-surface-variant truncate">
                        {item.culminationNoteSk}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onNavigate('encyklopedia', {
                            encyclopediaArticleId: item.article.id,
                          })
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-primary text-xs font-label-sm uppercase transition-colors cursor-pointer shrink-0"
                      >
                        <span>Otvoriť</span>
                        <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: 7-DŇOVÁ PREDPOVEĎ */}
        {activeTab === '7day' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="telemetry-label text-primary">
                  2 · 7-dňová predpoveď pozorovacích podmienok
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Výhľad kvality nočnej oblohy na nasledujúcich 7 dní
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Nočný index (0–100) vyhodnocuje predpoveď oblačnosti v čase tmy (20:00 – 02:00),
                  zrážky, vietor a fázu Mesiaca pre Arnutovce.
                </p>
              </div>
              <span className="text-xs font-mono text-on-surface-variant">
                Zdroj: Open-Meteo · Denný model
              </span>
            </div>

            {weather.daily.length === 0 ? (
              <div className="bg-surface-container rounded-xl p-8 text-center text-on-surface-variant">
                7-dňová predpoveď je momentálne nedostupná alebo sa načítava.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
                {weather.daily.map((day) => {
                  const scoreColor =
                    day.nightScore >= 75
                      ? 'text-primary'
                      : day.nightScore >= 55
                      ? 'text-electric'
                      : day.nightScore >= 35
                      ? 'text-tertiary'
                      : 'text-error';
                  const barColor =
                    day.nightScore >= 75
                      ? 'bg-primary'
                      : day.nightScore >= 55
                      ? 'bg-electric'
                      : day.nightScore >= 35
                      ? 'bg-tertiary'
                      : 'bg-error';

                  return (
                    <div
                      key={day.dateYmd}
                      className="bg-surface-container rounded-xl p-4 border border-outline-variant/20 flex flex-col justify-between gap-3"
                    >
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-xs font-semibold text-on-surface uppercase">
                          {day.dayNameSk}
                        </span>
                        <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
                          {day.dateYmd}
                        </span>

                        <div className="pt-2">
                          <span className={`font-mono text-2xl font-bold tabular-nums block ${scoreColor}`}>
                            {day.nightScore}
                            <span className="text-xs font-normal text-on-surface-variant">/100</span>
                          </span>
                          <span className={`text-[10px] font-mono uppercase font-semibold ${scoreColor}`}>
                            {day.nightRatingSk}
                          </span>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-surface-container-lowest mt-1 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${barColor}`}
                            style={{ width: `${day.nightScore}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 text-[11px] font-mono text-on-surface-variant pt-2 border-t border-outline-variant/15">
                        <div className="flex justify-between">
                          <span>Teplota:</span>
                          <span className="text-on-surface tabular-nums">
                            {day.tempMinC.toFixed(0)} až {day.tempMaxC.toFixed(0)} °C
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Zrážky:</span>
                          <span className="text-electric tabular-nums">
                            {day.precipProbMaxPct} % ({day.precipSumMm} mm)
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Vietor max:</span>
                          <span className="text-on-surface tabular-nums">
                            {day.windMsMax.toFixed(1)} m/s ({day.windDirCompass})
                          </span>
                        </div>
                        <div className="flex justify-between pt-1 border-t border-outline-variant/10 text-primary">
                          <span>Mesiac:</span>
                          <span className="tabular-nums">
                            {day.moonPhaseNameSk} ({day.moonIllumPct}%)
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SEEING A PRIEHĽADNOSŤ */}
        {activeTab === 'seeing' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Seeing Panel */}
            <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="telemetry-label text-primary">Atmosférický seeing</span>
                  <span className="font-mono text-xs text-electric tabular-nums">
                    Pickering {weather.seeing?.pickeringScale ?? 7}/10
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  {weather.seeing?.ratingSk ?? 'Priemerný seeing'}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {weather.seeing?.descriptionSk}
                </p>

                {/* Pickering visual scale bar */}
                <div className="flex flex-col gap-1.5 pt-2">
                  <div className="flex justify-between text-xs font-mono text-on-surface-variant">
                    <span>1 (turbulentné vlnenie)</span>
                    <span className="text-primary font-bold">
                      FWHM: {weather.seeing?.fwhmArcsec ?? 1.8}"
                    </span>
                    <span>10 (dokonalý pokoj)</span>
                  </div>
                  <div className="grid grid-cols-10 gap-1 h-3">
                    {Array.from({ length: 10 }).map((_, i) => {
                      const active = (weather.seeing?.pickeringScale ?? 7) >= i + 1;
                      return (
                        <div
                          key={i}
                          className={`rounded-sm transition-colors ${
                            active
                              ? i + 1 >= 8
                                ? 'bg-primary'
                                : i + 1 >= 5
                                ? 'bg-electric'
                                : 'bg-tertiary'
                              : 'bg-surface-container-lowest'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="bg-surface-container-low rounded-lg p-4 text-xs font-mono text-on-surface-variant flex flex-col gap-1.5">
                  <span className="text-on-surface font-semibold">
                    Odporúčané zväčšenie pre Bresser 130/650 EQ3:
                  </span>
                  {(weather.seeing?.pickeringScale ?? 7) >= 7 ? (
                    <span className="text-primary">
                      ✓ Okulár 10 mm (65×) aj 4 mm (162,5×) – vysoké detaily mesačných brázd a
                      prstencov Saturna.
                    </span>
                  ) : (
                    <span className="text-tertiary">
                      ⚠ Zvoľte radšej okulár 20 mm (32,5×) alebo 10 mm (65×); 4 mm okulár bude trpieť
                      chvením obrazu.
                    </span>
                  )}
                </div>
              </div>

              <p className="text-[11px] font-mono text-on-surface-variant/80 border-t border-outline-variant/15 pt-3">
                {weather.seeing?.sourceDisclaimer}
              </p>
            </div>

            {/* Transparency Panel */}
            <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="telemetry-label text-electric">Priehľadnosť atmosféry</span>
                  <span className="font-mono text-xs text-primary tabular-nums">
                    Dohľadnosť {weather.visibility}
                  </span>
                </div>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  {weather.transparency?.ratingSk ?? 'Dobrá priehľadnosť'}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {weather.transparency?.descriptionSk}
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-1">
                    <span className="text-[11px] font-mono text-on-surface-variant uppercase">
                      Meteorologická viditeľnosť
                    </span>
                    <span className="font-mono text-xl font-semibold text-on-surface tabular-nums">
                      {weather.visibility}
                    </span>
                    <span className="text-[10px] text-on-surface-variant font-mono">
                      Merané Open-Meteo
                    </span>
                  </div>

                  <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-1">
                    <span className="text-[11px] font-mono text-on-surface-variant uppercase">
                      Vplyv na hlboký vesmír
                    </span>
                    <span className="font-mono text-xl font-semibold text-primary tabular-nums">
                      {weather.raw && weather.raw.visibilityKm >= 20 ? 'Vysoký kontrast' : 'Mierny zákal'}
                    </span>
                    <span className="text-[10px] text-on-surface-variant font-mono">
                      Galaxie M31, M81, M82
                    </span>
                  </div>
                </div>

                <div className="bg-surface-container-low rounded-lg p-4 text-xs font-mono text-on-surface-variant flex flex-col gap-1.5">
                  <span className="text-on-surface font-semibold">Vplyv extinkcie na dvore v Arnutovciach:</span>
                  <span>
                    Južný obzor k Slovenskému raju má najčistejší priehľad vďaka lesnému masívu;
                    východný sektor ovplyvňuje mierny vlhkostný opar z údolia Hornádu.
                  </span>
                </div>
              </div>

              <p className="text-[11px] font-mono text-on-surface-variant/80 border-t border-outline-variant/15 pt-3">
                {weather.transparency?.sourceDisclaimer}
              </p>
            </div>
          </div>
        )}

        {/* TAB 4: AUTOMATICKÝ PLÁN POZOROVACIEHO VEČERA */}
        {activeTab === 'plan' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="telemetry-label text-primary">
                  4 · Automatický generátor večerného plánu
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Časový harmonogram pozorovania pre Bresser 130/650 EQ3
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Prispôsobený reálnemu času západu Slnka ({eveningPlan.sunsetFormatted}) a
                  astronomickému súmraku ({eveningPlan.astronomicalDuskFormatted}) na dnešnú noc.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyPlan}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-label-md uppercase transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[17px]">
                    {copiedPlan ? 'done' : 'content_copy'}
                  </span>
                  <span>{copiedPlan ? 'Skopírované!' : 'Kopírovať plán'}</span>
                </button>
              </div>
            </div>

            {/* Plan Configuration Strip */}
            <div className="bg-surface-container rounded-xl p-4 border border-outline-variant/20 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-on-surface-variant uppercase">Lokalita:</span>
                {OBSERVING_SITES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setPlanSiteId(s.id)}
                    className={`px-3 py-1.5 rounded-lg uppercase transition-colors cursor-pointer ${
                      planSiteId === s.id
                        ? 'bg-primary text-on-primary font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {s.name.split(' (')[0]}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-on-surface-variant uppercase">Zameranie večera:</span>
                {(
                  [
                    { id: 'all', label: 'Univerzálny' },
                    { id: 'family_beginners', label: 'Rodiny a deti' },
                    { id: 'deep_sky', label: 'Hlboký vesmír' },
                    { id: 'planets_moon', label: 'Planéty & Mesiac' },
                    { id: 'astrophotography', label: 'Astrofoto' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPlanTheme(t.id)}
                    className={`px-3 py-1.5 rounded-lg uppercase transition-colors cursor-pointer ${
                      planTheme === t.id
                        ? 'bg-electric text-on-primary font-semibold'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Timeline Steps */}
            <div className="flex flex-col gap-4">
              {eveningPlan.steps.map((step) => (
                <div
                  key={step.id}
                  className="bg-surface-container rounded-xl p-5 border border-outline-variant/20 flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-10 h-10 rounded-lg bg-surface-container-low text-primary flex items-center justify-center shrink-0 border border-outline-variant/20">
                      <span className="material-symbols-outlined text-[20px]">{step.icon}</span>
                    </div>

                    <div className="flex flex-col gap-2 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <span className="telemetry-label text-electric font-semibold">
                          {step.timeWindowFormatted}
                        </span>
                        <h4 className="font-title-lg text-title-lg text-on-surface">
                          {step.titleSk}
                        </h4>
                      </div>

                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {step.summarySk}
                      </p>

                      <div className="bg-surface-container-low rounded-lg p-3 text-xs font-mono text-on-surface flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-[17px] shrink-0 mt-0.5">
                          build
                        </span>
                        <span>{step.equipmentActionSk}</span>
                      </div>

                      {step.targets.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <span className="text-[11px] font-mono text-on-surface-variant uppercase">
                            Ciele:
                          </span>
                          {step.targets.map((tg) => (
                            <button
                              key={tg.id}
                              type="button"
                              onClick={() =>
                                onNavigate('encyklopedia', { encyclopediaArticleId: tg.id })
                              }
                              className="px-2.5 py-1 rounded-md bg-surface-container-lowest text-primary hover:bg-primary hover:text-on-primary text-xs font-mono transition-colors cursor-pointer border border-outline-variant/20"
                            >
                              {tg.nameSk} ({tg.altitudeDeg}° {tg.compassSk})
                            </button>
                          ))}
                        </div>
                      )}

                      {step.cautionNoteSk && (
                        <span className="text-[11px] font-mono text-tertiary">
                          Upozornenie: {step.cautionNoteSk}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: UPOZORNENIA NA ASTRONOMICKÉ ÚKAZY */}
        {activeTab === 'alerts' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="telemetry-label text-primary">
                  5 · Upozornenia na astronomické úkazy
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Aktuálne a blížiace sa nebeské udalosti
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Prehľad meteorických rojov, lunárnych fáz, konjunkcií a opozícií viditeľných z
                  Arnutoviec.
                </p>
              </div>
              <span className="text-xs font-mono text-on-surface-variant">
                Sezóna 2026/2027 · Spiš
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {alerts.map((al) => {
                const urgencyBadge =
                  al.urgency === 'high'
                    ? 'text-primary'
                    : al.urgency === 'medium'
                    ? 'text-electric'
                    : 'text-on-surface-variant';

                return (
                  <article
                    key={al.id}
                    className="bg-surface-container rounded-xl p-5 border border-outline-variant/20 flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col">
                          <span className="telemetry-label text-electric">{al.badgeSk}</span>
                          <h4 className="font-headline-sm text-headline-sm text-on-surface">
                            {al.titleSk}
                          </h4>
                        </div>
                        <span className={`font-mono text-xs uppercase font-bold shrink-0 ${urgencyBadge}`}>
                          {al.windowFormatted}
                        </span>
                      </div>

                      <p className="text-xs text-on-surface-variant leading-relaxed">
                        {al.descriptionSk}
                      </p>

                      <div className="bg-surface-container-low rounded-lg p-3 text-xs font-mono text-on-surface flex flex-col gap-1">
                        <span className="text-primary font-semibold">Odporúčanie:</span>
                        <span>{al.viewingTipSk}</span>
                        <span className="text-on-surface-variant text-[11px] pt-1">
                          Vybavenie: {al.recommendedEquipmentSk}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 6: POROVNANIE TROCH LOKALÍT V ARNUTOVOCIACH */}
        {activeTab === 'sites' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="telemetry-label text-primary">
                  6 · Porovnanie troch pozorovacích lokalít
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Kde v Arnutovciach rozložiť ďalekohľad
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Všetky tri lokality využívajú spoločnú meteorologickú predpoveď pre Arnutovce,
                  líšia sa však svetelným tieňom, nadmorskou výškou a infraštruktúrou.
                </p>
              </div>
              <span className="text-xs font-mono text-electric">
                Spoločná predpoveď Open-Meteo pre obec
              </span>
            </div>

            {/* Comparison Table */}
            <div className="overflow-x-auto bg-surface-container rounded-xl border border-outline-variant/20">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant/25 text-on-surface-variant bg-surface-container-low">
                    <th className="p-4 uppercase">Parameter</th>
                    <th className="p-4 text-primary font-semibold">Lúka pred domom</th>
                    <th className="p-4 text-electric font-semibold">Vyšný kraj</th>
                    <th className="p-4 text-celestial-gold font-semibold">Dolný kraj</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/15 text-on-surface">
                  <tr>
                    <td className="p-4 text-on-surface-variant uppercase">Nadmorská výška</td>
                    <td className="p-4 tabular-nums">515 m n. m.</td>
                    <td className="p-4 tabular-nums">535 m n. m. (+20 m)</td>
                    <td className="p-4 tabular-nums">522 m n. m. (+7 m)</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-on-surface-variant uppercase">Bortle & SQM</td>
                    <td className="p-4">Bortle 4 · 20.75 mag/arcsec²</td>
                    <td className="p-4">Bortle 4 · 20.95 mag/arcsec²</td>
                    <td className="p-4">Bortle 4 · 21.15 mag/arcsec² (najtmavší)</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-on-surface-variant uppercase">Južný obzor</td>
                    <td className="p-4">Dobrá viditeľnosť k lesom raja</td>
                    <td className="p-4">360° otvorená klenba bez prekážok</td>
                    <td className="p-4">Tmavý južný sektor bez lámp</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-on-surface-variant uppercase">Napájanie 230 V</td>
                    <td className="p-4 text-primary font-semibold">Dostupné z domu (kamera, čaj)</td>
                    <td className="p-4 text-tertiary">Bez prívodu (iba batérie/powerbanka)</td>
                    <td className="p-4 text-tertiary">Bez prívodu (pešia dostupnosť)</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-on-surface-variant uppercase">Expozícia vetru</td>
                    <td className="p-4">Chránené závetrie budov</td>
                    <td className="p-4">Mierne exponovaný otvorený kopec</td>
                    <td className="p-4">Pokojné údolie mimo obce</td>
                  </tr>
                  <tr>
                    <td className="p-4 text-on-surface-variant uppercase">Ideálne použitie</td>
                    <td className="p-4">Verejné večery, kamera ToupSky, rodiny</td>
                    <td className="p-4">Meteorické roje (Perzeidy), širokouhlé foto</td>
                    <td className="p-4">Mliečna dráha, slabé hmloviny M42/M31</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="bg-surface-container-low rounded-xl p-4 text-xs font-mono text-on-surface-variant flex items-start gap-2 border border-outline-variant/15">
              <span className="material-symbols-outlined text-electric text-[18px] shrink-0 mt-0.5">
                info
              </span>
              <span>
                <strong>Transparentné zverejnenie:</strong> Pre jednotlivé miesta v Arnutovciach
                neexistujú samostatné automatické meteorologické stanice. Všetky tri lokality
                zdieľajú spoločnú predpoveď počasia Open-Meteo. Rozdiely spočívajú v orientácii
                voči svetelným zdrojom a zázemí.
              </span>
            </div>
          </div>
        )}

        {/* TAB 7: SVETELNÉ ZNEČISTENIE A BORTLE 4 */}
        {activeTab === 'bortle' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="telemetry-label text-primary">
                  7 · Svetelné znečistenie a Bortleho stupnica
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Analýza kvality oblohy v Arnutovciach
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Prečo patria Arnutovce do triedy Bortle 4 a ako vplývajú okolité mestá na nočnú
                  oblohu.
                </p>
              </div>
              <span className="text-xs font-mono text-on-surface-variant">
                Zdroj: VIIRS 2024 / Lorenz et al.
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-3">
                <span className="telemetry-label text-electric">Trieda Bortle 4</span>
                <h4 className="font-title-lg text-title-lg text-on-surface">Vidiecka obloha</h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Jas jasu nočnej oblohy sa pohybuje v rozmedzí 20.40 – 21.20 mag/arcsec². Mliečna
                  dráha vykazuje bohatú štruktúru s temnými prachovými trhlinami v Labuti a
                  Orionidách.
                </p>
                <div className="pt-2 border-t border-outline-variant/15 text-[11px] font-mono text-primary">
                  Limitná magnitúda voľným okom: 6.2 – 6.4 mag
                </div>
              </div>

              <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-3">
                <span className="telemetry-label text-tertiary">Svetelné kupoly</span>
                <h4 className="font-title-lg text-title-lg text-on-surface">Okolitý horizont</h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Východný horizont do výšky ~15° nesie slabú kupolu Spišskej Novej Vsi (~8 km).
                  Severozápadný smer zachytáva vzdialený rozptyl Popradu (~20 km). Zenit a juh sú
                  tmavé.
                </p>
                <div className="pt-2 border-t border-outline-variant/15 text-[11px] font-mono text-tertiary">
                  Najlepšie pozorovacie okno: nad 25° výšky
                </div>
              </div>

              <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-3">
                <span className="telemetry-label text-primary">Ochranný štít</span>
                <h4 className="font-title-lg text-title-lg text-on-surface">Slovenský raj</h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Zalesnený masív Národného parku Slovenský raj na juhu blokuje mestské svetlá z
                  Gemera. Južný obzor v Arnutovciach je preto mimoriadne tmavý a priaznivý pre
                  hmlovinu M42 a letného Strelca.
                </p>
                <div className="pt-2 border-t border-outline-variant/15 text-[11px] font-mono text-primary">
                  Prirodzené tienenie južného obzoru
                </div>
              </div>
            </div>

            <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/15 text-xs font-mono text-on-surface-variant flex flex-col gap-2">
              <strong className="text-on-surface">Dátová metodika a neistoty:</strong>
              <p>
                Klasifikácia Bortle 4 vychádza z družicového snímania nočnej radiometrie VIIRS/DNB a
                overených vizuálnych limitných hviezd. V zime pri súvislej snehovej pokrývke na Spiši
                dochádza k odrazu svetla snehom a jas oblohy môže dočasne stúpnuť o 0.2–0.3 mag/arcsec²
                (Bortle 4.5).
              </p>
            </div>
          </div>
        )}

        {/* TAB 8: HISTÓRIA KVALITY OBLOHY */}
        {activeTab === 'history' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="flex flex-col gap-1">
                <span className="telemetry-label text-primary">
                  8 · Historické záznamy kvality oblohy
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Trendy oblačnosti a skóre pozorovania
                </h3>
                <p className="text-xs text-on-surface-variant">
                  Zaznamenané pozorovacie relácie z denníka observatória a lokálne ukladané merania
                  vo vašom prehliadači (localStorage).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleRecordSession}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-on-primary text-xs font-label-md uppercase transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">add_circle</span>
                  <span>Zaznamenať reláciu</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportHistory}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface text-xs font-label-md uppercase transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">download</span>
                  <span>Exportovať (JSON)</span>
                </button>
              </div>
            </div>

            {recordedNotice && (
              <div
                role="status"
                className="bg-primary/10 border border-primary/40 rounded-xl p-3 text-xs font-mono text-primary"
              >
                {recordedNotice}
              </div>
            )}

            {/* SVG Historical Chart */}
            <HistoryQualityChart points={historyPoints} />

            {/* History Table */}
            <div className="overflow-x-auto bg-surface-container rounded-xl border border-outline-variant/20">
              <table className="w-full text-left text-xs font-mono border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant/25 text-on-surface-variant bg-surface-container-low">
                    <th className="p-3.5 uppercase">Dátum</th>
                    <th className="p-3.5 uppercase">Lokalita</th>
                    <th className="p-3.5 uppercase">Skóre</th>
                    <th className="p-3.5 uppercase">Oblačnosť</th>
                    <th className="p-3.5 uppercase">Seeing (Pickering)</th>
                    <th className="p-3.5 uppercase">Pozorované ciele</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/15 text-on-surface">
                  {historyPoints.map((pt) => (
                    <tr key={pt.id}>
                      <td className="p-3.5 font-semibold tabular-nums">{pt.dateLabel}</td>
                      <td className="p-3.5 text-on-surface-variant">{pt.siteName}</td>
                      <td className="p-3.5">
                        <span className="font-bold text-primary tabular-nums">
                          {pt.overallScore}/100
                        </span>
                      </td>
                      <td className="p-3.5 tabular-nums text-electric">{pt.cloudsPct} %</td>
                      <td className="p-3.5 tabular-nums">{pt.pickeringSeeing}/10</td>
                      <td className="p-3.5 text-on-surface-variant">
                        {pt.observedTargets.join(', ')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] font-mono text-on-surface-variant/80">
              Upozornenie: Táto aplikácia v aktuálnej etape neukladá záznamy na vzdialený cloudový
              server. História je viazaná na lokálne úložisko prehliadača (localStorage) a dáta z
              denníka observatória.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function HistoryQualityChart({ points }: { points: SkyHistoryPoint[] }) {
  const width = 760;
  const height = 180;
  const padL = 36;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const reversed = useMemo(() => [...points].reverse(), [points]);
  if (reversed.length === 0) return null;

  const getX = (idx: number) =>
    reversed.length <= 1 ? padL : padL + (idx / (reversed.length - 1)) * plotW;
  const getY = (score: number) =>
    padT + plotH - (Math.max(0, Math.min(100, score)) / 100) * plotH;

  const scorePath = reversed
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.overallScore).toFixed(1)}`)
    .join(' ');

  const cloudsPath = reversed
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(100 - p.cloudsPct).toFixed(1)}`)
    .join(' ');

  return (
    <div className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/20">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2 font-mono">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-primary">
            <span className="w-2.5 h-0.5 bg-primary inline-block" />
            Celkové skóre noci (0–100)
          </span>
          <span className="inline-flex items-center gap-1.5 text-electric">
            <span className="w-2.5 h-0.5 bg-electric inline-block" />
            Jasnosť oblohy (100 - oblačnosť %)
          </span>
        </div>
        <span className="text-on-surface-variant">{reversed.length} zaznamenaných relácií</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label="Graf histórie kvality oblohy"
      >
        {[0, 50, 100].map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="#242a39" strokeDasharray="3 3" />
              <text x={padL - 6} y={y + 3} textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                {tick}
              </text>
            </g>
          );
        })}

        <path d={cloudsPath} fill="none" stroke="#38bdf8" strokeWidth="1.8" strokeDasharray="4 3" />
        <path d={scorePath} fill="none" stroke="#ffd165" strokeWidth="2.4" />

        {reversed.map((p, i) => {
          const x = getX(i);
          const y = getY(p.overallScore);
          return (
            <g key={p.id}>
              <circle cx={x} cy={y} r="3.5" fill="#ffd165" stroke="#080e1c" strokeWidth="1.5" />
              <text x={x} y={height - 8} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="monospace">
                {p.dateLabel.slice(0, 5)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
