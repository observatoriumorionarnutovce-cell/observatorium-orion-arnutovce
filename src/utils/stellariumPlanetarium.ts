import { CONSTELLATIONS_88 } from '../data/constellations88';

export interface ObserverLocationPreset {
  id: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  elevation: number;
}

export const ARNUTOVCE_OBSERVER_PRESET: ObserverLocationPreset = {
  id: 'arnutovce',
  name: 'Arnutovce (Observatórium Orion)',
  region: 'Spiš, Slovensko',
  lat: 48.99,
  lng: 20.53,
  elevation: 515,
};

export const OBSERVER_LOCATION_PRESETS: ObserverLocationPreset[] = [
  ARNUTOVCE_OBSERVER_PRESET,
  {
    id: 'snv',
    name: 'Spišská Nová Ves',
    region: 'Spiš',
    lat: 48.9446,
    lng: 20.5615,
    elevation: 458,
  },
  {
    id: 'kolonica',
    name: 'Park tmavej oblohy Poloniny (Kolonica)',
    region: 'Prešovský kraj',
    lat: 48.9348,
    lng: 22.2738,
    elevation: 360,
  },
  {
    id: 'lomnicky-stit',
    name: 'Lomnický štít',
    region: 'Vysoké Tatry',
    lat: 49.1951,
    lng: 20.2131,
    elevation: 2634,
  },
  {
    id: 'bratislava',
    name: 'Bratislava',
    region: 'Západné Slovensko',
    lat: 48.1486,
    lng: 17.1077,
    elevation: 152,
  },
  {
    id: 'kosice',
    name: 'Košice',
    region: 'Východné Slovensko',
    lat: 48.7164,
    lng: 21.2611,
    elevation: 206,
  },
  {
    id: 'banska-bystrica',
    name: 'Banská Bystrica',
    region: 'Stredné Slovensko',
    lat: 48.7363,
    lng: 19.1462,
    elevation: 362,
  },
];

export interface PlanetariumLayerState {
  constellationLines: boolean;
  constellationLabels: boolean;
  constellationBounds: boolean;
  constellationArt: boolean;
  atmosphere: boolean;
  landscape: boolean;
  dsos: boolean;
  dsoSkyPhotos: boolean;
  milkyway: boolean;
  azimuthalGrid: boolean;
  equatorialGrid: boolean;
  eclipticLine: boolean;
  meridianLine: boolean;
  satellites: boolean;
  planetOrbits: boolean;
  meteors: boolean;
}

export const DEFAULT_PLANETARIUM_LAYERS: PlanetariumLayerState = {
  constellationLines: true,
  constellationLabels: true,
  constellationBounds: false,
  constellationArt: false,
  atmosphere: true,
  landscape: true,
  dsos: true,
  dsoSkyPhotos: false,
  milkyway: true,
  azimuthalGrid: false,
  equatorialGrid: false,
  eclipticLine: false,
  meridianLine: false,
  satellites: true,
  planetOrbits: true,
  meteors: true,
};

export interface StellariumProjectionOption {
  id: 1 | 2 | 3 | 4 | 5;
  label: string;
  description: string;
}

export const STELLARIUM_PROJECTIONS: StellariumProjectionOption[] = [
  { id: 2, label: 'Stereografická', description: 'Klasická celooblohová projekcia Stellaria' },
  { id: 1, label: 'Perspektívna', description: 'Prirodzený uhlový pohľad fotoaparátu' },
  { id: 4, label: 'Hammerova', description: 'Plošne verná projekcia celej oblohy' },
  { id: 5, label: 'Mollweideho', description: 'Eliptická mapa celej nebeskej sféry' },
  { id: 3, label: 'Mercatorova', description: 'Valcová rovníková mapa oblohy' },
];

export interface PlanetariumAssetUrls {
  scriptUrl: string;
  wasmUrl: string;
  licenseUrl: string;
  modificationsUrl: string;
  skydataBaseUrl: string;
  fontRegularUrl: string;
  fontBoldUrl: string;
}

export function resolvePlanetariumAssetUrls(
  baseUrl = '/',
  originHref = 'http://localhost:3000/'
): PlanetariumAssetUrls {
  const rawBase = (baseUrl || '/').trim();
  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  let effectiveOrigin = originHref;
  if (normalizedBase === './') {
    const parsed = new URL(originHref);
    if (!parsed.pathname.endsWith('/')) {
      parsed.pathname = `${parsed.pathname}/`;
    }
    parsed.hash = '';
    parsed.search = '';
    effectiveOrigin = parsed.toString();
  }
  const resolvedBase = new URL(normalizedBase, effectiveOrigin).toString();
  const make = (rel: string) => new URL(rel, resolvedBase).toString();

  return {
    scriptUrl: make('stellarium/stellarium-web-engine.js'),
    wasmUrl: make('stellarium/stellarium-web-engine.wasm'),
    licenseUrl: make('stellarium/LICENSE-AGPL-3.0.txt'),
    modificationsUrl: make('stellarium/orion-modifications/README.txt'),
    skydataBaseUrl: make('stellarium/skydata/'),
    fontRegularUrl: make('stellarium/fonts/Roboto-Regular.ttf'),
    fontBoldUrl: make('stellarium/fonts/Roboto-Bold.ttf'),
  };
}

export const MJD_UNIX_EPOCH = 40587.0; // JD 2440587.5 - 2400000.5

export function dateToMjd(date: Date): number {
  return date.getTime() / 86400000 + MJD_UNIX_EPOCH;
}

export function mjdToDate(mjd: number): Date {
  return new Date(Math.round((mjd - MJD_UNIX_EPOCH) * 86400000));
}

export function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function radToDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

export function validateObserverCoords(input: {
  lat: number;
  lng: number;
  elevation: number;
}): {
  valid: boolean;
  lat: number;
  lng: number;
  elevation: number;
  error?: string;
} {
  if (!Number.isFinite(input.lat) || input.lat < -90 || input.lat > 90) {
    return {
      valid: false,
      lat: ARNUTOVCE_OBSERVER_PRESET.lat,
      lng: ARNUTOVCE_OBSERVER_PRESET.lng,
      elevation: ARNUTOVCE_OBSERVER_PRESET.elevation,
      error: 'Zemepisná šírka musí byť v rozsahu od -90° do +90°.',
    };
  }
  if (!Number.isFinite(input.lng) || input.lng < -180 || input.lng > 180) {
    return {
      valid: false,
      lat: ARNUTOVCE_OBSERVER_PRESET.lat,
      lng: ARNUTOVCE_OBSERVER_PRESET.lng,
      elevation: ARNUTOVCE_OBSERVER_PRESET.elevation,
      error: 'Zemepisná dĺžka musí byť v rozsahu od -180° do +180°.',
    };
  }
  if (!Number.isFinite(input.elevation) || input.elevation < -500 || input.elevation > 9000) {
    return {
      valid: false,
      lat: ARNUTOVCE_OBSERVER_PRESET.lat,
      lng: ARNUTOVCE_OBSERVER_PRESET.lng,
      elevation: ARNUTOVCE_OBSERVER_PRESET.elevation,
      error: 'Nadmorská výška musí byť v rozsahu od -500 m do 9 000 m.',
    };
  }
  return {
    valid: true,
    lat: Number(input.lat.toFixed(4)),
    lng: Number(input.lng.toFixed(4)),
    elevation: Math.round(input.elevation),
  };
}

export function formatRaFromRad(raRad: number): string {
  const twoPi = Math.PI * 2;
  const norm = ((raRad % twoPi) + twoPi) % twoPi;
  const totalSec = (norm / twoPi) * 86400;
  const hours = Math.floor(totalSec / 3600) % 24;
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = (totalSec % 60).toFixed(1).padStart(4, '0');
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${seconds}s`;
}

export function formatSignedDegFromRad(rad: number): string {
  const sign = rad < 0 ? '-' : '+';
  const absDeg = Math.abs(radToDeg(rad));
  const deg = Math.floor(absDeg);
  const minFloat = (absDeg - deg) * 60;
  const min = Math.floor(minFloat);
  const sec = ((minFloat - min) * 60).toFixed(0).padStart(2, '0');
  return `${sign}${deg}° ${String(min).padStart(2, '0')}′ ${sec}″`;
}

export function formatCompassAndDeg(azRad: number): string {
  const twoPi = Math.PI * 2;
  const norm = ((azRad % twoPi) + twoPi) % twoPi;
  const deg = (norm * 180) / Math.PI;
  const dirs = ['S', 'SV', 'V', 'JV', 'J', 'JZ', 'Z', 'SZ'];
  const idx = Math.round(deg / 45) % 8;
  return `${deg.toFixed(1)}° (${dirs[idx]})`;
}

const GUI_SK_MAP: Record<string, string> = {
  N: 'S',
  S: 'J',
  E: 'V',
  W: 'Z',
  NE: 'SV',
  NW: 'SZ',
  SE: 'JV',
  SW: 'JZ',
  Meridian: 'Poludník',
  Ecliptic: 'Ekliptika',
  Equator: 'Nebeský rovník',
  'Galactic Equator': 'Galaktický rovník',
  Horizon: 'Horizont',
};

const SKY_OBJECT_SK_MAP: Record<string, string> = {
  Sun: 'Slnko',
  Moon: 'Mesiac',
  Mercury: 'Merkúr',
  Venus: 'Venuša',
  Earth: 'Zem',
  Mars: 'Mars',
  Jupiter: 'Jupiter',
  Saturn: 'Saturn',
  Uranus: 'Urán',
  Neptune: 'Neptún',
  Pluto: 'Pluto',
  Ceres: 'Ceres',
  Io: 'Io',
  Europa: 'Európa',
  Ganymede: 'Ganymedes',
  Callisto: 'Kallisto',
  Titan: 'Titan',
  Enceladus: 'Enceladus',
  Rhea: 'Rhea',
  Mimas: 'Mimas',
  Tethys: 'Tethys',
  Dione: 'Dione',
  Phobos: 'Phobos',
  Deimos: 'Deimos',
  Sirius: 'Sírius',
  Polaris: 'Polárka',
  Vega: 'Vega',
  Betelgeuse: 'Betelgeuze',
  Arcturus: 'Arktúr',
  Capella: 'Capella',
  Rigel: 'Rigel',
  Procyon: 'Prokyón',
  Altair: 'Altair',
  Aldebaran: 'Aldebaran',
  Antares: 'Antares',
  Spica: 'Spica',
  Pollux: 'Pollux',
  Castor: 'Castor',
  Fomalhaut: 'Fomalhaut',
  Deneb: 'Deneb',
  Regulus: 'Regulus',
  Pleiades: 'Plejády',
  'Orion Nebula': 'Veľká hmlovina v Orióne (M42)',
  'Andromeda Galaxy': 'Galaxia v Androméde (M31)',
  'Ring Nebula': 'Prstencová hmlovina (M57)',
  'Crab Nebula': 'Krabia hmlovina (M1)',
  'Hercules Globular Cluster': 'Guľová hviezdokopa v Herkulovi (M13)',
};

const SKYCULTURE_SK_MAP: Record<string, string> = {};
for (const c of CONSTELLATIONS_88) {
  SKYCULTURE_SK_MAP[c.latinName] = c.skName;
  SKYCULTURE_SK_MAP[c.enName] = c.skName;
  SKYCULTURE_SK_MAP[c.iauCode] = c.skName;
  SKYCULTURE_SK_MAP[`CON western ${c.iauCode}`] = c.skName;
}
SKYCULTURE_SK_MAP['Added'] = 'Doplnené';

export function translateStellariumLabel(domain: string, str: string): string {
  if (!str) return '';
  if (domain === 'gui') {
    return GUI_SK_MAP[str] || str;
  }
  if (domain === 'skyculture') {
    return SKYCULTURE_SK_MAP[str] || SKY_OBJECT_SK_MAP[str] || str;
  }
  if (domain === 'sky') {
    return SKY_OBJECT_SK_MAP[str] || SKYCULTURE_SK_MAP[str] || str;
  }
  return SKY_OBJECT_SK_MAP[str] || SKYCULTURE_SK_MAP[str] || GUI_SK_MAP[str] || str;
}

const OTYPE_SK_MAP: Record<string, string> = {
  Sun: 'Hviezda (Slnko)',
  Moo: 'Prirodzený mesiac',
  Pla: 'Planéta',
  DPl: 'Trpasličia planéta',
  Com: 'Kométa',
  MPl: 'Planétka (asteroid)',
  SSO: 'Teleso Slnečnej sústavy',
  Asa: 'Umelý satelit',
  Con: 'Súhvezdie',
  '*': 'Hviezda',
  '**': 'Dvojhviezda',
  '**?': 'Kandidát na dvojhviezdu',
  'V*': 'Premenná hviezda',
  'V*?': 'Kandidát na premennú hviezdu',
  OpC: 'Otvorená hviezdokopa',
  'Cl*': 'Hviezdokopa',
  GlC: 'Guľová hviezdokopa',
  'Gl?': 'Kandidát na guľovú hviezdokopu',
  'As*': 'Hviezdna asociácia',
  G: 'Galaxia',
  'G?': 'Kandidát na galaxiu',
  IG: 'Interagujúca galaxia',
  PaG: 'Pár galaxií',
  GrG: 'Skupina galaxií',
  ClG: 'Kopa galaxií',
  SCG: 'Nadkopa galaxií',
  QSO: 'Kvazar',
  PN: 'Planetárna hmlovina',
  'PN?': 'Kandidát na planetárnu hmlovinu',
  SNR: 'Pozostatok supernovy',
  ISM: 'Medzihviezdna hmlovina',
  dso: 'Objekt hlbokého vesmíru (DSO)',
  reg: 'Oblasť oblohy',
};

export function translateOtypeToSlovak(otype?: string): string {
  if (!otype) return 'Astronomický objekt';
  return OTYPE_SK_MAP[otype] || `Objekt (${otype})`;
}

export function normalizeAstroQuery(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const SLOVAK_TO_STELLARIUM_ALIASES: Record<string, string[]> = {
  slnko: ['NAME Sun', 'Sun'],
  mesiac: ['NAME Moon', 'Moon'],
  merkur: ['NAME Mercury', 'Mercury'],
  venusa: ['NAME Venus', 'Venus'],
  mars: ['NAME Mars', 'Mars'],
  jupiter: ['NAME Jupiter', 'Jupiter'],
  saturn: ['NAME Saturn', 'Saturn'],
  uran: ['NAME Uranus', 'Uranus'],
  neptun: ['NAME Neptune', 'Neptune'],
  pluto: ['NAME Pluto', 'Pluto'],
  polarka: ['NAME Polaris', 'Polaris'],
  sirius: ['NAME Sirius', 'Sirius'],
  vega: ['NAME Vega', 'Vega'],
  arktur: ['NAME Arcturus', 'Arcturus'],
  betelgeuze: ['NAME Betelgeuse', 'Betelgeuse'],
  prokyon: ['NAME Procyon', 'Procyon'],
  plejady: ['M 45', 'NAME Pleiades'],
  m45: ['M 45'],
  m42: ['M 42'],
  m31: ['M 31'],
  m13: ['M 13'],
  m57: ['M 57'],
  m1: ['M 1'],
  iss: ['NORAD 25544', 'ISS (ZARYA)', 'ISS'],
  hmlovina: ['M 42', 'M 57', 'M 1'],
  galaxia: ['M 31', 'M 51', 'M 81'],
};

for (const c of CONSTELLATIONS_88) {
  const skKey = normalizeAstroQuery(c.skName);
  const latKey = normalizeAstroQuery(c.latinName);
  const codeKey = normalizeAstroQuery(c.iauCode);
  const target = `CON western ${c.iauCode}`;
  SLOVAK_TO_STELLARIUM_ALIASES[skKey] = [target, c.latinName];
  if (!SLOVAK_TO_STELLARIUM_ALIASES[latKey]) {
    SLOVAK_TO_STELLARIUM_ALIASES[latKey] = [target, c.latinName];
  }
  if (!SLOVAK_TO_STELLARIUM_ALIASES[codeKey]) {
    SLOVAK_TO_STELLARIUM_ALIASES[codeKey] = [target];
  }
}

export function resolveDirectStellariumDesignations(query: string): string[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const norm = normalizeAstroQuery(trimmed);
  const out = new Set<string>();

  const alias = SLOVAK_TO_STELLARIUM_ALIASES[norm];
  if (alias) {
    for (const a of alias) out.add(a);
  }

  for (const [key, targets] of Object.entries(SLOVAK_TO_STELLARIUM_ALIASES)) {
    if (norm.length >= 3 && key.includes(norm)) {
      for (const t of targets) out.add(t);
    }
  }

  // Messier / NGC / IC shorthand like M42 -> M 42, NGC7000 -> NGC 7000
  const mMatch = norm.match(/^(m|ngc|ic|hip)\s*(\d+)$/i);
  if (mMatch) {
    out.add(`${mMatch[1].toUpperCase()} ${mMatch[2]}`);
  }

  out.add(trimmed);
  out.add(`NAME ${trimmed}`);
  return Array.from(out);
}

export interface SkySearchResult {
  id: string;
  designation: string;
  displayName: string;
  subtitle: string;
  otypeLabel: string;
  vmag?: number;
  category: 'sso' | 'star' | 'dso' | 'constellation' | 'satellite';
}

export interface QuickSkyTarget {
  label: string;
  designation: string;
  category: SkySearchResult['category'];
}

export const QUICK_SKY_TARGETS: QuickSkyTarget[] = [
  { label: 'Mesiac', designation: 'NAME Moon', category: 'sso' },
  { label: 'Slnko', designation: 'NAME Sun', category: 'sso' },
  { label: 'Venuša', designation: 'NAME Venus', category: 'sso' },
  { label: 'Mars', designation: 'NAME Mars', category: 'sso' },
  { label: 'Jupiter', designation: 'NAME Jupiter', category: 'sso' },
  { label: 'Saturn', designation: 'NAME Saturn', category: 'sso' },
  { label: 'Polárka', designation: 'NAME Polaris', category: 'star' },
  { label: 'Sírius', designation: 'NAME Sirius', category: 'star' },
  { label: 'Vega', designation: 'NAME Vega', category: 'star' },
  { label: 'Hmlovina M42', designation: 'M 42', category: 'dso' },
  { label: 'Galaxia M31', designation: 'M 31', category: 'dso' },
  { label: 'Plejády M45', designation: 'M 45', category: 'dso' },
];

export const STELLARIUM_ATTRIBUTION = {
  engineName: 'Stellarium Web Engine',
  copyright: 'Copyright © 2022 Stellarium Labs SRL / Stellarium Contributors',
  licenseName: 'GNU Affero General Public License v3.0 (AGPL-3.0)',
  upstreamUrl: 'https://github.com/Stellarium/stellarium-web-engine',
  projectSourceUrl: 'https://github.com/dgio45355/observatorium-orion',
  modificationsNote:
    'Slovenská integrácia pre Observatórium Orion: úprava canvas.js (presná DPR veľkosť, WheelEvent a bezpečné ukončenie renderovania Module.stop()), obj.js (oprava uvoľnenia pamäte ctype v createObj), photos.c (aditívne miešanie a plynulá LOD priehľadnosť pre DSO fotografie na oblohe) a planets.c (ochrana proti rekurzii pri nevybratom cieli dráh).',
  dataSourcesNote:
    'Katalógy hviezd Gaia DR2, Hipparcos a Bright Star Catalogue; objekty hlbokého vesmíru OpenNGC, HyperLeda a SIMBAD; fotografie DSO ESA/Hubble, ESO a Wikimedia Commons; textúry Slnečnej sústavy NASA/JPL a Solar System Scope (CC BY 4.0); asteroidy a kométy IAU MPC.',
};
