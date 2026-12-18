import { useMemo, useState } from 'react';
import {
  HourlyWeatherPoint,
  WeatherNumericSnapshot,
  WeatherState,
} from '../../data/observatoryData';
import { OBSERVING_SITES } from '../../data/observingData';
import {
  ARNUTOVCE_COORDS,
  computeAstronomicalSnapshot,
  formatTimeInZone,
} from '../../utils/astronomy';
import {
  computeObservingScores,
  FactorImpact,
  TargetObservingScore,
} from '../../utils/observingScore';

interface OrionSkyMonitorProps {
  weather: WeatherState;
  onRefreshWeather: () => void;
  id?: string;
}

type ForecastChartMode = 'clouds_precip' | 'temp_dew' | 'wind_pressure';

function parseForecastDate(timeIso: string): Date {
  // Open-Meteo returns local ISO like "2026-12-04T20:00" when timezone=Europe/Bratislava.
  // Append timezone-aware parsing safely: if string lacks Z/offset, treat components in Europe/Bratislava via fallback Date.
  const hasOffset = /Z$|[+-]\d{2}:\d{2}$/.test(timeIso);
  if (hasOffset) return new Date(timeIso);
  const [datePart, timePart = '00:00'] = timeIso.split('T');
  const [y, m, d] = datePart.split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  if ([y, m, d, hh, mm].some((n) => Number.isNaN(n))) return new Date();
  // Approximate UTC by checking Bratislava offset at UTC guess
  const utcGuess = Date.UTC(y, m - 1, d, hh, mm, 0);
  try {
    const shown = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Bratislava',
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(utcGuess));
    const [dStr, tStr] = shown.split(', ');
    const [sm, sd, sy] = dStr.split('/').map(Number);
    const [sh, smin] = tStr.split(':').map(Number);
    const actualMs = Date.UTC(sy, sm - 1, sd, sh === 24 ? 0 : sh, smin, 0);
    return new Date(utcGuess - (actualMs - utcGuess));
  } catch {
    return new Date(y, m - 1, d, hh, mm);
  }
}

function hourlyPointToRaw(pt: HourlyWeatherPoint): WeatherNumericSnapshot {
  return {
    tempC: pt.tempC,
    dewPointC: pt.dewPointC,
    cloudsPct: pt.cloudsPct,
    precipProbPct: pt.precipProbPct,
    precipMm: pt.precipMm,
    humidityPct: pt.humidityPct,
    windMs: pt.windMs,
    windDirDeg: pt.windDirDeg,
    pressureHpa: pt.pressureHpa,
    visibilityKm: pt.visibilityKm,
  };
}

function getScoreAccentClass(score: number | null): string {
  if (score === null) return 'text-on-surface-variant';
  if (score >= 82) return 'text-primary';
  if (score >= 65) return 'text-electric';
  if (score >= 45) return 'text-tertiary';
  return 'text-error';
}

function getScoreBarClass(score: number | null): string {
  if (score === null) return 'bg-surface-container-highest';
  if (score >= 82) return 'bg-primary';
  if (score >= 65) return 'bg-electric';
  if (score >= 45) return 'bg-tertiary';
  return 'bg-error';
}

function getImpactGlyph(impact: FactorImpact): { icon: string; colorClass: string } {
  if (impact === 'positive') return { icon: 'check_circle', colorClass: 'text-primary' };
  if (impact === 'negative') return { icon: 'warning', colorClass: 'text-error' };
  return { icon: 'remove', colorClass: 'text-electric' };
}

export function OrionSkyMonitor({
  weather,
  onRefreshWeather,
  id = 'orion-sky-monitor',
}: OrionSkyMonitorProps) {
  const [selectedSiteId, setSelectedSiteId] = useState<string>(OBSERVING_SITES[0].id);
  const [chartMode, setChartMode] = useState<ForecastChartMode>('clouds_precip');
  const [selectedHourIdx, setSelectedHourIdx] = useState<number | null>(null);

  const selectedSite = useMemo(
    () => OBSERVING_SITES.find((s) => s.id === selectedSiteId) ?? OBSERVING_SITES[0],
    [selectedSiteId]
  );

  const hasWeatherMeasurement = !weather.isFallback && Boolean(weather.raw);
  const hourly = weather.hourly ?? [];

  const activeHourPoint =
    selectedHourIdx !== null && hourly[selectedHourIdx] ? hourly[selectedHourIdx] : null;

  const evaluationDate = useMemo(
    () => (activeHourPoint ? parseForecastDate(activeHourPoint.timeIso) : new Date()),
    [activeHourPoint]
  );

  const astroSnapshot = useMemo(
    () =>
      computeAstronomicalSnapshot(
        evaluationDate,
        ARNUTOVCE_COORDS.latitude,
        ARNUTOVCE_COORDS.longitude,
        ARNUTOVCE_COORDS.timeZone
      ),
    [evaluationDate]
  );

  const activeWeatherRaw = useMemo(() => {
    if (!hasWeatherMeasurement) return undefined;
    if (activeHourPoint) return hourlyPointToRaw(activeHourPoint);
    return weather.raw;
  }, [hasWeatherMeasurement, activeHourPoint, weather.raw]);

  const scoreReport = useMemo(
    () =>
      computeObservingScores({
        weatherRaw: activeWeatherRaw,
        astroSnapshot,
        site: selectedSite,
        date: evaluationDate,
      }),
    [activeWeatherRaw, astroSnapshot, selectedSite, evaluationDate]
  );

  // Locate first upcoming nighttime hour in 48h forecast so daytime visitors can inspect tonight in 1 click
  const nextDarkHourIdx = useMemo(() => {
    if (hourly.length === 0) return null;
    for (let i = 0; i < Math.min(hourly.length, 28); i += 1) {
      const dt = parseForecastDate(hourly[i].timeIso);
      const snap = computeAstronomicalSnapshot(
        dt,
        ARNUTOVCE_COORDS.latitude,
        ARNUTOVCE_COORDS.longitude,
        ARNUTOVCE_COORDS.timeZone
      );
      if (snap.sunPosition.altitudeDeg <= -12) return i;
    }
    return null;
  }, [hourly]);

  const displayTemp = activeHourPoint
    ? `${activeHourPoint.tempC.toFixed(1)} °C`
    : hasWeatherMeasurement
    ? weather.temperature
    : '—';
  const displayDewPoint = activeHourPoint
    ? `${activeHourPoint.dewPointC.toFixed(1)} °C`
    : hasWeatherMeasurement
    ? weather.dewPoint
    : '—';
  const displayClouds = activeHourPoint
    ? `${activeHourPoint.cloudsPct} %`
    : hasWeatherMeasurement
    ? weather.clouds
    : '—';
  const displayPrecipProb = activeHourPoint
    ? `${activeHourPoint.precipProbPct} %`
    : hasWeatherMeasurement
    ? weather.precipitationProb
    : '—';
  const displayPrecipMm = activeHourPoint
    ? `${activeHourPoint.precipMm.toFixed(1)} mm`
    : hasWeatherMeasurement
    ? weather.precipitationMm
    : '—';
  const displayHumidity = activeHourPoint
    ? `${activeHourPoint.humidityPct} %`
    : hasWeatherMeasurement
    ? weather.humidity
    : '—';
  const displayWind = activeHourPoint
    ? `${activeHourPoint.windMs.toFixed(1)} m/s`
    : hasWeatherMeasurement
    ? weather.wind
    : '—';
  const displayWindDir = activeHourPoint
    ? `${activeHourPoint.windDirCompass} (${activeHourPoint.windDirDeg}°)`
    : hasWeatherMeasurement
    ? weather.windDirection
    : '—';
  const displayPressure = activeHourPoint
    ? `${activeHourPoint.pressureHpa} hPa`
    : hasWeatherMeasurement
    ? weather.pressure
    : '—';
  const displayVisibility = activeHourPoint
    ? `${activeHourPoint.visibilityKm.toFixed(1)} km`
    : hasWeatherMeasurement
    ? weather.visibility
    : '—';

  const dewRiskWarning =
    scoreReport.dewSpreadC !== null && scoreReport.dewSpreadC <= 2.0;

  return (
    <section
      id={id}
      aria-labelledby="sky-monitor-heading"
      className="w-full py-space-xl bg-surface-container-lowest border-y border-outline-variant/20 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-margin flex flex-col gap-space-lg">
        {/* Top Monitor Instrument Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md pb-5 border-b border-outline-variant/20">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 telemetry-label">
              <span className="text-primary">ORION SKY MONITOR</span>
              <span className="text-outline">/</span>
              <span className="text-electric telemetry-value">48.99° N · 20.53° E</span>
              <span className="text-outline">/</span>
              <span className="text-on-surface-variant">ARNUTOVCE · SPIŠ</span>
            </div>
            <h2
              id="sky-monitor-heading"
              className="font-headline-lg text-headline-lg text-on-surface astro-heading-shadow"
            >
              Astronomický monitor pozorovacích podmienok
            </h2>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-3xl">
              Živá meteorológia Open-Meteo (48-hodinová predpoveď), algoritmické slnečné a lunárne
              efemeridy pre Arnutovce a skóre pozorovania pre štyri astronomické disciplíny.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
            <div className="bg-surface-container border border-outline-variant/20 rounded-lg px-4 py-2.5 flex items-center gap-2.5">
              <span
                className={`material-symbols-outlined text-[19px] ${
                  weather.isFallback
                    ? 'text-error'
                    : weather.isStale
                    ? 'text-tertiary'
                    : 'text-electric'
                }`}
              >
                {weather.isFallback
                  ? 'cloud_off'
                  : weather.isStale
                  ? 'schedule'
                  : 'cloud_done'}
              </span>
              <div className="flex flex-col leading-tight">
                <span className="font-label-sm text-label-sm uppercase text-on-surface">
                  {weather.isFallback
                    ? 'Údaje nedostupné'
                    : weather.isStale
                    ? `Zastarané dáta · ${weather.lastUpdated ?? '—'}`
                    : `Open-Meteo · ${weather.lastUpdated ?? 'live'}`}
                </span>
                <span className="text-[11px] font-mono text-on-surface-variant">
                  Auto-obnova každých 12 h
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onRefreshWeather}
              disabled={weather.loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-title-md text-title-md transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <span
                className={`material-symbols-outlined text-[19px] ${
                  weather.loading ? 'animate-spin' : ''
                }`}
              >
                refresh
              </span>
              <span>{weather.loading ? 'Aktualizujem…' : 'Obnoviť dáta'}</span>
            </button>
          </div>
        </div>

        {/* Stale / Failure Disclosure Alerts */}
        {weather.isStale && (
          <div
            role="status"
            className="bg-tertiary/10 border border-tertiary/40 rounded-xl p-4 flex items-start gap-3"
          >
            <span className="material-symbols-outlined text-tertiary mt-0.5 shrink-0">
              warning
            </span>
            <div className="flex flex-col gap-1 text-sm">
              <strong className="text-tertiary font-semibold">
                Zobrazené zastarané meteorologické údaje (posledná aktualizácia {weather.lastUpdated})
              </strong>
              <p className="text-on-surface-variant">
                {weather.error ||
                  'Posledný pokus o aktualizáciu z Open-Meteo zlyhal. Zachovali sme naposledy potvrdené meranie a označili ho ako zastarané.'}
              </p>
            </div>
          </div>
        )}

        {weather.isFallback && (
          <div
            role="alert"
            className="bg-error-container/30 border border-error/45 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-error mt-0.5 shrink-0">
                cloud_off
              </span>
              <div className="flex flex-col gap-1 text-sm">
                <strong className="text-on-surface font-semibold">
                  Živé meteorologické údaje Open-Meteo nie sú momentálne dostupné
                </strong>
                <p className="text-on-surface-variant">
                  {weather.error ||
                    'Nepodarilo sa získať potvrdenú predpoveď počasia.'}{' '}
                  Systém nezobrazuje odhady ako živé merania. Astronomické efemeridy nižšie sú
                  vypočítané presným algoritmom nezávisle od počasia.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRefreshWeather}
              disabled={weather.loading}
              className="px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface font-label-md text-label-md shrink-0 cursor-pointer"
            >
              Skúsiť znova
            </button>
          </div>
        )}

        {/* 3 Observing Sites Selector + Shared Weather Transparency */}
        <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="telemetry-label text-primary">
                4 · Pozorovacia lokalita v Arnutovciach
              </span>
              <div className="text-sm text-on-surface-variant flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-on-surface font-semibold">{selectedSite.name}</span>
                <span className="text-outline">·</span>
                <span className="font-mono text-xs tabular-nums">{selectedSite.coordinatesLabel}</span>
                <span className="text-outline">·</span>
                <span className="font-mono text-xs tabular-nums">{selectedSite.elevationM} m n. m.</span>
                <span className="text-outline">·</span>
                <span className="text-electric font-mono text-xs">{selectedSite.bortle}</span>
              </div>
            </div>

            <div
              role="group"
              aria-label="Výber pozorovacej lokality"
              className="flex flex-wrap gap-2"
            >
              {OBSERVING_SITES.map((site) => {
                const active = site.id === selectedSite.id;
                const shortTitle =
                  site.id === 'site-luka-pred-domom'
                    ? 'Lúka pred domom'
                    : site.id === 'site-vysny-kraj'
                    ? 'Vyšný kraj'
                    : 'Dolný kraj';
                return (
                  <button
                    key={site.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSiteId(site.id)}
                    className={`px-3.5 py-2 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-outline-variant/20'
                    }`}
                  >
                    {shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-outline-variant/15 text-xs text-on-surface-variant">
            <span>{selectedSite.horizonNote}</span>
            <span className="text-electric/90 flex items-center gap-1.5 shrink-0">
              <span className="material-symbols-outlined text-[15px]">info</span>
              <span>Spoločná predpoveď Open-Meteo pre Arnutovce (bez vlastných staníc na lokalitách)</span>
            </span>
          </div>
        </div>

        {/* Active Time Preview Bar (Live vs Future Hour) */}
        {hasWeatherMeasurement && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface-container-low rounded-xl px-4 py-3 border border-outline-variant/15">
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="material-symbols-outlined text-electric text-[17px]">
                {activeHourPoint ? 'event_upcoming' : 'schedule'}
              </span>
              <span className="text-on-surface">
                {activeHourPoint
                  ? `Náhľad predpovede: ${activeHourPoint.dayLabel} ${activeHourPoint.hourLabel} (Slnko ${astroSnapshot.sunPosition.altitudeDeg.toFixed(1)}°, Mesiac ${astroSnapshot.moonPosition.altitudeDeg.toFixed(1)}°)`
                  : `Aktuálne vyhodnotenie (${formatTimeInZone(evaluationDate)} · Europe/Bratislava)`}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {nextDarkHourIdx !== null && selectedHourIdx !== nextDarkHourIdx && (
                <button
                  type="button"
                  onClick={() => setSelectedHourIdx(nextDarkHourIdx)}
                  className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-bright text-primary font-label-sm text-label-sm uppercase transition-colors cursor-pointer"
                >
                  Prepnúť na najbližšiu tmu ({hourly[nextDarkHourIdx]?.hourLabel})
                </button>
              )}
              {activeHourPoint && (
                <button
                  type="button"
                  onClick={() => setSelectedHourIdx(null)}
                  className="px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-sm text-label-sm uppercase transition-colors cursor-pointer"
                >
                  Späť na aktuálny čas
                </button>
              )}
            </div>
          </div>
        )}

        {/* SECTION 1: CENTRUM POČASIA + 48H PREDPOVEĎ */}
        <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-outline-variant/15">
            <div className="flex flex-col gap-1">
              <span className="telemetry-label text-electric">
                01 · Centrum počasia · Open-Meteo
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                {activeHourPoint
                  ? `Predpoveď pre ${activeHourPoint.dayLabel} ${activeHourPoint.hourLabel}`
                  : 'Aktuálne atmosférické podmienky v Arnutovciach'}
              </h3>
            </div>
            <span
              className={`font-label-sm text-label-sm uppercase ${
                weather.isFallback
                  ? 'text-error'
                  : weather.isStale
                  ? 'text-tertiary'
                  : weather.isGood
                  ? 'text-primary'
                  : 'text-on-surface-variant'
              }`}
            >
              {weather.isFallback
                ? 'Meranie nedostupné'
                : activeHourPoint
                ? activeHourPoint.cloudsPct <= 25 && activeHourPoint.precipProbPct <= 20
                  ? 'Vhodná hodina na pozorovanie'
                  : activeHourPoint.cloudsPct <= 55
                  ? 'Podmienená oblačnosť'
                  : 'Nepriaznivá oblačnosť / zrážky'
                : weather.statusLabel}
            </span>
          </div>

          {/* 8 Weather Readout Tiles */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Teplota', value: displayTemp, sub: '2 m nad zemou', tone: 'text-on-surface' },
              { label: 'Oblačnosť', value: displayClouds, sub: 'Celkové pokrytie', tone: 'text-primary' },
              {
                label: 'Pravdepodobnosť zrážok',
                value: displayPrecipProb,
                sub: `Úhrn ${displayPrecipMm}`,
                tone: 'text-electric',
              },
              { label: 'Vlhkosť', value: displayHumidity, sub: 'Relatívna vlhkosť', tone: 'text-on-surface' },
              {
                label: 'Rosný bod',
                value: displayDewPoint,
                sub: dewRiskWarning
                  ? `Pozor: ΔT iba ${scoreReport.dewSpreadC?.toFixed(1)} °C`
                  : scoreReport.dewSpreadC !== null
                  ? `Rezerva ΔT ${scoreReport.dewSpreadC.toFixed(1)} °C`
                  : 'Kondenzácia na optike',
                tone: dewRiskWarning ? 'text-error' : 'text-on-surface',
              },
              {
                label: 'Vietor a smer',
                value: displayWind,
                sub: `Smer ${displayWindDir}`,
                tone: 'text-on-surface',
              },
              { label: 'Atmosférický tlak', value: displayPressure, sub: 'Prízemný tlak', tone: 'text-on-surface' },
              { label: 'Viditeľnosť', value: displayVisibility, sub: 'Horizontálna dohľadnosť', tone: 'text-electric' },
            ].map((cell) => (
              <div
                key={cell.label}
                className="bg-surface-container-low rounded-lg p-4 flex flex-col gap-1"
              >
                <span className="telemetry-label text-on-surface-variant">{cell.label}</span>
                <span className={`font-mono text-xl font-semibold tabular-nums mt-0.5 ${cell.tone}`}>
                  {cell.value}
                </span>
                <span className="text-[11px] font-mono text-on-surface-variant/85">{cell.sub}</span>
              </div>
            ))}
          </div>

          {/* 48-Hour Forecast Chart & Interactive Timeline */}
          {hourly.length > 0 && (
            <div className="flex flex-col gap-4 pt-2 border-t border-outline-variant/15">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="telemetry-label text-primary">
                    Hodinová predpoveď na {hourly.length} hodín
                  </span>
                  <p className="text-xs text-on-surface-variant">
                    Kliknite na hodinu v grafe alebo páse nižšie pre podrobnosti a prepočet skóre.
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'clouds_precip', label: 'Oblačnosť a zrážky' },
                      { id: 'temp_dew', label: 'Teplota a rosný bod' },
                      { id: 'wind_pressure', label: 'Vietor a tlak' },
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setChartMode(mode.id)}
                      className={`px-3 py-1.5 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap ${
                        chartMode === mode.id
                          ? 'bg-electric/20 text-electric border border-electric/45'
                          : 'bg-surface-container-low text-on-surface-variant hover:text-on-surface border border-transparent'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>

              <HourlyForecastChart
                hourly={hourly}
                mode={chartMode}
                selectedIdx={selectedHourIdx}
                onSelectHour={(idx) =>
                  setSelectedHourIdx((prev) => (prev === idx ? null : idx))
                }
              />

              {/* Scrollable 48h strip */}
              <div
                className="flex gap-2 overflow-x-auto pb-2"
                role="listbox"
                aria-label="48-hodinová hodinová predpoveď"
              >
                {hourly.map((pt, idx) => {
                  const isSel = selectedHourIdx === idx;
                  return (
                    <button
                      key={pt.timeIso}
                      type="button"
                      role="option"
                      aria-selected={isSel}
                      onClick={() => setSelectedHourIdx(isSel ? null : idx)}
                      className={`shrink-0 w-20 rounded-lg p-2.5 border text-left transition-colors cursor-pointer flex flex-col gap-1 ${
                        isSel
                          ? 'bg-primary/15 border-primary text-on-surface'
                          : 'bg-surface-container-low border-outline-variant/15 hover:border-electric/40 text-on-surface-variant'
                      }`}
                    >
                      <span className="text-[10px] font-mono uppercase text-on-surface-variant">
                        {pt.dayLabel}
                      </span>
                      <span className="font-mono text-xs font-semibold text-on-surface tabular-nums">
                        {pt.hourLabel}
                      </span>
                      <span className="font-mono text-xs text-primary tabular-nums">
                        ☁ {pt.cloudsPct}%
                      </span>
                      <span className="font-mono text-[11px] text-on-surface tabular-nums">
                        {pt.tempC.toFixed(0)}°C
                      </span>
                      <span className="font-mono text-[10px] text-electric tabular-nums">
                        ☂ {pt.precipProbPct}% · {pt.windMs.toFixed(0)}m/s
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* SECTION 2: ASTRONOMICKÉ PODMIENKY (SLNKO, SÚMRAK, MESIAC) */}
        <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-outline-variant/15">
            <div className="flex flex-col gap-1">
              <span className="telemetry-label text-primary">
                02 · Astronomické podmienky · Efemeridy Arnutovce
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                Slnko, astronomický súmrak a Mesiac
              </h3>
            </div>
            <span className="font-mono text-xs text-on-surface-variant tabular-nums">
              Súradnice 48,99° N · 20,53° E · Europe/Bratislava
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Sun Ephemeris */}
            <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/15 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="telemetry-label text-tertiary">Slnko</span>
                <span className="material-symbols-outlined text-tertiary text-xl">wb_sunny</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Východ Slnka</span>
                  <span className="font-mono text-lg font-semibold text-on-surface tabular-nums">
                    {astroSnapshot.sunEvents.sunriseFormatted}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Západ Slnka</span>
                  <span className="font-mono text-lg font-semibold text-primary tabular-nums">
                    {astroSnapshot.sunEvents.sunsetFormatted}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Výška</span>
                  <span className="font-mono text-lg font-semibold text-on-surface tabular-nums">
                    {astroSnapshot.sunPosition.altitudeDeg.toFixed(1)}°
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Azimut</span>
                  <span className="font-mono text-lg font-semibold text-on-surface tabular-nums">
                    {Math.round(astroSnapshot.sunPosition.azimuthDeg)}° {astroSnapshot.sunPosition.compassSk}
                  </span>
                </div>
              </div>
            </div>

            {/* Astronomical Twilight & Night Length */}
            <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/15 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="telemetry-label text-electric">Astronomická tma (-18°)</span>
                <span className="material-symbols-outlined text-electric text-xl">nights_stay</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Začiatok tmy</span>
                  <span className="font-mono text-lg font-semibold text-electric tabular-nums">
                    {astroSnapshot.sunEvents.astronomicalDuskFormatted}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Koniec tmy</span>
                  <span className="font-mono text-lg font-semibold text-electric tabular-nums">
                    {astroSnapshot.sunEvents.astronomicalDawnFormatted}
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-outline-variant/15 flex items-center justify-between gap-2">
                <span className="text-xs text-on-surface-variant">Dĺžka astronomickej noci</span>
                <span className="font-mono text-sm font-semibold text-primary tabular-nums">
                  {astroSnapshot.sunEvents.astronomicalNightFormatted}
                </span>
              </div>
            </div>

            {/* Moon Ephemeris */}
            <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/15 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="telemetry-label text-primary">
                  Mesiac · {astroSnapshot.moonPhase.phaseNameSk}
                </span>
                <span className="font-mono text-xs text-primary tabular-nums font-semibold">
                  {astroSnapshot.moonPhase.illuminationPct} %
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Východ Mesiaca</span>
                  <span className="font-mono text-lg font-semibold text-on-surface tabular-nums">
                    {astroSnapshot.moonEvents.moonriseFormatted}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Západ Mesiaca</span>
                  <span className="font-mono text-lg font-semibold text-on-surface tabular-nums">
                    {astroSnapshot.moonEvents.moonsetFormatted}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Výška</span>
                  <span className="font-mono text-lg font-semibold text-primary tabular-nums">
                    {astroSnapshot.moonPosition.altitudeDeg.toFixed(1)}°
                  </span>
                </div>
                <div>
                  <span className="text-[11px] font-mono text-on-surface-variant block">Azimut</span>
                  <span className="font-mono text-lg font-semibold text-on-surface tabular-nums">
                    {Math.round(astroSnapshot.moonPosition.azimuthDeg)}° {astroSnapshot.moonPosition.compassSk}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Computed Sun & Moon Night Altitude Profile */}
          <NightAltitudeSvg nightCurve={astroSnapshot.nightCurve} />
        </div>

        {/* SECTION 3: SKÓRE POZOROVANIA (0–100) */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="flex flex-col gap-1">
              <span className="telemetry-label text-primary">
                03 · Skóre pozorovania (0 – 100)
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface">
                Odporúčania pre jednotlivé typy cieľov
              </h3>
            </div>
            <span className="text-xs font-mono text-on-surface-variant">
              Lokalita: <strong className="text-on-surface">{scoreReport.siteName}</strong>
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scoreReport.orderedScores.map((item) => (
              <ScoreDetailCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function ScoreDetailCard({ item }: { item: TargetObservingScore }) {
  const scoreColor = getScoreAccentClass(item.score);
  const barColor = getScoreBarClass(item.score);
  const pctWidth = item.score !== null ? `${item.score}%` : '0%';

  return (
    <article className="bg-surface-container rounded-xl p-6 border border-outline-variant/20 flex flex-col gap-4 justify-between">
      <div className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-0.5">
            <span className="telemetry-label text-on-surface-variant">{item.subtitleSk}</span>
            <h4 className="font-headline-sm text-headline-sm text-on-surface">{item.titleSk}</h4>
          </div>
          <div className="text-right shrink-0">
            <div className={`font-mono text-3xl font-bold tabular-nums leading-none ${scoreColor}`}>
              {item.score !== null ? item.score : '—'}
              {item.score !== null && (
                <span className="text-xs font-normal text-on-surface-variant">/100</span>
              )}
            </div>
            <span className={`font-label-sm text-label-sm uppercase block mt-1 ${scoreColor}`}>
              {item.ratingSk}
            </span>
          </div>
        </div>

        <div className="w-full h-2 rounded-full bg-surface-container-low overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
            style={{ width: pctWidth }}
          />
        </div>

        <p className="font-body-md text-body-md text-on-surface-variant text-sm">
          {item.summarySk}
        </p>
      </div>

      {/* Factor-by-factor explanation */}
      <ul className="flex flex-col gap-2 pt-3 border-t border-outline-variant/15">
        {item.factors.map((f) => {
          const glyph = getImpactGlyph(f.impact);
          return (
            <li key={f.id} className="flex items-start gap-2.5 text-xs">
              <span className={`material-symbols-outlined text-[16px] mt-0.5 shrink-0 ${glyph.colorClass}`}>
                {glyph.icon}
              </span>
              <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-on-surface">{f.label}</span>
                  <span className="font-mono text-on-surface-variant tabular-nums">
                    {f.valueText}
                    {f.pointsDelta !== 0 && (
                      <span className={`ml-1.5 ${f.pointsDelta > 0 ? 'text-primary' : 'text-error'}`}>
                        ({f.pointsDelta > 0 ? `+${f.pointsDelta}` : f.pointsDelta} b)
                      </span>
                    )}
                  </span>
                </div>
                <p className="text-on-surface-variant/90 leading-relaxed">{f.note}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </article>
  );
}

function HourlyForecastChart({
  hourly,
  mode,
  selectedIdx,
  onSelectHour,
}: {
  hourly: HourlyWeatherPoint[];
  mode: ForecastChartMode;
  selectedIdx: number | null;
  onSelectHour: (idx: number) => void;
}) {
  const width = 760;
  const height = 190;
  const padL = 36;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const getX = (idx: number) =>
    hourly.length <= 1 ? padL : padL + (idx / (hourly.length - 1)) * plotW;

  let yMin = 0;
  let yMax = 100;
  if (mode === 'temp_dew') {
    const vals = hourly.flatMap((h) => [h.tempC, h.dewPointC]);
    yMin = Math.floor(Math.min(...vals, -5) / 5) * 5;
    yMax = Math.ceil(Math.max(...vals, 10) / 5) * 5;
    if (yMax === yMin) yMax = yMin + 10;
  } else if (mode === 'wind_pressure') {
    const maxWind = Math.max(...hourly.map((h) => h.windMs), 8);
    yMin = 0;
    yMax = Math.ceil(maxWind / 2) * 2;
  }

  const getY = (val: number) => {
    const norm = (val - yMin) / (yMax - yMin);
    return padT + plotH - Math.max(0, Math.min(1, norm)) * plotH;
  };

  const primarySeries = hourly.map((h) =>
    mode === 'clouds_precip'
      ? h.cloudsPct
      : mode === 'temp_dew'
      ? h.tempC
      : h.windMs
  );
  const secondarySeries = hourly.map((h) =>
    mode === 'clouds_precip'
      ? h.precipProbPct
      : mode === 'temp_dew'
      ? h.dewPointC
      : Number(((h.pressureHpa - 980) / 5).toFixed(1)) // Scaled reference bar/curve or keep pressure in tooltip
  );

  const buildPath = (vals: number[]) =>
    vals
      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(v).toFixed(1)}`)
      .join(' ');

  const gridTicks = [0, 0.5, 1].map((t) => Math.round(yMin + (yMax - yMin) * t));
  const unitSuffix = mode === 'clouds_precip' ? '%' : mode === 'temp_dew' ? '°C' : 'm/s';

  return (
    <div className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/20">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2 font-mono">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-primary">
            <span className="w-2.5 h-0.5 bg-primary inline-block" />
            {mode === 'clouds_precip'
              ? 'Oblačnosť (%)'
              : mode === 'temp_dew'
              ? 'Teplota (°C)'
              : 'Vietor (m/s)'}
          </span>
          {mode !== 'wind_pressure' && (
            <span className="inline-flex items-center gap-1.5 text-electric">
              <span className="w-2.5 h-0.5 bg-electric inline-block" />
              {mode === 'clouds_precip' ? 'Pravdepodobnosť zrážok (%)' : 'Rosný bod (°C)'}
            </span>
          )}
        </div>
        <span className="text-on-surface-variant">Rozsah 48 hodín · Arnutovce</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label="Graf hodinovej predpovede na 48 hodín"
      >
        {gridTicks.map((tick) => {
          const y = getY(tick);
          return (
            <g key={tick}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="#242a39"
                strokeDasharray="3 3"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="9.5"
                fontFamily="monospace"
              >
                {tick}
                {unitSuffix}
              </text>
            </g>
          );
        })}

        {mode !== 'wind_pressure' && (
          <path
            d={buildPath(secondarySeries)}
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2"
            strokeDasharray={mode === 'temp_dew' ? '4 3' : undefined}
          />
        )}

        <path d={buildPath(primarySeries)} fill="none" stroke="#F59E0B" strokeWidth="2.4" />

        {/* X-axis markers every 6 hours */}
        {hourly.map((pt, idx) => {
          const x = getX(idx);
          const isSelected = selectedIdx === idx;
          return (
            <g key={pt.timeIso}>
              {idx % 6 === 0 && (
                <>
                  <line x1={x} y1={padT} x2={x} y2={padT + plotH} stroke="#1a2234" strokeWidth="1" />
                  <text
                    x={x}
                    y={height - 10}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {pt.hourLabel}
                  </text>
                </>
              )}
              {isSelected && (
                <>
                  <line
                    x1={x}
                    y1={padT}
                    x2={x}
                    y2={padT + plotH}
                    stroke="#F59E0B"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx={x}
                    cy={getY(primarySeries[idx])}
                    r="4.5"
                    fill="#F59E0B"
                    stroke="#060913"
                    strokeWidth="1.5"
                  />
                </>
              )}
              <rect
                x={x - plotW / hourly.length / 2}
                y={padT}
                width={Math.max(8, plotW / hourly.length)}
                height={plotH}
                fill="transparent"
                className="cursor-pointer"
                onClick={() => onSelectHour(idx)}
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function NightAltitudeSvg({
  nightCurve,
}: {
  nightCurve: { hourLabel: string; sunAltitudeDeg: number; moonAltitudeDeg: number }[];
}) {
  const width = 760;
  const height = 165;
  const padL = 40;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const yMin = -65;
  const yMax = 75;
  const getX = (i: number) => padL + (i / Math.max(1, nightCurve.length - 1)) * plotW;
  const getY = (deg: number) =>
    padT + plotH - ((Math.max(yMin, Math.min(yMax, deg)) - yMin) / (yMax - yMin)) * plotH;

  const sunPath = nightCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.sunAltitudeDeg).toFixed(1)}`)
    .join(' ');
  const moonPath = nightCurve
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(p.moonAltitudeDeg).toFixed(1)}`)
    .join(' ');

  const horizonY = getY(0);
  const astroDarkY = getY(-18);

  return (
    <div className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/20">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2 font-mono">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 text-tertiary">
            <span className="w-2.5 h-0.5 bg-tertiary inline-block" />
            Výška Slnka (°)
          </span>
          <span className="inline-flex items-center gap-1.5 text-primary">
            <span className="w-2.5 h-0.5 bg-primary inline-block" />
            Výška Mesiaca (°)
          </span>
          <span className="inline-flex items-center gap-1.5 text-electric">
            <span className="w-2.5 h-0.5 bg-electric inline-block" />
            Hranica astronomickej tmy (-18°)
          </span>
        </div>
        <span className="text-on-surface-variant">Profil noci (15:00 – 07:00)</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none"
        role="img"
        aria-label="Profil výšky Slnka a Mesiaca nad obzorom v Arnutovciach"
      >
        {/* Dark sky region below -18 deg */}
        <rect
          x={padL}
          y={astroDarkY}
          width={plotW}
          height={padT + plotH - astroDarkY}
          fill="#38bdf8"
          fillOpacity="0.06"
        />

        {/* Horizon 0° */}
        <line x1={padL} y1={horizonY} x2={width - padR} y2={horizonY} stroke="#475569" strokeWidth="1.2" />
        <text x={padL - 6} y={horizonY + 3} textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="monospace">
          0°
        </text>

        {/* Astro twilight -18° */}
        <line
          x1={padL}
          y1={astroDarkY}
          x2={width - padR}
          y2={astroDarkY}
          stroke="#38bdf8"
          strokeDasharray="4 3"
          strokeWidth="1.2"
        />
        <text x={padL - 6} y={astroDarkY + 3} textAnchor="end" fill="#38bdf8" fontSize="9" fontFamily="monospace">
          -18°
        </text>

        <path d={sunPath} fill="none" stroke="#38BDF8" strokeWidth="2" />
        <path d={moonPath} fill="none" stroke="#F59E0B" strokeWidth="2.4" />

        {nightCurve.map((pt, idx) =>
          idx % 2 === 0 ? (
            <text
              key={pt.hourLabel + idx}
              x={getX(idx)}
              y={height - 8}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9"
              fontFamily="monospace"
            >
              {pt.hourLabel}
            </text>
          ) : null
        )}
      </svg>
    </div>
  );
}
