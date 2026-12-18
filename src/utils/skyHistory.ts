import { WeatherState } from '../data/observatoryData';
import { SAMPLE_ASTRO_LOGS } from '../data/observingData';
import { isStorageAllowed } from './cookieConsent';
import { WeatherStorageAdapter } from './weather';

export const SKY_HISTORY_STORAGE_KEY = 'orion_sky_history_v1';

export interface SkyHistoryPoint {
  id: string;
  timestampIso: string;
  dateLabel: string;
  timeLabel: string;
  source: 'live_telemetry' | 'observatory_log';
  siteName: string;
  cloudsPct: number;
  overallScore: number; // 0 - 100
  pickeringSeeing: number; // 1 - 10
  transparencyRating: string;
  temperatureC: number;
  humidityPct: number;
  windMs: number;
  statusLabel: string;
  observedTargets: string[];
}

function getDefaultStorage(): WeatherStorageAdapter | null {
  try {
    if (typeof window !== 'undefined') {
      if (!isStorageAllowed()) return null;
      if (window.localStorage) return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function getInitialObservatoryHistory(): SkyHistoryPoint[] {
  return [
    {
      id: 'hist-log-1',
      timestampIso: '2026-11-28T21:00:00Z',
      dateLabel: '28.11.2026',
      timeLabel: '21:00',
      source: 'observatory_log',
      siteName: 'Lúka pred domom (Arnutovce)',
      cloudsPct: 0,
      overallScore: 92,
      pickeringSeeing: 8,
      transparencyRating: 'Vynikajúca',
      temperatureC: -1.0,
      humidityPct: 62,
      windMs: 0.5,
      statusLabel: 'Jasno · Vynikajúce',
      observedTargets: ['Jupiter', 'M42 Hmlovina v Orióne', 'M45 Plejády'],
    },
    {
      id: 'hist-log-2',
      timestampIso: '2026-11-16T22:30:00Z',
      dateLabel: '16.11.2026',
      timeLabel: '22:30',
      source: 'observatory_log',
      siteName: 'Dolný kraj Arnutoviec',
      cloudsPct: 5,
      overallScore: 95,
      pickeringSeeing: 9,
      transparencyRating: 'Vynikajúca',
      temperatureC: 2.0,
      humidityPct: 58,
      windMs: 1.2,
      statusLabel: 'Priezračná horská noc',
      observedTargets: ['M31 Galaxia v Andromede', 'Dvojitá hviezdokopa', 'Saturn'],
    },
    {
      id: 'hist-log-3',
      timestampIso: '2026-10-29T20:15:00Z',
      dateLabel: '29.10.2026',
      timeLabel: '20:15',
      source: 'observatory_log',
      siteName: 'Lúka pred domom (Arnutovce)',
      cloudsPct: 35,
      overallScore: 64,
      pickeringSeeing: 6,
      transparencyRating: 'Priemerná',
      temperatureC: 5.0,
      humidityPct: 75,
      windMs: 3.5,
      statusLabel: 'Polojasno · Podmienené',
      observedTargets: ['Mesiac (Prvá štvrť)', 'Mars', 'Albireo'],
    },
    {
      id: 'hist-log-4',
      timestampIso: '2026-08-13T23:00:00Z',
      dateLabel: '13.08.2026',
      timeLabel: '23:00',
      source: 'observatory_log',
      siteName: 'Vyšný kraj Arnutoviec',
      cloudsPct: 0,
      overallScore: 96,
      pickeringSeeing: 8,
      transparencyRating: 'Vynikajúca',
      temperatureC: 14.0,
      humidityPct: 52,
      windMs: 1.0,
      statusLabel: 'Maximum Perzeíd · Jasno',
      observedTargets: ['Meteorický roj Perzeidy', 'Mliečna dráha', 'M13'],
    },
  ];
}

export function loadSkyQualityHistory(
  storage: WeatherStorageAdapter | null = getDefaultStorage()
): SkyHistoryPoint[] {
  const initial = getInitialObservatoryHistory();
  if (!storage) return initial;

  try {
    const raw = storage.getItem(SKY_HISTORY_STORAGE_KEY);
    if (!raw) return initial;
    const parsed = JSON.parse(raw) as SkyHistoryPoint[];
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Return fallback initial logs on parse errors
  }
  return initial;
}

export function saveSkyQualityHistory(
  points: SkyHistoryPoint[],
  storage: WeatherStorageAdapter | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    const limited = points.slice(-30);
    storage.setItem(SKY_HISTORY_STORAGE_KEY, JSON.stringify(limited));
  } catch {
    // Ignore storage quota
  }
}

export function recordCurrentWeatherSession(
  weather: WeatherState,
  siteName: string,
  storage: WeatherStorageAdapter | null = getDefaultStorage()
): SkyHistoryPoint[] {
  const existing = loadSkyQualityHistory(storage);
  if (weather.isFallback || !weather.raw) return existing;

  const now = new Date();
  const dateLabel = new Intl.DateTimeFormat('sk-SK', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Bratislava',
  }).format(now);

  const timeLabel = new Intl.DateTimeFormat('sk-SK', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Bratislava',
  }).format(now);

  // Compute a 0-100 overall score from cloud cover and seeing
  const clouds = weather.raw.cloudsPct;
  const seeingScale = weather.seeing?.pickeringScale ?? 7;
  let overallScore = 100 - clouds * 0.9;
  if (weather.raw.precipMm > 0) overallScore = 10;
  if (weather.raw.windMs > 5.5) overallScore -= 15;
  overallScore = Math.max(5, Math.min(100, Math.round(overallScore)));

  const newEntry: SkyHistoryPoint = {
    id: `hist-live-${now.getTime()}`,
    timestampIso: now.toISOString(),
    dateLabel,
    timeLabel,
    source: 'live_telemetry',
    siteName,
    cloudsPct: clouds,
    overallScore,
    pickeringSeeing: seeingScale,
    transparencyRating: weather.transparency?.ratingSk ?? 'Priemerná',
    temperatureC: weather.raw.tempC,
    humidityPct: weather.raw.humidityPct,
    windMs: weather.raw.windMs,
    statusLabel: weather.statusLabel,
    observedTargets: ['Aktuálne meranie Open-Meteo'],
  };

  const updated = [newEntry, ...existing.filter((e) => e.dateLabel !== dateLabel || e.source !== 'live_telemetry')];
  saveSkyQualityHistory(updated, storage);
  return updated;
}
