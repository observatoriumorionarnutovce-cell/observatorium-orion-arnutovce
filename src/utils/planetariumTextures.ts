import { EncyclopediaArticle } from '../types/encyclopedia';

export interface MediaAttributionItem {
  id: string;
  labelSk: string;
  bandSk: string;
  url: string;
  author: string;
  sourceName: string;
  license: string;
  sourcePageUrl?: string;
}

export interface SolarSystemMediaSpec {
  canonicalId: string;
  stellariumNames: string[];
  slovakName: string;
  encyclopediaId: string;
  hipsSurveyKey:
    | 'sun'
    | 'mercury'
    | 'venus'
    | 'earth'
    | 'moon'
    | 'mars'
    | 'jupiter'
    | 'saturn'
    | 'uranus'
    | 'neptune'
    | null;
  hasRings?: boolean;
  textureCreditSk: string;
  gallery: MediaAttributionItem[];
}

export const SOLAR_SYSTEM_BODY_MEDIA: Record<string, SolarSystemMediaSpec> = {
  sun: {
    canonicalId: 'sun',
    stellariumNames: ['NAME Sun', 'Sun'],
    slovakName: 'Slnko',
    encyclopediaId: 'sun',
    hipsSurveyKey: 'sun',
    textureCreditSk: 'Stellarium / NASA SDO EUV & fotosféra',
    gallery: [
      {
        id: 'sun-sdo',
        labelSk: 'Koróna a aktívne oblasti (EUV)',
        bandSk: 'Extrémne UV (17,1 nm)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b4/The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg/960px-The_Sun_by_the_Atmospheric_Imaging_Assembly_of_NASA%27s_Solar_Dynamics_Observatory_-_20100819.jpg',
        author: 'NASA / SDO (AIA)',
        sourceName: 'NASA Solar Dynamics Observatory',
        license: 'Public Domain',
      },
    ],
  },
  mercury: {
    canonicalId: 'mercury',
    stellariumNames: ['NAME Mercury', 'Mercury'],
    slovakName: 'Merkúr',
    encyclopediaId: 'mercury',
    hipsSurveyKey: 'mercury',
    textureCreditSk: 'NASA MESSENGER MDIS / Solar System Scope (CC BY 4.0)',
    gallery: [
      {
        id: 'mercury-messenger',
        labelSk: 'Globálna mozaika povrchu',
        bandSk: 'Viditeľné spektrum (MDIS)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d9/Mercury_in_color_-_Prockter07-edit1.jpg/960px-Mercury_in_color_-_Prockter07-edit1.jpg',
        author: 'NASA / Johns Hopkins APL / Carnegie Institution',
        sourceName: 'NASA MESSENGER',
        license: 'Public Domain',
      },
    ],
  },
  venus: {
    canonicalId: 'venus',
    stellariumNames: ['NAME Venus', 'Venus'],
    slovakName: 'Venuša',
    encyclopediaId: 'venus',
    hipsSurveyKey: 'venus',
    textureCreditSk: 'NASA Magellan & Pioneer Venus / Solar System Scope (CC BY 4.0)',
    gallery: [
      {
        id: 'venus-clouds',
        labelSk: 'Oblačná vrstva v UV / Mariner',
        bandSk: 'Ultrafialové a viditeľné spektrum',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Venus-real_color.jpg/960px-Venus-real_color.jpg',
        author: 'NASA / JPL / Ricardo Nunes',
        sourceName: 'NASA Mariner 10 / MESSENGER',
        license: 'Public Domain',
      },
    ],
  },
  earth: {
    canonicalId: 'earth',
    stellariumNames: ['NAME Earth', 'Earth'],
    slovakName: 'Zem',
    encyclopediaId: 'earth',
    hipsSurveyKey: 'earth',
    textureCreditSk: 'NASA Blue Marble Next Generation / Solar System Scope (CC BY 4.0)',
    gallery: [
      {
        id: 'earth-blue-marble',
        labelSk: 'Modrá planéta (kontinenty a oceány)',
        bandSk: 'Viditeľné spektrum',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/97/The_Earth_seen_from_Apollo_17.jpg/960px-The_Earth_seen_from_Apollo_17.jpg',
        author: 'NASA Apollo 17',
        sourceName: 'NASA Johnson Space Center',
        license: 'Public Domain',
      },
    ],
  },
  moon: {
    canonicalId: 'moon',
    stellariumNames: ['NAME Moon', 'Moon'],
    slovakName: 'Mesiac',
    encyclopediaId: 'moon-luna',
    hipsSurveyKey: 'moon',
    textureCreditSk: 'NASA LRO / Oleg Pluton (CC BY 4.0)',
    gallery: [
      {
        id: 'moon-full',
        labelSk: 'Privrátená strana Mesiaca',
        bandSk: 'Viditeľné spektrum',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/960px-FullMoon2010.jpg',
        author: 'Gregory H. Revera',
        sourceName: 'Wikimedia Commons',
        license: 'CC BY-SA 3.0',
      },
    ],
  },
  mars: {
    canonicalId: 'mars',
    stellariumNames: ['NAME Mars', 'Mars'],
    slovakName: 'Mars',
    encyclopediaId: 'mars',
    hipsSurveyKey: 'mars',
    textureCreditSk: 'NASA Viking & MGS MOLA / Solar System Scope (CC BY 4.0)',
    gallery: [
      {
        id: 'mars-valles',
        labelSk: 'Údolie Valles Marineris a polárne čiapočky',
        bandSk: 'Viditeľné spektrum',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/02/OSIRIS_Mars_true_color.jpg/960px-OSIRIS_Mars_true_color.jpg',
        author: 'ESA & MPS / Rosetta OSIRIS',
        sourceName: 'ESA / MPS',
        license: 'CC BY-SA 3.0 IGO',
      },
    ],
  },
  jupiter: {
    canonicalId: 'jupiter',
    stellariumNames: ['NAME Jupiter', 'Jupiter'],
    slovakName: 'Jupiter',
    encyclopediaId: 'jupiter',
    hipsSurveyKey: 'jupiter',
    textureCreditSk: 'NASA Cassini & Hubble / Solar System Scope (CC BY 4.0)',
    gallery: [
      {
        id: 'jupiter-hubble',
        labelSk: 'Atmosférické pásy a Veľká červená škvrna',
        bandSk: 'Viditeľné spektrum (HST)',
        url: 'https://esahubble.org/media/archives/images/screen/heic1410a.jpg',
        author: 'NASA, ESA, A. Simon (GSFC)',
        sourceName: 'ESA/Hubble',
        license: 'CC BY 4.0',
      },
    ],
  },
  saturn: {
    canonicalId: 'saturn',
    stellariumNames: ['NAME Saturn', 'Saturn'],
    slovakName: 'Saturn',
    encyclopediaId: 'saturn',
    hipsSurveyKey: 'saturn',
    hasRings: true,
    textureCreditSk: 'NASA Cassini + 3D prstence Stellarium (CC BY 4.0)',
    gallery: [
      {
        id: 'saturn-cassini',
        labelSk: 'Sústava prstencov a oblačné pásy',
        bandSk: 'Viditeľné spektrum (Cassini)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c7/Saturn_during_Equinox.jpg/960px-Saturn_during_Equinox.jpg',
        author: 'NASA / JPL / Space Science Institute',
        sourceName: 'NASA Cassini',
        license: 'Public Domain',
      },
    ],
  },
  uranus: {
    canonicalId: 'uranus',
    stellariumNames: ['NAME Uranus', 'Uranus'],
    slovakName: 'Urán',
    encyclopediaId: 'uranus',
    hipsSurveyKey: 'uranus',
    textureCreditSk: 'NASA Voyager 2 / Solar System Scope (CC BY 4.0)',
    gallery: [
      {
        id: 'uranus-voyager',
        labelSk: 'Metánová atmosféra a prstence',
        bandSk: 'Viditeľné spektrum (Voyager 2)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Uranus2.jpg/960px-Uranus2.jpg',
        author: 'NASA / JPL-Caltech',
        sourceName: 'NASA Voyager 2',
        license: 'Public Domain',
      },
    ],
  },
  neptune: {
    canonicalId: 'neptune',
    stellariumNames: ['NAME Neptune', 'Neptune'],
    slovakName: 'Neptún',
    encyclopediaId: 'neptune',
    hipsSurveyKey: 'neptune',
    textureCreditSk: 'NASA Voyager 2 / Solar System Scope (CC BY 4.0)',
    gallery: [
      {
        id: 'neptune-voyager',
        labelSk: 'Tmavá škvrna a vysoké metánové oblaky',
        bandSk: 'Viditeľné spektrum (Voyager 2)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Neptune_-_Voyager_2_%2829347980845%29_flatten_crop.jpg/960px-Neptune_-_Voyager_2_%2829347980845%29_flatten_crop.jpg',
        author: 'NASA / JPL / Justin Cowart',
        sourceName: 'NASA Voyager 2',
        license: 'Public Domain',
      },
    ],
  },
  pluto: {
    canonicalId: 'pluto',
    stellariumNames: ['NAME Pluto', 'Pluto', '134340 Pluto'],
    slovakName: 'Pluto',
    encyclopediaId: 'pluto',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez HiPS mapy)',
    gallery: [
      {
        id: 'pluto-nh',
        labelSk: 'Planina Sputnik Planitia (New Horizons)',
        bandSk: 'Viditeľné spektrum (MVIC)',
        url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/Pluto_in_True_Color_-_High-Res.jpg/960px-Pluto_in_True_Color_-_High-Res.jpg',
        author: 'NASA / JHUAPL / SwRI',
        sourceName: 'NASA New Horizons',
        license: 'Public Domain',
      },
    ],
  },
  io: {
    canonicalId: 'io',
    stellariumNames: ['NAME Io', 'Io'],
    slovakName: 'Io',
    encyclopediaId: 'moon-io',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
  europa: {
    canonicalId: 'europa',
    stellariumNames: ['NAME Europa', 'Europa'],
    slovakName: 'Európa',
    encyclopediaId: 'europa',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
  ganymede: {
    canonicalId: 'ganymede',
    stellariumNames: ['NAME Ganymede', 'Ganymede'],
    slovakName: 'Ganymedes',
    encyclopediaId: 'moon-ganymede',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
  callisto: {
    canonicalId: 'callisto',
    stellariumNames: ['NAME Callisto', 'Callisto'],
    slovakName: 'Kallisto',
    encyclopediaId: 'moon-callisto',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
  titan: {
    canonicalId: 'titan',
    stellariumNames: ['NAME Titan', 'Titan'],
    slovakName: 'Titan',
    encyclopediaId: 'titan',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
  enceladus: {
    canonicalId: 'enceladus',
    stellariumNames: ['NAME Enceladus', 'Enceladus'],
    slovakName: 'Enceladus',
    encyclopediaId: 'moon-enceladus',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
  phobos: {
    canonicalId: 'phobos',
    stellariumNames: ['NAME Phobos', 'Phobos'],
    slovakName: 'Fobos',
    encyclopediaId: 'phobos',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
  deimos: {
    canonicalId: 'deimos',
    stellariumNames: ['NAME Deimos', 'Deimos'],
    slovakName: 'Deimos',
    encyclopediaId: 'deimos',
    hipsSurveyKey: null,
    textureCreditSk: 'Základné tieňované teleso (bez Moon textúry)',
    gallery: [],
  },
};

export const PRIMARY_SOLAR_SYSTEM_SURVEY_KEYS: Array<{
  key: Exclude<SolarSystemMediaSpec['hipsSurveyKey'], null>;
  labelSk: string;
}> = [
  { key: 'sun', labelSk: 'Slnko' },
  { key: 'mercury', labelSk: 'Merkúr' },
  { key: 'venus', labelSk: 'Venuša' },
  { key: 'earth', labelSk: 'Zem' },
  { key: 'moon', labelSk: 'Mesiac' },
  { key: 'mars', labelSk: 'Mars' },
  { key: 'jupiter', labelSk: 'Jupiter' },
  { key: 'saturn', labelSk: 'Saturn (+ prstence)' },
  { key: 'uranus', labelSk: 'Urán' },
  { key: 'neptune', labelSk: 'Neptún' },
];

export function resolveCanonicalSolarSystemId(
  designations: string[],
  otype?: string
): string | null {
  const ssoTypes = new Set(['Sun', 'Moo', 'Pla', 'DPl', 'SSO']);
  if (otype && !ssoTypes.has(otype)) {
    return null;
  }
  const normalized = designations.map((d) => d.trim().toLowerCase());
  for (const [id, spec] of Object.entries(SOLAR_SYSTEM_BODY_MEDIA)) {
    for (const candidate of spec.stellariumNames) {
      const c = candidate.toLowerCase();
      if (normalized.includes(c) || normalized.includes(`name ${id}`)) {
        return id;
      }
    }
  }
  return null;
}

const CORS_DSO_OVERRIDES: Record<string, string> = {
  'm31-andromeda':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Andromeda_Galaxy_%28with_h-alpha%29.jpg/1280px-Andromeda_Galaxy_%28with_h-alpha%29.jpg',
  m16: 'https://esahubble.org/media/archives/images/screen/heic1501a.jpg',
  'ngc-5128': 'https://cdn.eso.org/images/screen/eso0903a.jpg',
};

const CORS_ALLOWED_HOSTS = new Set([
  'esahubble.org',
  'cdn.esahubble.org',
  'esawebb.org',
  'cdn.esawebb.org',
  'thumb.wikimedia.org',
  'upload.wikimedia.org',
  'cdn.eso.org',
]);

function isCorsSafeHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (CORS_ALLOWED_HOSTS.has(host)) return true;
  if (host.endsWith('.supabase.co')) return true;
  return false;
}

/**
 * Resolves a CORS-safe WebGL texture URL from an Encyclopedia article image.
 * Converts ultra-heavy ESA/Hubble `/large/` URLs to `/screen/` (~1280px) so WebGL uploads cleanly.
 */
export function resolveCorsSafeDsoTextureUrl(
  rawUrl: string | undefined,
  articleId?: string
): string | null {
  if (articleId && CORS_DSO_OVERRIDES[articleId]) {
    return CORS_DSO_OVERRIDES[articleId];
  }
  if (!rawUrl || !rawUrl.startsWith('https://')) {
    return null;
  }
  try {
    const parsed = new URL(rawUrl);
    if (!isCorsSafeHost(parsed.hostname)) {
      return null;
    }
    if (parsed.hostname === 'esahubble.org' || parsed.hostname === 'cdn.esahubble.org') {
      parsed.pathname = parsed.pathname
        .replace('/media/archives/images/large/', '/media/archives/images/screen/')
        .replace('/media/archives/images/original/', '/media/archives/images/screen/');
      return parsed.toString();
    }
    return rawUrl;
  } catch {
    return null;
  }
}

export const DSO_MULTI_BAND_PHOTOS: Record<string, MediaAttributionItem[]> = {
  'm42-orion': [
    {
      id: 'm42-hubble',
      labelSk: 'Mozaika Hubble (viditeľné spektrum)',
      bandSk: 'Optické + H-alfa',
      url: 'https://esahubble.org/media/archives/images/screen/heic0601a.jpg',
      author: 'NASA, ESA, M. Robberto (STScI)',
      sourceName: 'ESA/Hubble',
      license: 'CC BY 4.0',
      sourcePageUrl: 'https://esahubble.org/images/heic0601a/',
    },
    {
      id: 'm42-eso',
      labelSk: 'Infračervený priehľad VISTA (prachové závoje)',
      bandSk: 'Blízke infračervené (IR)',
      url: 'https://cdn.eso.org/images/screen/eso1701a.jpg',
      author: 'ESO / VISION survey',
      sourceName: 'ESO',
      license: 'CC BY 4.0',
      sourcePageUrl: 'https://www.eso.org/public/images/eso1701a/',
    },
  ],
  'm31-andromeda': [
    {
      id: 'm31-phat',
      labelSk: 'Ostré jadro a hviezdne ramená (PHAT)',
      bandSk: 'Viditeľné + blízke UV',
      url: 'https://esahubble.org/media/archives/images/screen/heic1502a.jpg',
      author: 'NASA, ESA, J. Dalcanton et al.',
      sourceName: 'ESA/Hubble',
      license: 'CC BY 4.0',
      sourcePageUrl: 'https://esahubble.org/images/heic1502a/',
    },
    {
      id: 'm31-wide',
      labelSk: 'Širokouhlý celkový pohľad so sprievodcami',
      bandSk: 'Širokopásmová astrofotografia',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/98/Andromeda_Galaxy_%28with_h-alpha%29.jpg/1280px-Andromeda_Galaxy_%28with_h-alpha%29.jpg',
      author: 'Adam Evans / Wikimedia Commons',
      sourceName: 'Wikimedia Commons',
      license: 'CC BY 2.0',
    },
  ],
  m51: [
    {
      id: 'm51-hst',
      labelSk: 'Špirálové ramená a prachové pásy (Hubble)',
      bandSk: 'Viditeľné + H-alfa',
      url: 'https://esahubble.org/media/archives/images/screen/heic0506a.jpg',
      author: 'NASA, ESA, S. Beckwith (STScI)',
      sourceName: 'ESA/Hubble',
      license: 'CC BY 4.0',
      sourcePageUrl: 'https://esahubble.org/images/heic0506a/',
    },
  ],
  m1: [
    {
      id: 'm1-hst',
      labelSk: 'Filamenty pozostatku supernovy 1054',
      bandSk: 'Viditeľné spektrum (HST)',
      url: 'https://esahubble.org/media/archives/images/screen/heic0515a.jpg',
      author: 'NASA, ESA, J. Hester, A. Loll',
      sourceName: 'ESA/Hubble',
      license: 'CC BY 4.0',
      sourcePageUrl: 'https://esahubble.org/images/heic0515a/',
    },
  ],
  m57: [
    {
      id: 'm57-hst',
      labelSk: 'Planetárna prstencová hmlovina s centrálnym bielym trpaslíkom',
      bandSk: 'Viditeľné + O III / H-alfa',
      url: 'https://esahubble.org/media/archives/images/screen/heic1310a.jpg',
      author: 'NASA, ESA, C. R. O’Dell (Vanderbilt)',
      sourceName: 'ESA/Hubble',
      license: 'CC BY 4.0',
      sourcePageUrl: 'https://esahubble.org/images/heic1310a/',
    },
  ],
  m16: [
    {
      id: 'm16-pillars',
      labelSk: 'Stĺpy stvorenia (Hubble WFC3)',
      bandSk: 'Viditeľné spektrum',
      url: 'https://esahubble.org/media/archives/images/screen/heic1501a.jpg',
      author: 'NASA, ESA / Hubble Heritage Team',
      sourceName: 'ESA/Hubble',
      license: 'CC BY 4.0',
      sourcePageUrl: 'https://esahubble.org/images/heic1501a/',
    },
  ],
};

export function collectObjectMediaGallery(
  article: EncyclopediaArticle | undefined,
  canonicalSsoId: string | null
): MediaAttributionItem[] {
  const items: MediaAttributionItem[] = [];
  const seenUrls = new Set<string>();

  if (canonicalSsoId && SOLAR_SYSTEM_BODY_MEDIA[canonicalSsoId]) {
    for (const g of SOLAR_SYSTEM_BODY_MEDIA[canonicalSsoId].gallery) {
      if (!seenUrls.has(g.url)) {
        seenUrls.add(g.url);
        items.push(g);
      }
    }
  }

  if (article && DSO_MULTI_BAND_PHOTOS[article.id]) {
    for (const g of DSO_MULTI_BAND_PHOTOS[article.id]) {
      if (!seenUrls.has(g.url)) {
        seenUrls.add(g.url);
        items.push(g);
      }
    }
  }

  if (article && article.image && !seenUrls.has(article.image)) {
    const safeUrl = resolveCorsSafeDsoTextureUrl(article.image, article.id) || article.image;
    if (!seenUrls.has(safeUrl)) {
      seenUrls.add(safeUrl);
      items.push({
        id: `${article.id}-primary`,
        labelSk: article.imageCaption?.sk || article.name.sk,
        bandSk: 'Encyklopédia Observatória Orion',
        url: safeUrl,
        author: article.imageAttribution?.author || 'Archív Observatória Orion',
        sourceName: article.imageAttribution?.sourceName || 'Overený astrofotografický archív',
        license: article.imageAttribution?.license || 'Odborný archívny záznam',
        sourcePageUrl: article.imageAttribution?.sourcePageUrl,
      });
    }
  }

  return items;
}

export interface DsoPhotoCalibration {
  ra: number; // degrees
  dec: number; // degrees
  pixscale: number; // arcsec per pixel
  orientation: number; // degrees
}

export function computeDsoPhotoCalibration(
  raDeg: number,
  decDeg: number,
  angularSizeArcmin: number,
  orientationDeg = 0,
  nominalWidthPx = 1024
): DsoPhotoCalibration {
  const safeArcmin = Math.max(1.2, Math.min(240, angularSizeArcmin));
  const safeWidth = Math.max(256, nominalWidthPx);
  const pixscale = (safeArcmin * 60) / safeWidth;
  return {
    ra: Number(raDeg.toFixed(5)),
    dec: Number(decDeg.toFixed(5)),
    pixscale: Number(pixscale.toFixed(4)),
    orientation: orientationDeg,
  };
}

/**
 * Computes progressive LOD opacity for real DSO photos rendered on the celestial sphere.
 * - Wide sky view (fov > 52°): 0 (clean traditional star chart)
 * - Medium zoom: smoothly fades in proportional to apparent screen span
 * - Close / telescopic view: full rich astrophotography overlay (0.9)
 */
export function computeDsoLodAlpha(fovDeg: number, angularSizeArcmin: number): number {
  if (!Number.isFinite(fovDeg) || fovDeg <= 0) return 0;
  const angularDeg = Math.max(0.03, angularSizeArcmin / 60);
  const screenFraction = angularDeg / fovDeg;

  // Threshold scales naturally with object angular size, clamped within sensible zoom bounds
  const startFov = Math.min(54, Math.max(14, angularDeg * 38));
  const fullFov = Math.min(18, Math.max(2.5, angularDeg * 9));

  if (fovDeg >= startFov && screenFraction < 0.022) {
    return 0;
  }
  const byFov = (startFov - fovDeg) / Math.max(1, startFov - fullFov);
  const bySize = (screenFraction - 0.02) / 0.12;
  const raw = Math.max(byFov, bySize);
  const clamped = Math.max(0, Math.min(1, raw));
  // Smoothstep curve for organic Stellarium fade-in
  const smooth = clamped * clamped * (3 - 2 * clamped);
  return Number((smooth * 0.92).toFixed(3));
}
