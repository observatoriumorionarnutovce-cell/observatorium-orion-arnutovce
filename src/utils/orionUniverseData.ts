import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';
import { EncyclopediaArticle, EncyclopediaCategoryId } from '../types/encyclopedia';
import {
  PLANETS_3D_CATALOG,
  PlanetBody3D,
  computeInitialMeanLongitudeRad,
  computeOrbitPoint3D,
} from './solarSystem3D';
import {
  AstronomicalReferenceRecord,
  getAstronomicalReferenceRecord,
} from './orionUniverseReferenceCatalog';

export type UniverseScaleTierId =
  | 'zem'
  | 'mesiac'
  | 'slnecna-sustava'
  | 'okolie-slnka'
  | 'miestne-hviezdy'
  | 'mliecna-cesta'
  | 'miestna-skupina'
  | 'kopy-galaxii'
  | 'velkorozmerna-struktura'
  | 'pozorovatelny-vesmir';

export type VisualizationKind = 'measured_data' | 'orbital_model' | 'schematic_illustration';

export interface UniverseScaleTier {
  id: UniverseScaleTierId;
  order: number;
  nameSk: string;
  shortLabelSk: string;
  scaleExtentSk: string;
  originLabelSk: string;
  subtitleSk: string;
  descriptionSk: string;
  visualizationKind: VisualizationKind;
  visualizationNoticeSk: string;
  cameraDefaultPos: [number, number, number];
  cameraDefaultTarget: [number, number, number];
  minDistance: number;
  maxDistance: number;
  anchorArticleId: string;
  minLy: number;
  maxLy: number;
}

export type ModelArchetype3D =
  | 'planet_earth'
  | 'planet_mars'
  | 'planet_jupiter'
  | 'planet_saturn'
  | 'planet_uranus'
  | 'planet_neptune'
  | 'planet_mercury'
  | 'planet_venus'
  | 'planet_dwarf'
  | 'moon_luna'
  | 'moon_europa'
  | 'moon_enceladus'
  | 'moon_titan'
  | 'moon_io'
  | 'moon_ganymede'
  | 'moon_callisto'
  | 'moon_triton'
  | 'moon_phobos'
  | 'moon_deimos'
  | 'star_sun'
  | 'star_spectral'
  | 'black_hole'
  | 'galaxy_spiral'
  | 'galaxy_elliptical'
  | 'galaxy_lenticular'
  | 'galaxy_dust_lane'
  | 'galaxy_irregular'
  | 'nebula_orion'
  | 'nebula_crab'
  | 'nebula_eagle'
  | 'nebula_planetary'
  | 'cluster_open'
  | 'cluster_globular'
  | 'spacecraft_probe'
  | 'deep_sky_point';

export interface UniverseNode3D {
  id: string;
  articleId?: string;
  nameSk: string;
  scientificDesignation: string;
  objectTypeSk: string;
  category: EncyclopediaCategoryId | 'schematic';
  tierId: UniverseScaleTierId;
  modelArchetype: ModelArchetype3D;
  position: [number, number, number];
  visualRadius: number;
  colorHex: string;
  accentHex: string;
  spectralTempK?: number;
  luminosityScale: number;
  distanceLySort: number;
  distanceLabelSk: string;
  raHours?: number;
  decDeg?: number;
  raFormatted: string;
  decFormatted: string;
  apparentMag?: number;
  isSchematicStructure: boolean;
  visualizationKind: VisualizationKind;
  visualizationCreditSk: string;
  isPrimaryAnchor?: boolean;
  planetMeta?: PlanetBody3D;
  orbitMeta?: {
    orbitRadius3D: number;
    inclinationDeg: number;
    eccentricity: number;
    argumentPerihelionDeg: number;
    longitudeAscendingNodeDeg: number;
  };
  referenceRecord?: AstronomicalReferenceRecord;
  sceneDistanceUnits?: number;
  isScaleCompressed?: boolean;
  isCompanionOffset?: boolean;
  variablePulsePeriodDays?: number;
  variablePulseAmp?: number;
}

export interface UniverseLayerVisibility {
  orbits: boolean;
  labels: boolean;
  grid: boolean;
  deepSkyObjects: boolean;
  schematicStructures: boolean;
}

export const DEFAULT_UNIVERSE_LAYERS: UniverseLayerVisibility = {
  orbits: true,
  labels: true,
  grid: true,
  deepSkyObjects: true,
  schematicStructures: true,
};

export interface DataAttributionSource {
  id: string;
  name: string;
  roleSk: string;
  licenseOrTerms: string;
  url: string;
}

export const UNIVERSE_ATTRIBUTION_SOURCES: DataAttributionSource[] = [
  {
    id: 'openspace',
    name: 'OpenSpace & openspace-api-js',
    roleSk: 'Oficiálne WebSocket API na ovládanie lokálnej vedeckej vizualizácie vesmíru OpenSpace',
    licenseOrTerms: 'MIT License (Linköping University / AMNH / NASA / University of Utah)',
    url: 'https://www.openspaceproject.com/',
  },
  {
    id: 'threejs',
    name: 'Three.js WebGL Engine',
    roleSk: 'Vstavaný interaktívny 3D vykresľovací engine webového atlasu priamo v prehliadači',
    licenseOrTerms: 'MIT License',
    url: 'https://threejs.org/',
  },
  {
    id: 'nasa-jpl',
    name: 'NASA Science & JPL Horizons',
    roleSk: 'Parametre telies Slnečnej sústavy, efemeridové dráhy a referenčné planetárne dáta',
    licenseOrTerms: 'Public Domain / Open Data Policy',
    url: 'https://science.nasa.gov/',
  },
  {
    id: 'esa-gaia',
    name: 'ESA Gaia & Planck',
    roleSk: 'Hviezdne vzdialenosti v okolí Slnka, astrometria Mliečnej cesty a kozmologické dáta',
    licenseOrTerms: 'ESA Open Access / CC BY-SA 3.0 IGO',
    url: 'https://www.cosmos.esa.int/web/gaia',
  },
  {
    id: 'eso-simbad',
    name: 'ESO, SIMBAD & VizieR (CDS Strasbourg)',
    roleSk: 'Rektascenzie, deklinácie J2000, katalógové označenia (Messier, NGC, IC, HD, HIP) a deep-sky objekty',
    licenseOrTerms: 'CDS Open Astronomical Catalogs',
    url: 'https://simbad.cds.unistra.fr/',
  },
];

export const UNIVERSE_SCALE_TIERS: UniverseScaleTier[] = [
  {
    id: 'zem',
    order: 1,
    nameSk: 'Zem',
    shortLabelSk: 'Zem',
    scaleExtentSk: '~12 742 km – 400 000 km',
    originLabelSk: 'Geocentrický počiatok · 0 km',
    subtitleSk: 'Modrá planéta, atmosféra, obežná dráha ISS a orientačný súradnicový horizont',
    descriptionSk:
      'Referenčný pohľad z obežnej dráhy Zeme. Zobrazuje našu planétu s procedurálnym modelom pevnín, oceánov, oblačnosti a atmosféry, referenčnú dráhu ISS a smer k Mesiacu.',
    visualizationKind: 'orbital_model',
    visualizationNoticeSk:
      'Povrch Zeme v režime Webový atlas je procedurálna vedecká vizualizácia podľa planetárnych dát NASA; parametre v detaile pochádzajú priamo z katalógu observatória.',
    cameraDefaultPos: [0, 3.8, 9.6],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 3.4,
    maxDistance: 44,
    anchorArticleId: 'earth',
    minLy: 0,
    maxLy: 0.000001,
  },
  {
    id: 'mesiac',
    order: 2,
    nameSk: 'Mesiac',
    shortLabelSk: 'Mesiac',
    scaleExtentSk: '~3 474 km – 384 400 km',
    originLabelSk: 'Selenocentrický počiatok · 0 km',
    subtitleSk: 'Prirodzená družica Zeme, mesačné moria, krátery a geocentrická väzba',
    descriptionSk:
      'Detailný 3D pohľad na Mesiac so znázornením tmavých čadičových morí (maria), impaktných kráterov a relatívneho smeru k Zemi.',
    visualizationKind: 'orbital_model',
    visualizationNoticeSk:
      'Reliéf povrchu je procedurálny 3D model Mesiaca; vzdialenosť 384 400 km a rozmery sú zo skutočných astronomických meraní.',
    cameraDefaultPos: [0, 2.8, 7.6],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 2.7,
    maxDistance: 34,
    anchorArticleId: 'moon-luna',
    minLy: 0.000000001,
    maxLy: 0.000001,
  },
  {
    id: 'slnecna-sustava',
    order: 3,
    nameSk: 'Slnečná sústava',
    shortLabelSk: 'Slnečná sústava',
    scaleExtentSk: '0,39 AU – 45 AU',
    originLabelSk: 'Heliocentrický počiatok · Slnko',
    subtitleSk: 'Slnko, osem planét, trpasličie planéty, pásmo asteroidov a Kuiperov pás',
    descriptionSk:
      'Interaktívny heliocentrický model Slnečnej sústavy so všetkými planétami, hlavnými dráhami podľa efemeríd J2000 a výberom objektov ako Pluto, Ceres, kométy či sondy.',
    visualizationKind: 'orbital_model',
    visualizationNoticeSk:
      'Polomer planét a rozostupy dráh sú logaritmicky upravené pre prehľadnosť v 3D priestore; obežné doby a skutočné vzdialenosti v AU sú presné katalógové hodnoty.',
    cameraDefaultPos: [0, 26, 46],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 5.5,
    maxDistance: 120,
    anchorArticleId: 'sun',
    minLy: 0,
    maxLy: 0.01,
  },
  {
    id: 'okolie-slnka',
    order: 4,
    nameSk: 'Okolie Slnka',
    shortLabelSk: 'Okolie Slnka',
    scaleExtentSk: '0 – 25 svetelných rokov',
    originLabelSk: 'Počiatok v Slnku · R = 25 ly',
    subtitleSk: 'Najbližšie hviezdy vrátane sústavy Alfa Centauri, Proxima Centauri, Síria a Vegy',
    descriptionSk:
      'Trojrozmerná mapa bezprostredného hviezdneho susedstva Slnka do 25 svetelných rokov. Polohy sú prepočítané z reálnych ekvatoriálnych súradníc (RA/Dec J2000) a vzdialeností v ly.',
    visualizationKind: 'measured_data',
    visualizationNoticeSk:
      'Smerové vektory hviezd vychádzajú z reálnych súradníc J2000 (RA/Dec) a vzdialeností z astrometrického katalógu.',
    cameraDefaultPos: [14, 18, 34],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 4,
    maxDistance: 95,
    anchorArticleId: 'alpha-centauri-toliman',
    minLy: 1,
    maxLy: 25,
  },
  {
    id: 'miestne-hviezdy',
    order: 5,
    nameSk: 'Miestne hviezdy',
    shortLabelSk: 'Miestne hviezdy',
    scaleExtentSk: '25 – 2 000 svetelných rokov',
    originLabelSk: 'Miestna bublina & Rameno Orióna',
    subtitleSk: 'Jasné hviezdy súhvezdí, Plejády (M45), Hmlovina v Orióne (M42) a exoplanetárne sústavy',
    descriptionSk:
      'Priestor ramena Orióna zahŕňajúci najznámejšie hviezdy nočnej oblohy, blízke otvorené hviezdokopy, planetárne hmloviny a potvrdené exoplanéty z encyklopédie.',
    visualizationKind: 'measured_data',
    visualizationNoticeSk:
      'Umiestnenie objektov využíva skutočné súradnice RA/Dec J2000 z databázy Observatória Orion s komprimovanou radiálnou škálou.',
    cameraDefaultPos: [18, 22, 42],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 4,
    maxDistance: 110,
    anchorArticleId: 'm42-orion',
    minLy: 25,
    maxLy: 2500,
  },
  {
    id: 'mliecna-cesta',
    order: 6,
    nameSk: 'Mliečna cesta',
    shortLabelSk: 'Mliečna cesta',
    scaleExtentSk: '~105 700 svetelných rokov',
    originLabelSk: 'Galaktické jadro · Sagittarius A*',
    subtitleSk: 'Štruktúra našej Galaxie, Sgr A*, guľové hviezdokopy, pulzary a hmloviny v disku',
    descriptionSk:
      'Celogalaktický pohľad s jadrom Sagittarius A* v strede, vyznačenou polohou Slnečnej sústavy (~26 670 ly od jadra) a desiatkami guľových hviezdokôp či hmlovín z katalógu.',
    visualizationKind: 'schematic_illustration',
    visualizationNoticeSk:
      'Upozornenie: Špirálový disk Mliečnej cesty je schématická vedecká vizualizácia našej Galaxie (zvonku ju nemôžeme priamo odfotografovať); polohy objektov vychádzajú z katalógových dát.',
    cameraDefaultPos: [0, 28, 44],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 6,
    maxDistance: 120,
    anchorArticleId: 'milky-way',
    minLy: 2500,
    maxLy: 180000,
  },
  {
    id: 'miestna-skupina',
    order: 7,
    nameSk: 'Miestna skupina galaxií',
    shortLabelSk: 'Miestna skupina',
    scaleExtentSk: '~10 miliónov svetelných rokov',
    originLabelSk: 'Ťažisko Mliečna cesta – Andromeda',
    subtitleSk: 'Mliečna dráha, Galaxia v Andromede (M31), M33 v Trojuholníku a satelitné galaxie',
    descriptionSk:
      'Gravitačne viazaná sústava desiatok galaxií v okruhu približne 10 miliónov svetelných rokov, v ktorej dominujú Mliečna dráha a Galaxia v Andromede (M31).',
    visualizationKind: 'measured_data',
    visualizationNoticeSk:
      'Smerové polohy galaxií sú odvodené zo súradníc J2000 a vzdialeností v Mly; vizuálne modely galaktických diskov sú ilustračné reprezentácie.',
    cameraDefaultPos: [16, 20, 40],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 5,
    maxDistance: 115,
    anchorArticleId: 'm31-andromeda',
    minLy: 180000,
    maxLy: 12000000,
  },
  {
    id: 'kopy-galaxii',
    order: 8,
    nameSk: 'Kopy galaxií',
    shortLabelSk: 'Kopy galaxií',
    scaleExtentSk: '12 mil. – 1 miliarda svetelných rokov',
    originLabelSk: 'Nadkopa Laniakea / Kopa v Panne',
    subtitleSk: 'Kopa galaxií v Panne (M87, M49), Koma, Vírová galaxia M51 a aktívne galaxie',
    descriptionSk:
      'Mierka stoviek miliónov svetelných rokov s viac než stovkou extragalaktických objektov z katalógu vrátane obrej eliptickej galaxie M87 s prvou vyfotografovanou čiernou dierou.',
    visualizationKind: 'measured_data',
    visualizationNoticeSk:
      'Pozície extragalaktických objektov vychádzajú z katalógových súradníc RA/Dec a vzdialeností z databáz SIMBAD/NED.',
    cameraDefaultPos: [20, 22, 46],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 5,
    maxDistance: 125,
    anchorArticleId: 'm87',
    minLy: 12000000,
    maxLy: 1000000000,
  },
  {
    id: 'velkorozmerna-struktura',
    order: 9,
    nameSk: 'Veľkorozmerná štruktúra vesmíru',
    shortLabelSk: 'Kozmická sieť',
    scaleExtentSk: '1 – 8 miliárd svetelných rokov',
    originLabelSk: 'Schématický model vlákien a prázdnot',
    subtitleSk: 'Kozmická sieť vlákien temnej hmoty, prázdnoty a najvzdialenejšie kopy galaxií',
    descriptionSk:
      'Pohľad na štruktúru kozmickej siete tvorenej vláknami galaxií a obrovskými prázdnotami, ukotvený skutočnými extrémne vzdialenými objektmi a témami z encyklopédie.',
    visualizationKind: 'schematic_illustration',
    visualizationNoticeSk:
      'Upozornenie: Sieť vlákien je schématická vedecká reprezentácia rozloženia hmoty v modeli ΛCDM; označené uzly zodpovedajú reálnym objektom z databázy.',
    cameraDefaultPos: [24, 24, 48],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 7,
    maxDistance: 130,
    anchorArticleId: 'bh-3c273',
    minLy: 1000000000,
    maxLy: 8000000000,
  },
  {
    id: 'pozorovatelny-vesmir',
    order: 10,
    nameSk: 'Pozorovateľný vesmír',
    shortLabelSk: 'Pozorovateľný vesmír',
    scaleExtentSk: 'Polomer ~46,5 miliardy ly (vek 13,8 mld. rokov)',
    originLabelSk: 'Kozmologický horizont pozorovateľa',
    subtitleSk: 'Kvazary TON 618 a J0313−1806, reliktné žiarenie CMB a hranica pozorovateľnosti',
    descriptionSk:
      'Najširšia škála atlasu zobrazujúca kozmologický horizont pozorovateľného vesmíru s reliktnou sférou CMB a najvzdialenejšími známymi kvazarmi a ranými galaxiami.',
    visualizationKind: 'schematic_illustration',
    visualizationNoticeSk:
      'Upozornenie: Vonkajšia sféra kozmologického horizontu a mapa CMB sú schématická ilustrácia vedeckého modelu pozorovateľného vesmíru.',
    cameraDefaultPos: [26, 26, 56],
    cameraDefaultTarget: [0, 0, 0],
    minDistance: 8,
    maxDistance: 145,
    anchorArticleId: 'big-bang',
    minLy: 1000000000,
    maxLy: 46500000000,
  },
];

export const UNIVERSE_TIER_MAP: Record<UniverseScaleTierId, UniverseScaleTier> =
  UNIVERSE_SCALE_TIERS.reduce(
    (acc, tier) => {
      acc[tier.id] = tier;
      return acc;
    },
    {} as Record<UniverseScaleTierId, UniverseScaleTier>
  );

export function normalizeUniverseText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9.\-+/ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function equatorialToCartesian(
  raHours: number,
  decDeg: number,
  radius: number
): [number, number, number] {
  const safeRa = Number.isFinite(raHours) ? raHours : 0;
  const safeDec = Math.max(-90, Math.min(90, Number.isFinite(decDeg) ? decDeg : 0));
  const raRad = ((safeRa * 15) * Math.PI) / 180;
  const decRad = (safeDec * Math.PI) / 180;
  const cosDec = Math.cos(decRad);
  const x = radius * cosDec * Math.cos(raRad);
  const y = radius * Math.sin(decRad);
  const z = -radius * cosDec * Math.sin(raRad);
  return [x, y, z];
}

// IAU J2000 North Galactic Pole constants (RA_GP = 192.85948°, Dec_GP = +27.12825°, l_NCP = 122.93192°)
const RA_GP_RAD = (192.85948 * Math.PI) / 180;
const DEC_GP_RAD = (27.12825 * Math.PI) / 180;
const L_NCP_RAD = (122.93192 * Math.PI) / 180;

export function equatorialToGalactic(
  raHours: number,
  decDeg: number
): { lDeg: number; bDeg: number } {
  const raRad = ((Number.isFinite(raHours) ? raHours : 0) * 15 * Math.PI) / 180;
  const decRad =
    (Math.max(-90, Math.min(90, Number.isFinite(decDeg) ? decDeg : 0)) * Math.PI) / 180;
  const dRa = raRad - RA_GP_RAD;

  const sinB =
    Math.sin(decRad) * Math.sin(DEC_GP_RAD) +
    Math.cos(decRad) * Math.cos(DEC_GP_RAD) * Math.cos(dRa);
  const bRad = Math.asin(Math.max(-1, Math.min(1, sinB)));

  const y = Math.cos(decRad) * Math.sin(dRa);
  const x =
    Math.sin(decRad) * Math.cos(DEC_GP_RAD) -
    Math.cos(decRad) * Math.sin(DEC_GP_RAD) * Math.cos(dRa);
  let lRad = L_NCP_RAD - Math.atan2(y, x);
  lRad = ((lRad % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);

  return {
    lDeg: (lRad * 180) / Math.PI,
    bDeg: (bRad * 180) / Math.PI,
  };
}

export const MILKY_WAY_SOLAR_OFFSET_UNITS = 11.5;
export const MILKY_WAY_GALACTIC_CENTER_DIST_LY = 26670;

export function galacticToGalactocentric3D(
  raHours: number,
  decDeg: number,
  distLy: number
): [number, number, number] {
  const { lDeg, bDeg } = equatorialToGalactic(raHours, decDeg);
  const lRad = (lDeg * Math.PI) / 180;
  const bRad = (bDeg * Math.PI) / 180;
  const safeDist = Math.max(100, Number.isFinite(distLy) ? distLy : 8000);

  // Power-compressed heliocentric radius around Sun: preserves exact R0 = 26,670 ly -> 11.5 u (Sgr A* at [0,0,0])
  // while expanding nearby Orion-Arm nebulae/clusters (1,500–6,000 ly) for clear visual separation
  const ratio = safeDist / MILKY_WAY_GALACTIC_CENTER_DIST_LY;
  const distUnits =
    ratio <= 1.15
      ? 2.2 + Math.pow(ratio, 0.72) * (MILKY_WAY_SOLAR_OFFSET_UNITS - 2.2)
      : MILKY_WAY_SOLAR_OFFSET_UNITS * 1.12 +
        Math.log10(ratio / 1.15) * 18.5;

  const dirX = Math.cos(bRad) * Math.cos(lRad);
  const dirY = Math.sin(bRad);
  const dirZ = Math.cos(bRad) * Math.sin(lRad);

  // Sun resides at [-11.5, 0, 0]; vector toward l=0°, b=0° points along +X to Sgr A* at [0,0,0]
  return [
    -MILKY_WAY_SOLAR_OFFSET_UNITS + distUnits * dirX,
    distUnits * dirY,
    distUnits * dirZ,
  ];
}

function deconflictCoLocatedNodes(nodes: UniverseNode3D[]): UniverseNode3D[] {
  const placed: UniverseNode3D[] = [];
  const hasConflict = (
    pos: [number, number, number],
    vRad: number
  ): UniverseNode3D | undefined => {
    for (const other of placed) {
      const minGap = vRad + other.visualRadius + 0.36;
      const dist = Math.hypot(
        pos[0] - other.position[0],
        pos[1] - other.position[1],
        pos[2] - other.position[2]
      );
      if (dist < minGap) return other;
    }
    return undefined;
  };

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (
      node.isPrimaryAnchor ||
      node.tierId === 'slnecna-sustava' ||
      node.tierId === 'zem' ||
      node.tierId === 'mesiac'
    ) {
      placed.push(node);
      continue;
    }
    let pos: [number, number, number] = [...node.position];
    const initialConflict = hasConflict(pos, node.visualRadius);
    let nudged = false;
    if (initialConflict) {
      nudged = true;
      for (let attempt = 0; attempt < 48; attempt++) {
        const angle = ((attempt * 137.508 + i * 47) * Math.PI) / 180;
        const elev = (((attempt % 7) - 3) * 0.48);
        const ringR =
          node.visualRadius +
          initialConflict.visualRadius +
          0.55 +
          Math.floor(attempt / 6) * 0.72;
        const candidate: [number, number, number] = [
          initialConflict.position[0] + Math.cos(angle) * ringR,
          initialConflict.position[1] + elev,
          initialConflict.position[2] + Math.sin(angle) * ringR,
        ];
        if (!hasConflict(candidate, node.visualRadius)) {
          pos = candidate;
          break;
        }
        if (attempt === 47) pos = candidate;
      }
    }
    placed.push(
      nudged
        ? {
            ...node,
            position: pos,
            sceneDistanceUnits: Math.hypot(pos[0], pos[1], pos[2]),
            isCompanionOffset: true,
          }
        : node
    );
  }
  return placed;
}

export function categoryColorHex(category: EncyclopediaCategoryId | 'schematic'): {
  color: string;
  accent: string;
} {
  switch (category) {
    case 'slnecna-sustava':
      return { color: '#e6ac49', accent: '#49e6da' };
    case 'trpaslicie-planety':
      return { color: '#cbd5e1', accent: '#94a3b8' };
    case 'hviezdy':
      return { color: '#fde68a', accent: '#f59e0b' };
    case 'hmloviny':
      return { color: '#e649c4', accent: '#49e6da' };
    case 'hviezdokopy':
      return { color: '#49e6da', accent: '#a5f3fc' };
    case 'galaxie':
      return { color: '#60a5fa', accent: '#e6ac49' };
    case 'cierne-diery':
      return { color: '#f97316', accent: '#ef4444' };
    case 'kozmologia':
      return { color: '#a855f7', accent: '#49e6da' };
    case 'astrofyzika':
      return { color: '#38bdf8', accent: '#e6ac49' };
    case 'kozmicke-telesa':
      return { color: '#96e649', accent: '#49e6da' };
    case 'kozmonautika':
      return { color: '#f4f6fc', accent: '#49e6da' };
    case 'astronomicke-pristroje':
      return { color: '#49e6da', accent: '#f4f6fc' };
    default:
      return { color: '#94a3b8', accent: '#e6ac49' };
  }
}

export function spectralColorFromTempK(tempK?: number, fallbackHex = '#fde68a'): {
  color: string;
  accent: string;
  luminosityScale: number;
} {
  if (typeof tempK !== 'number' || !Number.isFinite(tempK) || tempK <= 0) {
    return { color: fallbackHex, accent: '#f59e0b', luminosityScale: 1.0 };
  }
  if (tempK >= 28000) {
    // O-type blue giant / hypergiant
    return { color: '#7db4ff', accent: '#c7e0ff', luminosityScale: 1.75 };
  }
  if (tempK >= 10500) {
    // B-type blue-white (Rigel, Spica, Pleiades)
    return { color: '#9ec5ff', accent: '#e0eeff', luminosityScale: 1.48 };
  }
  if (tempK >= 7500) {
    // A-type crisp blue-white (Sirius, Vega)
    return { color: '#dceaff', accent: '#ffffff', luminosityScale: 1.26 };
  }
  if (tempK >= 6000) {
    // F-type yellow-white (Procyon, Polaris)
    return { color: '#fff7e2', accent: '#fde68a', luminosityScale: 1.12 };
  }
  if (tempK >= 5100) {
    // G-type solar yellow (Sun, Alpha Centauri A)
    return { color: '#ffe399', accent: '#f59e0b', luminosityScale: 1.0 };
  }
  if (tempK >= 3800) {
    // K-type orange dwarf/giant (Arcturus, Aldebaran, Epsilon Eridani)
    return { color: '#ffb56c', accent: '#f97316', luminosityScale: 0.94 };
  }
  // M-type red dwarf / supergiant (Proxima Centauri, Betelgeuse, Antares)
  return { color: '#ff7b54', accent: '#ef4444', luminosityScale: tempK < 3300 ? 0.85 : 1.05 };
}

export function inferModelArchetype(article: EncyclopediaArticle): ModelArchetype3D {
  const id = article.id;
  if (id === 'earth') return 'planet_earth';
  if (id === 'mars') return 'planet_mars';
  if (id === 'jupiter') return 'planet_jupiter';
  if (id === 'saturn') return 'planet_saturn';
  if (id === 'uranus') return 'planet_uranus';
  if (id === 'neptune') return 'planet_neptune';
  if (id === 'mercury') return 'planet_mercury';
  if (id === 'venus') return 'planet_venus';

  if (id === 'moon-luna') return 'moon_luna';
  if (id === 'europa') return 'moon_europa';
  if (id === 'moon-enceladus') return 'moon_enceladus';
  if (id === 'titan') return 'moon_titan';
  if (id === 'moon-io') return 'moon_io';
  if (id === 'moon-ganymede') return 'moon_ganymede';
  if (id === 'moon-callisto') return 'moon_callisto';
  if (id === 'triton' || id === 'moon-triton' || /\btriton\b/i.test(article.name.sk)) return 'moon_triton';
  if (id === 'phobos' || id === 'moon-phobos' || /\bphobos\b|\bfobos\b/i.test(article.name.sk)) return 'moon_phobos';
  if (id === 'deimos' || id === 'moon-deimos' || /\bdeimos\b/i.test(article.name.sk)) return 'moon_deimos';
  if (id.startsWith('moon-') || /mesiac/i.test(article.objectType.sk)) return 'moon_luna';

  if (id === 'sun') return 'star_sun';
  if (
    article.category === 'cierne-diery' ||
    id === 'sgr-a-star' ||
    id === 'bh-m87-star' ||
    id === 'cygnus-x1' ||
    id === 'bh-ton-618' ||
    id === 'bh-3c273'
  ) {
    return 'black_hole';
  }

  if (article.category === 'galaxie') {
    const typeLower = article.objectType.sk.toLowerCase();
    if (
      id === 'm104' ||
      id === 'm104-sombrero' ||
      id === 'centaurus-a' ||
      id === 'ngc-891' ||
      id === 'ngc-4565' ||
      /sombrero|prachov.*pás|vřeten|z boku/i.test(typeLower)
    ) {
      return 'galaxy_dust_lane';
    }
    if (/lentikul|šošovk|\bs0\b/i.test(typeLower)) {
      return 'galaxy_lenticular';
    }
    if (/eliptick|e[0-7]/i.test(typeLower)) return 'galaxy_elliptical';
    if (/nepravideln|trpasli|irr|magellan|hviezdotvorn/i.test(typeLower)) return 'galaxy_irregular';
    return 'galaxy_spiral';
  }

  if (article.category === 'hmloviny') {
    if (id === 'm42-orion' || id === 'm43') return 'nebula_orion';
    if (id === 'm1' || /supernov/i.test(article.objectType.sk)) return 'nebula_crab';
    if (id === 'm16') return 'nebula_eagle';
    if (/planetárn/i.test(article.objectType.sk) || id === 'm57' || id === 'm27') {
      return 'nebula_planetary';
    }
    return 'nebula_orion';
  }

  if (article.category === 'hviezdokopy') {
    if (/guľov/i.test(article.objectType.sk)) return 'cluster_globular';
    return 'cluster_open';
  }

  if (
    article.category === 'trpaslicie-planety' ||
    id === 'pluto' ||
    id === 'ceres' ||
    id === 'eris'
  ) {
    return 'planet_dwarf';
  }

  if (article.category === 'kozmonautika' || article.category === 'astronomicke-pristroje') {
    return 'spacecraft_probe';
  }

  if (article.category === 'hviezdy' || typeof article.surfaceTempK === 'number') {
    return 'star_spectral';
  }

  return 'deep_sky_point';
}

export function inferBestTierForArticle(article: EncyclopediaArticle): UniverseScaleTierId {
  if (article.id === 'earth' || article.id === 'mis-iss' || article.id === 'inst-hubble') return 'zem';
  if (article.id === 'moon-luna' || article.id.startsWith('apollo-')) return 'mesiac';
  if (
    article.category === 'slnecna-sustava' ||
    article.category === 'trpaslicie-planety' ||
    article.id.startsWith('comet-') ||
    article.id.startsWith('ast-') ||
    article.id.startsWith('vesta-') ||
    article.id === 'mis-voyager-1' ||
    article.id === 'europa' ||
    article.id === 'titan' ||
    article.id.startsWith('moon-')
  ) {
    return 'slnecna-sustava';
  }
  const d = article.distanceLySort || 0;
  if (d > 0 && d <= 25) return 'okolie-slnka';
  if (d > 25 && d <= 2500) return 'miestne-hviezdy';
  if (
    article.id === 'milky-way' ||
    article.id === 'sgr-a-star' ||
    (d > 2500 && d <= 180000 && article.category !== 'galaxie')
  ) {
    return 'mliecna-cesta';
  }
  if (article.category === 'galaxie' && d <= 12000000) return 'miestna-skupina';
  if (d > 12000000 && d <= 1000000000) return 'kopy-galaxii';
  if (d > 1000000000 && d <= 8000000000 && article.category !== 'kozmologia') {
    return 'velkorozmerna-struktura';
  }
  if (article.category === 'kozmologia' || d > 8000000000) {
    return 'pozorovatelny-vesmir';
  }
  if (article.category === 'galaxie') return 'kopy-galaxii';
  return 'miestne-hviezdy';
}

const ARTICLE_BY_ID = new Map<string, EncyclopediaArticle>(
  ENCYCLOPEDIA_ARTICLES.map((a) => [a.id, a])
);

export function getEncyclopediaArticleById(id?: string): EncyclopediaArticle | undefined {
  if (!id) return undefined;
  return ARTICLE_BY_ID.get(id);
}

function mapLogRadius(distLy: number, minLy: number, maxLy: number, rMin: number, rMax: number): number {
  const safeMin = Math.max(1e-6, minLy);
  const safeMax = Math.max(safeMin * 1.1, maxLy);
  const clamped = Math.max(safeMin, Math.min(safeMax, distLy));
  const t =
    (Math.log10(clamped) - Math.log10(safeMin)) /
    Math.max(0.0001, Math.log10(safeMax) - Math.log10(safeMin));
  return rMin + t * (rMax - rMin);
}

function articleToNode3D(
  article: EncyclopediaArticle,
  tierId: UniverseScaleTierId,
  rMin: number,
  rMax: number,
  minLy: number,
  maxLy: number,
  opts?: {
    overridePos?: [number, number, number];
    visualRadius?: number;
    isPrimaryAnchor?: boolean;
    visualizationKind?: VisualizationKind;
  }
): UniverseNode3D {
  const basePalette = categoryColorHex(article.category);
  const archetype = inferModelArchetype(article);
  const spectral =
    archetype === 'star_spectral' || archetype === 'star_sun'
      ? spectralColorFromTempK(article.surfaceTempK, basePalette.color)
      : { color: basePalette.color, accent: basePalette.accent, luminosityScale: 1.0 };

  // Brighter stars (lower apparent magnitude) get subtly larger core radii for realistic visual hierarchy
  const magBoost =
    archetype === 'star_spectral' && typeof article.apparentMag === 'number'
      ? Math.max(0.7, Math.min(1.55, 1.35 - article.apparentMag * 0.06))
      : 1.0;

  const radius = mapLogRadius(article.distanceLySort || minLy, minLy, maxLy, rMin, rMax);
  const pos = opts?.overridePos ?? equatorialToCartesian(article.raHours, article.decDeg, radius);
  const vizKind = opts?.visualizationKind ?? 'measured_data';
  const creditSk =
    vizKind === 'schematic_illustration'
      ? 'Schématická 3D vedecká vizualizácia podľa katalógových dát observatória'
      : vizKind === 'orbital_model'
      ? 'Procedurálna 3D vedecká vizualizácia na základe planetárnych parametrov NASA/JPL'
      : '3D model z katalógových dát ESA Gaia / SIMBAD / Messier-NGC';
  const referenceRecord = getAstronomicalReferenceRecord(article.id, article);
  const sceneDist = Math.hypot(pos[0], pos[1], pos[2]);

  const varSpec = inferVariableStarPulseSpec(article);

  return {
    id: article.id,
    articleId: article.id,
    nameSk: article.name.sk,
    scientificDesignation: article.scientificDesignation || article.id.toUpperCase(),
    objectTypeSk: article.objectType.sk,
    category: article.category,
    tierId,
    modelArchetype: archetype,
    position: pos,
    visualRadius: (opts?.visualRadius ?? (opts?.isPrimaryAnchor ? 0.65 : 0.36)) * magBoost,
    colorHex: spectral.color,
    accentHex: spectral.accent,
    spectralTempK: article.surfaceTempK,
    luminosityScale: spectral.luminosityScale,
    distanceLySort: article.distanceLySort,
    distanceLabelSk: article.distanceLabel.sk || 'Údaj nie je dostupný',
    raHours: article.raHours,
    decDeg: article.decDeg,
    raFormatted: article.raFormatted || 'Údaj nie je dostupný',
    decFormatted: article.decFormatted || 'Údaj nie je dostupný',
    apparentMag: article.apparentMag,
    isSchematicStructure: vizKind === 'schematic_illustration',
    visualizationKind: vizKind,
    visualizationCreditSk: creditSk,
    isPrimaryAnchor: opts?.isPrimaryAnchor,
    referenceRecord,
    sceneDistanceUnits: sceneDist,
    isScaleCompressed: true,
    ...(varSpec ? varSpec : {}),
  };
}

export function inferVariableStarPulseSpec(
  article: Pick<EncyclopediaArticle, 'id' | 'objectType'>
): { variablePulsePeriodDays: number; variablePulseAmp: number } | undefined {
  const id = article.id.toLowerCase();
  const typeLower = (article.objectType?.sk || '').toLowerCase();
  if (id === 'betelgeuse') return { variablePulsePeriodDays: 423, variablePulseAmp: 0.28 };
  if (id === 'polaris') return { variablePulsePeriodDays: 3.97, variablePulseAmp: 0.14 };
  if (id === 'antares') return { variablePulsePeriodDays: 1650, variablePulseAmp: 0.22 };
  if (id === 'rigel') return { variablePulsePeriodDays: 25, variablePulseAmp: 0.12 };
  if (id === 'eta-carinae') return { variablePulsePeriodDays: 2022, variablePulseAmp: 0.32 };
  if (id === 'mira' || /cefeid|premen|mira|pulz/i.test(typeLower)) {
    return { variablePulsePeriodDays: 5.37, variablePulseAmp: 0.25 };
  }
  return undefined;
}

function ensureIncluded(
  nodes: UniverseNode3D[],
  focusedArticle: EncyclopediaArticle | undefined,
  tier: UniverseScaleTier
): UniverseNode3D[] {
  if (!focusedArticle) return nodes;
  if (nodes.some((n) => n.id === focusedArticle.id)) return nodes;
  const rBounds: Record<UniverseScaleTierId, [number, number]> = {
    zem: [3.2, 16],
    mesiac: [2.8, 12],
    'slnecna-sustava': [8, 36],
    'okolie-slnka': [5, 22],
    'miestne-hviezdy': [5, 28],
    'mliecna-cesta': [4, 28],
    'miestna-skupina': [5, 26],
    'kopy-galaxii': [5, 30],
    'velkorozmerna-struktura': [6, 32],
    'pozorovatelny-vesmir': [5, 34],
  };
  const [rMin, rMax] = rBounds[tier.id];
  const node = articleToNode3D(
    focusedArticle,
    tier.id,
    rMin,
    rMax,
    Math.max(0.01, tier.minLy),
    Math.max(10, tier.maxLy),
    {
      visualRadius: 0.56,
      visualizationKind: tier.visualizationKind,
    }
  );
  return deconflictCoLocatedNodes([...nodes, node]);
}

export function buildNodesForTier(
  tierId: UniverseScaleTierId,
  simTimeMs: number = Date.now(),
  focusedArticleId?: string
): UniverseNode3D[] {
  const tier = UNIVERSE_TIER_MAP[tierId];
  const focusedArticle = focusedArticleId ? ARTICLE_BY_ID.get(focusedArticleId) : undefined;
  const nodes: UniverseNode3D[] = [];

  if (tierId === 'zem') {
    const earth = ARTICLE_BY_ID.get('earth');
    const moon = ARTICLE_BY_ID.get('moon-luna');
    const iss = ARTICLE_BY_ID.get('mis-iss');
    const hubble = ARTICLE_BY_ID.get('inst-hubble');
    if (earth) {
      nodes.push(
        articleToNode3D(earth, tierId, 0, 0, 0, 1, {
          overridePos: [0, 0, 0],
          visualRadius: 2.35,
          isPrimaryAnchor: true,
          visualizationKind: 'orbital_model',
        })
      );
    }
    if (iss) {
      nodes.push(
        articleToNode3D(iss, tierId, 3, 3, 0, 1, {
          overridePos: [2.95, 0.72, 1.35],
          visualRadius: 0.24,
          visualizationKind: 'orbital_model',
        })
      );
    }
    if (hubble) {
      nodes.push(
        articleToNode3D(hubble, tierId, 3.2, 3.2, 0, 1, {
          overridePos: [-2.65, -0.55, 1.9],
          visualRadius: 0.24,
          visualizationKind: 'orbital_model',
        })
      );
    }
    if (moon) {
      nodes.push(
        articleToNode3D(moon, tierId, 16, 16, 0, 1, {
          overridePos: [14.5, 1.4, -7.2],
          visualRadius: 0.72,
          visualizationKind: 'orbital_model',
        })
      );
    }
    return ensureIncluded(nodes, focusedArticle, tier);
  }

  if (tierId === 'mesiac') {
    const moon = ARTICLE_BY_ID.get('moon-luna');
    const earth = ARTICLE_BY_ID.get('earth');
    const apollo11 = ARTICLE_BY_ID.get('apollo-11');
    if (moon) {
      nodes.push(
        articleToNode3D(moon, tierId, 0, 0, 0, 1, {
          overridePos: [0, 0, 0],
          visualRadius: 1.95,
          isPrimaryAnchor: true,
          visualizationKind: 'orbital_model',
        })
      );
    }
    if (apollo11) {
      nodes.push(
        articleToNode3D(apollo11, tierId, 2.05, 2.05, 0, 1, {
          overridePos: [1.55, 0.22, 1.18],
          visualRadius: 0.16,
          visualizationKind: 'orbital_model',
        })
      );
    }
    if (earth) {
      nodes.push(
        articleToNode3D(earth, tierId, 16, 16, 0, 1, {
          overridePos: [-15.2, 1.8, -8.5],
          visualRadius: 1.15,
          visualizationKind: 'orbital_model',
        })
      );
    }
    return ensureIncluded(nodes, focusedArticle, tier);
  }

  if (tierId === 'slnecna-sustava') {
    const sun = ARTICLE_BY_ID.get('sun');
    if (sun) {
      nodes.push(
        articleToNode3D(sun, tierId, 0, 0, 0, 1, {
          overridePos: [0, 0, 0],
          visualRadius: 2.25,
          isPrimaryAnchor: true,
          visualizationKind: 'orbital_model',
        })
      );
    }
    const planetArticleIds: Record<string, string> = {
      merkur: 'mercury',
      venusa: 'venus',
      zem: 'earth',
      mars: 'mars',
      jupiter: 'jupiter',
      saturn: 'saturn',
      uran: 'uranus',
      neptun: 'neptune',
    };
    for (const body of PLANETS_3D_CATALOG) {
      const artId = planetArticleIds[body.id] || body.id;
      const article = ARTICLE_BY_ID.get(artId);
      const angleRad = computeInitialMeanLongitudeRad(
        body.orbitalPeriodDays,
        body.meanLongitudeJ2000Deg,
        simTimeMs
      );
      const p = computeOrbitPoint3D(
        body.orbitRadius3D,
        angleRad,
        body.inclinationDeg,
        body.eccentricity,
        body.argumentPerihelionDeg,
        body.longitudeAscendingNodeDeg
      );
      const referenceRecord = getAstronomicalReferenceRecord(artId, article);
      nodes.push({
        id: artId,
        articleId: artId,
        nameSk: article?.name.sk || body.nameSk,
        scientificDesignation: article?.scientificDesignation || body.categorySk,
        objectTypeSk: article?.objectType.sk || body.categorySk,
        category: 'slnecna-sustava',
        tierId,
        modelArchetype: article ? inferModelArchetype(article) : 'planet_dwarf',
        position: [p.x, p.y, p.z],
        visualRadius: body.visualRadius,
        colorHex: body.colorHex,
        accentHex: body.bandHex,
        spectralTempK: article?.surfaceTempK,
        luminosityScale: 1.0,
        distanceLySort: article?.distanceLySort ?? 0.0000158,
        distanceLabelSk: article?.distanceLabel.sk ?? `${body.distanceAu} AU od Slnka`,
        raHours: article?.raHours,
        decDeg: article?.decDeg,
        raFormatted: article?.raFormatted || 'Ekliptická dráha J2000',
        decFormatted: article?.decFormatted || `Sklon dráhy ${body.inclinationDeg}°`,
        apparentMag: article?.apparentMag,
        isSchematicStructure: false,
        visualizationKind: 'orbital_model',
        visualizationCreditSk: 'Procedurálna 3D vedecká vizualizácia na základe efemeríd NASA/JPL',
        planetMeta: body,
        orbitMeta: {
          orbitRadius3D: body.orbitRadius3D,
          inclinationDeg: body.inclinationDeg,
          eccentricity: body.eccentricity,
          argumentPerihelionDeg: body.argumentPerihelionDeg,
          longitudeAscendingNodeDeg: body.longitudeAscendingNodeDeg,
        },
        referenceRecord,
        sceneDistanceUnits: Math.hypot(p.x, p.y, p.z),
        isScaleCompressed: true,
      });
    }

    // Place Earth's Moon + Martian, Galilean, Saturnian & Neptunian moons cleanly outside ring boundaries
    const marsNode = nodes.find((n) => n.id === 'mars');
    const earthNode = nodes.find((n) => n.id === 'earth');
    const jupiterNode = nodes.find((n) => n.id === 'jupiter');
    const saturnNode = nodes.find((n) => n.id === 'saturn');
    const neptuneNode = nodes.find((n) => n.id === 'neptune');
    const majorMoonPlacements: Array<{
      id: string;
      parent?: UniverseNode3D;
      orbitR: number;
      angleOffset: number;
      vRad: number;
    }> = [
      { id: 'phobos', parent: marsNode, orbitR: 0.92, angleOffset: 0.5, vRad: 0.11 },
      { id: 'deimos', parent: marsNode, orbitR: 1.32, angleOffset: 2.6, vRad: 0.085 },
      { id: 'moon-luna', parent: earthNode, orbitR: 1.35, angleOffset: 0.7, vRad: 0.22 },
      { id: 'moon-io', parent: jupiterNode, orbitR: 2.15, angleOffset: 0.4, vRad: 0.2 },
      { id: 'europa', parent: jupiterNode, orbitR: 2.75, angleOffset: 1.85, vRad: 0.19 },
      { id: 'moon-ganymede', parent: jupiterNode, orbitR: 3.45, angleOffset: 3.4, vRad: 0.25 },
      { id: 'moon-callisto', parent: jupiterNode, orbitR: 4.15, angleOffset: 5.1, vRad: 0.23 },
      // Saturn A-ring outer radius is 1.22 * 2.42 = 2.9524u -> Enceladus at 3.36u clears ring by > 0.23u
      { id: 'moon-enceladus', parent: saturnNode, orbitR: 3.36, angleOffset: 1.1, vRad: 0.17 },
      { id: 'titan', parent: saturnNode, orbitR: 4.22, angleOffset: 3.9, vRad: 0.27 },
      { id: 'triton', parent: neptuneNode, orbitR: 2.15, angleOffset: 1.9, vRad: 0.2 },
    ];
    for (const mp of majorMoonPlacements) {
      if (!mp.parent) continue;
      const art = ARTICLE_BY_ID.get(mp.id);
      if (!art) continue;
      const ang = (simTimeMs / 86_400_000) * 0.35 + mp.angleOffset;
      const [px, py, pz] = mp.parent.position;
      nodes.push(
        articleToNode3D(art, tierId, mp.orbitR, mp.orbitR, 0.00001, 0.01, {
          overridePos: [px + Math.cos(ang) * mp.orbitR, py + Math.sin(ang) * 0.12, pz + Math.sin(ang) * mp.orbitR],
          visualRadius: mp.vRad,
          visualizationKind: 'orbital_model',
        })
      );
    }

    const extraSolarIds = [
      { id: 'pluto', radius: 38.5, period: 90560, lon: 238.9, inc: 17.16, ecc: 0.2488, argP: 113.83, ascN: 110.3, vRad: 0.44 },
      { id: 'ceres', radius: 15.8, period: 1681.6, lon: 95.9, inc: 10.59, ecc: 0.0758, argP: 73.6, ascN: 80.3, vRad: 0.3 },
      { id: 'eris', radius: 43.2, period: 203830, lon: 14.5, inc: 44.04, ecc: 0.4361, argP: 151.6, ascN: 35.95, vRad: 0.4 },
      { id: 'comet-halley', radius: 24.5, period: 27500, lon: 111.3, inc: 162.26, ecc: 0.78, argP: 111.33, ascN: 58.42, vRad: 0.28 },
      { id: 'jwst', radius: 11.4, period: 365.256, lon: 102.0, inc: 0.0, ecc: 0.0167, argP: 114.2, ascN: -11.3, vRad: 0.24 },
      { id: 'mis-voyager-1', radius: 45.8, period: 250000, lon: 255.0, inc: 35.0, ecc: 0, argP: 0, ascN: 0, vRad: 0.26 },
    ];
    for (const ex of extraSolarIds) {
      const art = ARTICLE_BY_ID.get(ex.id);
      if (!art) continue;
      const angle = computeInitialMeanLongitudeRad(ex.period, ex.lon, simTimeMs);
      const p = computeOrbitPoint3D(ex.radius, angle, ex.inc, ex.ecc, ex.argP, ex.ascN);
      const extraNode = articleToNode3D(art, tierId, ex.radius, ex.radius, 0.00001, 0.01, {
        overridePos: [p.x, p.y, p.z],
        visualRadius: ex.vRad,
        visualizationKind: 'orbital_model',
      });
      if (ex.id !== 'mis-voyager-1') {
        extraNode.orbitMeta = {
          orbitRadius3D: ex.radius,
          inclinationDeg: ex.inc,
          eccentricity: ex.ecc,
          argumentPerihelionDeg: ex.argP,
          longitudeAscendingNodeDeg: ex.ascN,
        };
      }
      nodes.push(extraNode);
    }

    return ensureIncluded(nodes, focusedArticle, tier);
  }

  if (tierId === 'okolie-slnka') {
    const sun = ARTICLE_BY_ID.get('sun');
    if (sun) {
      nodes.push(
        articleToNode3D(sun, tierId, 0, 0, 0.01, 25, {
          overridePos: [0, 0, 0],
          visualRadius: 0.95,
          isPrimaryAnchor: true,
          visualizationKind: 'measured_data',
        })
      );
    }
    const candidates = ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        (a.category === 'hviezdy' || a.category === 'kozmicke-telesa') &&
        a.distanceLySort >= 1 &&
        a.distanceLySort <= 25 &&
        a.id !== 'sun'
    ).slice(0, 66);
    for (const a of candidates) {
      nodes.push(
        articleToNode3D(a, tierId, 4.5, 24, 3.5, 25, {
          visualRadius: a.apparentMag !== undefined && a.apparentMag < 1.5 ? 0.52 : 0.36,
          visualizationKind: 'measured_data',
        })
      );
    }
    return ensureIncluded(deconflictCoLocatedNodes(nodes), focusedArticle, tier);
  }

  if (tierId === 'miestne-hviezdy') {
    const sun = ARTICLE_BY_ID.get('sun');
    if (sun) {
      nodes.push(
        articleToNode3D(sun, tierId, 0, 0, 1, 2500, {
          overridePos: [0, 0, 0],
          visualRadius: 0.65,
          isPrimaryAnchor: true,
          visualizationKind: 'measured_data',
        })
      );
    }
    const priorityIds = [
      'm42-orion',
      'pleiades-m45',
      'ngc-6960',
      'ngc-6992',
      'ngc-7293',
      'm57',
      'm27',
      'betelgeuse',
      'rigel',
      'polaris',
      'aldebaran',
      'arcturus',
      'antares',
      'capella',
      'spica',
      'kepler-186f',
      'trappist-1e',
    ];
    const picked = new Map<string, EncyclopediaArticle>();
    for (const pid of priorityIds) {
      const a = ARTICLE_BY_ID.get(pid);
      if (a) picked.set(a.id, a);
    }
    for (const a of ENCYCLOPEDIA_ARTICLES) {
      if (picked.size >= 110) break;
      if (
        (a.category === 'hviezdy' ||
          a.category === 'hmloviny' ||
          a.category === 'hviezdokopy' ||
          a.category === 'kozmicke-telesa') &&
        a.distanceLySort > 25 &&
        a.distanceLySort <= 2500
      ) {
        picked.set(a.id, a);
      }
    }
    for (const a of picked.values()) {
      nodes.push(
        articleToNode3D(a, tierId, 5.5, 29, 25, 2500, {
          visualRadius: priorityIds.includes(a.id) ? 0.56 : 0.34,
          visualizationKind: 'measured_data',
        })
      );
    }
    return ensureIncluded(deconflictCoLocatedNodes(nodes), focusedArticle, tier);
  }

  if (tierId === 'mliecna-cesta') {
    const sgr = ARTICLE_BY_ID.get('sgr-a-star');
    const mw = ARTICLE_BY_ID.get('milky-way');
    const sun = ARTICLE_BY_ID.get('sun');
    if (sgr) {
      nodes.push(
        articleToNode3D(sgr, tierId, 0, 0, 1, 180000, {
          overridePos: [0, 0, 0],
          visualRadius: 1.05,
          isPrimaryAnchor: true,
          visualizationKind: 'measured_data',
        })
      );
    }
    if (mw) {
      nodes.push(
        articleToNode3D(mw, tierId, 2.2, 2.2, 1, 180000, {
          overridePos: [0, 2.8, 0],
          visualRadius: 0.65,
          visualizationKind: 'schematic_illustration',
        })
      );
    }
    if (sun) {
      nodes.push(
        articleToNode3D(sun, tierId, MILKY_WAY_SOLAR_OFFSET_UNITS, MILKY_WAY_SOLAR_OFFSET_UNITS, 1, 180000, {
          overridePos: [-MILKY_WAY_SOLAR_OFFSET_UNITS, 0.08, 0],
          visualRadius: 0.5,
          visualizationKind: 'measured_data',
        })
      );
    }

    const milkyWayPriorities = [
      'cassiopeia-a',
      'm1',
      'm16',
      'ngc-3372',
      'eta-carinae',
      'm13-hercules',
      'ngc-5139',
      'cygnus-x1',
      'crab-pulsar',
    ];
    const milkySet = new Map<string, EncyclopediaArticle>();
    for (const id of milkyWayPriorities) {
      const a = ARTICLE_BY_ID.get(id);
      if (a) milkySet.set(a.id, a);
    }
    for (const a of ENCYCLOPEDIA_ARTICLES) {
      if (milkySet.size >= 96) break;
      if (
        a.id !== 'sgr-a-star' &&
        a.id !== 'milky-way' &&
        a.id !== 'sun' &&
        ['hmloviny', 'hviezdokopy', 'cierne-diery', 'astrofyzika', 'hviezdy'].includes(a.category) &&
        a.distanceLySort >= 1500 &&
        a.distanceLySort <= 180000
      ) {
        milkySet.set(a.id, a);
      }
    }
    for (const a of milkySet.values()) {
      const base = galacticToGalactocentric3D(a.raHours, a.decDeg, a.distanceLySort);
      nodes.push(
        articleToNode3D(a, tierId, 5.2, 27, 1500, 180000, {
          overridePos: base,
          visualRadius: milkyWayPriorities.includes(a.id)
            ? 0.65
            : a.category === 'hviezdokopy' || a.category === 'hmloviny'
            ? 0.45
            : 0.34,
          visualizationKind: 'measured_data',
        })
      );
    }
    return ensureIncluded(deconflictCoLocatedNodes(nodes), focusedArticle, tier);
  }

  if (tierId === 'miestna-skupina') {
    const mw = ARTICLE_BY_ID.get('milky-way');
    const m31 = ARTICLE_BY_ID.get('m31-andromeda');
    const m33 = ARTICLE_BY_ID.get('m33');
    const m82 = ARTICLE_BY_ID.get('m82');
    const smc = ARTICLE_BY_ID.get('ngc-292-smc');
    if (mw) {
      nodes.push(
        articleToNode3D(mw, tierId, 0, 0, 1, 1, {
          overridePos: [0, 0, 0],
          visualRadius: 1.05,
          isPrimaryAnchor: true,
          visualizationKind: 'schematic_illustration',
        })
      );
    }
    if (m31) {
      const posM31 = equatorialToCartesian(
        m31.raHours,
        m31.decDeg,
        mapLogRadius(m31.distanceLySort, 100000, 12000000, 5.5, 27)
      );
      nodes.push(
        articleToNode3D(m31, tierId, 5.5, 27, 100000, 12000000, {
          overridePos: posM31,
          visualRadius: 1.2,
          visualizationKind: 'measured_data',
        })
      );
    }
    if (m33) {
      const posM33 = equatorialToCartesian(
        m33.raHours,
        m33.decDeg,
        mapLogRadius(m33.distanceLySort, 100000, 12000000, 5.5, 27)
      );
      nodes.push(
        articleToNode3D(m33, tierId, 5.5, 27, 100000, 12000000, {
          overridePos: posM33,
          visualRadius: 0.72,
          visualizationKind: 'measured_data',
        })
      );
    }
    if (m82) {
      const posM82 = equatorialToCartesian(
        m82.raHours,
        m82.decDeg,
        mapLogRadius(m82.distanceLySort, 100000, 12000000, 5.5, 27)
      );
      nodes.push(
        articleToNode3D(m82, tierId, 5.5, 27, 100000, 12000000, {
          overridePos: posM82,
          visualRadius: 0.82,
          visualizationKind: 'measured_data',
        })
      );
    }
    // Curated Orion Universe showcase node for Large Magellanic Cloud (keeps ENCYCLOPEDIA_ARTICLES exact at 2,000)
    const lmcPos = equatorialToCartesian(
      5.3928,
      -69.7561,
      mapLogRadius(163000, 100000, 12000000, 5.5, 27)
    );
    const lmcRef = getAstronomicalReferenceRecord('lmc-large-magellanic-cloud');
    nodes.push({
      id: 'lmc-large-magellanic-cloud',
      nameSk: 'Veľké Magellanovo mračno (LMC)',
      scientificDesignation: 'LMC · PGC 17223 · SB(s)m',
      objectTypeSk: 'Nepravidelná priečková satelitná galaxia',
      category: 'galaxie',
      tierId,
      modelArchetype: 'galaxy_irregular',
      position: lmcPos,
      visualRadius: 0.78,
      colorHex: '#93c5fd',
      accentHex: '#fb7185',
      luminosityScale: 1.15,
      distanceLySort: 163000,
      distanceLabelSk: '163 000 ly',
      raHours: 5.3928,
      decDeg: -69.7561,
      raFormatted: '05h 23m 34s',
      decFormatted: '−69° 45′ 22″',
      apparentMag: 0.9,
      isSchematicStructure: false,
      visualizationKind: 'measured_data',
      visualizationCreditSk: 'Vedecká 3D rekonštrukcia podľa ESA Gaia / ESO parametrov (LMC)',
      referenceRecord: lmcRef,
      sceneDistanceUnits: Math.hypot(...lmcPos),
      isScaleCompressed: true,
    });
    if (smc) {
      const posSmc = equatorialToCartesian(
        smc.raHours,
        smc.decDeg,
        mapLogRadius(smc.distanceLySort, 100000, 12000000, 5.5, 27)
      );
      nodes.push(
        articleToNode3D(smc, tierId, 5.5, 27, 100000, 12000000, {
          overridePos: posSmc,
          visualRadius: 0.62,
          visualizationKind: 'measured_data',
        })
      );
    }

    const candidates = ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        a.category === 'galaxie' &&
        a.distanceLySort > 40000 &&
        a.distanceLySort <= 12000000 &&
        a.id !== 'milky-way' &&
        a.id !== 'm31-andromeda' &&
        a.id !== 'm33' &&
        a.id !== 'm82' &&
        a.id !== 'ngc-292-smc'
    ).slice(0, 72);
    for (const a of candidates) {
      nodes.push(
        articleToNode3D(a, tierId, 5.5, 27, 100000, 12000000, {
          visualRadius: 0.42,
          visualizationKind: 'measured_data',
        })
      );
    }
    return ensureIncluded(deconflictCoLocatedNodes(nodes), focusedArticle, tier);
  }

  if (tierId === 'kopy-galaxii') {
    const m87 = ARTICLE_BY_ID.get('m87');
    if (m87) {
      nodes.push(
        articleToNode3D(m87, tierId, 11, 11, 12000000, 1000000000, {
          overridePos: [0, 0, 0],
          visualRadius: 0.95,
          isPrimaryAnchor: true,
          visualizationKind: 'measured_data',
        })
      );
    }
    for (const id of ['m51', 'm104', 'm49']) {
      const a = ARTICLE_BY_ID.get(id);
      if (a) {
        nodes.push(
          articleToNode3D(a, tierId, 4.5, 30, 12000000, 1000000000, {
            visualRadius: 0.72,
            visualizationKind: 'measured_data',
          })
        );
      }
    }
    const candidates = ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        (a.category === 'galaxie' || a.category === 'cierne-diery') &&
        a.distanceLySort > 12000000 &&
        a.distanceLySort <= 1000000000 &&
        a.id !== 'm87' &&
        a.id !== 'm51' &&
        a.id !== 'm104' &&
        a.id !== 'm49'
    ).slice(0, 112);
    for (const a of candidates) {
      nodes.push(
        articleToNode3D(a, tierId, 4.5, 30, 12000000, 1000000000, {
          visualRadius: 0.36,
          visualizationKind: 'measured_data',
        })
      );
    }
    return ensureIncluded(deconflictCoLocatedNodes(nodes), focusedArticle, tier);
  }

  if (tierId === 'velkorozmerna-struktura') {
    const cands = ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        a.distanceLySort >= 400000000 &&
        a.distanceLySort <= 9000000000 &&
        ['galaxie', 'cierne-diery', 'kozmologia'].includes(a.category)
    ).slice(0, 48);
    for (const a of cands) {
      nodes.push(
        articleToNode3D(a, tierId, 5.5, 31, 400000000, 9000000000, {
          visualRadius: 0.52,
          visualizationKind: 'schematic_illustration',
        })
      );
    }
    return ensureIncluded(deconflictCoLocatedNodes(nodes), focusedArticle, tier);
  }

  // pozorovatelny-vesmir
  const mw = ARTICLE_BY_ID.get('milky-way');
  if (mw) {
    nodes.push(
      articleToNode3D(mw, tierId, 0, 0, 1, 1, {
        overridePos: [0, 0, 0],
        visualRadius: 0.72,
        isPrimaryAnchor: true,
        visualizationKind: 'schematic_illustration',
      })
    );
  }
  const cosmoNodes = ENCYCLOPEDIA_ARTICLES.filter(
    (a) =>
      a.id !== 'milky-way' &&
      (a.category === 'kozmologia' ||
        a.distanceLySort >= 1000000000 ||
        a.id === 'gravity-relativity')
  ).slice(0, 42);
  for (const a of cosmoNodes) {
    nodes.push(
      articleToNode3D(a, tierId, 7, 32, 1000000000, 14000000000, {
        visualRadius: a.category === 'kozmologia' ? 0.56 : 0.44,
        visualizationKind: 'schematic_illustration',
      })
    );
  }
  return ensureIncluded(deconflictCoLocatedNodes(nodes), focusedArticle, tier);
}

export interface UniverseSearchHit {
  article: EncyclopediaArticle;
  recommendedTierId: UniverseScaleTierId;
  recommendedTierLabel: string;
  score: number;
}

const INDEXED_SEARCH_ROWS = ENCYCLOPEDIA_ARTICLES.map((article) => ({
  article,
  nameSkNorm: normalizeUniverseText(article.name.sk),
  nameEnNorm: normalizeUniverseText(article.name.en),
  desigNorm: normalizeUniverseText(article.scientificDesignation || ''),
  constellationNorm: normalizeUniverseText(article.constellationName?.sk || ''),
  keywordsNorm: normalizeUniverseText(article.keywords || ''),
  idNorm: normalizeUniverseText(article.id),
}));

export function searchUniverseCatalog(query: string, limit = 14): UniverseSearchHit[] {
  const q = normalizeUniverseText(query);
  if (!q) {
    const featuredIds = [
      'earth',
      'moon-luna',
      'sun',
      'saturn',
      'proxima-centauri',
      'm42-orion',
      'milky-way',
      'sgr-a-star',
      'm31-andromeda',
      'm87',
      'bh-3c273',
      'big-bang',
    ];
    return featuredIds
      .map((id) => ARTICLE_BY_ID.get(id))
      .filter((a): a is EncyclopediaArticle => Boolean(a))
      .slice(0, limit)
      .map((article) => {
        const tierId = inferBestTierForArticle(article);
        return {
          article,
          recommendedTierId: tierId,
          recommendedTierLabel: UNIVERSE_TIER_MAP[tierId].shortLabelSk,
          score: 100,
        };
      });
  }

  const tokens = q.split(' ').filter(Boolean);
  const scored: UniverseSearchHit[] = [];

  for (const row of INDEXED_SEARCH_ROWS) {
    const combined = `${row.nameSkNorm} ${row.nameEnNorm} ${row.desigNorm} ${row.constellationNorm} ${row.keywordsNorm} ${row.idNorm}`;
    if (!tokens.every((t) => combined.includes(t))) continue;

    let score = 0;
    if (row.nameSkNorm === q || row.desigNorm === q || row.idNorm === q) score += 160;
    else if (row.nameSkNorm.startsWith(q) || row.desigNorm.startsWith(q)) score += 110;
    else if (row.nameSkNorm.includes(q)) score += 75;
    if (row.desigNorm.includes(q)) score += 60;
    if (row.nameEnNorm.includes(q)) score += 35;
    if (row.constellationNorm.includes(q)) score += 20;
    if (row.keywordsNorm.includes(q)) score += 15;

    const tierId = inferBestTierForArticle(row.article);
    scored.push({
      article: row.article,
      recommendedTierId: tierId,
      recommendedTierLabel: UNIVERSE_TIER_MAP[tierId].shortLabelSk,
      score,
    });
  }

  scored.sort(
    (a, b) =>
      b.score - a.score || a.article.name.sk.localeCompare(b.article.name.sk, 'sk')
  );
  return scored.slice(0, limit);
}

export function formatUtcForDisplay(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(
    d.getUTCHours()
  )}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UTC`;
}

export function formatOpenSpaceIsoTime(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  // Per openspace-api-js TimeLibrary.setTime docs: YYYY-MM-DDTHH:MN:SS without trailing Z
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(
    d.getUTCHours()
  )}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

export interface TwoBodyDistanceMetrics {
  physicalAvailable: boolean;
  distanceKm: number | null;
  distanceAu: number | null;
  distanceLy: number | null;
  distancePc: number | null;
  lightTravelTimeSk: string;
  sceneDistanceUnits: number;
  methodSk: string;
}

export interface TwoBodySizeComparison {
  diameterKmA: number | null;
  diameterKmB: number | null;
  ratioAToB: number | null;
  massLabelA: string;
  massLabelB: string;
  massRatioAToB: number | null;
  visualScaleRatio: number;
}

const AU_TO_KM = 149_597_870.7;
const LY_TO_KM = 9_460_730_472_580.8;
const LY_TO_AU = LY_TO_KM / AU_TO_KM;
const PC_TO_LY = 3.26156;
const C_KM_S = 299_792.458;

function nodeHeliocentricLyVector(node: UniverseNode3D): [number, number, number] | null {
  if (
    typeof node.planetMeta?.semiMajorAxisAu === 'number' &&
    node.planetMeta.semiMajorAxisAu >= 0
  ) {
    const rLy = node.planetMeta.semiMajorAxisAu / LY_TO_AU;
    const [sx, sy, sz] = node.position;
    const norm = Math.hypot(sx, sy, sz) || 1;
    return [(sx / norm) * rLy, (sy / norm) * rLy, (sz / norm) * rLy];
  }
  const distLy =
    typeof node.referenceRecord?.distanceLy === 'number'
      ? node.referenceRecord.distanceLy
      : typeof node.distanceLySort === 'number'
      ? node.distanceLySort
      : null;
  if (distLy === null || !Number.isFinite(distLy) || distLy < 0) return null;
  if (distLy === 0) return [0, 0, 0];
  const ra = (node.raHours ?? 0) * 15 * (Math.PI / 180);
  const dec = (node.decDeg ?? 0) * (Math.PI / 180);
  return [
    distLy * Math.cos(dec) * Math.cos(ra),
    distLy * Math.sin(dec),
    distLy * Math.cos(dec) * Math.sin(ra),
  ];
}

export function formatLightTravelDurationSk(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return 'Údaj nie je dostupný';
  if (seconds < 120) return `${seconds.toFixed(1)} s`;
  if (seconds < 7200) return `${(seconds / 60).toFixed(1)} min`;
  if (seconds < 86400 * 2) return `${(seconds / 3600).toFixed(2)} h`;
  const days = seconds / 86400;
  if (days < 365.25) return `${days.toFixed(1)} dňa`;
  const years = days / 365.25;
  if (years < 1000) return `${years.toFixed(2)} r. svetla`;
  if (years < 1_000_000) return `${(years / 1000).toFixed(2)} tis. r.`;
  return `${(years / 1_000_000).toFixed(2)} mil. r.`;
}

export function computeTwoBodyDistanceMetrics(
  a: UniverseNode3D,
  b: UniverseNode3D
): TwoBodyDistanceMetrics {
  const sceneDistanceUnits = Number(
    Math.hypot(
      a.position[0] - b.position[0],
      a.position[1] - b.position[1],
      a.position[2] - b.position[2]
    ).toFixed(3)
  );

  // Special case: inside local scene using 3D position if both are orbital planets with semiMajorAxisAu
  const va = nodeHeliocentricLyVector(a);
  const vb = nodeHeliocentricLyVector(b);
  if (!va || !vb) {
    return {
      physicalAvailable: false,
      distanceKm: null,
      distanceAu: null,
      distanceLy: null,
      distancePc: null,
      lightTravelTimeSk: 'Údaj nie je dostupný',
      sceneDistanceUnits,
      methodSk: 'Vizuálna 3D vzdialenosť v scéne (chýbajú úplné katalógové súradnice ICRS)',
    };
  }

  const distLy = Math.hypot(va[0] - vb[0], va[1] - vb[1], va[2] - vb[2]);
  const distKm = distLy * LY_TO_KM;
  const distAu = distLy * LY_TO_AU;
  const distPc = distLy / PC_TO_LY;
  const lightSec = distKm / C_KM_S;

  return {
    physicalAvailable: true,
    distanceKm: distKm,
    distanceAu: distAu,
    distanceLy: distLy,
    distancePc: distPc,
    lightTravelTimeSk: formatLightTravelDurationSk(lightSec),
    sceneDistanceUnits,
    methodSk:
      a.planetMeta && b.planetMeta
        ? 'Heliocentrický 3D vektor zo skutočnej veľkej polosi a polohy (NASA JPL)'
        : 'Priestorová euklidovská vzdialenosť v ICRS J2000 (RA, Dec, vzdialenosť)',
  };
}

export function extractDiameterKm(node: UniverseNode3D): number | null {
  if (typeof node.referenceRecord?.diameterKm === 'number' && node.referenceRecord.diameterKm > 0) {
    return node.referenceRecord.diameterKm;
  }
  if (typeof node.referenceRecord?.radiusKm === 'number' && node.referenceRecord.radiusKm > 0) {
    return node.referenceRecord.radiusKm * 2;
  }
  if (typeof node.planetMeta?.radiusKm === 'number' && node.planetMeta.radiusKm > 0) {
    return node.planetMeta.radiusKm * 2;
  }
  return null;
}

export function computeTwoBodySizeComparison(
  a: UniverseNode3D,
  b: UniverseNode3D
): TwoBodySizeComparison {
  const diameterKmA = extractDiameterKm(a);
  const diameterKmB = extractDiameterKm(b);
  const ratioAToB =
    diameterKmA !== null && diameterKmB !== null && diameterKmB > 0
      ? diameterKmA / diameterKmB
      : null;

  const massA = a.referenceRecord?.massKg;
  const massB = b.referenceRecord?.massKg;
  const massRatioAToB =
    typeof massA === 'number' && typeof massB === 'number' && massB > 0 ? massA / massB : null;

  const massLabelA =
    a.referenceRecord?.massLabelSk ||
    (typeof massA === 'number' ? `${massA.toExponential(3)} kg` : 'Údaj nie je dostupný');
  const massLabelB =
    b.referenceRecord?.massLabelSk ||
    (typeof massB === 'number' ? `${massB.toExponential(3)} kg` : 'Údaj nie je dostupný');

  const visualScaleRatio =
    a.visualRadius > 0 && b.visualRadius > 0 ? a.visualRadius / b.visualRadius : 1;

  return {
    diameterKmA,
    diameterKmB,
    ratioAToB,
    massLabelA,
    massLabelB,
    massRatioAToB,
    visualScaleRatio,
  };
}

