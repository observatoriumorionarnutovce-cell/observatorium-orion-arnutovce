import { useMemo, useState } from 'react';
import { WeatherState } from '../../data/observatoryData';
import {
  BORTLE_SCALE_LEGEND,
  LIGHT_POLLUTION_ZONES,
  OBSERVING_SITES,
} from '../../data/observingData';
import { LightPollutionZone, ObservingSite } from '../../types/observing';
import { computeAstronomicalSnapshot } from '../../utils/astronomy';
import { computeObservingScores } from '../../utils/observingScore';

interface LightPollutionMapSectionProps {
  onSelectSiteForPlanner?: (site: ObservingSite) => void;
}

type ZoneTierFilter = 'all' | 'dark-rural' | 'suburban';

export function LightPollutionMapSection({
  onSelectSiteForPlanner,
}: LightPollutionMapSectionProps) {
  const [tierFilter, setTierFilter] = useState<ZoneTierFilter>('all');
  const [selectedZone, setSelectedZone] = useState<LightPollutionZone>(
    LIGHT_POLLUTION_ZONES[2]
  );

  const visibleZones = useMemo(
    () =>
      LIGHT_POLLUTION_ZONES.filter((z) => {
        if (tierFilter === 'dark-rural') return z.tier === 'dark' || z.tier === 'rural';
        if (tierFilter === 'suburban') return z.tier === 'suburban';
        return true;
      }),
    [tierFilter]
  );

  const matchingSite = OBSERVING_SITES.find((s) =>
    selectedZone.id === 'zone-luka-pred-domom'
      ? s.id === 'site-luka-pred-domom'
      : selectedZone.id === 'zone-dolny-kraj'
      ? s.id === 'site-dolny-kraj'
      : selectedZone.id === 'zone-vysny-kraj'
      ? s.id === 'site-vysny-kraj'
      : false
  );

  return (
    <section
      id="svetelne-znecistenie"
      aria-labelledby="heading-light-pollution"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-3 max-w-3xl">
          <span className="telemetry-label text-electric">
            04 · Svetelné znečistenie · Ilustračný regionálny model
          </span>
          <h2 id="heading-light-pollution" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
            Mapa svetelného znečistenia v Arnutovciach
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
            Schematické znázornenie kvality nočnej oblohy podľa Bortleovej stupnice v rôznych
            častiach Arnutoviec a vplyvu vzdialeného obzoru.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(
            [
              { id: 'all', label: 'Všetky zóny' },
              { id: 'dark-rural', label: 'Tmavá obloha (Bortle 3–4)' },
              { id: 'suburban', label: 'Svetelné kupoly (Bortle 5–6)' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTierFilter(f.id)}
              className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-primary ${
                tierFilter === f.id
                  ? 'bg-electric/20 text-electric border border-electric/45'
                  : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-transparent'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Interactive Spatial Bortle SVG Map */}
        <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-4 sm:p-5 border border-outline-variant/20 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-variant">
            <span>Kliknite na ľubovoľnú zónu na mape pre podrobné SQM parametre.</span>
            <span className="font-mono text-electric tabular-nums">48.94° – 49.05° N</span>
          </div>

          <svg
            viewBox="0 0 680 340"
            className="w-full h-auto rounded-lg bg-[#060913] select-none"
            role="img"
            aria-label="Schematická mapa svetelného znečistenia pre Arnutovce a ich obzor"
          >
            <defs>
              <radialGradient id="glow-city" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E6AC49" stopOpacity="0.45" />
                <stop offset="65%" stopColor="#c78f32" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#060913" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="glow-rural" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#49E6DA" stopOpacity="0.22" />
                <stop offset="70%" stopColor="#18243A" stopOpacity="0.10" />
                <stop offset="100%" stopColor="#060913" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Coordinate grid */}
            {[85, 170, 255].map((y) => (
              <line key={y} x1="20" y1={y} x2="660" y2={y} stroke="#18243A" strokeWidth="1" />
            ))}
            {[170, 340, 510].map((x) => (
              <line key={x} x1={x} y1="20" x2={x} y2="320" stroke="#18243A" strokeWidth="1" />
            ))}

            {/* Hornád River schematic trajectory */}
            <path
              d="M 40 165 Q 190 155, 340 190 T 640 215"
              fill="none"
              stroke="#49E6DA"
              strokeOpacity="0.25"
              strokeWidth="2"
              strokeDasharray="4 4"
            />
            <text x="58" y="152" fill="#64748b" fontSize="10" fontFamily="monospace">
              údolie Hornádu
            </text>

            {/* Topography / Slovenský raj south arc */}
            <path
              d="M 120 315 Q 290 230, 480 315"
              fill="none"
              stroke="#475569"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <text x="240" y="308" fill="#94a3b8" fontSize="10">
              Masív Slovenského raja (tienenie miest)
            </text>

            {/* Zone light halos & interactive nodes */}
            {LIGHT_POLLUTION_ZONES.map((zone) => {
              const isVisible = visibleZones.some((vz) => vz.id === zone.id);
              const isSelected = selectedZone.id === zone.id;
              return (
                <g
                  key={zone.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`${zone.name} – Bortle ${zone.bortle}`}
                  onClick={() => setSelectedZone(zone)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedZone(zone);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
                  opacity={isVisible ? 1 : 0.25}
                >
                  <circle
                    cx={zone.svgX}
                    cy={zone.svgY}
                    r={zone.radius}
                    fill={zone.tier === 'suburban' ? 'url(#glow-city)' : 'url(#glow-rural)'}
                  />
                  {isSelected && (
                    <circle
                      cx={zone.svgX}
                      cy={zone.svgY}
                      r={16}
                      fill="none"
                      stroke="#49E6DA"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={zone.svgX}
                    cy={zone.svgY}
                    r={isSelected ? 7 : 5.5}
                    fill={
                      zone.tier === 'suburban'
                        ? '#E6AC49'
                        : zone.tier === 'dark'
                        ? '#49E6DA'
                        : '#4969E6'
                    }
                    stroke="#060913"
                    strokeWidth="1.5"
                  />
                  <text
                    x={zone.svgX}
                    y={zone.svgY - 12}
                    textAnchor="middle"
                    fill={isSelected ? '#f8fafc' : '#cbd5e1'}
                    fontSize="10.5"
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {zone.id === 'zone-luka-pred-domom'
                      ? 'Lúka pred domom'
                      : zone.id === 'zone-vysny-kraj'
                      ? 'Vyšný kraj Arnutoviec'
                      : zone.id === 'zone-dolny-kraj'
                      ? 'Dolný kraj Arnutoviec'
                      : zone.id === 'zone-vychod'
                      ? 'Východný obzor'
                      : 'SZ obzor'}
                  </text>
                </g>
              );
            })}

            {/* Compass rose */}
            <g transform="translate(632, 46)">
              <circle cx="0" cy="0" r="16" fill="#0e1321" stroke="#334155" />
              <text x="0" y="-5" textAnchor="middle" fill="#ffd165" fontSize="9" fontWeight="700">
                S
              </text>
              <text x="0" y="11" textAnchor="middle" fill="#94a3b8" fontSize="8">
                J
              </text>
            </g>
          </svg>
        </div>

        {/* Selected Zone Details + Prototype Transparency Disclosure */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-5 flex-1 justify-between">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2 telemetry-label">
                <span className="text-electric">{selectedZone.qualityLabel}</span>
                <span className="text-primary telemetry-value">
                  Trieda Bortle {selectedZone.bortle}
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface astro-heading-shadow">
                {selectedZone.name}
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
                {selectedZone.description}
              </p>

              <div className="grid grid-cols-2 gap-3 bg-surface-container-lowest border border-outline-variant/20 rounded-lg p-4">
                <div>
                  <span className="telemetry-label text-on-surface-variant block">
                    Orientačný jas (SQM)
                  </span>
                  <span className="text-lg font-semibold text-on-surface telemetry-value block mt-1">
                    {selectedZone.sqm}
                  </span>
                </div>
                <div>
                  <span className="telemetry-label text-on-surface-variant block">
                    Limitná magnitúda
                  </span>
                  <span className="text-lg font-semibold text-primary telemetry-value block mt-1">
                    {selectedZone.limitingMag}
                  </span>
                </div>
              </div>

              <p className="font-body-md text-body-md text-on-surface astro-prose">
                <strong className="text-primary">Odporúčanie:</strong> {selectedZone.recommendation}
              </p>
            </div>

            {matchingSite && onSelectSiteForPlanner && (
              <button
                type="button"
                onClick={() => onSelectSiteForPlanner(matchingSite)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">event_note</span>
                <span>Použiť lokalitu v plánovači</span>
              </button>
            )}
          </div>

          <div className="bg-surface-container-low rounded-xl p-5 border border-electric/25 text-xs text-on-surface-variant astro-prose">
            <strong className="text-electric telemetry-label block mb-2">
              Technická poznámka (Prototypové vs. externé dáta)
            </strong>
            Táto mapa zobrazuje ukážkový model kvality oblohy vychádzajúci zo skúseností priamo v
            Arnutovciach. Pre reálnu mapovú vrstvu svetelného znečistenia s presným rastrovaním po
            uliciach je pri produkčnom nasadení potrebné napojiť rastrovú službu družicových dát
            jasu nočnej oblohy (napr. VIIRS/radiance API) alebo vlastný lokálny SQM senzor.
          </div>
        </div>
      </div>

      {/* Bortle Legend Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {BORTLE_SCALE_LEGEND.map((item) => (
          <div
            key={item.range}
            className="bg-surface-container rounded-xl p-5 border border-outline-variant/15 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-title-md text-title-md text-on-surface telemetry-value">
                {item.range}
              </span>
              <span className="text-xs text-primary telemetry-value font-semibold">{item.sqm}</span>
            </div>
            <span className="telemetry-label text-electric">{item.title}</span>
            <p className="font-body-md text-body-md text-on-surface-variant text-xs astro-prose pt-1">
              {item.note}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

interface ObservingConditionsSectionProps {
  weather: WeatherState;
  onRefreshWeather: () => void;
}

export function ObservingConditionsSection({
  weather,
  onRefreshWeather,
}: ObservingConditionsSectionProps) {
  const [simulateOffline, setSimulateOffline] = useState(false);

  const astro = useMemo(() => computeAstronomicalSnapshot(new Date()), []);
  const moon = astro.moonPhase;

  const isUnavailable = simulateOffline || weather.isFallback;
  const isStaleMode = !isUnavailable && weather.isStale;

  const scoreReport = useMemo(
    () =>
      computeObservingScores({
        weatherRaw: isUnavailable ? undefined : weather.raw,
        astroSnapshot: astro,
        site: OBSERVING_SITES[0],
      }),
    [isUnavailable, weather.raw, astro]
  );

  return (
    <section
      id="podmienky"
      aria-labelledby="heading-conditions"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-3 max-w-3xl">
          <span className="telemetry-label text-primary">
            05 · Pozorovacie podmienky, efemeridy a skóre
          </span>
          <h2 id="heading-conditions" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
            Meteorologické a astronomické podmienky (Arnutovce)
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
            Živá predpoveď Open-Meteo pre Arnutovce (48,99° N, 20,53° E), vypočítané efemeridy
            Slnka a Mesiaca a hodnotenie podmienok pre štyri astronomické disciplíny.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSimulateOffline((prev) => !prev)}
            className="px-3.5 py-2.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {simulateOffline ? 'Zobraziť živé dáta' : 'Testovať výpadok API'}
          </button>

          <button
            type="button"
            onClick={() => {
              setSimulateOffline(false);
              onRefreshWeather();
            }}
            disabled={weather.loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <span
              className={`material-symbols-outlined text-lg ${
                weather.loading ? 'animate-spin' : ''
              }`}
            >
              refresh
            </span>
            <span>{weather.loading ? 'Načítavam merania…' : 'Obnoviť merania'}</span>
          </button>
        </div>
      </div>

      {/* Stale Data Warning */}
      {isStaleMode && (
        <div
          role="status"
          className="bg-tertiary/10 border border-tertiary/40 rounded-xl p-4 flex items-start gap-3"
        >
          <span className="material-symbols-outlined text-tertiary mt-0.5 shrink-0">schedule</span>
          <div className="flex flex-col gap-1 text-sm">
            <strong className="text-tertiary font-semibold">
              Zobrazené zastarané meteorologické údaje z {weather.lastUpdated}
            </strong>
            <p className="text-on-surface-variant">
              {weather.error ||
                'Posledná obnova z Open-Meteo zlyhala — zachovávame naposledy potvrdené meranie.'}
            </p>
          </div>
        </div>
      )}

      {/* Offline / Unavailable Warning State */}
      {isUnavailable && (
        <div
          role="alert"
          className="bg-error-container/30 border border-error/40 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <span className="material-symbols-outlined text-error mt-0.5">cloud_off</span>
            <div className="flex flex-col gap-1">
              <strong className="font-title-md text-title-md text-on-surface">
                {simulateOffline
                  ? 'Simulovaný výpadok externých meteorologických dát'
                  : 'Živé meteorologické údaje nie sú dostupné'}
              </strong>
              <p className="font-body-md text-body-md text-on-surface-variant">
                {!simulateOffline && weather.error
                  ? `${weather.error} `
                  : 'Externá služba Open-Meteo nie je momentálne potvrdená alebo má výpadok. '}
                Systém nezobrazuje odhady ako živé meranie – pred pozorovaním použite „Obnoviť merania“.
              </p>
            </div>
          </div>
          {simulateOffline && (
            <button
              type="button"
              onClick={() => setSimulateOffline(false)}
              className="px-4 py-2 rounded-lg bg-surface-container-high text-on-surface font-label-md text-label-md shrink-0 cursor-pointer"
            >
              Obnoviť zobrazenie
            </button>
          )}
        </div>
      )}

      {/* Loading skeleton state when fetching */}
      {weather.loading ? (
        <div
          aria-live="polite"
          className="bg-surface-container rounded-xl p-8 border border-outline-variant/20 flex items-center justify-center gap-3 text-on-surface-variant"
        >
          <span className="material-symbols-outlined animate-spin text-electric">sync</span>
          <span className="font-body-lg text-body-lg">
            Načítavam aktuálne meteorologické údaje pre Arnutovce...
          </span>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            {/* Live Meteorological Readout */}
            <div className="lg:col-span-7 bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant/15">
                <div className="flex flex-col gap-1.5">
                  <span
                    className={`telemetry-label ${
                      isUnavailable ? 'text-error' : isStaleMode ? 'text-tertiary' : 'text-electric'
                    }`}
                  >
                    {isUnavailable
                      ? 'Zdroj nedostupný · Merania skryté'
                      : isStaleMode
                      ? `Zastarané dáta · Open-Meteo (${weather.lastUpdated ?? '—'})`
                      : `Reálne dáta · Open-Meteo (${weather.lastUpdated ?? 'live'})`}
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface astro-heading-shadow">
                    Atmosférické podmienky a rosný bod
                  </h3>
                </div>
                <span
                  className={`telemetry-label ${
                    isUnavailable
                      ? 'text-error'
                      : isStaleMode
                      ? 'text-tertiary'
                      : weather.isGood
                      ? 'text-primary'
                      : 'text-on-surface-variant'
                  }`}
                >
                  {isUnavailable ? 'Meranie nedostupné' : weather.statusLabel}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Oblačnosť', value: isUnavailable ? '—' : weather.clouds, accent: true },
                  { label: 'Teplota', value: isUnavailable ? '—' : weather.temperature },
                  { label: 'Rosný bod', value: isUnavailable ? '—' : weather.dewPoint },
                  { label: 'Vlhkosť', value: isUnavailable ? '—' : weather.humidity },
                  {
                    label: 'Zrážky',
                    value: isUnavailable
                      ? '—'
                      : `${weather.precipitationProb} · ${weather.precipitationMm}`,
                  },
                  {
                    label: 'Vietor',
                    value: isUnavailable ? '—' : `${weather.wind} ${weather.windDirection}`,
                  },
                  { label: 'Tlak', value: isUnavailable ? '—' : weather.pressure },
                  { label: 'Viditeľnosť', value: isUnavailable ? '—' : weather.visibility },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="bg-surface-container-lowest border border-outline-variant/20 rounded-lg p-3.5"
                  >
                    <span className="telemetry-label text-on-surface-variant block">{m.label}</span>
                    <span
                      className={`text-base font-semibold telemetry-value mt-1.5 block ${
                        m.accent ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>

              {/* Seeing and Transparency model metrics */}
              {weather.seeing && weather.transparency && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div className="bg-surface-container-lowest border border-electric/30 rounded-lg p-3 flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="telemetry-label text-electric">Model Seeing (Pickering)</span>
                      <span className="text-sm font-semibold text-on-surface">
                        {weather.seeing.pickeringScale}/10 · {weather.seeing.ratingSk}
                      </span>
                    </div>
                    <span className="font-mono text-xs px-2 py-1 rounded bg-electric/15 text-electric">
                      {weather.seeing.fwhmArcsec.toFixed(1)}&quot; FWHM
                    </span>
                  </div>
                  <div className="bg-surface-container-lowest border border-primary/30 rounded-lg p-3 flex items-center justify-between gap-3">
                    <div className="flex flex-col">
                      <span className="telemetry-label text-primary">Priehľadnosť atmosféry</span>
                      <span className="text-sm font-semibold text-on-surface">
                        {weather.transparency.ratingSk}
                      </span>
                    </div>
                    <span className="font-mono text-xs px-2 py-1 rounded bg-primary/15 text-primary">
                      {weather.transparency.visibilityKm.toFixed(0)} km viditeľnosť
                    </span>
                  </div>
                </div>
              )}

              <p className="font-body-md text-body-md text-on-surface-variant text-xs border-t border-outline-variant/15 pt-4 astro-prose">
                {weather.sourceNote} Ak sa rozdiel teploty a rosného bodu (ΔT) zmenší pod 2 °C, na
                sekundárnom zrkadle sa začína tvoriť rosa.
              </p>
            </div>

            {/* Computed Solar/Lunar Ephemeris Card */}
            <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-6 border border-outline-variant/20 flex flex-col justify-between gap-5">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/15">
                  <span className="telemetry-label text-primary">
                    Efemeridy · Arnutovce (48,99° N, 20,53° E)
                  </span>
                  <span className="text-xs text-on-surface-variant telemetry-value">
                    Vek {moon.ageDaysFormatted} dňa
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 bg-surface-container-lowest border border-outline-variant/20 rounded-lg p-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-headline-sm text-headline-sm text-on-surface">
                      {moon.phaseNameSk}
                    </span>
                    <span className="text-xs font-mono text-on-surface-variant tabular-nums">
                      Výška {astro.moonPosition.altitudeDeg.toFixed(1)}° · Azimut{' '}
                      {Math.round(astro.moonPosition.azimuthDeg)}° {astro.moonPosition.compassSk}
                    </span>
                    <span className="text-xs font-mono text-on-surface-variant tabular-nums">
                      Východ {astro.moonEvents.moonriseFormatted} · Západ{' '}
                      {astro.moonEvents.moonsetFormatted}
                    </span>
                  </div>
                  <span className="text-3xl font-semibold text-primary telemetry-value shrink-0">
                    {moon.illuminationPct} %
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 bg-surface-container-lowest border border-outline-variant/20 rounded-lg p-4 text-xs font-mono">
                  <div>
                    <span className="text-on-surface-variant block">Východ / Západ Slnka</span>
                    <span className="text-on-surface font-semibold tabular-nums block mt-1">
                      {astro.sunEvents.sunriseFormatted} / {astro.sunEvents.sunsetFormatted}
                    </span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant block">Výška / Azimut Slnka</span>
                    <span className="text-on-surface font-semibold tabular-nums block mt-1">
                      {astro.sunPosition.altitudeDeg.toFixed(1)}° ·{' '}
                      {Math.round(astro.sunPosition.azimuthDeg)}° {astro.sunPosition.compassSk}
                    </span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant block">Astronomický súmrak</span>
                    <span className="text-electric font-semibold tabular-nums block mt-1">
                      {astro.sunEvents.astronomicalDuskFormatted} –{' '}
                      {astro.sunEvents.astronomicalDawnFormatted}
                    </span>
                  </div>
                  <div>
                    <span className="text-on-surface-variant block">Dĺžka astronomickej noci</span>
                    <span className="text-primary font-semibold tabular-nums block mt-1">
                      {astro.sunEvents.astronomicalNightFormatted}
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-on-surface-variant astro-prose border-t border-outline-variant/15 pt-3.5">
                Solárne a lunárne efemeridy sú počítané priamo pre polohu Arnutoviec (48,99° N,
                20,53° E) vrátane topocentrickej korekcie paralaxy Mesiaca a definície astronomickej
                tmy (-18°).
              </p>
            </div>
          </div>

          {/* Observing Score Overview Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {scoreReport.orderedScores.map((item) => (
              <div
                key={item.id}
                className="bg-surface-container rounded-xl p-4 border border-outline-variant/20 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-title-md text-title-md text-on-surface">
                    {item.titleSk}
                  </span>
                  <span className="font-mono text-lg font-bold text-primary tabular-nums">
                    {item.score !== null ? `${item.score}/100` : '—'}
                  </span>
                </div>
                <span className="telemetry-label text-electric">{item.ratingSk}</span>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {item.summarySk}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

interface ObservingSitesMapSectionProps {
  onSelectSiteForPlanner: (site: ObservingSite) => void;
}

export function ObservingSitesMapSection({
  onSelectSiteForPlanner,
}: ObservingSitesMapSectionProps) {
  const [selectedSite, setSelectedSite] = useState<ObservingSite>(OBSERVING_SITES[0]);
  const [siteFilter, setSiteFilter] = useState<'all' | 'astrofoto' | 'power'>('all');

  const filteredSites = useMemo(
    () =>
      OBSERVING_SITES.filter((site) => {
        if (siteFilter === 'astrofoto') return site.suitabilityScore === 5;
        if (siteFilter === 'power') return site.accessNote.includes('230 V');
        return true;
      }),
    [siteFilter]
  );

  return (
    <section
      id="lokality"
      aria-labelledby="heading-sites"
      className="scroll-mt-32 flex flex-col gap-space-lg"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-3 max-w-3xl">
          <span className="telemetry-label text-primary">
            09 · Mapa astronomických lokalít
          </span>
          <h2 id="heading-sites" className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow">
            Pozorovacie miesta v Arnutovciach
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant astro-prose">
            Pozorovacie stanovištia priamo v obci Arnutovce s hodnotením vhodnosti, prístupom a
            možnosťou preniesť vybrané miesto do Plánovača pozorovania.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {(
            [
              { id: 'all', label: 'Všetky lokality' },
              { id: 'astrofoto', label: 'Najlepšie pre astrofoto (5/5)' },
              { id: 'power', label: 'So zázemím 230 V' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setSiteFilter(f.id)}
              className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                siteFilter === f.id
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Interactive Spatial Site Diagram */}
        <div className="lg:col-span-6 bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/20 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-xs text-on-surface-variant">
            <span>Schematická mapa pozorovacích miest · Arnutovce</span>
            <span className="font-mono text-primary">{filteredSites.length} miesta</span>
          </div>

          <svg
            viewBox="0 0 600 320"
            className="w-full h-auto rounded-lg bg-[#050811] select-none"
            role="img"
            aria-label="Schematická mapa astronomických lokalít v Arnutovciach"
          >
            {/* Terrain contour rings */}
            <ellipse
              cx="340"
              cy="200"
              rx="230"
              ry="120"
              fill="none"
              stroke="#1e293b"
              strokeDasharray="4 4"
            />
            <ellipse cx="340" cy="200" rx="150" ry="80" fill="none" stroke="#1e293b" />

            {/* Distance rings inside Arnutovce */}
            <circle
              cx="350"
              cy="170"
              r="110"
              fill="none"
              stroke="#49E6DA"
              strokeOpacity="0.22"
              strokeDasharray="3 4"
            />
            <text x="350" y="52" textAnchor="middle" fill="#8995AA" fontSize="9.5">
              intravilán a okraj obce Arnutovce
            </text>

            {/* Cardinal orientation labels */}
            <text x="485" y="215" fill="#8995AA" fontSize="10" fontFamily="monospace">
              východný obzor →
            </text>
            <text x="58" y="65" fill="#8995AA" fontSize="10" fontFamily="monospace">
              ← severozápadný okraj
            </text>

            {/* Site markers */}
            {filteredSites.map((site) => {
              const isSelected = selectedSite.id === site.id;
              return (
                <g
                  key={site.id}
                  role="button"
                  tabIndex={0}
                  aria-label={site.name}
                  onClick={() => setSelectedSite(site)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedSite(site);
                    }
                  }}
                  className="cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
                >
                  {isSelected && (
                    <circle
                      cx={site.svgX}
                      cy={site.svgY}
                      r="17"
                      fill="none"
                      stroke="#E6AC49"
                      strokeWidth="1.5"
                    />
                  )}
                  <circle
                    cx={site.svgX}
                    cy={site.svgY}
                    r={isSelected ? 8 : 6}
                    fill={site.suitabilityScore === 5 ? '#49E6DA' : '#E6AC49'}
                    stroke="#060913"
                    strokeWidth="2"
                  />
                  <text
                    x={site.svgX}
                    y={site.svgY + 21}
                    textAnchor="middle"
                    fill={isSelected ? '#F4F6FC' : '#8995AA'}
                    fontSize="10.5"
                    fontWeight={isSelected ? '700' : '500'}
                  >
                    {site.id === 'site-luka-pred-domom'
                      ? 'Lúka pred domom'
                      : site.id === 'site-vysny-kraj'
                      ? 'Vyšný kraj Arnutoviec'
                      : 'Dolný kraj Arnutoviec'}
                  </text>
                </g>
              );
            })}
          </svg>

          <p className="text-xs text-on-surface-variant astro-prose">
            Upozornenie: Interaktívny mapový podklad ciest a parciel vyžaduje napojenie na externú
            mapovú službu (napr. OpenStreetMap / Google Maps API). Súradnice slúžia orientačne.
          </p>
        </div>

        {/* Site Cards + Active Selection */}
        <div className="lg:col-span-6 flex flex-col gap-3.5">
          {filteredSites.map((site) => {
            const isSelected = selectedSite.id === site.id;
            return (
              <div
                key={site.id}
                onClick={() => setSelectedSite(site)}
                className={`rounded-xl p-5 border transition-colors cursor-pointer flex flex-col gap-3.5 ${
                  isSelected
                    ? 'bg-surface-container-high border-primary/50'
                    : 'bg-surface-container border-outline-variant/20 hover:border-outline-variant/45'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-outline-variant/15">
                  <div className="flex items-center gap-2 telemetry-label">
                    <span className="text-electric">{site.bortle}</span>
                    <span className="text-outline">·</span>
                    <span className="text-on-surface-variant telemetry-value">
                      {site.elevationM} m n. m.
                    </span>
                    <span className="text-outline">·</span>
                    <span className="text-on-surface-variant telemetry-value">
                      {site.coordinatesLabel}
                    </span>
                  </div>
                  <span className="text-xs text-primary telemetry-value font-semibold">
                    Vhodnosť {site.suitabilityScore}/5 · {site.suitabilityLabel}
                  </span>
                </div>

                <h3 className="font-headline-sm text-headline-sm text-on-surface astro-heading-shadow">
                  {site.name}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant text-sm astro-prose">
                  {site.description}
                </p>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-outline-variant/15 text-xs">
                  <span className="text-on-surface-variant">
                    <strong className="text-on-surface">Ideálne na:</strong> {site.bestFor}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectSiteForPlanner(site);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container telemetry-label transition-colors cursor-pointer shrink-0"
                  >
                    <span>Naplánovať tu pozorovanie</span>
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
