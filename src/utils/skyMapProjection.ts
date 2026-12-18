import { EncyclopediaArticle } from '../types/encyclopedia';
import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';
import { ARNUTOVCE_COORDS, computeEquatorialToHorizontal } from '../utils/astronomy';

export interface SkyObservingSite {
  id: string;
  nameSk: string;
  regionSk: string;
  latitude: number;
  longitude: number;
  bortleClass: string;
}

export const SKY_OBSERVING_SITES: SkyObservingSite[] = [
  {
    id: 'arnutovce',
    nameSk: 'Arnutovce · Observatórium Orion',
    regionSk: 'Spiš · 515 m n. m.',
    latitude: ARNUTOVCE_COORDS.latitude,
    longitude: ARNUTOVCE_COORDS.longitude,
    bortleClass: 'Bortle 4.2',
  },
  {
    id: 'lomnicky-stit',
    nameSk: 'Lomnický štít · Vysoké Tatry',
    regionSk: 'Vysoké Tatry · 2 634 m n. m.',
    latitude: 49.1951,
    longitude: 20.2131,
    bortleClass: 'Bortle 2.8',
  },
  {
    id: 'bratislava',
    nameSk: 'Bratislava · Malé Karpaty',
    regionSk: 'Západné Slovensko · 140 m n. m.',
    latitude: 48.1486,
    longitude: 17.1077,
    bortleClass: 'Bortle 7.5',
  },
  {
    id: 'kosice',
    nameSk: 'Košice · Okolie',
    regionSk: 'Východné Slovensko · 208 m n. m.',
    latitude: 48.7164,
    longitude: 21.2611,
    bortleClass: 'Bortle 6.2',
  },
];

export interface SkyMapProjectionPoint {
  article: EncyclopediaArticle;
  x: number;
  y: number;
  altitudeDeg: number;
  azimuthDeg: number;
  compassSk: string;
  isVisible: boolean;
}

export interface ConstellationStickLine {
  constellationId: string;
  nameSk: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface StarNode {
  raHours: number;
  decDeg: number;
}

interface ConstellationAsterism {
  id: string;
  nameSk: string;
  stars: Record<string, StarNode>;
  edges: [string, string][];
}

// Verified J2000 equatorial coordinates (RA in hours, Dec in degrees) of key asterism stars
export const CONSTELLATION_ASTERISMS: ConstellationAsterism[] = [
  {
    id: 'orion',
    nameSk: 'Orión',
    stars: {
      betelgeuse: { raHours: 5.919, decDeg: 7.407 },
      bellatrix: { raHours: 5.419, decDeg: 6.35 },
      mintaka: { raHours: 5.533, decDeg: -0.299 },
      alnilam: { raHours: 5.603, decDeg: -1.202 },
      alnitak: { raHours: 5.679, decDeg: -1.943 },
      saiph: { raHours: 5.796, decDeg: -9.67 },
      rigel: { raHours: 5.242, decDeg: -8.202 },
    },
    edges: [
      ['betelgeuse', 'bellatrix'],
      ['betelgeuse', 'alnitak'],
      ['bellatrix', 'mintaka'],
      ['mintaka', 'alnilam'],
      ['alnilam', 'alnitak'],
      ['alnitak', 'saiph'],
      ['mintaka', 'rigel'],
      ['saiph', 'rigel'],
    ],
  },
  {
    id: 'ursa-major',
    nameSk: 'Veľká medvedica',
    stars: {
      dubhe: { raHours: 11.062, decDeg: 61.751 },
      merak: { raHours: 11.031, decDeg: 56.382 },
      phecda: { raHours: 11.897, decDeg: 53.695 },
      megrez: { raHours: 12.257, decDeg: 57.033 },
      alioth: { raHours: 12.9, decDeg: 55.96 },
      mizar: { raHours: 13.399, decDeg: 54.925 },
      alkaid: { raHours: 13.792, decDeg: 49.313 },
    },
    edges: [
      ['dubhe', 'merak'],
      ['merak', 'phecda'],
      ['phecda', 'megrez'],
      ['megrez', 'dubhe'],
      ['megrez', 'alioth'],
      ['alioth', 'mizar'],
      ['mizar', 'alkaid'],
    ],
  },
  {
    id: 'cassiopeia',
    nameSk: 'Kasiopeja',
    stars: {
      caph: { raHours: 0.153, decDeg: 59.15 },
      schedar: { raHours: 0.675, decDeg: 56.537 },
      gammaCas: { raHours: 0.945, decDeg: 60.717 },
      ruchbah: { raHours: 1.43, decDeg: 60.235 },
      segin: { raHours: 1.907, decDeg: 63.67 },
    },
    edges: [
      ['caph', 'schedar'],
      ['schedar', 'gammaCas'],
      ['gammaCas', 'ruchbah'],
      ['ruchbah', 'segin'],
    ],
  },
  {
    id: 'cygnus',
    nameSk: 'Labuť',
    stars: {
      deneb: { raHours: 20.691, decDeg: 45.28 },
      sadr: { raHours: 20.37, decDeg: 40.257 },
      albireo: { raHours: 19.512, decDeg: 27.96 },
      gienah: { raHours: 20.77, decDeg: 33.97 },
      deltaCyg: { raHours: 19.75, decDeg: 45.131 },
    },
    edges: [
      ['deneb', 'sadr'],
      ['sadr', 'albireo'],
      ['deltaCyg', 'sadr'],
      ['sadr', 'gienah'],
    ],
  },
  {
    id: 'taurus',
    nameSk: 'Býk',
    stars: {
      aldebaran: { raHours: 4.599, decDeg: 16.509 },
      ain: { raHours: 4.477, decDeg: 19.18 },
      gammaTau: { raHours: 4.33, decDeg: 15.628 },
      elnath: { raHours: 5.438, decDeg: 28.607 },
      zetaTau: { raHours: 5.627, decDeg: 21.143 },
    },
    edges: [
      ['gammaTau', 'ain'],
      ['gammaTau', 'aldebaran'],
      ['ain', 'elnath'],
      ['aldebaran', 'zetaTau'],
    ],
  },
];

function projectEquatorialPoint(
  raHours: number,
  decDeg: number,
  targetDate: Date,
  width: number,
  height: number,
  latitudeDeg: number,
  longitudeDeg: number
) {
  const cx = width / 2;
  const cy = height / 2;
  const maxRadius = Math.min(cx, cy) - 40;

  const horiz = computeEquatorialToHorizontal(
    raHours,
    decDeg,
    targetDate,
    latitudeDeg,
    longitudeDeg
  );

  const alt = horiz.altitudeDeg;
  const azRad = (horiz.azimuthDeg * Math.PI) / 180;
  const r = Math.max(0, Math.min(maxRadius, ((90 - Math.max(0, alt)) / 90) * maxRadius));
  const x = cx + r * Math.sin(azRad);
  const y = cy - r * Math.cos(azRad);

  return {
    x: Number(x.toFixed(1)),
    y: Number(y.toFixed(1)),
    altitudeDeg: Number(alt.toFixed(1)),
    azimuthDeg: Number(horiz.azimuthDeg.toFixed(1)),
    compassSk: horiz.compassSk,
    isVisible: alt >= 0,
  };
}

export function computeSkyMapProjections(
  targetDate: Date,
  width: number,
  height: number,
  selectedCategory: string = 'all',
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude
): SkyMapProjectionPoint[] {
  return ENCYCLOPEDIA_ARTICLES.filter((art) => {
    if (selectedCategory !== 'all' && art.category !== selectedCategory) return false;
    return art.raHours != null && art.decDeg != null;
  }).map((art) => {
    const projected = projectEquatorialPoint(
      art.raHours,
      art.decDeg,
      targetDate,
      width,
      height,
      latitudeDeg,
      longitudeDeg
    );

    return {
      article: art,
      ...projected,
    };
  });
}

export function computeConstellationStickLines(
  targetDate: Date,
  width: number,
  height: number,
  latitudeDeg: number = ARNUTOVCE_COORDS.latitude,
  longitudeDeg: number = ARNUTOVCE_COORDS.longitude
): ConstellationStickLine[] {
  const lines: ConstellationStickLine[] = [];

  for (const asterism of CONSTELLATION_ASTERISMS) {
    const projectedStars = new Map<string, { x: number; y: number; alt: number }>();
    for (const [key, node] of Object.entries(asterism.stars)) {
      const p = projectEquatorialPoint(
        node.raHours,
        node.decDeg,
        targetDate,
        width,
        height,
        latitudeDeg,
        longitudeDeg
      );
      projectedStars.set(key, { x: p.x, y: p.y, alt: p.altitudeDeg });
    }

    for (const [fromKey, toKey] of asterism.edges) {
      const s1 = projectedStars.get(fromKey);
      const s2 = projectedStars.get(toKey);
      if (!s1 || !s2) continue;
      if (s1.alt >= 0 && s2.alt >= 0) {
        lines.push({
          constellationId: asterism.id,
          nameSk: asterism.nameSk,
          x1: s1.x,
          y1: s1.y,
          x2: s2.x,
          y2: s2.y,
        });
      }
    }
  }

  return lines;
}
