import {
  DailyWeatherPoint,
  DEFAULT_WEATHER,
  HourlyWeatherPoint,
  SeeingModelInfo,
  TransparencyModelInfo,
  WeatherState,
} from '../data/observatoryData';
import {
  computeDewPointNumber,
  computeMoonPhaseInfo,
  formatCompassDirectionSk,
} from './astronomy';
import { isStorageAllowed } from './cookieConsent';

export const OPEN_METEO_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=48.99&longitude=20.53&current=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,visibility&hourly=temperature_2m,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m,visibility&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_direction_10m_dominant&wind_speed_unit=ms&timezone=Europe%2FBratislava&forecast_days=7';

export const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;
export const WEATHER_AUTO_REFRESH_MS = 12 * 60 * 60 * 1000;
export const WEATHER_TIMEOUT_MS = 8000;
export const WEATHER_STORAGE_KEY = 'orion_sky_monitor_weather_v1';

export interface WeatherStorageAdapter {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem?: (key: string) => void;
}

interface CachedWeatherRecord {
  state: WeatherState;
  cachedAt: number;
}

let cachedWeather: CachedWeatherRecord | null = null;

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

export function clearWeatherCache(storage?: WeatherStorageAdapter | null): void {
  cachedWeather = null;
  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  if (targetStorage) {
    try {
      targetStorage.removeItem?.(WEATHER_STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions
    }
  }
}

export function readPersistedWeather(
  storage: WeatherStorageAdapter | null = getDefaultStorage()
): CachedWeatherRecord | null {
  if (cachedWeather && cachedWeather.state.raw) {
    return cachedWeather;
  }
  if (!storage) return null;
  try {
    const rawJson = storage.getItem(WEATHER_STORAGE_KEY);
    if (!rawJson) return null;
    const parsed = JSON.parse(rawJson) as CachedWeatherRecord;
    if (
      !parsed ||
      typeof parsed.cachedAt !== 'number' ||
      !parsed.state ||
      parsed.state.isFallback ||
      !parsed.state.raw
    ) {
      return null;
    }
    cachedWeather = parsed;
    return parsed;
  } catch {
    return null;
  }
}

function writePersistedWeather(
  record: CachedWeatherRecord,
  storage: WeatherStorageAdapter | null = getDefaultStorage()
): void {
  cachedWeather = record;
  if (!storage) return;
  try {
    storage.setItem(WEATHER_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatTimeBratislava(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('sk-SK', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Bratislava',
    }).format(date);
  } catch {
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  }
}

export function formatDateTimeBratislava(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('sk-SK', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Europe/Bratislava',
    }).format(date);
  } catch {
    return formatTimeBratislava(date);
  }
}

function formatHourlyDayLabel(timeIso: string, referenceDate: Date): string {
  const isoDay = timeIso.slice(0, 10);
  const toYmd = (d: Date): string => {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Europe/Bratislava',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(d);
    } catch {
      return d.toISOString().slice(0, 10);
    }
  };
  const todayYmd = toYmd(referenceDate);
  const tomorrowYmd = toYmd(new Date(referenceDate.getTime() + 86_400_000));
  if (isoDay === todayYmd) return 'Dnes';
  if (isoDay === tomorrowYmd) return 'Zajtra';
  const parts = isoDay.split('-');
  return parts.length === 3 ? `${parts[2]}.${parts[1]}.` : isoDay;
}

function getNumberAt(arr: unknown, idx: number, fallback: number): number {
  if (!Array.isArray(arr)) return fallback;
  const val = arr[idx];
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

function parseHourlyForecast(
  hourlyObj: Record<string, unknown> | undefined,
  currentTimeStr: string | undefined,
  fetchedAt: Date,
  fallbackCurrent: {
    tempC: number;
    dewPointC: number;
    cloudsPct: number;
    humidityPct: number;
    windMs: number;
    windDirDeg: number;
    pressureHpa: number;
    visibilityKm: number;
    precipMm: number;
  }
): { hourly: HourlyWeatherPoint[]; currentPrecipProbPct: number } {
  if (!hourlyObj || !Array.isArray(hourlyObj.time)) {
    return { hourly: [], currentPrecipProbPct: 0 };
  }

  const times = hourlyObj.time as unknown[];
  const hourPrefix =
    typeof currentTimeStr === 'string' && currentTimeStr.length >= 13
      ? currentTimeStr.slice(0, 13)
      : '';

  let startIdx = 0;
  if (hourPrefix) {
    const exactOrNext = times.findIndex(
      (t) => typeof t === 'string' && t.slice(0, 13) >= hourPrefix
    );
    if (exactOrNext >= 0) startIdx = exactOrNext;
  }

  const currentPrecipProbPct = Math.round(
    getNumberAt(hourlyObj.precipitation_probability, startIdx, 0)
  );

  // Return up to 48 hours for immediate timeline scrub + full 168 hours internally accessible
  const sliceEnd = Math.min(times.length, startIdx + 48);
  const points: HourlyWeatherPoint[] = [];

  for (let i = startIdx; i < sliceEnd; i += 1) {
    const timeIso = typeof times[i] === 'string' ? (times[i] as string) : '';
    if (!timeIso) continue;
    const tempC = Number(getNumberAt(hourlyObj.temperature_2m, i, fallbackCurrent.tempC).toFixed(1));
    const humidityPct = Math.round(
      getNumberAt(hourlyObj.relative_humidity_2m, i, fallbackCurrent.humidityPct)
    );
    const dewPointRaw = getNumberAt(
      hourlyObj.dew_point_2m,
      i,
      computeDewPointNumber(tempC, humidityPct)
    );
    const windDirDeg = Math.round(
      getNumberAt(hourlyObj.wind_direction_10m, i, fallbackCurrent.windDirDeg)
    );
    const visMeters = getNumberAt(hourlyObj.visibility, i, fallbackCurrent.visibilityKm * 1000);

    points.push({
      timeIso,
      hourLabel: timeIso.length >= 16 ? timeIso.slice(11, 16) : timeIso,
      dayLabel: formatHourlyDayLabel(timeIso, fetchedAt),
      tempC,
      dewPointC: Number(dewPointRaw.toFixed(1)),
      cloudsPct: Math.round(getNumberAt(hourlyObj.cloud_cover, i, fallbackCurrent.cloudsPct)),
      precipProbPct: Math.round(getNumberAt(hourlyObj.precipitation_probability, i, 0)),
      precipMm: Number(getNumberAt(hourlyObj.precipitation, i, 0).toFixed(1)),
      humidityPct,
      windMs: Number(getNumberAt(hourlyObj.wind_speed_10m, i, fallbackCurrent.windMs).toFixed(1)),
      windDirDeg,
      windDirCompass: formatCompassDirectionSk(windDirDeg),
      pressureHpa: Math.round(
        getNumberAt(hourlyObj.surface_pressure, i, fallbackCurrent.pressureHpa)
      ),
      visibilityKm: Number((visMeters / 1000).toFixed(1)),
    });
  }

  return { hourly: points, currentPrecipProbPct };
}

const SK_WEEKDAYS = ['Nedeľa', 'Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok', 'Sobota'];

export function parseDailyForecast(
  dailyObj: Record<string, unknown> | undefined,
  hourlyObj?: Record<string, unknown> | undefined,
  referenceDate: Date = new Date()
): DailyWeatherPoint[] {
  if (!dailyObj || !Array.isArray(dailyObj.time)) return [];

  const times = dailyObj.time as string[];
  const maxTemps = (dailyObj.temperature_2m_max as number[]) ?? [];
  const minTemps = (dailyObj.temperature_2m_min as number[]) ?? [];
  const precipSums = (dailyObj.precipitation_sum as number[]) ?? [];
  const precipProbs = (dailyObj.precipitation_probability_max as number[]) ?? [];
  const windMaxes = (dailyObj.wind_speed_10m_max as number[]) ?? [];
  const windDirs = (dailyObj.wind_direction_10m_dominant as number[]) ?? [];

  const hourlyTimes = (hourlyObj?.time as string[]) ?? [];
  const hourlyClouds = (hourlyObj?.cloud_cover as number[]) ?? [];
  const hourlyPrecipProbs = (hourlyObj?.precipitation_probability as number[]) ?? [];

  const points: DailyWeatherPoint[] = [];

  for (let i = 0; i < Math.min(times.length, 7); i += 1) {
    const ymd = times[i];
    if (!ymd) continue;

    const [y, m, d] = ymd.split('-').map(Number);
    const dayDate = new Date(Date.UTC(y, m - 1, d, 21, 0, 0));
    const moon = computeMoonPhaseInfo(dayDate);

    // Calculate average nighttime cloud cover (20:00 - 02:00) for this day
    const nightPrefix1 = `${ymd}T2`; // 20:00, 21:00, 22:00, 23:00
    const nextYmdDate = new Date(dayDate.getTime() + 86_400_000);
    const nextYmd = nextYmdDate.toISOString().slice(0, 10);
    const nightPrefix2 = `${nextYmd}T0`; // 00:00, 01:00, 02:00

    const nightClouds: number[] = [];
    const nightPrecip: number[] = [];
    for (let h = 0; h < hourlyTimes.length; h += 1) {
      const ht = hourlyTimes[h];
      if (typeof ht === 'string' && (ht.startsWith(nightPrefix1) || ht.startsWith(nightPrefix2))) {
        if (typeof hourlyClouds[h] === 'number') nightClouds.push(hourlyClouds[h]);
        if (typeof hourlyPrecipProbs[h] === 'number') nightPrecip.push(hourlyPrecipProbs[h]);
      }
    }

    const avgClouds =
      nightClouds.length > 0
        ? Math.round(nightClouds.reduce((a, b) => a + b, 0) / nightClouds.length)
        : 50;
    const maxPrecip =
      nightPrecip.length > 0 ? Math.max(...nightPrecip) : (precipProbs[i] ?? 0);

    // Night score formula
    let nightScore = 95 - avgClouds * 0.85 - maxPrecip * 0.4;
    if (moon.illuminationPct > 65) nightScore -= 12;
    if ((windMaxes[i] ?? 0) > 6) nightScore -= 10;
    nightScore = Math.max(0, Math.min(100, Math.round(nightScore)));

    const nightRatingSk =
      nightScore >= 75
        ? 'Výborná noc'
        : nightScore >= 55
        ? 'Dobrá noc'
        : nightScore >= 35
        ? 'Podmienené'
        : 'Nevhodné';

    // Day name in Slovak
    const weekdayIdx = new Date(y, m - 1, d).getDay();
    const dayLabel = i === 0 ? 'Dnes' : i === 1 ? 'Zajtra' : `${SK_WEEKDAYS[weekdayIdx]} (${d}.${m}.)`;

    const windDir = windDirs[i] ?? 180;

    points.push({
      dateYmd: ymd,
      dayNameSk: dayLabel,
      tempMaxC: Number((maxTemps[i] ?? 0).toFixed(1)),
      tempMinC: Number((minTemps[i] ?? 0).toFixed(1)),
      precipSumMm: Number((precipSums[i] ?? 0).toFixed(1)),
      precipProbMaxPct: Math.round(precipProbs[i] ?? 0),
      windMsMax: Number((windMaxes[i] ?? 0).toFixed(1)),
      windDirDegDominant: Math.round(windDir),
      windDirCompass: formatCompassDirectionSk(windDir),
      nightScore,
      nightRatingSk,
      moonPhaseNameSk: moon.phaseNameSk,
      moonIllumPct: moon.illuminationPct,
    });
  }

  return points;
}

/**
 * Model of atmospheric seeing (Pickering 1-10 & FWHM arcsec) based on ground wind, humidity and cloud cover.
 * Transparently disclosed as a physical model rather than on-site DIMM sensor.
 */
export function computeSeeingModel(
  windMs: number,
  humidityPct: number,
  cloudsPct: number,
  precipMm: number
): SeeingModelInfo {
  let scale = 8;
  if (windMs <= 1.8) scale += 1;
  else if (windMs > 3.0 && windMs <= 5.0) scale -= 1;
  else if (windMs > 5.0 && windMs <= 7.5) scale -= 2;
  else if (windMs > 7.5) scale -= 4;

  if (humidityPct > 88) scale -= 1;
  if (cloudsPct > 70) scale -= 1;
  if (precipMm > 0) scale = Math.min(scale, 2);

  const pickeringScale = Math.max(1, Math.min(10, scale));
  const fwhmArcsec = Number((3.2 - (pickeringScale - 1) * 0.22).toFixed(1));

  let ratingSk = 'Priemerný seeing';
  let descriptionSk =
    'Mierne chvenie okrajov kotúčika planét; stabilný obraz v zväčšení do 65×.';

  if (pickeringScale >= 8) {
    ratingSk = 'Výborný seeing';
    descriptionSk =
      'Pokojná atmosféra bez vlnenia. Výborné rozlíšenie Cassiniho delenia a Trapézu pri 130×.';
  } else if (pickeringScale >= 6) {
    ratingSk = 'Dobrý seeing';
    descriptionSk =
      'Prijateľný pre planéty a Mesiac. V krátkych intervaloch pokoja vzduchu vyniknú jemné detaily.';
  } else if (pickeringScale <= 3) {
    ratingSk = 'Zlý seeing';
    descriptionSk =
      'Silné chvenie atmosféry spôsobené vetrom alebo prúdením. Odporúčané malé zväčšenie (26×).';
  }

  return {
    pickeringScale,
    fwhmArcsec,
    ratingSk,
    descriptionSk,
    sourceDisclaimer:
      'Modelovaný odhad seeingu na základe stability prízemného vetra, vlhkosti a oblačnosti (Pickering 1–10 / FWHM), nie fyzické priame meranie cez fotometrický senzor DIMM.',
  };
}

/**
 * Model of atmospheric transparency based on horizontal visibility, relative humidity and clouds.
 */
export function computeTransparencyModel(
  visibilityKm: number,
  humidityPct: number,
  cloudsPct: number
): TransparencyModelInfo {
  let ratingSk = 'Priemerná priehľadnosť';
  let descriptionSk = 'Mierny opar alebo vlhkostný zákal na obzore; zenit zostáva čistý.';

  if (visibilityKm >= 24 && humidityPct <= 75 && cloudsPct <= 25) {
    ratingSk = 'Vynikajúca priehľadnosť';
    descriptionSk =
      'Čistý horský vzduch Slovenského raja bez zákalu. Vysoký kontrast slabých ramien M31 a hmloviny M42.';
  } else if (visibilityKm >= 18 && cloudsPct <= 50) {
    ratingSk = 'Dobrá priehľadnosť';
    descriptionSk =
      'Vhodné podmienky pre hlboký vesmír s minimálnou atmosférickou extinkciou nad 30°.';
  } else if (visibilityKm < 10 || humidityPct >= 92 || cloudsPct >= 80) {
    ratingSk = 'Znížená priehľadnosť';
    descriptionSk =
      'Zákal, hmla alebo vysoká vlhkosť rozptyľujú svetlo a výrazne znižujú kontrast galaxií.';
  }

  return {
    ratingSk,
    visibilityKm,
    descriptionSk,
    sourceDisclaimer:
      'Priehľadnosť odvodená z meteorologickej viditeľnosti Open-Meteo a vlhkosti. Nezahŕňa lokálne meranie fotometrického aerosólového extinkčného koeficientu.',
  };
}

export function parseOpenMeteoPayload(
  data: unknown,
  fetchedAt: Date = new Date()
): WeatherState {
  const obj = data as {
    current?: Record<string, unknown>;
    hourly?: Record<string, unknown>;
    daily?: Record<string, unknown>;
  } | null;
  const cur = obj?.current;
  if (
    !cur ||
    typeof cur.temperature_2m !== 'number' ||
    typeof cur.cloud_cover !== 'number' ||
    typeof cur.relative_humidity_2m !== 'number' ||
    typeof cur.wind_speed_10m !== 'number' ||
    typeof cur.surface_pressure !== 'number'
  ) {
    throw new Error('Neplatná štruktúra odpovede z Open-Meteo');
  }

  const tempC = Number(cur.temperature_2m.toFixed(1));
  const cloudsPct = Math.round(cur.cloud_cover);
  const humidityPct = Math.round(cur.relative_humidity_2m);
  const dewPointC =
    typeof cur.dew_point_2m === 'number'
      ? Number(cur.dew_point_2m.toFixed(1))
      : computeDewPointNumber(tempC, humidityPct);
  const windMs = Number(cur.wind_speed_10m.toFixed(1));
  const windDirDeg =
    typeof cur.wind_direction_10m === 'number' ? Math.round(cur.wind_direction_10m) : 0;
  const pressureHpa = Math.round(cur.surface_pressure);
  const visibilityKm =
    typeof cur.visibility === 'number' ? Number((cur.visibility / 1000).toFixed(1)) : 24.0;
  const precipMm =
    typeof cur.precipitation === 'number' ? Number(cur.precipitation.toFixed(1)) : 0;

  const { hourly, currentPrecipProbPct } = parseHourlyForecast(
    obj?.hourly,
    typeof cur.time === 'string' ? cur.time : undefined,
    fetchedAt,
    {
      tempC,
      dewPointC,
      cloudsPct,
      humidityPct,
      windMs,
      windDirDeg,
      pressureHpa,
      visibilityKm,
      precipMm,
    }
  );

  const daily = parseDailyForecast(obj?.daily, obj?.hourly, fetchedAt);

  const precipProbPct =
    typeof cur.precipitation_probability === 'number'
      ? Math.round(cur.precipitation_probability)
      : currentPrecipProbPct;

  const windCompass = formatCompassDirectionSk(windDirDeg);
  const isGood = cloudsPct <= 30 && precipProbPct <= 25 && precipMm === 0;
  const statusLabel =
    precipMm > 0 || precipProbPct >= 60
      ? 'Zrážky · Nevhodné na pozorovanie'
      : cloudsPct <= 25
      ? 'Výborné na pozorovanie'
      : cloudsPct <= 55
      ? 'Polojasno · Podmienené'
      : 'Zamračené · Nevhodné na pozorovanie';

  const seeing = computeSeeingModel(windMs, humidityPct, cloudsPct, precipMm);
  const transparency = computeTransparencyModel(visibilityKm, humidityPct, cloudsPct);

  return {
    temperature: `${tempC.toFixed(1)} °C`,
    dewPoint: `${dewPointC.toFixed(1)} °C`,
    clouds: `${cloudsPct} %`,
    precipitationProb: `${precipProbPct} %`,
    precipitationMm: `${precipMm.toFixed(1)} mm`,
    humidity: `${humidityPct} %`,
    wind: `${windMs.toFixed(1)} m/s`,
    windDirection: `${windCompass} (${windDirDeg}°)`,
    windDirectionDeg: windDirDeg,
    pressure: `${pressureHpa} hPa`,
    visibility: `${visibilityKm.toFixed(1)} km`,
    statusLabel,
    isGood,
    sourceNote:
      'Spoločná meteorologická predpoveď Open-Meteo pre Arnutovce (48,99° N, 20,53° E · Europe/Bratislava).',
    loading: false,
    isFallback: false,
    isStale: false,
    lastUpdated: formatTimeBratislava(fetchedAt),
    lastUpdatedIso: fetchedAt.toISOString(),
    error: undefined,
    raw: {
      tempC,
      dewPointC,
      cloudsPct,
      precipProbPct,
      precipMm,
      humidityPct,
      windMs,
      windDirDeg,
      pressureHpa,
      visibilityKm,
    },
    hourly,
    daily,
    seeing,
    transparency,
  };
}

export interface FetchWeatherOptions {
  forceRefresh?: boolean;
  previousState?: WeatherState;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
  nowMs?: number;
  storage?: WeatherStorageAdapter | null;
}

export async function fetchOpenMeteoWeather(
  options: FetchWeatherOptions = {}
): Promise<WeatherState> {
  const {
    forceRefresh = false,
    previousState,
    fetchImpl = fetch,
    timeoutMs = WEATHER_TIMEOUT_MS,
    nowMs = Date.now(),
    storage,
  } = options;

  const targetStorage = storage === undefined ? getDefaultStorage() : storage;
  const persisted = readPersistedWeather(targetStorage);

  if (
    !forceRefresh &&
    persisted &&
    nowMs - persisted.cachedAt < WEATHER_CACHE_TTL_MS
  ) {
    return { ...persisted.state, loading: false, isStale: false, isFallback: false };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(OPEN_METEO_URL, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const payload: unknown = await res.json();
    const liveState = parseOpenMeteoPayload(payload, new Date(nowMs));
    writePersistedWeather({ state: liveState, cachedAt: nowMs }, targetStorage);
    return liveState;
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    const reason = isAbort
      ? 'Vypršal časový limit (8 s) pri načítaní dát z Open-Meteo.'
      : 'Nepodarilo sa spojiť so službou Open-Meteo.';

    const lastConfirmed =
      previousState && !previousState.isFallback && previousState.lastUpdated
        ? previousState
        : persisted?.state;

    if (lastConfirmed && !lastConfirmed.isFallback && lastConfirmed.lastUpdated) {
      return {
        ...lastConfirmed,
        loading: false,
        isFallback: false,
        isStale: true,
        error: `${reason} Zobrazené zastarané meranie z ${lastConfirmed.lastUpdated}.`,
      };
    }

    return {
      ...DEFAULT_WEATHER,
      loading: false,
      isFallback: true,
      isStale: false,
      lastUpdated: null,
      lastUpdatedIso: null,
      error: `${reason} Živé merania ani vyrovnávacia pamäť nie sú dostupné.`,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
