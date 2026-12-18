import {
  BilingualText,
  Constellation88,
  DiscoveryEvent,
  EncyclopediaArticle,
  EncyclopediaCategoryId,
  ScientificParam,
  ScientificReference,
} from '../types/encyclopedia';
import { enrichEncyclopediaArticle } from './encyclopediaEnricher';

export interface CreateEncyclopediaEntryOptions {
  id: string;
  category: EncyclopediaCategoryId;
  nameSk: string;
  nameEn: string;
  designation: string;
  typeSk: string;
  typeEn: string;
  raHours?: number;
  decDeg?: number;
  constellationSk?: string;
  constellationEn?: string;
  constellationId?: string;
  distSk: string;
  distEn: string;
  distLy: number;
  mag?: number;
  tempK?: number;
  diameterKm?: number;
  summarySk: string;
  summaryEn?: string;
  scienceSk?: string;
  scienceEn?: string;
  structureSk?: string;
  structureEn?: string;
  mediumSk?: string;
  mediumEn?: string;
  originSk?: string;
  originEn?: string;
  obsSk?: string;
  obsEn?: string;
  year?: string;
  discTitleSk?: string;
  discTitleEn?: string;
  discDetailSk?: string;
  discDetailEn?: string;
  missionSk?: string;
  missionEn?: string;
  relatedIds?: string[];
  seed?: number;
  forceBresser?: boolean;
  forceNaked?: boolean;
  image?: string;
  imageCaptionSk?: string;
  imageCaptionEn?: string;
  subcategoryId?: string;
  subcategoryNameSk?: string;
  subcategoryNameEn?: string;
}

export function formatRa(raHours?: number): string {
  if (raHours === undefined || isNaN(raHours)) return '—';
  const totalSeconds = Math.round(raHours * 3600);
  const h = Math.floor(totalSeconds / 3600) % 24;
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
}

export function formatDec(decDeg?: number): string {
  if (decDeg === undefined || isNaN(decDeg)) return '—';
  const sign = decDeg < 0 ? '-' : '+';
  const abs = Math.abs(decDeg);
  const deg = Math.floor(abs);
  const min = Math.floor((abs - deg) * 60);
  const sec = Math.round(((abs - deg) * 60 - min) * 60);
  return `${sign}${deg.toString().padStart(2, '0')}° ${min.toString().padStart(2, '0')}′ ${sec.toString().padStart(2, '0')}″`;
}

const DEFAULT_REFERENCES: ScientificReference[] = [
  {
    source: 'NASA',
    title: { sk: 'NASA ADS a archívne vedecké katalógy', en: 'NASA Astrophysics Data System' },
    url: 'https://science.nasa.gov/',
  },
  {
    source: 'SIMBAD',
    title: { sk: 'Astronomická databáza CDS SIMBAD', en: 'CDS SIMBAD Astronomical Database' },
    url: 'https://simbad.cds.unistra.fr/',
  },
  {
    source: 'ESA',
    title: { sk: 'Vedecký archív ESA (Hubble / Gaia / JWST)', en: 'ESA Science Archives' },
    url: 'https://www.esa.int/directorates/about-us/directorates/science',
  },
  {
    source: 'IAU',
    title: { sk: 'Medzinárodná astronomická únia (IAU)', en: 'International Astronomical Union' },
    url: 'https://iau.org/',
  },
];

export function createEncyclopediaEntry(opts: CreateEncyclopediaEntryOptions): EncyclopediaArticle {
  const raFormatted = formatRa(opts.raHours);
  const decFormatted = formatDec(opts.decDeg);
  const dec = opts.decDeg ?? 0;
  const mag = opts.mag;

  let visibleInBresser = opts.forceBresser;
  if (visibleInBresser === undefined) {
    if (mag !== undefined) {
      visibleInBresser = mag <= 12.8 && dec >= -38;
    } else {
      visibleInBresser = dec >= -35;
    }
  }

  let nakedEye = opts.forceNaked;
  if (nakedEye === undefined) {
    if (mag !== undefined) {
      nakedEye = mag <= 6.0 && dec >= -35;
    } else {
      nakedEye = false;
    }
  }

  const image = opts.image || '';
  const imageCaption: BilingualText = {
    sk:
      opts.imageCaptionSk ||
      `${opts.nameSk} – neutrálny zástupný symbol (overený archívny záber zatiaľ nie je priradený).`,
    en:
      opts.imageCaptionEn ||
      `${opts.nameEn} – neutral placeholder (no verified archive image currently assigned).`,
  };

  const parameters: ScientificParam[] = [
    {
      label: { sk: 'Vzdialenosť', en: 'Distance' },
      value: { sk: opts.distSk, en: opts.distEn },
    },
  ];

  if (opts.mag !== undefined) {
    parameters.push({
      label: { sk: 'Zdanlivá jasnosť', en: 'Apparent Magnitude' },
      value: {
        sk: `${opts.mag > 0 ? '+' : ''}${opts.mag.toFixed(2)} mag`,
        en: `${opts.mag > 0 ? '+' : ''}${opts.mag.toFixed(2)} mag`,
      },
      unit: 'mag',
    });
  }

  if (opts.tempK !== undefined) {
    parameters.push({
      label: { sk: 'Efektívna teplota', en: 'Effective Temperature' },
      value: {
        sk: `${opts.tempK.toLocaleString('sk-SK')} K`,
        en: `${opts.tempK.toLocaleString('en-US')} K`,
      },
      unit: 'K',
    });
  }

  if (opts.diameterKm !== undefined) {
    parameters.push({
      label: { sk: 'Priemer / Rozmer', en: 'Diameter / Scale' },
      value: {
        sk: `${opts.diameterKm.toLocaleString('sk-SK')} km`,
        en: `${opts.diameterKm.toLocaleString('en-US')} km`,
      },
      unit: 'km',
    });
  }

  if (opts.raHours !== undefined && opts.decDeg !== undefined) {
    parameters.push({
      label: { sk: 'Súradnice (J2000)', en: 'Coordinates (J2000)' },
      value: {
        sk: `RA ${raFormatted}, Dec ${decFormatted}`,
        en: `RA ${raFormatted}, Dec ${decFormatted}`,
      },
    });
  }

  const discoveryHistory: DiscoveryEvent[] = [
    {
      year: opts.year || 'Historický záznam',
      title: {
        sk: opts.discTitleSk || 'Vedecký objav a katalogizácia',
        en: opts.discTitleEn || 'Scientific Discovery & Cataloging',
      },
      detail: {
        sk: opts.discDetailSk || `Objekt bol overený astrometrickými a spektroskopickými prehliadkami a zaradený do medzinárodných katalógov.`,
        en: opts.discDetailEn || `Confirmed through multi-epoch astrometric surveys and cataloged in recognized astrophysical databases.`,
      },
    },
  ];

  const missions: BilingualText[] = [
    {
      sk: opts.missionSk || 'Pozemné spektroskopické prehliadky a kozmické observatóriá NASA / ESA / ESO',
      en: opts.missionEn || 'Ground-based spectroscopy and space-based NASA / ESA / ESO telescopes',
    },
  ];

  const curiosities: BilingualText[] = [
    {
      sk: `${opts.nameSk} patrí medzi významné objekty kategórie ${opts.typeSk.toLowerCase()} s precízne zmeranou vzdialenosťou ${opts.distSk}.`,
      en: `${opts.nameEn} represents a key ${opts.typeEn.toLowerCase()} benchmark located at a distance of ${opts.distEn}.`,
    },
  ];

  const constellationName: BilingualText | undefined =
    opts.constellationSk && opts.constellationEn
      ? { sk: opts.constellationSk, en: opts.constellationEn }
      : undefined;

  const baseArticle: EncyclopediaArticle = {
    id: opts.id,
    category: opts.category,
    subcategoryId: opts.subcategoryId,
    subcategoryName:
      opts.subcategoryNameSk && opts.subcategoryNameEn
        ? { sk: opts.subcategoryNameSk, en: opts.subcategoryNameEn }
        : undefined,
    name: { sk: opts.nameSk, en: opts.nameEn },
    scientificDesignation: opts.designation,
    objectType: { sk: opts.typeSk, en: opts.typeEn },
    image,
    imageCaption,
    raHours: opts.raHours ?? 0,
    decDeg: opts.decDeg ?? 0,
    raFormatted,
    decFormatted,
    constellationId: opts.constellationId,
    constellationName,
    distanceLabel: { sk: opts.distSk, en: opts.distEn },
    distanceLySort: opts.distLy,
    diameterKm: opts.diameterKm,
    apparentMag: opts.mag,
    surfaceTempK: opts.tempK,
    visibleInBresser130: visibleInBresser,
    nakedEyeVisible: nakedEye,
    summary: { sk: opts.summarySk, en: opts.summaryEn || opts.summarySk },
    scientificOverview: {
      sk: opts.scienceSk || `${opts.nameSk} (${opts.designation}) je overený astronomický objekt charakterizovaný ako ${opts.typeSk.toLowerCase()}.`,
      en: opts.scienceEn || `${opts.nameEn} (${opts.designation}) is a verified astronomical body classified as ${opts.typeEn.toLowerCase()}.`,
    },
    geologyOrStructure: {
      sk: opts.structureSk || `Fyzikálna stavba zodpovedá astrofyzikálnym zákonom pre danú triedu objektu a jeho spektrálne vlastnosti.`,
      en: opts.structureEn || `Internal physics and morphological structure governed by stellar, planetary, or galactic astrophysical principles.`,
    },
    atmosphereOrMedium: {
      sk: opts.mediumSk || `Interaguje s okolitým medziplanetárnym, medzihviezdnym alebo medzigalaktickým prostredím.`,
      en: opts.mediumEn || `Interacts with the local interplanetary, interstellar, or intergalactic medium via radiative processes.`,
    },
    parameters,
    originAndEvolution: {
      sk: opts.originSk || `Vznik a vývoj súvisí s dynamikou Slnečnej sústavy alebo hviezdnym a galaktickým vývojom v Mliečnej dráhe.`,
      en: opts.originEn || `Evolution governed by nebular condensation, gravitational collapse, or cosmological galactic assembly.`,
    },
    observabilityFromEarth: {
      sk: opts.obsSk || `Poloha na nebeskej sfére: RA ${raFormatted}, Dec ${decFormatted}. Pozorovateľnosť závisí od ročného obdobia a svetelného znečistenia.`,
      en: opts.obsEn || `Coordinates: RA ${raFormatted}, Dec ${decFormatted}. Earth-based observability depends on seasonal altitude and sky darkness.`,
    },
    arnutovceTelescopeNote: {
      sk: `V observatóriu Arnutovce pri použití Bresser Spica 130/650 EQ3: ${opts.obsSk || (visibleInBresser ? 'Dostupný v okulári za dobrých pozorovacích podmienok.' : 'Príliš slabý alebo leží pod naším lokálnym obzorom.')}`,
      en: `At Orion Observatory Arnutovce with Bresser Spica 130/650 EQ3: ${opts.obsEn || (visibleInBresser ? 'Accessible in rural skies under clean transparency.' : 'Beyond amateur aperture threshold or below Central European horizon.')}`,
    },
    discoveryHistory,
    missions,
    curiosities,
    relatedIds: opts.relatedIds || ['sun', 'mars', 'sirius'],
    visualChartNote: {
      sk: `Katalogizovaný objekt pre vizuálne a fotografické pozorovanie s overenými koordinátmi J2000.`,
      en: `Cataloged target for visual exploration and astrophotography with verified J2000 coordinates.`,
    },
    references: DEFAULT_REFERENCES,
    keywords: `${opts.id} ${opts.nameSk} ${opts.nameEn} ${opts.designation} ${opts.typeSk} ${opts.typeEn} ${opts.category}`,
  };

  return enrichEncyclopediaArticle(baseArticle);
}

export function buildConstellationArticle(
  c: Constellation88,
  index: number
): EncyclopediaArticle {
  const raFormatted = formatRa(c.raHours);
  const decFormatted = formatDec(c.decDeg);
  const isNorthern = c.decDeg >= -38;
  const isVisibleHere = isNorthern;
  const visibleObjectsListSk = c.notableObjects.join(', ');
  const visibleObjectsListEn = c.notableObjects.join(', ');

  const baseConstellation: EncyclopediaArticle = {
    id: `constellation-${c.id}`,
    category: 'suhvezdia',
    name: {
      sk: `Súhvezdie ${c.skName} (${c.latinName})`,
      en: `Constellation ${c.enName} (${c.latinName})`,
    },
    scientificDesignation: `IAU: ${c.iauCode} · ${c.latinName}`,
    objectType: {
      sk: `Oficiálne súhvezdie IAU (${c.season})`,
      en: `Official IAU Constellation (${c.season})`,
    },
    image: '',
    imageCaption: {
      sk: `Oficiálna hviezdna mapa a hranice súhvezdia ${c.skName} (${c.latinName}) podľa IAU.`,
      en: `Official IAU star chart and boundaries of ${c.enName} (${c.latinName}).`,
    },
    raHours: c.raHours,
    decDeg: c.decDeg,
    raFormatted,
    decFormatted,
    constellationId: c.id,
    constellationName: { sk: c.skName, en: c.enName },
    distanceLabel: {
      sk: `${c.areaSqDeg} štvorcových stupňov (plocha)`,
      en: `${c.areaSqDeg} sq degrees (sky area)`,
    },
    distanceLySort: 500 + index,
    apparentMag: c.brightestMag,
    visibleInBresser130: isVisibleHere,
    nakedEyeVisible: isVisibleHere && c.brightestMag <= 5.5,
    summary: {
      sk: `Súhvezdie ${c.skName} (${c.latinName}) patrí medzi 88 medzinárodne uznaných súhvezdí IAU. Zaberá ${c.areaSqDeg} deg² na oblohe a jeho najjasnejšou hviezdou je ${c.brightestStar} s jasnosťou ${c.brightestMag.toFixed(2)} mag.`,
      en: `Constellation ${c.enName} (${c.latinName}) is one of the 88 modern constellations standardized by the IAU, covering ${c.areaSqDeg} sq degrees with brightest star ${c.brightestStar} (${c.brightestMag.toFixed(2)} mag).`,
    },
    scientificOverview: {
      sk: `Presné hranice stanovil Eugène Delporte pre IAU v roku 1930 pozdĺž línií rektascenzie a deklinácie. Súhvezdie ${c.skName} obsahuje zaujímavé objekty hlbokého vesmíru: ${visibleObjectsListSk}.`,
      en: `Constellation boundaries were codified in 1930 by Eugène Delporte for the IAU. Notable deep-sky jewels within ${c.enName} include: ${visibleObjectsListEn}.`,
    },
    geologyOrStructure: {
      sk: `Obrazec súhvezdia je tvorený hviezdami v rôznych vzdialenostiach od Zeme, ktoré spolu gravitačne nesúvisia, no tvoria zdanlivý obrazec na nebeskej sfére.`,
      en: `The constellation pattern is an optical projection of stars located at wildly different light-year distances across the Galactic arm.`,
    },
    atmosphereOrMedium: {
      sk: `V smere súhvezdia sa nachádzajú medzihviezdne prachové pásy, difúzny plyn Mliečnej dráhy a vzdialené galaxie.`,
      en: `Encompasses Galactic interstellar gas filaments and background deep-space extragalactic sightlines.`,
    },
    parameters: [
      { label: { sk: 'Plocha na oblohe', en: 'Sky Area' }, value: { sk: `${c.areaSqDeg} deg²`, en: `${c.areaSqDeg} sq deg` } },
      { label: { sk: 'Najjasnejšia hviezda', en: 'Brightest Star' }, value: { sk: `${c.brightestStar} (${c.brightestMag.toFixed(2)} mag)`, en: `${c.brightestStar} (${c.brightestMag.toFixed(2)} mag)` } },
      { label: { sk: 'Pologuľa a sezóna', en: 'Hemisphere & Season' }, value: { sk: `${c.hemisphere === 'N' ? 'Severná' : c.hemisphere === 'S' ? 'Južná' : 'Rovníková'}, ${c.season}`, en: `${c.hemisphere === 'N' ? 'Northern' : c.hemisphere === 'S' ? 'Southern' : 'Equatorial'}, ${c.season}` } },
      { label: { sk: 'Stredné súradnice', en: 'Center Coordinates' }, value: { sk: `RA ${raFormatted}, Dec ${decFormatted}`, en: `RA ${raFormatted}, Dec ${decFormatted}` } },
    ],
    originAndEvolution: {
      sk: `Mnoho súhvezdí pochádza zo starogréckej mytológie zhrnutej Ptolemaiom v Almageste, zatiaľ čo južné súhvezdia zaviedli v 16.–18. storočí moreplavci Keyser, de Houtman a Nicolas-Louis de Lacaille.`,
      en: `Classical northern constellations descend from Ptolemy’s 2nd-century Almagest, whereas southern constellations were charted by 16th–18th century navigators Lacaille, Keyser, and de Houtman.`,
    },
    observabilityFromEarth: {
      sk: isNorthern
        ? `Z Arnutoviec a Slovenska je súhvezdie ${c.skName} pozorovateľné najlepšie počas sezóny: ${c.season}.`
        : `Súhvezdie ${c.skName} leží hlboko na južnej oblohe (deklinácia ${decFormatted}) a zo strednej Európy nevychádza nad obzor.`,
      en: isNorthern
        ? `From Arnutovce and Central Europe, ${c.enName} is best observed during its primary season: ${c.season}.`
        : `${c.enName} lies far south (dec ${decFormatted}) and remains below the horizon for Central European observers.`,
    },
    arnutovceTelescopeNote: {
      sk: isNorthern
        ? `V Arnutovciach využívame súhvezdie na hviezdnu orientáciu a vyhľadávanie objektov Bresserom 130/650 EQ3: ${visibleObjectsListSk}.`
        : `Južné súhvezdie – z Arnutoviec slúži ako študijný materiál v encyklopédii pre virtuálne pozorovanie.`,
      en: isNorthern
        ? `From Arnutovce, we use this constellation for star-hopping with our Bresser 130/650 EQ3 telescope to spot ${visibleObjectsListEn}.`
        : `Southern sky constellation, preserved in our catalog for educational and virtual celestial atlas study.`,
    },
    discoveryHistory: [
      {
        year: '1922–1930',
        title: { sk: 'Štandardizácia Medzinárodnou astronomickou úniou (IAU)', en: 'IAU Formal Constellation Standardization' },
        detail: { sk: 'Prijatie presných 88 súhvezdí a ich hraníc zostavených Eugènom Delportom.', en: 'Official 88 modern constellations and boundaries codified by Eugène Delporte for the IAU.' },
      },
    ],
    missions: [
      { sk: 'Astrometrická misia ESA Gaia a družica Hipparcos', en: 'ESA Gaia and Hipparcos stellar astrometry' },
    ],
    curiosities: [
      {
        sk: `Súhvezdie ${c.skName} pokrýva ${c.areaSqDeg} štvorcových stupňov a obsahuje tieto pozoruhodnosti: ${visibleObjectsListSk}.`,
        en: `${c.enName} spans ${c.areaSqDeg} square degrees of sky and harbors: ${visibleObjectsListEn}.`,
      },
    ],
    relatedIds: Array.from(
      new Set(
        [c.linkedArticleId, 'polaris', 'sirius', 'orion-constellation'].filter(
          (relId): relId is string => Boolean(relId)
        )
      )
    ),
    visualChartNote: {
      sk: `Hviezdna mapa súhvezdia s vyznačením kľúčových hviezd a objektov hlbokého vesmíru pre amatérske teleskopy.`,
      en: `Constellation star chart with prominent stellar anchors and deep-sky observation targets.`,
    },
    references: DEFAULT_REFERENCES,
    keywords: `${c.id} ${c.skName} ${c.enName} ${c.latinName} ${c.iauCode} súhvezdie constellation ${c.season}`,
  };

  return enrichEncyclopediaArticle(baseConstellation);
}
