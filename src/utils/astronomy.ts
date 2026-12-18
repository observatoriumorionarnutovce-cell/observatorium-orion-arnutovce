export interface MoonPhaseInfo {
  illuminationPct: number;
  phaseNameSk: string;
  phaseNameEn: string;
  shortPhaseSk: string;
  ageDays: number;
  ageDaysFormatted: string;
  moonInterferenceSk: string;
  observingDetailSk: string;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
  elevationM?: number;
  timeZone?: string;
}

export const ARNUTOVCE_COORDS: Required<Coordinates> = {
  latitude: 48.99,
  longitude: 20.53,
  elevationM: 515,
  timeZone: 'Europe/Bratislava',
};

export interface HorizontalPosition {
  altitudeDeg: number;
  azimuthDeg: number;
  compassSk: string;
  raDeg: number;
  decDeg: number;
  isAboveHorizon: boolean;
}

export interface MoonPosition extends HorizontalPosition {
  distanceKm: number;
  illuminationPct: number;
}

export interface SunEvents {
  sunrise: Date | null;
  sunset: Date | null;
  sunriseFormatted: string;
  sunsetFormatted: string;
  dayLengthMinutes: number;
  dayLengthFormatted: string;
  solarNoon: Date | null;
  solarNoonFormatted: string;
  maxSunAltitudeDeg: number;
  civilDusk: Date | null;
  civilDawn: Date | null;
  civilDuskFormatted: string;
  civilDawnFormatted: string;
  nauticalDusk: Date | null;
  nauticalDawn: Date | null;
  nauticalDuskFormatted: string;
  nauticalDawnFormatted: string;
  astronomicalDusk: Date | null;
  astronomicalDawn: Date | null;
  astronomicalDuskFormatted: string;
  astronomicalDawnFormatted: string;
  astronomicalNightMinutes: number;
  astronomicalNightFormatted: string;
  hasAstronomicalNight: boolean;
  minSunAltitudeDeg: number;
}

export interface MoonEvents {
  moonrise: Date | null;
  moonset: Date | null;
  moonriseFormatted: string;
  moonsetFormatted: string;
  isUpNow: boolean;
}

export interface NightCurvePoint {
  timeIso: string;
  hourLabel: string;
  sunAltitudeDeg: number;
  moonAltitudeDeg: number;
}

export interface AstronomicalSnapshot {
  timestampIso: string;
  coordinates: Required<Coordinates>;
  sunPosition: HorizontalPosition;
  moonPosition: MoonPosition;
  moonPhase: MoonPhaseInfo;
  sunEvents: SunEvents;
  moonEvents: MoonEvents;
  nightCurve: NightCurvePoint[];
}

const SYNODIC_MONTH_DAYS = 29.53058867;
// Reference astronomical new moon (2000-01-06 18:14 UTC)
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14, 0);

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function normalizeDeg(deg: number): number {
  const m = deg % 360;
  return m < 0 ? m + 360 : m;
}

function sinD(deg: number): number {
  return Math.sin(deg * DEG_TO_RAD);
}

function cosD(deg: number): number {
  return Math.cos(deg * DEG_TO_RAD);
}

export function formatCompassDirectionSk(azimuthDeg: number): string {
  const dirs = ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'];
  const idx = Math.round(normalizeDeg(azimuthDeg) / 45) % 8;
  return dirs[idx];
}

export function getJulianDate(date: Date): number {
  return date.getTime() / 86_400_000 + 2440587.5;
}

/**
 * Greenwich Mean Sidereal Time in degrees [0, 360) per Meeus Ch. 12.
 */
export function getGMSTDeg(jd: number): number {
  const T = (jd - 2451545.0) / 36525.0;
  const gmst =
    280.46061837 +
    360.98564736629 * (jd - 2451545.0) +
    0.000387933 * T * T -
    (T * T * T) / 38710000.0;
  return normalizeDeg(gmst);
}

function equatorialToHorizontal(
  raDeg: number,
  decDeg: number,
  jd: number,
  latitudeDeg: number,
  longitudeDeg: number
): { altitudeDeg: number; azimuthDeg: number } {
  const lstDeg = normalizeDeg(getGMSTDeg(jd) + longitudeDeg);
  const haRad = normalizeDeg(lstDeg - raDeg) * DEG_TO_RAD;
  const latRad = latitudeDeg * DEG_TO_RAD;
  const decRad = decDeg * DEG_TO_RAD;

  const sinAlt =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));

  // Azimuth measured North -> East -> South -> West [0, 360)
  const y = -Math.sin(haRad) * Math.cos(decRad);
  const x =
    Math.cos(latRad) * Math.sin(decRad) -
    Math.sin(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const azimuthDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);

  return {
    altitudeDeg: altRad * RAD_TO_DEG,
    azimuthDeg,
  };
}

export function computeEquatorialToHorizontal(
  raHours: number,
  decDeg: number,
  date: Date = new Date(),
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude
): { altitudeDeg: number; azimuthDeg: number; compassSk: string; isAboveHorizon: boolean } {
  const jd = getJulianDate(date);
  const raDeg = normalizeDeg(raHours * 15);
  const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
    raDeg,
    decDeg,
    jd,
    latitudeDeg,
    longitudeDeg
  );
  return {
    altitudeDeg: Number(altitudeDeg.toFixed(1)),
    azimuthDeg: Number(azimuthDeg.toFixed(1)),
    compassSk: formatCompassDirectionSk(azimuthDeg),
    isAboveHorizon: altitudeDeg > 0,
  };
}

function eclipticToEquatorial(lambdaDeg: number, betaDeg: number, epsilonDeg: number): {
  raDeg: number;
  decDeg: number;
} {
  const lam = lambdaDeg * DEG_TO_RAD;
  const bet = betaDeg * DEG_TO_RAD;
  const eps = epsilonDeg * DEG_TO_RAD;

  const sinDec = Math.sin(bet) * Math.cos(eps) + Math.cos(bet) * Math.sin(eps) * Math.sin(lam);
  const decRad = Math.asin(Math.max(-1, Math.min(1, sinDec)));

  const y = Math.sin(lam) * Math.cos(eps) - Math.tan(bet) * Math.sin(eps);
  const x = Math.cos(lam);
  const raDeg = normalizeDeg(Math.atan2(y, x) * RAD_TO_DEG);

  return {
    raDeg,
    decDeg: decRad * RAD_TO_DEG,
  };
}

function meanObliquityDeg(T: number): number {
  const seconds = 21.448 - T * (46.815 + T * (0.00059 - T * 0.001813));
  return 23 + 26 / 60 + seconds / 3600;
}

/**
 * Low-precision solar position accurate to ~0.01° (Meeus Ch. 25 / NOAA).
 */
export function computeSunPosition(
  date: Date = new Date(),
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude
): HorizontalPosition {
  const jd = getJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;

  const L0 = normalizeDeg(280.46646 + T * (36000.76983 + 0.0003032 * T));
  const M = normalizeDeg(357.52911 + T * (35999.05029 - 0.0001537 * T));
  const C =
    (1.914602 - T * (0.004817 + 0.000014 * T)) * sinD(M) +
    (0.019993 - 0.000101 * T) * sinD(2 * M) +
    0.000289 * sinD(3 * M);

  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const apparentLong = trueLong - 0.00569 - 0.00478 * sinD(omega);
  const epsilon = meanObliquityDeg(T) + 0.00256 * cosD(omega);

  const { raDeg, decDeg } = eclipticToEquatorial(apparentLong, 0, epsilon);
  const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
    raDeg,
    decDeg,
    jd,
    latitudeDeg,
    longitudeDeg
  );

  return {
    altitudeDeg,
    azimuthDeg,
    compassSk: formatCompassDirectionSk(azimuthDeg),
    raDeg,
    decDeg,
    isAboveHorizon: altitudeDeg > -0.833,
  };
}

/**
 * Lunar position using Meeus Ch. 47 main periodic terms + topocentric diurnal parallax.
 */
export function computeMoonPosition(
  date: Date = new Date(),
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude
): MoonPosition {
  const jd = getJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;

  const Lp = normalizeDeg(
    218.3164477 +
      481267.88123421 * T -
      0.0015786 * T * T +
      (T * T * T) / 538841 -
      (T * T * T * T) / 65194000
  );
  const D = normalizeDeg(
    297.8501921 +
      445267.1114034 * T -
      0.0018819 * T * T +
      (T * T * T) / 545868 -
      (T * T * T * T) / 113065000
  );
  const M = normalizeDeg(
    357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + (T * T * T) / 24490000
  );
  const Mp = normalizeDeg(
    134.9633964 +
      477198.8675055 * T +
      0.0087414 * T * T +
      (T * T * T) / 69699 -
      (T * T * T * T) / 14712000
  );
  const F = normalizeDeg(
    93.272095 +
      483202.0175233 * T -
      0.0036539 * T * T -
      (T * T * T) / 3526000 +
      (T * T * T * T) / 863310000
  );

  const E = 1 - 0.002516 * T - 0.0000074 * T * T;
  const E2 = E * E;

  const A1 = normalizeDeg(119.75 + 131.849 * T);
  const A2 = normalizeDeg(53.09 + 479264.29 * T);
  const A3 = normalizeDeg(313.45 + 481266.484 * T);

  // Main ecliptic longitude & distance terms (0.000001 deg / km units from Meeus Table 47.A)
  const sumL =
    6288774 * sinD(Mp) +
    1274027 * sinD(2 * D - Mp) +
    658314 * sinD(2 * D) +
    213618 * sinD(2 * Mp) -
    185116 * E * sinD(M) -
    114332 * sinD(2 * F) +
    58793 * sinD(2 * D - 2 * Mp) +
    57066 * E * sinD(2 * D - M - Mp) +
    53322 * sinD(2 * D + Mp) +
    45758 * E * sinD(2 * D - M) -
    40923 * E * sinD(M - Mp) -
    34720 * sinD(D) -
    30383 * E * sinD(M + Mp) +
    15327 * sinD(2 * D - 2 * F) -
    12528 * sinD(Mp + 2 * F) +
    10980 * sinD(Mp - 2 * F) +
    10675 * sinD(4 * D - Mp) +
    10034 * sinD(3 * Mp) +
    8548 * sinD(4 * D - 2 * Mp) -
    7888 * E * sinD(2 * D + M - Mp) -
    6766 * E * sinD(2 * D + M) -
    5163 * sinD(D - Mp) +
    4987 * E * sinD(D + M) +
    4036 * E * sinD(2 * D - M + Mp) +
    3994 * sinD(2 * D + 2 * Mp) +
    3861 * sinD(4 * D) +
    3665 * sinD(2 * D - 3 * Mp) -
    2689 * E * sinD(M - 2 * Mp) -
    2602 * sinD(2 * D - Mp + 2 * F) +
    2390 * E * sinD(2 * D - M - 2 * Mp) -
    2348 * sinD(D + Mp) +
    2236 * E2 * sinD(2 * D - 2 * M) -
    2120 * E * sinD(M + 2 * Mp) -
    2069 * E2 * sinD(2 * M) +
    2048 * E2 * sinD(2 * D - 2 * M - Mp) +
    3958 * sinD(A1) +
    1962 * sinD(Lp - F) +
    318 * sinD(A2);

  const sumR =
    -20905355 * cosD(Mp) -
    3699111 * cosD(2 * D - Mp) -
    2955968 * cosD(2 * D) -
    569925 * cosD(2 * Mp) +
    48888 * E * cosD(M) -
    3149 * cosD(2 * F) +
    246158 * cosD(2 * D - 2 * Mp) -
    152138 * E * cosD(2 * D - M - Mp) -
    170733 * cosD(2 * D + Mp) -
    204586 * E * cosD(2 * D - M) -
    129620 * E * cosD(M - Mp) +
    108743 * cosD(D) +
    104755 * E * cosD(M + Mp) +
    79661 * cosD(Mp - 2 * F) +
    48828 * cosD(2 * D + 2 * F);

  // Main ecliptic latitude terms (Meeus Table 47.B)
  const sumB =
    5128122 * sinD(F) +
    280602 * sinD(Mp + F) +
    277693 * sinD(Mp - F) +
    173237 * sinD(2 * D - F) +
    55413 * sinD(2 * D - Mp + F) +
    46271 * sinD(2 * D - Mp - F) +
    32573 * sinD(2 * D + F) +
    17198 * sinD(2 * Mp + F) +
    9266 * sinD(2 * D + Mp - F) +
    8822 * sinD(2 * Mp - F) +
    8216 * E * sinD(2 * D - M - F) +
    4324 * sinD(2 * D - 2 * Mp - F) +
    4200 * sinD(2 * D + Mp + F) -
    2235 * sinD(Lp) +
    382 * sinD(A3) +
    175 * sinD(A1 - F) +
    175 * sinD(A1 + F);

  const lambda = normalizeDeg(Lp + sumL / 1_000_000);
  const beta = sumB / 1_000_000;
  const distanceKm = 385000.56 + sumR / 1000;
  const omega = 125.04452 - 1934.136261 * T;
  const epsilon = meanObliquityDeg(T) + 0.00256 * cosD(omega);

  const { raDeg, decDeg } = eclipticToEquatorial(lambda, beta, epsilon);

  // Topocentric conversion (parallax matters significantly ~1° for Moon)
  const earthRadiusKm = 6378.14;
  const sinPi = earthRadiusKm / distanceKm;
  const lstDeg = normalizeDeg(getGMSTDeg(jd) + longitudeDeg);
  const haRad = normalizeDeg(lstDeg - raDeg) * DEG_TO_RAD;
  const latRad = latitudeDeg * DEG_TO_RAD;
  const decRad = decDeg * DEG_TO_RAD;

  // Oblate Earth geocentric coordinates (u, rhoSinPhi, rhoCosPhi)
  const u = Math.atan(0.99664719 * Math.tan(latRad));
  const rhoSinPhi = 0.99664719 * Math.sin(u);
  const rhoCosPhi = Math.cos(u);

  const cosDec = Math.cos(decRad);
  const deltaRaRad = Math.atan2(
    -rhoCosPhi * sinPi * Math.sin(haRad),
    cosDec - rhoCosPhi * sinPi * Math.cos(haRad)
  );
  const topoRaDeg = normalizeDeg(raDeg + deltaRaRad * RAD_TO_DEG);
  const topoDecDeg =
    Math.atan2(
      (Math.sin(decRad) - rhoSinPhi * sinPi) * Math.cos(deltaRaRad),
      cosDec - rhoCosPhi * sinPi * Math.cos(haRad)
    ) * RAD_TO_DEG;

  const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
    topoRaDeg,
    topoDecDeg,
    jd,
    latitudeDeg,
    longitudeDeg
  );

  // Illumination from Moon-Sun elongation
  const phaseAngleDeg = 180 - D - 6.289 * sinD(Mp) + 2.1 * sinD(M) - 1.274 * sinD(2 * D - Mp) - 0.658 * sinD(2 * D);
  const illuminationPct = Math.round(((1 + cosD(phaseAngleDeg)) / 2) * 100);

  return {
    altitudeDeg,
    azimuthDeg,
    compassSk: formatCompassDirectionSk(azimuthDeg),
    raDeg: topoRaDeg,
    decDeg: topoDecDeg,
    distanceKm: Math.round(distanceKm),
    illuminationPct: Math.max(0, Math.min(100, illuminationPct)),
    isAboveHorizon: altitudeDeg > -0.57,
  };
}

/**
 * Formats Date to HH:MM in target IANA time zone (Europe/Bratislava).
 */
export function formatTimeInZone(
  date: Date | null,
  timeZone: string = ARNUTOVCE_COORDS.timeZone
): string {
  if (!date || Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat('sk-SK', {
      hour: '2-digit',
      minute: '2-digit',
      timeZone,
    }).format(date);
  } catch {
    const h = date.getHours().toString().padStart(2, '0');
    const m = date.getMinutes().toString().padStart(2, '0');
    return `${h}:${m}`;
  }
}

/**
 * Finds UTC timestamp corresponding to YYYY-MM-DD HH:00:00 in the given IANA timezone.
 */
function getLocalMidnightUtcMs(date: Date, timeZone: string): number {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = Number(parts.find((p) => p.type === 'year')?.value);
    const m = Number(parts.find((p) => p.type === 'month')?.value);
    const d = Number(parts.find((p) => p.type === 'day')?.value);
    const guessUtc = Date.UTC(y, m - 1, d, 0, 0, 0);

    // Determine timezone offset at guessUtc (CET=+1h, CEST=+2h for Europe/Bratislava)
    const tzStr = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(guessUtc));
    const [datePart, timePart] = tzStr.split(', ');
    const [mm, dd, yyyy] = datePart.split('/').map(Number);
    const [hh, min] = timePart.split(':').map(Number);
    const actualShownUtc = Date.UTC(yyyy, mm - 1, dd, hh === 24 ? 0 : hh, min, 0);
    const offsetMs = actualShownUtc - guessUtc;
    return guessUtc - offsetMs;
  } catch {
    const local = new Date(date);
    local.setHours(0, 0, 0, 0);
    return local.getTime();
  }
}

function findHorizonCrossings(
  startMs: number,
  endMs: number,
  targetAltDeg: number,
  evalAltitude: (ms: number) => number,
  stepMinutes = 10
): { rising: Date | null; setting: Date | null; minAltDeg: number } {
  const stepMs = stepMinutes * 60_000;
  let rising: Date | null = null;
  let setting: Date | null = null;

  let prevMs = startMs;
  let prevVal = evalAltitude(prevMs) - targetAltDeg;
  let minAltDeg = prevVal + targetAltDeg;

  for (let t = startMs + stepMs; t <= endMs; t += stepMs) {
    const alt = evalAltitude(t);
    if (alt < minAltDeg) minAltDeg = alt;
    const curVal = alt - targetAltDeg;

    if (prevVal < 0 && curVal >= 0 && rising === null) {
      let lo = prevMs;
      let hi = t;
      for (let i = 0; i < 16; i += 1) {
        const mid = (lo + hi) / 2;
        if (evalAltitude(mid) - targetAltDeg < 0) lo = mid;
        else hi = mid;
      }
      rising = new Date(Math.round((lo + hi) / 2));
    } else if (prevVal >= 0 && curVal < 0 && setting === null) {
      let lo = prevMs;
      let hi = t;
      for (let i = 0; i < 16; i += 1) {
        const mid = (lo + hi) / 2;
        if (evalAltitude(mid) - targetAltDeg >= 0) lo = mid;
        else hi = mid;
      }
      setting = new Date(Math.round((lo + hi) / 2));
    }

    prevMs = t;
    prevVal = curVal;
  }

  return { rising, setting, minAltDeg };
}

function formatDurationSk(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m} min`;
  return `${h} h ${m.toString().padStart(2, '0')} min`;
}

/**
 * Computes local sunrise/sunset (-0.833°), civil (-6°), nautical (-12°), and
 * tonight's astronomical twilight (-18°) plus solar noon & day length for Arnutovce.
 */
export function computeSunEvents(
  date: Date = new Date(),
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude,
  timeZone: string = ARNUTOVCE_COORDS.timeZone
): SunEvents {
  const dayStartMs = getLocalMidnightUtcMs(date, timeZone);
  const dayEndMs = dayStartMs + 24 * 3600_000;
  const evalSun = (ms: number) =>
    computeSunPosition(new Date(ms), latitudeDeg, longitudeDeg).altitudeDeg;

  // Sunrise & sunset within current calendar day [00:00, 24:00]
  const dayHorizon = findHorizonCrossings(dayStartMs, dayEndMs, -0.833, evalSun);
  const dayLengthMinutes =
    dayHorizon.rising && dayHorizon.setting
      ? Math.max(
          0,
          Math.round((dayHorizon.setting.getTime() - dayHorizon.rising.getTime()) / 60_000)
        )
      : 0;

  // Solar noon & maximum altitude between 09:00 and 15:00 local time
  let bestNoonMs = dayStartMs + 12 * 3600_000;
  let maxSunAlt = evalSun(bestNoonMs);
  for (let ms = dayStartMs + 9 * 3600_000; ms <= dayStartMs + 15 * 3600_000; ms += 60_000) {
    const alt = evalSun(ms);
    if (alt > maxSunAlt) {
      maxSunAlt = alt;
      bestNoonMs = ms;
    }
  }
  const solarNoon = new Date(bestNoonMs);

  // Tonight's twilight crossings [local 12:00 today, local 12:00 tomorrow]
  const noonStartMs = dayStartMs + 12 * 3600_000;
  const noonEndMs = noonStartMs + 24 * 3600_000;
  const civilCrossings = findHorizonCrossings(noonStartMs, noonEndMs, -6.0, evalSun);
  const nauticalCrossings = findHorizonCrossings(noonStartMs, noonEndMs, -12.0, evalSun);
  const astroNightCrossings = findHorizonCrossings(noonStartMs, noonEndMs, -18.0, evalSun);

  const civilDusk = civilCrossings.setting;
  const civilDawn = civilCrossings.rising;
  const nauticalDusk = nauticalCrossings.setting;
  const nauticalDawn = nauticalCrossings.rising;
  const astronomicalDusk = astroNightCrossings.setting;
  const astronomicalDawn = astroNightCrossings.rising;
  const hasAstronomicalNight = Boolean(astronomicalDusk && astronomicalDawn);
  const astronomicalNightMinutes =
    astronomicalDusk && astronomicalDawn
      ? Math.max(0, Math.round((astronomicalDawn.getTime() - astronomicalDusk.getTime()) / 60_000))
      : 0;

  return {
    sunrise: dayHorizon.rising,
    sunset: dayHorizon.setting,
    sunriseFormatted: formatTimeInZone(dayHorizon.rising, timeZone),
    sunsetFormatted: formatTimeInZone(dayHorizon.setting, timeZone),
    dayLengthMinutes,
    dayLengthFormatted: dayLengthMinutes > 0 ? formatDurationSk(dayLengthMinutes) : '—',
    solarNoon,
    solarNoonFormatted: formatTimeInZone(solarNoon, timeZone),
    maxSunAltitudeDeg: Number(maxSunAlt.toFixed(1)),
    civilDusk,
    civilDawn,
    civilDuskFormatted: formatTimeInZone(civilDusk, timeZone),
    civilDawnFormatted: formatTimeInZone(civilDawn, timeZone),
    nauticalDusk,
    nauticalDawn,
    nauticalDuskFormatted: formatTimeInZone(nauticalDusk, timeZone),
    nauticalDawnFormatted: formatTimeInZone(nauticalDawn, timeZone),
    astronomicalDusk,
    astronomicalDawn,
    astronomicalDuskFormatted: formatTimeInZone(astronomicalDusk, timeZone),
    astronomicalDawnFormatted: formatTimeInZone(astronomicalDawn, timeZone),
    astronomicalNightMinutes,
    astronomicalNightFormatted: hasAstronomicalNight
      ? formatDurationSk(astronomicalNightMinutes)
      : `Bez plnej tmy (min. ${astroNightCrossings.minAltDeg.toFixed(1)}°)`,
    hasAstronomicalNight,
    minSunAltitudeDeg: Number(astroNightCrossings.minAltDeg.toFixed(1)),
  };
}

/**
 * Computes today's moonrise & moonset times (-0.825° topocentric center = upper limb on horizon).
 */
export function computeMoonEvents(
  date: Date = new Date(),
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude,
  timeZone: string = ARNUTOVCE_COORDS.timeZone
): MoonEvents {
  const dayStartMs = getLocalMidnightUtcMs(date, timeZone);
  const dayEndMs = dayStartMs + 24 * 3600_000;
  const evalMoon = (ms: number) =>
    computeMoonPosition(new Date(ms), latitudeDeg, longitudeDeg).altitudeDeg;

  const crossings = findHorizonCrossings(dayStartMs, dayEndMs, -0.825, evalMoon, 10);
  const currentPos = computeMoonPosition(date, latitudeDeg, longitudeDeg);

  return {
    moonrise: crossings.rising,
    moonset: crossings.setting,
    moonriseFormatted: crossings.rising
      ? formatTimeInZone(crossings.rising, timeZone)
      : 'Nevychádza dnes',
    moonsetFormatted: crossings.setting
      ? formatTimeInZone(crossings.setting, timeZone)
      : 'Nezapadá dnes',
    isUpNow: currentPos.altitudeDeg > -0.825,
  };
}

/**
 * Computes full solar/lunar ephemeris snapshot + night altitude curve for Sky Monitor.
 */
export function computeAstronomicalSnapshot(
  date: Date = new Date(),
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude,
  timeZone: string = ARNUTOVCE_COORDS.timeZone
): AstronomicalSnapshot {
  const sunPosition = computeSunPosition(date, latitudeDeg, longitudeDeg);
  const moonPosition = computeMoonPosition(date, latitudeDeg, longitudeDeg);
  const moonPhase = computeMoonPhaseInfo(date);
  const sunEvents = computeSunEvents(date, latitudeDeg, longitudeDeg, timeZone);
  const moonEvents = computeMoonEvents(date, latitudeDeg, longitudeDeg, timeZone);

  // Build 16-hour night curve starting from local 15:00 today to 07:00 tomorrow
  const dayStartMs = getLocalMidnightUtcMs(date, timeZone);
  const curveStartMs = dayStartMs + 15 * 3600_000;
  const nightCurve: NightCurvePoint[] = [];
  for (let h = 0; h <= 16; h += 1) {
    const pointDate = new Date(curveStartMs + h * 3600_000);
    const sPos = computeSunPosition(pointDate, latitudeDeg, longitudeDeg);
    const mPos = computeMoonPosition(pointDate, latitudeDeg, longitudeDeg);
    nightCurve.push({
      timeIso: pointDate.toISOString(),
      hourLabel: formatTimeInZone(pointDate, timeZone),
      sunAltitudeDeg: Number(sPos.altitudeDeg.toFixed(1)),
      moonAltitudeDeg: Number(mPos.altitudeDeg.toFixed(1)),
    });
  }

  return {
    timestampIso: date.toISOString(),
    coordinates: {
      latitude: latitudeDeg,
      longitude: longitudeDeg,
      elevationM: ARNUTOVCE_COORDS.elevationM,
      timeZone,
    },
    sunPosition,
    moonPosition,
    moonPhase,
    sunEvents,
    moonEvents,
    nightCurve,
  };
}

/**
 * Unified synodic lunar phase calculator used across Domov, Obloha dnes, and Pozorovanie.
 */
export function computeMoonPhaseInfo(date: Date = new Date()): MoonPhaseInfo {
  const diffDays = (date.getTime() - KNOWN_NEW_MOON_UTC) / 86_400_000;
  const ageDays = ((diffDays % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const phaseFraction = ageDays / SYNODIC_MONTH_DAYS;
  const illuminationPct = Math.round(((1 - Math.cos(2 * Math.PI * phaseFraction)) / 2) * 100);

  let phaseNameSk = 'Nov';
  let phaseNameEn = 'New Moon';
  let shortPhaseSk = 'Nov';
  let observingDetailSk = 'Ideálna tma pre hlboký vesmír (galaxie a hmloviny).';

  if (phaseFraction > 0.03 && phaseFraction < 0.22) {
    phaseNameSk = 'Dorastajúci kosák';
    phaseNameEn = 'Waxing Crescent';
    shortPhaseSk = 'Dorastajúci';
    observingDetailSk = 'Ostré tiene kráterov pozdĺž večerného terminátora a stále tmavá obloha.';
  } else if (phaseFraction >= 0.22 && phaseFraction <= 0.28) {
    phaseNameSk = 'Prvá štvrť';
    phaseNameEn = 'First Quarter';
    shortPhaseSk = 'Prvá štvrť';
    observingDetailSk = 'Najkontrastnejší pohľad na pohorie Apeniny, krátery a mesačné moria.';
  } else if (phaseFraction > 0.28 && phaseFraction < 0.47) {
    phaseNameSk = 'Dorastajúci Mesiac';
    phaseNameEn = 'Waxing Gibbous';
    shortPhaseSk = 'Dorastajúci';
    observingDetailSk = 'Jasný mesačný kotúč vhodný na pozorovanie lúčovitých kráterov a planét.';
  } else if (phaseFraction >= 0.47 && phaseFraction <= 0.53) {
    phaseNameSk = 'Spln';
    phaseNameEn = 'Full Moon';
    shortPhaseSk = 'Spln';
    observingDetailSk = 'Maximálny jas kotúča — odporúčame mesačný filter a jasné planéty.';
  } else if (phaseFraction > 0.53 && phaseFraction < 0.72) {
    phaseNameSk = 'Ubúdajúci Mesiac';
    phaseNameEn = 'Waning Gibbous';
    shortPhaseSk = 'Ubúdajúci';
    observingDetailSk = 'Vychádza neskôr večer; začiatok noci zostáva vhodný na hlboký vesmír.';
  } else if (phaseFraction >= 0.72 && phaseFraction <= 0.78) {
    phaseNameSk = 'Posledná štvrť';
    phaseNameEn = 'Last Quarter';
    shortPhaseSk = 'Posledná štvrť';
    observingDetailSk = 'Bezmesačný prvý polčas noci ideálny na galaxie a hmloviny.';
  } else if (phaseFraction > 0.78 && phaseFraction <= 0.97) {
    phaseNameSk = 'Ubúdajúci kosák';
    phaseNameEn = 'Waning Crescent';
    shortPhaseSk = 'Ubúdajúci';
    observingDetailSk = 'Minimálne rušenie večerného pozorovania, viditeľný nadránom.';
  }

  const moonInterferenceSk =
    illuminationPct <= 25
      ? 'Nízke rušenie · vhodné pre galaxie a hmloviny'
      : illuminationPct <= 60
      ? 'Stredné rušenie · výborné pre mesačný terminátor a planéty'
      : 'Vysoký mesačný jas · sústreďte sa na planéty, dvojhviezdy a Mesiac';

  return {
    illuminationPct,
    phaseNameSk,
    phaseNameEn,
    shortPhaseSk,
    ageDays,
    ageDaysFormatted: ageDays.toFixed(1),
    moonInterferenceSk,
    observingDetailSk,
  };
}

export function computeDewPointCelsius(tempStr: string, humidityStr: string): string {
  const t = parseFloat(tempStr.replace(',', '.'));
  const rh = parseFloat(humidityStr.replace(',', '.'));
  if (Number.isNaN(t) || Number.isNaN(rh) || rh <= 0) return '—';
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * t) / (b + t) + Math.log(rh / 100);
  const dew = (b * alpha) / (a - alpha);
  return `${dew.toFixed(1)} °C`;
}

export function computeDewPointNumber(tempC: number, humidityPct: number): number {
  if (!Number.isFinite(tempC) || !Number.isFinite(humidityPct) || humidityPct <= 0) {
    return tempC;
  }
  const a = 17.27;
  const b = 237.7;
  const alpha = (a * tempC) / (b + tempC) + Math.log(Math.max(1, Math.min(100, humidityPct)) / 100);
  return Number(((b * alpha) / (a - alpha)).toFixed(1));
}

export interface LunarMilestone {
  id: string;
  date: Date;
  dateFormatted: string;
  timeFormatted: string;
  phaseType: 'new' | 'first-quarter' | 'full' | 'last-quarter';
  phaseLabelSk: string;
  illuminationPct: number;
}

export interface LunarCalendarDay {
  day: number;
  dateIso: string;
  dateFormatted: string;
  phaseNameSk: string;
  shortPhaseSk: string;
  illuminationPct: number;
  ageDays: number;
  milestoneType: 'new' | 'first-quarter' | 'full' | 'last-quarter' | null;
}

function getMoonSunElongationDeg(ms: number): number {
  const jd = getJulianDate(new Date(ms));
  const T = (jd - 2451545.0) / 36525.0;
  const D = normalizeDeg(
    297.8501921 +
      445267.1114034 * T -
      0.0018819 * T * T +
      (T * T * T) / 545868 -
      (T * T * T * T) / 113065000
  );
  const M = normalizeDeg(
    357.5291092 + 35999.0502909 * T - 0.0001536 * T * T + (T * T * T) / 24490000
  );
  const Mp = normalizeDeg(
    134.9633964 +
      477198.8675055 * T +
      0.0087414 * T * T +
      (T * T * T) / 69699 -
      (T * T * T * T) / 14712000
  );
  // First-order correction to mean elongation D using major Moon/Sun anomalies
  return normalizeDeg(D + 6.289 * sinD(Mp) - 2.1 * sinD(M) + 1.274 * sinD(2 * D - Mp));
}

function shortestAngleDiffDeg(currentDeg: number, targetDeg: number): number {
  let diff = currentDeg - targetDeg;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return diff;
}

function formatDateSk(date: Date, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat('sk-SK', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone,
    }).format(date);
  } catch {
    return date.toISOString().slice(0, 10);
  }
}

/**
 * Computes upcoming primary lunar phases (Nov, Prvá štvrť, Spln, Posledná štvrť).
 */
export function computeUpcomingLunarMilestones(
  fromDate: Date = new Date(),
  count = 6,
  timeZone: string = ARNUTOVCE_COORDS.timeZone
): LunarMilestone[] {
  const synodicMs = SYNODIC_MONTH_DAYS * 86_400_000;
  const fromMs = fromDate.getTime();
  const baseK = Math.floor((fromMs - KNOWN_NEW_MOON_UTC) / synodicMs) - 1;

  const targets: Array<{
    fraction: number;
    angleDeg: number;
    phaseType: LunarMilestone['phaseType'];
    phaseLabelSk: string;
    illuminationPct: number;
  }> = [
    { fraction: 0, angleDeg: 0, phaseType: 'new', phaseLabelSk: 'Nov', illuminationPct: 0 },
    {
      fraction: 0.25,
      angleDeg: 90,
      phaseType: 'first-quarter',
      phaseLabelSk: 'Prvá štvrť',
      illuminationPct: 50,
    },
    { fraction: 0.5, angleDeg: 180, phaseType: 'full', phaseLabelSk: 'Spln', illuminationPct: 100 },
    {
      fraction: 0.75,
      angleDeg: 270,
      phaseType: 'last-quarter',
      phaseLabelSk: 'Posledná štvrť',
      illuminationPct: 50,
    },
  ];

  const milestones: LunarMilestone[] = [];
  for (let cycle = baseK; milestones.length < count + 4 && cycle < baseK + 6; cycle += 1) {
    for (const target of targets) {
      let estMs = KNOWN_NEW_MOON_UTC + (cycle + target.fraction) * synodicMs;
      // Refine via 5 secant/rate steps (~12.19 deg/day elongation rate)
      for (let i = 0; i < 5; i += 1) {
        const currentAngle = getMoonSunElongationDeg(estMs);
        const diffDeg = shortestAngleDiffDeg(currentAngle, target.angleDeg);
        estMs -= (diffDeg / 12.19075) * 86_400_000;
      }
      if (estMs >= fromMs - 3600_000) {
        const dt = new Date(Math.round(estMs));
        milestones.push({
          id: `${target.phaseType}-${dt.toISOString().slice(0, 10)}`,
          date: dt,
          dateFormatted: formatDateSk(dt, timeZone),
          timeFormatted: formatTimeInZone(dt, timeZone),
          phaseType: target.phaseType,
          phaseLabelSk: target.phaseLabelSk,
          illuminationPct: target.illuminationPct,
        });
      }
    }
  }

  milestones.sort((a, b) => a.date.getTime() - b.date.getTime());
  return milestones.filter((m) => m.date.getTime() >= fromMs).slice(0, count);
}

/**
 * Generates per-day lunar phase data for an entire calendar month.
 */
export function computeLunarMonthCalendar(
  year: number,
  month1Based: number,
  timeZone: string = ARNUTOVCE_COORDS.timeZone
): LunarCalendarDay[] {
  const daysInMonth = new Date(Date.UTC(year, month1Based, 0)).getUTCDate();
  const monthStart = new Date(Date.UTC(year, month1Based - 1, 1, 0, 0, 0));
  const milestones = computeUpcomingLunarMilestones(
    new Date(monthStart.getTime() - 2 * 86_400_000),
    8,
    timeZone
  );

  const milestoneByDay = new Map<string, LunarMilestone['phaseType']>();
  for (const m of milestones) {
    const key = m.date.toISOString().slice(0, 10);
    milestoneByDay.set(key, m.phaseType);
  }

  const days: LunarCalendarDay[] = [];
  for (let d = 1; d <= daysInMonth; d += 1) {
    const sampleDate = new Date(Date.UTC(year, month1Based - 1, d, 20, 0, 0));
    const dateIso = sampleDate.toISOString().slice(0, 10);
    const phase = computeMoonPhaseInfo(sampleDate);
    days.push({
      day: d,
      dateIso,
      dateFormatted: formatDateSk(sampleDate, timeZone),
      phaseNameSk: phase.phaseNameSk,
      shortPhaseSk: phase.shortPhaseSk,
      illuminationPct: phase.illuminationPct,
      ageDays: Number(phase.ageDays.toFixed(1)),
      milestoneType: milestoneByDay.get(dateIso) ?? null,
    });
  }
  return days;
}

export type PlanetId = 'merkur' | 'venusa' | 'mars' | 'jupiter' | 'saturn' | 'uran' | 'neptun';

export interface PlanetEphemeris {
  id: PlanetId;
  nameSk: string;
  categorySk: string;
  raDeg: number;
  raHoursFormatted: string;
  decDeg: number;
  decFormatted: string;
  altitudeDeg: number;
  azimuthDeg: number;
  compassSk: string;
  isAboveHorizon: boolean;
  earthDistanceAu: number;
  sunDistanceAu: number;
  solarElongationDeg: number;
  angularDiameterArcsec: number;
  visibilityStatusSk: string;
  observingTipSk: string;
  recommendedEyepiece: string;
  encyclopediaArticleId: string;
}

interface KeplerianElementSet {
  id: PlanetId | 'earth';
  nameSk: string;
  categorySk: string;
  radiusKm: number;
  recommendedEyepiece: string;
  observingTipSk: string;
  encyclopediaArticleId: string;
  // J2000 elements + rates per Julian century (Standish / JPL 1800-2050 AD)
  a0: number;
  aDot: number;
  e0: number;
  eDot: number;
  i0: number;
  iDot: number;
  L0: number;
  LDot: number;
  wBar0: number;
  wBarDot: number;
  node0: number;
  nodeDot: number;
}

const PLANET_ELEMENTS: KeplerianElementSet[] = [
  {
    id: 'merkur',
    nameSk: 'Merkúr',
    categorySk: 'Terestrická planéta',
    radiusKm: 2439.7,
    recommendedEyepiece: '10 mm + 2x Barlow (130×)',
    observingTipSk: 'Pozorujte tesne po západe alebo pred východom Slnka nízko nad obzorom.',
    encyclopediaArticleId: 'merkur',
    a0: 0.38709927,
    aDot: 0.00000037,
    e0: 0.20563593,
    eDot: 0.00001906,
    i0: 7.00497902,
    iDot: -0.00594749,
    L0: 252.2503235,
    LDot: 149472.67411175,
    wBar0: 77.45779628,
    wBarDot: 0.16047689,
    node0: 48.33076593,
    nodeDot: -0.12534081,
  },
  {
    id: 'venusa',
    nameSk: 'Venuša',
    categorySk: 'Terestrická planéta',
    radiusKm: 6051.8,
    recommendedEyepiece: '10 mm (65×) · v súmraku bez oslnenia',
    observingTipSk: 'Výrazné fázy kosáka alebo polkotúča viditeľné aj malým ďalekohľadom.',
    encyclopediaArticleId: 'venusa',
    a0: 0.72333566,
    aDot: 0.0000039,
    e0: 0.00677672,
    eDot: -0.00004107,
    i0: 3.39467605,
    iDot: -0.0007889,
    L0: 181.9790995,
    LDot: 58517.81538729,
    wBar0: 131.60246718,
    wBarDot: 0.00268329,
    node0: 76.67984255,
    nodeDot: -0.27769418,
  },
  {
    id: 'earth',
    nameSk: 'Zem',
    categorySk: 'Terestrická planéta',
    radiusKm: 6371,
    recommendedEyepiece: '—',
    observingTipSk: 'Pozorovacie stanovište Arnutovce',
    encyclopediaArticleId: 'zem',
    a0: 1.00000261,
    aDot: 0.00000562,
    e0: 0.01671123,
    eDot: -0.00004392,
    i0: -0.00001531,
    iDot: -0.01294668,
    L0: 100.46457166,
    LDot: 35999.37244981,
    wBar0: 102.93768193,
    wBarDot: 0.32327364,
    node0: 0.0,
    nodeDot: 0.0,
  },
  {
    id: 'mars',
    nameSk: 'Mars',
    categorySk: 'Terestrická planéta',
    radiusKm: 3389.5,
    recommendedEyepiece: '10 mm + 2x Barlow (130×)',
    observingTipSk: 'Hľadajte oranžový kotúčik, albedové útvary a bielu polárnu čiapočku.',
    encyclopediaArticleId: 'mars',
    a0: 1.52371034,
    aDot: 0.00001847,
    e0: 0.0933941,
    eDot: 0.00007882,
    i0: 1.84969142,
    iDot: -0.00813131,
    L0: -4.55343205,
    LDot: 19140.30268499,
    wBar0: -23.94362959,
    wBarDot: 0.44441088,
    node0: 49.55953891,
    nodeDot: -0.29257343,
  },
  {
    id: 'jupiter',
    nameSk: 'Jupiter',
    categorySk: 'Plynný obor',
    radiusKm: 69911,
    recommendedEyepiece: '10 mm + 2x Barlow (130×)',
    observingTipSk: 'Rovníkové oblačné pásy a štyri Galileove mesiace (Io, Európa, Ganymedes, Kallisto).',
    encyclopediaArticleId: 'jupiter',
    a0: 5.202887,
    aDot: -0.00011607,
    e0: 0.04838624,
    eDot: -0.00013253,
    i0: 1.30439695,
    iDot: -0.00183714,
    L0: 34.39644051,
    LDot: 3034.74612775,
    wBar0: 14.72847983,
    wBarDot: 0.21252668,
    node0: 100.47390909,
    nodeDot: 0.20469106,
  },
  {
    id: 'saturn',
    nameSk: 'Saturn',
    categorySk: 'Plynný obor',
    radiusKm: 58232,
    recommendedEyepiece: '10 mm + 2x Barlow (130×)',
    observingTipSk: 'Prstence sú zreteľné už pri 65×; pri dobrom seeingu aj Cassiniho delenie a mesiac Titan.',
    encyclopediaArticleId: 'saturn',
    a0: 9.53667594,
    aDot: -0.0012506,
    e0: 0.05386179,
    eDot: -0.00050991,
    i0: 2.48599187,
    iDot: 0.00193609,
    L0: 49.95424423,
    LDot: 1222.49362201,
    wBar0: 92.59887831,
    wBarDot: -0.41897216,
    node0: 113.66242448,
    nodeDot: -0.28867794,
  },
  {
    id: 'uran',
    nameSk: 'Urán',
    categorySk: 'Ľadový obor',
    radiusKm: 25362,
    recommendedEyepiece: '10 mm (65×–130×) na vyhľadanie modrozeleného kotúčika',
    observingTipSk: 'V ďalekohľade Bresser 130/650 sa odlíši od hviezd drobným tyrkysovým diskom.',
    encyclopediaArticleId: 'uran',
    a0: 19.18916464,
    aDot: -0.00196176,
    e0: 0.04725744,
    eDot: -0.00004397,
    i0: 0.77263783,
    iDot: -0.00242939,
    L0: 313.23810451,
    LDot: 428.48202785,
    wBar0: 170.9542763,
    wBarDot: 0.40805281,
    node0: 74.01692503,
    nodeDot: 0.04240589,
  },
  {
    id: 'neptun',
    nameSk: 'Neptún',
    categorySk: 'Ľadový obor',
    radiusKm: 24622,
    recommendedEyepiece: '10 mm + 2x Barlow (130×) pod tmavou oblohou',
    observingTipSk: 'Vyžaduje tmavšiu oblohu a presnú mapku hviezdneho poľa; javí sa ako modrastá bodka.',
    encyclopediaArticleId: 'neptun',
    a0: 30.06992276,
    aDot: 0.00026291,
    e0: 0.00859048,
    eDot: 0.00005105,
    i0: 1.77004347,
    iDot: 0.00035372,
    L0: -55.12002969,
    LDot: 218.45945325,
    wBar0: 44.96476227,
    wBarDot: -0.32241464,
    node0: 131.78422574,
    nodeDot: -0.00508664,
  },
];

function computeHeliocentricEclipticXYZ(
  el: KeplerianElementSet,
  T: number
): { x: number; y: number; z: number; r: number } {
  const a = el.a0 + el.aDot * T;
  const e = el.e0 + el.eDot * T;
  const iRad = (el.i0 + el.iDot * T) * DEG_TO_RAD;
  const L = el.L0 + el.LDot * T;
  const wBar = el.wBar0 + el.wBarDot * T;
  const nodeRad = (el.node0 + el.nodeDot * T) * DEG_TO_RAD;
  const wRad = (wBar - (el.node0 + el.nodeDot * T)) * DEG_TO_RAD;

  // Mean anomaly wrapped to [-180, 180]
  let M = normalizeDeg(L - wBar);
  if (M > 180) M -= 360;
  const MRad = M * DEG_TO_RAD;

  // Solve Kepler's equation M = E - e * sin(E) via Newton-Raphson
  let E = MRad + e * Math.sin(MRad);
  for (let iter = 0; iter < 6; iter += 1) {
    const dM = MRad - (E - e * Math.sin(E));
    E += dM / (1 - e * Math.cos(E));
  }

  const xOrb = a * (Math.cos(E) - e);
  const yOrb = a * Math.sqrt(Math.max(0, 1 - e * e)) * Math.sin(E);

  const cosW = Math.cos(wRad);
  const sinW = Math.sin(wRad);
  const cosO = Math.cos(nodeRad);
  const sinO = Math.sin(nodeRad);
  const cosI = Math.cos(iRad);
  const sinI = Math.sin(iRad);

  const x =
    (cosW * cosO - sinW * sinO * cosI) * xOrb +
    (-sinW * cosO - cosW * sinO * cosI) * yOrb;
  const y =
    (cosW * sinO + sinW * cosO * cosI) * xOrb +
    (-sinW * sinO + cosW * cosO * cosI) * yOrb;
  const z = sinW * sinI * xOrb + cosW * sinI * yOrb;
  const r = Math.hypot(x, y, z);

  return { x, y, z, r };
}

function formatRaHours(raDeg: number): string {
  const totalHours = normalizeDeg(raDeg) / 15;
  const h = Math.floor(totalHours);
  const m = Math.floor((totalHours - h) * 60);
  return `${h.toString().padStart(2, '0')} h ${m.toString().padStart(2, '0')} m`;
}

function formatDecDeg(decDeg: number): string {
  const sign = decDeg >= 0 ? '+' : '−';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const m = Math.round((abs - d) * 60);
  return `${sign}${d}° ${m.toString().padStart(2, '0')}′`;
}

/**
 * Computes approximate Keplerian J2000 planetary sky coordinates and visibility for Arnutovce.
 */
export function computePlanetEphemeris(
  date: Date = new Date(),
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude
): PlanetEphemeris[] {
  const jd = getJulianDate(date);
  const T = (jd - 2451545.0) / 36525.0;
  const earthEl = PLANET_ELEMENTS.find((p) => p.id === 'earth')!;
  const earthPos = computeHeliocentricEclipticXYZ(earthEl, T);
  const epsRad = meanObliquityDeg(T) * DEG_TO_RAD;

  // Sun geocentric equatorial position for solar elongation check
  const sunGeoEqX = -earthPos.x;
  const sunGeoEqY = -earthPos.y * Math.cos(epsRad) - -earthPos.z * Math.sin(epsRad);
  const sunGeoEqZ = -earthPos.y * Math.sin(epsRad) + -earthPos.z * Math.cos(epsRad);
  const sunR = Math.hypot(sunGeoEqX, sunGeoEqY, sunGeoEqZ);

  const results: PlanetEphemeris[] = [];

  for (const el of PLANET_ELEMENTS) {
    if (el.id === 'earth') continue;
    const pHelio = computeHeliocentricEclipticXYZ(el, T);

    // Geocentric ecliptic rectangular coordinates
    const gx = pHelio.x - earthPos.x;
    const gy = pHelio.y - earthPos.y;
    const gz = pHelio.z - earthPos.z;
    const earthDistAu = Math.hypot(gx, gy, gz);

    // Geocentric equatorial J2000 rectangular coordinates
    const eqX = gx;
    const eqY = gy * Math.cos(epsRad) - gz * Math.sin(epsRad);
    const eqZ = gy * Math.sin(epsRad) + gz * Math.cos(epsRad);

    const raDeg = normalizeDeg(Math.atan2(eqY, eqX) * RAD_TO_DEG);
    const decDeg = Math.atan2(eqZ, Math.hypot(eqX, eqY)) * RAD_TO_DEG;

    // Solar elongation angle at Earth
    const dot = eqX * sunGeoEqX + eqY * sunGeoEqY + eqZ * sunGeoEqZ;
    const cosElong = Math.max(-1, Math.min(1, dot / (earthDistAu * sunR)));
    const solarElongationDeg = Math.acos(cosElong) * RAD_TO_DEG;

    const { altitudeDeg, azimuthDeg } = equatorialToHorizontal(
      raDeg,
      decDeg,
      jd,
      latitudeDeg,
      longitudeDeg
    );

    // Angular diameter in arcseconds: 1 AU = 149597870.7 km
    const angularDiameterArcsec =
      ((2 * el.radiusKm) / (earthDistAu * 149_597_870.7)) * 206264.806;

    // Evening vs morning elongation check using RA difference wrt Sun
    const sunRaDeg = normalizeDeg(Math.atan2(sunGeoEqY, sunGeoEqX) * RAD_TO_DEG);
    const deltaRa = normalizeDeg(raDeg - sunRaDeg);

    let visibilityStatusSk = 'Vhodná v noci';
    if (solarElongationDeg < 15) {
      visibilityStatusSk = 'Blízko Slnka · nepozorovateľná';
    } else if (solarElongationDeg >= 135) {
      visibilityStatusSk = 'Okolo opozície · výborná celú noc';
    } else if (deltaRa > 0 && deltaRa < 180) {
      visibilityStatusSk = 'Večerná obloha';
    } else {
      visibilityStatusSk = 'Ranná obloha';
    }

    results.push({
      id: el.id,
      nameSk: el.nameSk,
      categorySk: el.categorySk,
      raDeg: Number(raDeg.toFixed(2)),
      raHoursFormatted: formatRaHours(raDeg),
      decDeg: Number(decDeg.toFixed(2)),
      decFormatted: formatDecDeg(decDeg),
      altitudeDeg: Number(altitudeDeg.toFixed(1)),
      azimuthDeg: Number(azimuthDeg.toFixed(1)),
      compassSk: formatCompassDirectionSk(azimuthDeg),
      isAboveHorizon: altitudeDeg > 0,
      earthDistanceAu: Number(earthDistAu.toFixed(3)),
      sunDistanceAu: Number(pHelio.r.toFixed(3)),
      solarElongationDeg: Number(solarElongationDeg.toFixed(1)),
      angularDiameterArcsec: Number(angularDiameterArcsec.toFixed(1)),
      visibilityStatusSk,
      observingTipSk: el.observingTipSk,
      recommendedEyepiece: el.recommendedEyepiece,
      encyclopediaArticleId: el.encyclopediaArticleId,
    });
  }

  return results;
}

