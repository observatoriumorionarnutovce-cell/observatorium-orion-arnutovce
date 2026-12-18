import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import type { UniverseScaleTierId } from './orionUniverseData';

/**
 * Mandatory 3-tier classification for astronomical models in ORION UNIVERSE (Phase 7).
 * Never mix or mislabel these categories.
 */
export type ModelQualityTier =
  | 'real_3d_model'
  | 'scientific_reconstruction'
  | 'photo_2d';

export type ModelAssetFormat =
  | 'glb'
  | 'gltf'
  | 'stl'
  | 'obj'
  | 'procedural_scientific'
  | 'photo_2d';

export type ModelGroupKind = 'galaxy' | 'dso';

export interface ModelQualityMeta {
  id: ModelQualityTier;
  code: 'A' | 'B' | 'C';
  labelSk: string;
  shortLabelSk: string;
  descriptionSk: string;
  badgeColorClass: string;
}

export const MODEL_QUALITY_META: Record<ModelQualityTier, ModelQualityMeta> = {
  real_3d_model: {
    id: 'real_3d_model',
    code: 'A',
    labelSk: 'SKUTOČNÝ 3D MODEL',
    shortLabelSk: 'Skutočný 3D',
    descriptionSk:
      'Originálny vedecký 3D model alebo objemová rekonštrukcia vytvorená z reálnych pozorovacích dát (NASA/Chandra/STScI).',
    badgeColorClass: 'bg-[#10B981]/15 border-[#10B981]/60 text-[#6EE7B7]',
  },
  scientific_reconstruction: {
    id: 'scientific_reconstruction',
    code: 'B',
    labelSk: 'VEDECKÁ 3D REKONŠTRUKCIA',
    shortLabelSk: 'Rekonštrukcia',
    descriptionSk:
      '3D model zostavený z reálnych katalógových parametrov (sklon, morfológia, rozmery, spektrálne farby), pričom nepoznané priestorové časti sú odhadnuté.',
    badgeColorClass: 'bg-[#F59E0B]/15 border-[#F59E0B]/60 text-[#FCD34D]',
  },
  photo_2d: {
    id: 'photo_2d',
    code: 'C',
    labelSk: '2D ASTRONOMICKÁ FOTOGRAFIA',
    shortLabelSk: '2D foto',
    descriptionSk:
      'Autentická archívna snímka z pozorovania bez skutočnej 3D geometrie. Nikdy sa neprezentuje ako 3D model.',
    badgeColorClass: 'bg-[#38BDF8]/15 border-[#38BDF8]/60 text-[#7DD3FC]',
  },
};

export interface AstronomicalModelSpec {
  id: string;
  articleId?: string;
  /** True when this entry counts toward the 20 core Phase 7 showcase objects (excludes alias ngc-6992). */
  isPrimaryCatalogEntry: boolean;
  nameSk: string;
  designation: string;
  group: ModelGroupKind;
  qualityTier: ModelQualityTier;
  tierId: UniverseScaleTierId;
  modelFormat: ModelAssetFormat;
  /** Direct CORS-enabled official scientific mesh URL (HTTP 200 verified). */
  modelUrl?: string;
  mirrorUrl?: string;
  fileSizeMb?: number;
  /** Whether to fetch automatically on focus/view. Heavy STLs (>15 MB) load on user click. */
  autoLoad: boolean;
  sourceOrg: string;
  sourcePageUrl: string;
  licenseSk: string;
  observationalBasisSk: string;
  modeledPartsSk: string;
  unavailableReasonSk?: string;
  /** Authentic archival 2D photograph URL (Category C) when verified. */
  photo2dUrl?: string;
  photo2dCreditSk?: string;
  /** Optional physical color tint for untextured scientific STL meshes (e.g. Pillars of Creation). */
  stlTintHex?: string;
  defaultFocusDistance: number;
  /** Default euler tilt [x, y, z] in degrees so model aligns naturally on first load. */
  defaultTiltDeg: [number, number, number];
  raHours: number;
  decDeg: number;
  distanceLy: number;
  distanceLabelSk: string;
  /** Physical visual radius used inside Orion Universe scene coordinates. */
  previewRadius: number;
  colorHex: string;
  accentHex: string;
}

export interface ScientificModelLoadProgress {
  modelId: string;
  status: 'idle' | 'loading' | 'loaded' | 'error';
  progressPct: number;
  loadedMb?: number;
  totalMb?: number;
  sourceUsed?: string;
  errorMessageSk?: string;
  triangleCount?: number;
}

/**
 * Curated Phase 7 Registry: 8 Galaxies + 12 DSOs (+ ngc-6992 alias sharing Cygnus Loop GLB).
 * Every Tier A URL was live-verified HTTP 200 with Access-Control-Allow-Origin: *.
 */
export const PHASE7_MODEL_REGISTRY: AstronomicalModelSpec[] = [
  // ======================== 8 GALAXIES ========================
  {
    id: 'milky-way',
    articleId: 'milky-way',
    isPrimaryCatalogEntry: true,
    nameSk: 'Mliečna cesta',
    designation: 'SBbc · Naša domovská galaxia',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestna-skupina',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESA Gaia / Spitzer / NASA JPL (katalógové parametre)',
    sourcePageUrl: 'https://www.cosmos.esa.int/web/gaia',
    licenseSk: 'ESA Open Access / CC BY-SA 3.0 IGO (parametre)',
    observationalBasisSk:
      '4 hlavné logaritmické špirálové ramená (Norma-Outer, Scutum-Centaurus, Sagittarius-Carina, Perseus), centrálna priečka (~27°) a poloha Slnka 26 670 ly od jadra Sgr A*.',
    modeledPartsSk:
      'Odhadnutá štruktúra opačnej strany disku za jadrom (Zóna vyhýbania), tvar prachových pásov a presná výšková distribúcia halo.',
    unavailableReasonSk:
      'Mliečnu cestu nemožno priamo nasnímať zvonku; neexistuje verejný kompletný 3D sken celej galaxie vo formáte GLB/OBJ.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/ESO-VLT-Laser-phot-33a-07.jpg/960px-ESO-VLT-Laser-phot-33a-07.jpg',
    photo2dCreditSk: 'ESO / Y. Beletsky — pohľad zvnútra disku (VLT Paranal)',
    defaultFocusDistance: 9.2,
    defaultTiltDeg: [24, 0, -8],
    raHours: 17.76,
    decDeg: -29.0,
    distanceLy: 26670,
    distanceLabelSk: '26 670 ly k jadru',
    previewRadius: 1.5,
    colorHex: '#60a5fa',
    accentHex: '#fde68a',
  },
  {
    id: 'm31-andromeda',
    articleId: 'm31-andromeda',
    isPrimaryCatalogEntry: true,
    nameSk: 'Andromeda M31',
    designation: 'M31 · NGC 224 · SA(s)b',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestna-skupina',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESA Hubble (PHAT) / NASA JPL / Spitzer',
    sourcePageUrl: 'https://esahubble.org/images/heic1502a/',
    licenseSk: 'ESA/Hubble CC BY 4.0 (obrazové a katalógové referencie)',
    observationalBasisSk:
      'Sklon disku ~77°, dominantné zlatisté jadro, prstenec aktívnej tvorby hviezd a husté prachové pásy v disku pri priemere ~152 000 ly.',
    modeledPartsSk:
      'Trojrozmerná hrúbka halo, odvrátená polovica disku a relatívna distribúcia starých hviezdnych populácií.',
    unavailableReasonSk:
      'NASA/ESA ani Smithsonian neposkytujú verejný CORS-otvorený vedecký GLB mesh galaxie M31.',
    photo2dUrl: 'https://esahubble.org/media/archives/images/screen/heic1502a.jpg',
    photo2dCreditSk: 'NASA, ESA, J. Dalcanton (PHAT) / Hubble',
    defaultFocusDistance: 9.5,
    defaultTiltDeg: [77, 18, -38],
    raHours: 0.71,
    decDeg: 41.27,
    distanceLy: 2540000,
    distanceLabelSk: '2,54 mil. ly',
    previewRadius: 1.65,
    colorHex: '#93c5fd',
    accentHex: '#fcd34d',
  },
  {
    id: 'm33',
    articleId: 'm33',
    isPrimaryCatalogEntry: true,
    nameSk: 'Galaxia Triangulum M33',
    designation: 'M33 · NGC 598 · SA(s)cd',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestna-skupina',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESO / NASA Spitzer / ESA Hubble',
    sourcePageUrl: 'https://www.eso.org/public/images/eso1424a/',
    licenseSk: 'ESO CC BY 4.0 (referenčné dáta)',
    observationalBasisSk:
      'Voľnejšie vinuté modrobiele špirálové ramená bez výraznej centrálnej priečky, sklon ~54°, jasné H II oblasti vrátane NGC 604.',
    modeledPartsSk:
      'Vertikálny profil disku, priestorová hĺbka jednotlivých emisných uzlov a vonkajšie plynové halo.',
    unavailableReasonSk:
      'Pre galaxiu M33 nie je zverejnený originálny 3D mesh v NASA-3D-Resources ani ESO 3D archíve.',
    photo2dUrl: 'https://cdn.eso.org/images/screen/eso1424a.jpg',
    photo2dCreditSk: 'ESO / VISTA',
    defaultFocusDistance: 8.6,
    defaultTiltDeg: [54, -12, 22],
    raHours: 1.56,
    decDeg: 30.65,
    distanceLy: 2730000,
    distanceLabelSk: '2,73 mil. ly',
    previewRadius: 1.15,
    colorHex: '#60a5fa',
    accentHex: '#f472b6',
  },
  {
    id: 'm51',
    articleId: 'm51',
    isPrimaryCatalogEntry: true,
    nameSk: 'Whirlpool M51',
    designation: 'M51 · NGC 5194 + NGC 5195',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'kopy-galaxii',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'NASA/ESA Hubble / Chandra',
    sourcePageUrl: 'https://esahubble.org/images/heic0506a/',
    licenseSk: 'ESA/Hubble CC BY 4.0 (referenčné dáta)',
    observationalBasisSk:
      'Dvojramenná grand-design špirálová galaxia NGC 5194 gravitačne interagujúca so sprievodnou galaxiou NGC 5195 cez slapový most.',
    modeledPartsSk:
      'Hĺbkový sklon slapového mosta medzi oboma galaxiami a odhadnutá vertikálna dynamika ramien po prelete.',
    unavailableReasonSk:
      'Napriek prezentačným stránkam NASA nie je dostupný verejný stiahnuteľný GLB/OBJ vedecký model M51.',
    photo2dUrl: 'https://esahubble.org/media/archives/images/large/heic0506a.jpg',
    photo2dCreditSk: 'NASA, ESA, S. Beckwith (STScI) / Hubble Heritage',
    defaultFocusDistance: 9.8,
    defaultTiltDeg: [22, 14, -10],
    raHours: 13.5,
    decDeg: 47.2,
    distanceLy: 23000000,
    distanceLabelSk: '23 mil. ly',
    previewRadius: 1.35,
    colorHex: '#7dd3fc',
    accentHex: '#f472b6',
  },
  {
    id: 'm104',
    articleId: 'm104',
    isPrimaryCatalogEntry: true,
    nameSk: 'Sombrero M104',
    designation: 'M104 · NGC 4594 · SA(s)a',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'kopy-galaxii',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'NASA/ESA Hubble & JWST / Spitzer',
    sourcePageUrl: 'https://science.nasa.gov/mission/hubble/',
    licenseSk: 'NASA / ESA Open Data (referenčné parametre)',
    observationalBasisSk:
      'Pohľad takmer zboku (~84°), mohutná sploštená sférická výduť s guľovými hviezdokopami a ostrý rovníkový prachový prstenec.',
    modeledPartsSk:
      'Vnútorná geometria disku za nepriehľadným prachovým pásom a 3D rozloženie guľových hviezdokôp v halo.',
    unavailableReasonSk:
      'Chýba verejný GLB/OBJ/STL model z pozorovacích dát Sombrero M104.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Sombrero_Galaxy_%28heic2506a%29.jpg/960px-Sombrero_Galaxy_%28heic2506a%29.jpg',
    photo2dCreditSk: 'NASA, ESA, CSA, STScI (JWST / MIRI + Hubble)',
    defaultFocusDistance: 9.0,
    defaultTiltDeg: [6, 0, -4],
    raHours: 12.67,
    decDeg: -11.62,
    distanceLy: 29300000,
    distanceLabelSk: '29,3 mil. ly',
    previewRadius: 1.35,
    colorHex: '#fde68a',
    accentHex: '#78350f',
  },
  {
    id: 'm82',
    articleId: 'm82',
    isPrimaryCatalogEntry: true,
    nameSk: 'Galaxia M82 (Cigara)',
    designation: 'M82 · NGC 3034 · I0 starburst',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestna-skupina',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'NASA/ESA Hubble / Spitzer / Chandra',
    sourcePageUrl: 'https://esahubble.org/images/heic0604a/',
    licenseSk: 'ESA/Hubble CC BY 4.0 (referenčné dáta)',
    observationalBasisSk:
      'Galaxia videná takmer zboku (~80°) s intenzívnou hviezdotvorbou a výraznými bipolárnymi Hα superveternými výtryskami kolmo na disk.',
    modeledPartsSk:
      'Vnútorná geometria plynových dutín a 3D objem filamentov supervetra smerom k pozorovateľovi a od neho.',
    unavailableReasonSk:
      'Pre galaxiu M82 nie je k dispozícii verejný vedecký 3D mesh súbor.',
    photo2dUrl: 'https://esahubble.org/media/archives/images/large/heic0604a.jpg',
    photo2dCreditSk: 'NASA, ESA, Hubble Heritage Team',
    defaultFocusDistance: 9.0,
    defaultTiltDeg: [8, 12, -26],
    raHours: 9.93,
    decDeg: 69.68,
    distanceLy: 11500000,
    distanceLabelSk: '11,5 mil. ly',
    previewRadius: 1.25,
    colorHex: '#cbd5e1',
    accentHex: '#fb7185',
  },
  {
    id: 'lmc-large-magellanic-cloud',
    isPrimaryCatalogEntry: true,
    nameSk: 'Veľké Magellanovo mračno',
    designation: 'LMC · PGC 17223 · SB(s)m',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestna-skupina',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESA Gaia / ESO / NASA JPL',
    sourcePageUrl: 'https://www.cosmos.esa.int/web/gaia',
    licenseSk: 'ESA Open Access (astrometrické parametre)',
    observationalBasisSk:
      'Asymetrická priečková nepravidelná satelitná galaxia Mliečnej cesty (~163 000 ly) s dominantnou hviezdotvornou oblasťou Tarantula (30 Doradus).',
    modeledPartsSk:
      'Odhadnutá priestorová hrúbka vyoseného disku, slapových prúdov a slabého vonkajšieho halo.',
    unavailableReasonSk:
      'LMC zatiaľ nemá verejný kompletný 3D mesh vo formáte GLB/GLTF/OBJ.',
    defaultFocusDistance: 8.4,
    defaultTiltDeg: [35, -18, 14],
    raHours: 5.39,
    decDeg: -69.76,
    distanceLy: 163000,
    distanceLabelSk: '163 000 ly',
    previewRadius: 1.1,
    colorHex: '#93c5fd',
    accentHex: '#fb7185',
  },
  {
    id: 'ngc-292-smc',
    articleId: 'ngc-292-smc',
    isPrimaryCatalogEntry: true,
    nameSk: 'Malé Magellanovo mračno',
    designation: 'SMC · NGC 292 · SB(s)m pec',
    group: 'galaxy',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestna-skupina',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESA Gaia / DSS2 / ESO',
    sourcePageUrl: 'https://www.cosmos.esa.int/web/gaia',
    licenseSk: 'ESA Open Access / Public Domain DSS2 (referencie)',
    observationalBasisSk:
      'Pretiahnutá trpasličia nepravidelná galaxia deformovaná slapovou interakciou s Mliečnou cestou a LMC (~204 000 ly), s viacerými H II oblasťami.',
    modeledPartsSk:
      'Výrazné natiahnutie pozdĺž zorného lúča a individuálna distribúcia slabých starších hviezd v halo.',
    unavailableReasonSk:
      'Neexistuje verejný originálny 3D mesh model Malého Magellanovho mračna.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Small_Magellanic_Cloud_%28Digitized_Sky_Survey_2%29.jpg/960px-Small_Magellanic_Cloud_%28Digitized_Sky_Survey_2%29.jpg',
    photo2dCreditSk: 'Digitized Sky Survey 2 (STScI / ESO)',
    defaultFocusDistance: 7.8,
    defaultTiltDeg: [18, 28, -42],
    raHours: 0.88,
    decDeg: -72.8,
    distanceLy: 204000,
    distanceLabelSk: '204 000 ly',
    previewRadius: 0.9,
    colorHex: '#bfdbfe',
    accentHex: '#f472b6',
  },

  // ======================== 12 DSO OBJECTS ========================
  {
    id: 'cassiopeia-a',
    articleId: 'cassiopeia-a',
    isPrimaryCatalogEntry: true,
    nameSk: 'Cassiopeia A',
    designation: 'Cas A · 3C 461 · G111.7−2.1',
    group: 'dso',
    qualityTier: 'real_3d_model',
    tierId: 'mliecna-cesta',
    modelFormat: 'glb',
    modelUrl:
      'https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/Cassiopeia%20A%20Supernova%20(C)%20(2025)/Cassiopeia%20A%20Supernova%20(C)%20(2025).glb',
    mirrorUrl:
      'https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/cassiopeia-a-supernova/Cassiopeia%20A%20Supernova.glb',
    fileSizeMb: 8.11,
    autoLoad: true,
    sourceOrg: 'NASA Chandra X-ray Observatory / NASA 3D Resources',
    sourcePageUrl: 'https://science.nasa.gov/3d-resources/cassiopeia-a-supernova/',
    licenseSk: 'NASA Open Data / Public Domain (USA, s uvedením zdroja NASA/CXC)',
    observationalBasisSk:
      'Skutočná trojrozmerná rekonštrukcia vyvrhnutej železnej obálky supernovy Cassiopeia A z röntgenových dát observatória Chandra (edícia 2025).',
    modeledPartsSk:
      'Povrchové zafarbenie a vyhladenie objemového modelu vychádzajú z izopovrchov Chandra X-ray dát.',
    defaultFocusDistance: 6.2,
    defaultTiltDeg: [0, 0, 0],
    raHours: 23.39,
    decDeg: 58.81,
    distanceLy: 11000,
    distanceLabelSk: '11 000 ly',
    previewRadius: 1.35,
    colorHex: '#38bdf8',
    accentHex: '#f43f5e',
  },
  {
    id: 'm1',
    articleId: 'm1',
    isPrimaryCatalogEntry: true,
    nameSk: 'Krabia hmlovina M1',
    designation: 'M1 · NGC 1952 · SN 1054',
    group: 'dso',
    qualityTier: 'real_3d_model',
    tierId: 'mliecna-cesta',
    modelFormat: 'glb',
    modelUrl:
      'https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/printable/crab-nebula/Crab%20Nebula.glb',
    fileSizeMb: 2.11,
    autoLoad: true,
    sourceOrg: 'NASA Chandra X-ray Observatory / NASA SVS',
    sourcePageUrl: 'https://science.nasa.gov/3d-resources/crab-nebula/',
    licenseSk: 'NASA Open Data / Public Domain (s uvedením zdroja NASA/CXC/SAO)',
    observationalBasisSk:
      'Originálny 3D model vnútornej štruktúry Krabej hmloviny s polárnymi výtryskami a rovníkovým torom okolo centrálneho pulzaru z röntgenových a optických pozorovaní.',
    modeledPartsSk:
      'Hustotné prahy izopovrchov optimalizované pre reálny čas a 3D zobrazenie v prehliadači.',
    photo2dUrl: 'https://esahubble.org/media/archives/images/large/heic0515a.jpg',
    photo2dCreditSk: 'NASA, ESA, J. Hester, A. Loll (ASU) / Hubble',
    defaultFocusDistance: 6.0,
    defaultTiltDeg: [12, 0, 0],
    raHours: 5.58,
    decDeg: 22.01,
    distanceLy: 6500,
    distanceLabelSk: '6 500 ly',
    previewRadius: 1.3,
    colorHex: '#38bdf8',
    accentHex: '#f59e0b',
  },
  {
    id: 'ngc-6960',
    articleId: 'ngc-6960',
    isPrimaryCatalogEntry: true,
    nameSk: 'Hmlovina Závoj (Cygnus Loop)',
    designation: 'NGC 6960 / NGC 6992 · Caldwell 33/34',
    group: 'dso',
    qualityTier: 'real_3d_model',
    tierId: 'miestne-hviezdy',
    modelFormat: 'glb',
    modelUrl:
      'https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/cygnus-loop-supernova/Cygnus%20Loop%20Supernova.glb',
    mirrorUrl:
      'https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/Cygnus%20Loop%20Supernova/Cygnus%20Loop%20Supernova.glb',
    fileSizeMb: 2.75,
    autoLoad: true,
    sourceOrg: 'NASA Science / Chandra / NASA 3D Resources',
    sourcePageUrl: 'https://science.nasa.gov/3d-resources/cygnus-loop-supernova/',
    licenseSk: 'NASA Open Data / Public Domain',
    observationalBasisSk:
      'Trojrozmerný model zvyšku supernovy Slučka v Labuti (Cygnus Loop), ktorej najjasnejšími časťami sú Západný závoj (NGC 6960) a Východný závoj (NGC 6992).',
    modeledPartsSk:
      'Zjednotená hladká rázová vlna odvodená z pozorovaní v röntgenovom, UV a optickom spektre.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Veil_Nebula_-_NGC6960.jpg/960px-Veil_Nebula_-_NGC6960.jpg',
    photo2dCreditSk: 'NASA/ESA Hubble / Wikimedia Commons (NGC 6960)',
    defaultFocusDistance: 6.4,
    defaultTiltDeg: [0, 0, 0],
    raHours: 20.76,
    decDeg: 30.72,
    distanceLy: 2400,
    distanceLabelSk: '2 400 ly',
    previewRadius: 1.4,
    colorHex: '#f43f5e',
    accentHex: '#38bdf8',
  },
  {
    id: 'ngc-6992',
    articleId: 'ngc-6992',
    isPrimaryCatalogEntry: false,
    nameSk: 'Východný závoj (Sieťová hmlovina)',
    designation: 'NGC 6992 · Caldwell 33 (súčasť Cygnus Loop)',
    group: 'dso',
    qualityTier: 'real_3d_model',
    tierId: 'miestne-hviezdy',
    modelFormat: 'glb',
    modelUrl:
      'https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/cygnus-loop-supernova/Cygnus%20Loop%20Supernova.glb',
    mirrorUrl:
      'https://raw.githubusercontent.com/nasa/NASA-3D-Resources/master/3D%20Models/Cygnus%20Loop%20Supernova/Cygnus%20Loop%20Supernova.glb',
    fileSizeMb: 2.75,
    autoLoad: true,
    sourceOrg: 'NASA Science / Chandra / NASA 3D Resources',
    sourcePageUrl: 'https://science.nasa.gov/3d-resources/cygnus-loop-supernova/',
    licenseSk: 'NASA Open Data / Public Domain',
    observationalBasisSk:
      'Zdieľaný oficiálny 3D model zvyšku supernovy Cygnus Loop, ktorého východný oblúk tvorí NGC 6992.',
    modeledPartsSk:
      'Rovnaký objemový model rázovej vlny ako pri NGC 6960 (bez duplicitného súboru).',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/NGC_6992_Eastern_Veil_Nebula.jpg/960px-NGC_6992_Eastern_Veil_Nebula.jpg',
    photo2dCreditSk: 'Wikimedia Commons / NGC 6992',
    defaultFocusDistance: 6.4,
    defaultTiltDeg: [0, 110, 0],
    raHours: 20.94,
    decDeg: 31.72,
    distanceLy: 2400,
    distanceLabelSk: '2 400 ly',
    previewRadius: 1.35,
    colorHex: '#f43f5e',
    accentHex: '#38bdf8',
  },
  {
    id: 'ngc-3372',
    articleId: 'ngc-3372',
    isPrimaryCatalogEntry: true,
    nameSk: 'Hmlovina Carina',
    designation: 'NGC 3372 · Caldwell 92',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'mliecna-cesta',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'NASA/ESA Hubble / JWST / ESO',
    sourcePageUrl: 'https://science.nasa.gov/mission/webb/',
    licenseSk: 'Public Domain / CC BY 4.0 (referenčné pozorovania)',
    observationalBasisSk:
      'Rozsiahla emisná oblasť s centrálnou ionizovanou dutinou vytvorenou žiarením hviezdokôp Trumpler 14/16 a molekulárnymi piliermi.',
    modeledPartsSk:
      'Priestorové zakrivenie okrajových plynových stien, rozmiestnenie hmlovinových prachových stĺpov a zadná stena dutiny.',
    unavailableReasonSk:
      'Pre celú oblasť hmloviny Carina nie je publikovaný kompletný verejný CORS-otvorený GLB model.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Carina_Nebula_by_Harel_Boren_%28151851961%2C_modified%29.jpg/960px-Carina_Nebula_by_Harel_Boren_%28151851961%2C_modified%29.jpg',
    photo2dCreditSk: 'Harel Boren / Wikimedia Commons (CC BY 3.0)',
    defaultFocusDistance: 7.4,
    defaultTiltDeg: [10, -16, 6],
    raHours: 10.75,
    decDeg: -59.87,
    distanceLy: 7500,
    distanceLabelSk: '7 500 ly',
    previewRadius: 1.45,
    colorHex: '#f59e0b',
    accentHex: '#38bdf8',
  },
  {
    id: 'm16',
    articleId: 'm16',
    isPrimaryCatalogEntry: true,
    nameSk: 'Hmlovina Orlia M16 (Stĺpy stvorenia)',
    designation: 'M16 · NGC 6611 · Pillars of Creation',
    group: 'dso',
    qualityTier: 'real_3d_model',
    tierId: 'mliecna-cesta',
    modelFormat: 'stl',
    modelUrl:
      'https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/printable/pillars-of-creation/Pillars%20of%20Creation%20(mini).stl',
    fileSizeMb: 31.39,
    // Heavy 31.4 MB STL loads on explicit user action; scientific 3D reconstruction renders instantly!
    autoLoad: false,
    sourceOrg: 'NASA / STScI / Hubble & JWST Universe of Learning',
    sourcePageUrl: 'https://science.nasa.gov/3d-resources/pillars-of-creation/',
    licenseSk: 'NASA Open Data / Public Domain (s uvedením NASA/ESA/CSA/STScI)',
    observationalBasisSk:
      'Oficiálny vedecký 3D model Stĺpov stvorenia (Pillars of Creation mini) založený na spektroskopii VLT/MUSE a snímkach Hubble/JWST. Kým sa súbor (31,4 MB) nenačíta, zobrazuje sa okamžitá vedecká náhľadová rekonštrukcia.',
    modeledPartsSk:
      'Pri kliknutí na „Načítať originálny NASA STL“ sa nahradí náhľad za presnú NASA STL geometriu; farebné tónovanie je štylizované pre čitateľnosť.',
    stlTintHex: '#d4a373',
    photo2dUrl:
      'https://images-assets.nasa.gov/image/GSFC_20171208_Archive_e000842/GSFC_20171208_Archive_e000842~medium.jpg',
    photo2dCreditSk: 'NASA, ESA, Hubble Heritage Team (STScI/AURA)',
    defaultFocusDistance: 6.8,
    defaultTiltDeg: [-10, 12, 0],
    raHours: 18.31,
    decDeg: -13.82,
    distanceLy: 5700,
    distanceLabelSk: '5 700 ly',
    previewRadius: 1.4,
    colorHex: '#d97706',
    accentHex: '#38bdf8',
  },
  {
    id: 'ngc-7293',
    articleId: 'ngc-7293',
    isPrimaryCatalogEntry: true,
    nameSk: 'Hmlovina Helix',
    designation: 'NGC 7293 · Caldwell 63 · Božie oko',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestne-hviezdy',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESO / NASA Spitzer / ESA Hubble',
    sourcePageUrl: 'https://www.eso.org/public/images/eso0907a/',
    licenseSk: 'ESO CC BY 4.0 (referenčné dáta)',
    observationalBasisSk:
      'Šikmo orientovaný dvojitý torus (~30° od osi pohľadu) s centrálnym bielym trpaslíkom, vnútornou [O III] modrou dutinou a kometárnymi uzlami na vnútornom okraji.',
    modeledPartsSk:
      'Zadné predĺženie bipolárneho suda a presné priestorové rozmiestnenie jednotlivých kometárnych uzlov.',
    unavailableReasonSk:
      'Žiadna verejná knižnica (NASA/ESO/Smithsonian) neposkytuje priamy CORS GLB model hmloviny Helix.',
    photo2dUrl: 'https://cdn.eso.org/images/screen/eso0907a.jpg',
    photo2dCreditSk: 'ESO / VISTA / J. Emerson',
    defaultFocusDistance: 6.6,
    defaultTiltDeg: [32, 12, -10],
    raHours: 22.49,
    decDeg: -20.8,
    distanceLy: 655,
    distanceLabelSk: '655 ly',
    previewRadius: 1.35,
    colorHex: '#38bdf8',
    accentHex: '#f97316',
  },
  {
    id: 'm57',
    articleId: 'm57',
    isPrimaryCatalogEntry: true,
    nameSk: 'Prstencová hmlovina M57',
    designation: 'M57 · NGC 6720',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestne-hviezdy',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESA/Hubble / JWST (O’Dell et al. 3D model)',
    sourcePageUrl: 'https://esahubble.org/images/heic1310a/',
    licenseSk: 'ESA/Hubble CC BY 4.0 (referenčné dáta)',
    observationalBasisSk:
      'Súdkovitý bipolárny plášť videný takmer pozdĺž osi (~12–20°) s modrozelenou He II/[O III] dutinou, hustým Hα/[N II] prstencom a slabým vonkajším halom.',
    modeledPartsSk:
      'Dĺžka polárnych lalokov smerom od pozorovateľa a jemná asymetria vonkajších okvetných štruktúr.',
    unavailableReasonSk:
      'Vedecký 3D model z pozorovaní M57 nie je dostupný na priame stiahnutie vo formáte GLB/GLTF.',
    photo2dUrl: 'https://esahubble.org/media/archives/images/large/heic1310a.jpg',
    photo2dCreditSk: 'NASA, ESA, C. R. O’Dell (Vanderbilt University)',
    defaultFocusDistance: 6.4,
    defaultTiltDeg: [24, -10, 8],
    raHours: 18.89,
    decDeg: 33.03,
    distanceLy: 2570,
    distanceLabelSk: '2 570 ly',
    previewRadius: 1.25,
    colorHex: '#2dd4bf',
    accentHex: '#f97316',
  },
  {
    id: 'm27',
    articleId: 'm27',
    isPrimaryCatalogEntry: true,
    nameSk: 'Hmlovina Činka M27',
    designation: 'M27 · NGC 6853 · Dumbbell Nebula',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestne-hviezdy',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESO (VLT) / NASA Spitzer',
    sourcePageUrl: 'https://www.eso.org/public/images/eso9846a/',
    licenseSk: 'ESO CC BY 4.0 (referenčné dáta)',
    observationalBasisSk:
      'Preliačený bipolárny „presýpací“ tvar videný takmer z rovníka, hustejší ionizovaný rovníkový pás a slabší eliptický vonkajší plášť okolo bieleho trpaslíka.',
    modeledPartsSk:
      'Hĺbkový profil vonkajšieho slabého halo a presné umiestnenie prachových uzlíkov vnútri lalokov.',
    unavailableReasonSk:
      'Pre M27 neexistuje verejne prístupný vedecký GLB/OBJ/STL model.',
    photo2dUrl: 'https://cdn.eso.org/images/screen/eso9846a.jpg',
    photo2dCreditSk: 'ESO / VLT',
    defaultFocusDistance: 6.8,
    defaultTiltDeg: [14, 18, -22],
    raHours: 19.99,
    decDeg: 22.72,
    distanceLy: 1360,
    distanceLabelSk: '1 360 ly',
    previewRadius: 1.3,
    colorHex: '#2dd4bf',
    accentHex: '#fb7185',
  },
  {
    id: 'eta-carinae',
    articleId: 'eta-carinae',
    isPrimaryCatalogEntry: true,
    nameSk: 'Eta Carinae – Homunculus Nebula',
    designation: 'η Car · Homunculus (ESO 3dmodel_004)',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'mliecna-cesta',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESO VLT/X-shooter (Steffen et al. 2014, 3dmodel_004)',
    sourcePageUrl: 'https://www.eso.org/public/products/models/3dmodel_004/',
    licenseSk: 'ESO CC BY 4.0 (referenčná publikácia Steffen et al. 2014)',
    observationalBasisSk:
      'Výrazne symetrická bipolárna hmlovina typu presýpacích hodín naklonená ~41° s tenkou rovníkovou „sukňou“ vyvrhnutou pri Veľkej erupcii v 19. storočí okolo hmotnej dvojhviezdy.',
    modeledPartsSk:
      'Procedurálne zostavená dvojitá dutá obálka podľa publikovanej geometrie ESO; vnútorné štruktúry za prachovými lalokmi sú vyhladené.',
    unavailableReasonSk:
      'Hoci ESO publikuje 3D model 3dmodel_004 (pre 3D tlač / .c4d/.obj), neposkytuje priame CORS-otvorené .glb URL na automatické stiahnutie do prehliadača.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Eta_Carinae.jpg/960px-Eta_Carinae.jpg',
    photo2dCreditSk: 'NASA / ESA / N. Smith (University of California) / Hubble',
    defaultFocusDistance: 6.4,
    defaultTiltDeg: [41, -18, 22],
    raHours: 10.75,
    decDeg: -59.68,
    distanceLy: 7500,
    distanceLabelSk: '7 500 ly',
    previewRadius: 1.35,
    colorHex: '#fb923c',
    accentHex: '#60a5fa',
  },
  {
    id: 'm13-hercules',
    articleId: 'm13-hercules',
    isPrimaryCatalogEntry: true,
    nameSk: 'Hviezdokopa M13',
    designation: 'M13 · NGC 6205 · Guľová hviezdokopa v Herkulovi',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'mliecna-cesta',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESA/Hubble / Harris Globular Cluster Catalog',
    sourcePageUrl: 'https://science.nasa.gov/mission/hubble/',
    licenseSk: 'Open Astronomical Catalog (Harris / CDS VizieR)',
    observationalBasisSk:
      'Radiálny Kingov hustotný profil guľovej hviezdokopy s hustým žltobielym jadrom, populáciou červených obrov a modrých oneskorencov.',
    modeledPartsSk:
      'Individuálne 3D polohy stoviek tisíc hviezd nie sú vyriešené v hĺbke zorného lúča; sú štatisticky rekonštruované podľa nameraného profilu jasu.',
    unavailableReasonSk:
      'Pre M13 neexistuje verejný originálny 3D mesh súbor; ide o sústavu ~300 000 hviezd.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/M13-Globular-Cluster.png/960px-M13-Globular-Cluster.png',
    photo2dCreditSk: 'NASA / ESA / Hubble Heritage Team',
    defaultFocusDistance: 6.2,
    defaultTiltDeg: [0, 0, 0],
    raHours: 16.69,
    decDeg: 36.46,
    distanceLy: 22200,
    distanceLabelSk: '22 200 ly',
    previewRadius: 1.25,
    colorHex: '#fde68a',
    accentHex: '#93c5fd',
  },
  {
    id: 'ngc-5139',
    articleId: 'ngc-5139',
    isPrimaryCatalogEntry: true,
    nameSk: 'Omega Centauri',
    designation: 'NGC 5139 · Caldwell 80',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'mliecna-cesta',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESO / ESA Hubble / Gaia DR3',
    sourcePageUrl: 'https://www.eso.org/public/images/eso0844a/',
    licenseSk: 'ESO CC BY 4.0 / ESA Open Access',
    observationalBasisSk:
      'Najväčšia guľová hviezdokopa Mliečnej cesty (pravdepodobné obnažené jadro trpasličej galaxie) so zreteľným rotačným sploštením (~17 %) a viacerými hviezdnymi populáciami.',
    modeledPartsSk:
      'Hĺbkové súradnice jednotlivých hviezd v hustom jadre sú generované štatisticky podľa pozorovanej elipticity a farebno-magnitúdového diagramu.',
    unavailableReasonSk:
      'Neexistuje stiahnuteľný vedecký GLB/OBJ model celej hviezdokopy Omega Centauri.',
    photo2dUrl: 'https://cdn.eso.org/images/screen/eso0844a.jpg',
    photo2dCreditSk: 'ESO / WFI (La Silla)',
    defaultFocusDistance: 6.8,
    defaultTiltDeg: [16, 10, -12],
    raHours: 13.45,
    decDeg: -47.48,
    distanceLy: 15800,
    distanceLabelSk: '15 800 ly',
    previewRadius: 1.4,
    colorHex: '#fef3c7',
    accentHex: '#93c5fd',
  },
  {
    id: 'pleiades-m45',
    articleId: 'pleiades-m45',
    isPrimaryCatalogEntry: true,
    nameSk: 'Plejády M45',
    designation: 'M45 · Melotte 22 · Sedem sestier',
    group: 'dso',
    qualityTier: 'scientific_reconstruction',
    tierId: 'miestne-hviezdy',
    modelFormat: 'procedural_scientific',
    autoLoad: false,
    sourceOrg: 'ESA Gaia DR3 / DSS2 / NASA',
    sourcePageUrl: 'https://www.cosmos.esa.int/web/gaia',
    licenseSk: 'ESA Open Access / CC BY-SA 3.0 IGO',
    observationalBasisSk:
      'Priestorové umiestnenie jasných hviezd triedy B (Alcyone, Atlas, Electra, Maia, Merope, Taygeta, Pleione, Celaeno, Asterope) vrátane relatívnej modrej reflexnej hmloviny okolo Merope.',
    modeledPartsSk:
      'Filamentárna 3D hrúbka okolitého medzihviezdneho prachu, ktorým hviezdokopa prechádza, a slabšie okrajové hviezdy.',
    unavailableReasonSk:
      'Pre otvorenú hviezdokopu M45 nie je publikovaný originálny GLB/OBJ model.',
    photo2dUrl:
      'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Pleiades_large.jpg/960px-Pleiades_large.jpg',
    photo2dCreditSk: 'NASA, ESA, AURA/Caltech, Palomar Observatory',
    defaultFocusDistance: 6.8,
    defaultTiltDeg: [10, 0, 0],
    raHours: 3.79,
    decDeg: 24.12,
    distanceLy: 444,
    distanceLabelSk: '444 ly',
    previewRadius: 1.35,
    colorHex: '#7dd3fc',
    accentHex: '#dbeafe',
  },
];

const MODEL_SPEC_BY_ID = new Map<string, AstronomicalModelSpec>(
  PHASE7_MODEL_REGISTRY.map((spec) => [spec.id, spec])
);

export function getScientificModelSpec(id?: string): AstronomicalModelSpec | undefined {
  if (!id) return undefined;
  return MODEL_SPEC_BY_ID.get(id);
}

export function getAllPhase7ModelSpecs(includeAliases = false): AstronomicalModelSpec[] {
  return includeAliases
    ? PHASE7_MODEL_REGISTRY
    : PHASE7_MODEL_REGISTRY.filter((s) => s.isPrimaryCatalogEntry);
}

export interface Phase7ModelStats {
  totalShowcaseObjects: number;
  galaxyCount: number;
  dsoCount: number;
  real3dCount: number;
  reconstructionCount: number;
  photo2dAvailableCount: number;
  unavailableReal3dIds: string[];
  aliasesCount: number;
}

export function getPhase7ModelStats(): Phase7ModelStats {
  const primaries = getAllPhase7ModelSpecs(false);
  return {
    totalShowcaseObjects: primaries.length,
    galaxyCount: primaries.filter((s) => s.group === 'galaxy').length,
    dsoCount: primaries.filter((s) => s.group === 'dso').length,
    real3dCount: primaries.filter((s) => s.qualityTier === 'real_3d_model').length,
    reconstructionCount: primaries.filter((s) => s.qualityTier === 'scientific_reconstruction').length,
    photo2dAvailableCount: primaries.filter((s) => Boolean(s.photo2dUrl)).length,
    unavailableReal3dIds: primaries
      .filter((s) => s.qualityTier !== 'real_3d_model')
      .map((s) => s.id),
    aliasesCount: PHASE7_MODEL_REGISTRY.length - primaries.length,
  };
}

/**
 * Recursively disposes geometries, materials, and owned textures on a loaded Object3D.
 */
export function disposeObject3D(root: THREE.Object3D): void {
  const disposedGeos = new Set<THREE.BufferGeometry>();
  const disposedMats = new Set<THREE.Material>();
  const disposedTex = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const anyObj = obj as THREE.Mesh | THREE.Points | THREE.Line | THREE.Sprite;
    if ('geometry' in anyObj && anyObj.geometry instanceof THREE.BufferGeometry) {
      if (!disposedGeos.has(anyObj.geometry)) {
        disposedGeos.add(anyObj.geometry);
        anyObj.geometry.dispose();
      }
    }
    if ('material' in anyObj && anyObj.material) {
      const mats = Array.isArray(anyObj.material) ? anyObj.material : [anyObj.material];
      for (const m of mats) {
        if (disposedMats.has(m)) continue;
        disposedMats.add(m);
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
            const t = val as THREE.Texture;
            if (!disposedTex.has(t)) {
              disposedTex.add(t);
              t.dispose();
            }
          }
        }
        m.dispose();
      }
    }
  });
}

function countTriangles(root: THREE.Object3D): number {
  let tris = 0;
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      const idx = obj.geometry.index;
      if (idx) {
        tris += Math.floor(idx.count / 3);
      } else {
        const pos = obj.geometry.attributes.position;
        if (pos) tris += Math.floor(pos.count / 3);
      }
    }
  });
  return tris;
}

function normalizeAndCalibrateMesh(
  rawRoot: THREE.Object3D,
  spec: AstronomicalModelSpec,
  targetRadius: number
): { wrapper: THREE.Group; triangleCount: number } {
  const wrapper = new THREE.Group();
  wrapper.name = `orion-real-model-${spec.id}`;

  // Ensure vertex/material appearance stays luminous & crisp against deep space
  rawRoot.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = false;
      child.receiveShadow = false;
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhysicalMaterial) {
          m.side = THREE.DoubleSide;
          if (m.map) {
            m.map.colorSpace = THREE.SRGBColorSpace;
          }
          // NASA astronomical meshes often lack bright lights in space -> subtle emissive lift
          if (!m.emissiveMap && m.map) {
            m.emissiveMap = m.map;
            m.emissive.set(0xffffff);
            m.emissiveIntensity = Math.max(m.emissiveIntensity || 0, 0.65);
          } else if (m.vertexColors) {
            // Leave vertex-colored shells bright via standard ambient + roughness tuning
            m.roughness = 0.55;
            m.metalness = 0.08;
            m.emissive.set(spec.colorHex);
            m.emissiveIntensity = 0.14;
          } else if (!m.map && m.color) {
            m.roughness = 0.52;
            m.metalness = 0.12;
            m.emissive.copy(m.color).multiplyScalar(0.28);
            m.emissiveIntensity = 0.55;
          }
          m.needsUpdate = true;
        } else if (m instanceof THREE.MeshBasicMaterial) {
          m.side = THREE.DoubleSide;
          if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
        }
      }
    }
  });

  rawRoot.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(rawRoot);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z, 0.0001);
  const scale = (targetRadius * 2.1) / maxDim;

  rawRoot.position.sub(center);
  const pivot = new THREE.Group();
  pivot.add(rawRoot);
  pivot.scale.setScalar(scale);

  const [tx, ty, tz] = spec.defaultTiltDeg;
  pivot.rotation.set(
    THREE.MathUtils.degToRad(tx),
    THREE.MathUtils.degToRad(ty),
    THREE.MathUtils.degToRad(tz)
  );
  wrapper.add(pivot);

  return { wrapper, triangleCount: countTriangles(wrapper) };
}

/**
 * Progressive, cached scientific 3D model loader for GLB/GLTF, STL, and OBJ assets.
 * Fetches directly from verified CORS-enabled NASA URLs (zero repo bloat).
 */
class OrionScientificModelLoader {
  private gltfLoader = new GLTFLoader();
  private dracoLoader: DRACOLoader | null = null;
  private stlLoader = new STLLoader();
  private objLoader = new OBJLoader();
  private cache = new Map<string, { rawRoot: THREE.Object3D; sourceUsed: string }>();
  private inflight = new Map<string, Promise<THREE.Object3D>>();

  constructor() {
    if (typeof window !== 'undefined') {
      const base =
        typeof import.meta !== 'undefined' &&
        (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL
          ? (import.meta as unknown as { env: { BASE_URL: string } }).env.BASE_URL
          : '/';
      const normalizedBase = base.endsWith('/') ? base : `${base}/`;
      const draco = new DRACOLoader();
      draco.setDecoderPath(`${normalizedBase}draco/gltf/`);
      this.dracoLoader = draco;
      this.gltfLoader.setDRACOLoader(draco);
    }
  }

  async fetchNormalized(
    spec: AstronomicalModelSpec,
    targetRadius: number,
    opts?: {
      onProgress?: (state: ScientificModelLoadProgress) => void;
      signal?: AbortSignal;
    }
  ): Promise<{ object: THREE.Group; triangleCount: number; sourceUsed: string }> {
    const cacheKey = spec.id;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      const cloned = cached.rawRoot.clone(true);
      const { wrapper, triangleCount } = normalizeAndCalibrateMesh(cloned, spec, targetRadius);
      opts?.onProgress?.({
        modelId: spec.id,
        status: 'loaded',
        progressPct: 100,
        sourceUsed: cached.sourceUsed,
        triangleCount,
      });
      return { object: wrapper, triangleCount, sourceUsed: cached.sourceUsed };
    }

    const candidates = [spec.modelUrl, spec.mirrorUrl].filter(
      (u): u is string => typeof u === 'string' && u.length > 0
    );
    if (candidates.length === 0) {
      throw new Error('Model nemá definované URL.');
    }

    const existingPromise = this.inflight.get(cacheKey);
    if (existingPromise) {
      const sharedRaw = await existingPromise;
      const cloned = sharedRaw.clone(true);
      const src = this.cache.get(cacheKey)?.sourceUsed ?? candidates[0];
      const { wrapper, triangleCount } = normalizeAndCalibrateMesh(cloned, spec, targetRadius);
      opts?.onProgress?.({
        modelId: spec.id,
        status: 'loaded',
        progressPct: 100,
        sourceUsed: src,
        triangleCount,
      });
      return { object: wrapper, triangleCount, sourceUsed: src };
    }

    const loadTask = (async () => {
      let lastErr: unknown = null;
      for (const url of candidates) {
        if (opts?.signal?.aborted) {
          throw new DOMException('AbortError', 'AbortError');
        }
        try {
          opts?.onProgress?.({
            modelId: spec.id,
            status: 'loading',
            progressPct: 4,
            totalMb: spec.fileSizeMb,
            sourceUsed: url,
          });

          const response = await fetch(url, { signal: opts?.signal });
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }

          const contentLen = Number(response.headers.get('content-length') || 0);
          const expectedBytes = contentLen > 0 ? contentLen : (spec.fileSizeMb || 2) * 1024 * 1024;
          const reader = response.body?.getReader();
          let buffer: ArrayBuffer;

          if (reader) {
            const chunks: Uint8Array[] = [];
            let received = 0;
            let lastEmit = 0;
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value) {
                chunks.push(value);
                received += value.byteLength;
                const now = performance.now();
                if (now - lastEmit > 80) {
                  lastEmit = now;
                  const pct = Math.min(92, Math.round((received / expectedBytes) * 90));
                  opts?.onProgress?.({
                    modelId: spec.id,
                    status: 'loading',
                    progressPct: pct,
                    loadedMb: Number((received / (1024 * 1024)).toFixed(2)),
                    totalMb: Number((expectedBytes / (1024 * 1024)).toFixed(2)),
                    sourceUsed: url,
                  });
                }
              }
            }
            const merged = new Uint8Array(received);
            let offset = 0;
            for (const c of chunks) {
              merged.set(c, offset);
              offset += c.byteLength;
            }
            buffer = merged.buffer;
          } else {
            buffer = await response.arrayBuffer();
          }

          if (opts?.signal?.aborted) {
            throw new DOMException('AbortError', 'AbortError');
          }

          opts?.onProgress?.({
            modelId: spec.id,
            status: 'loading',
            progressPct: 95,
            totalMb: spec.fileSizeMb,
            sourceUsed: url,
          });

          const rawObj = await this.parseBuffer(buffer, spec, url);
          this.cache.set(cacheKey, { rawRoot: rawObj, sourceUsed: url });
          return rawObj;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            throw err;
          }
          lastErr = err;
        }
      }
      throw lastErr || new Error('Nepodarilo sa načítať 3D model.');
    })();

    this.inflight.set(cacheKey, loadTask);
    try {
      const rawRoot = await loadTask;
      const src = this.cache.get(cacheKey)?.sourceUsed ?? candidates[0];
      const { wrapper, triangleCount } = normalizeAndCalibrateMesh(
        rawRoot.clone(true),
        spec,
        targetRadius
      );
      opts?.onProgress?.({
        modelId: spec.id,
        status: 'loaded',
        progressPct: 100,
        sourceUsed: src,
        triangleCount,
      });
      return { object: wrapper, triangleCount, sourceUsed: src };
    } finally {
      this.inflight.delete(cacheKey);
    }
  }

  private async parseBuffer(
    buffer: ArrayBuffer,
    spec: AstronomicalModelSpec,
    url: string
  ): Promise<THREE.Object3D> {
    if (spec.modelFormat === 'glb' || spec.modelFormat === 'gltf') {
      const gltf = await new Promise<{ scene: THREE.Group }>((resolve, reject) => {
        this.gltfLoader.parse(buffer, '', resolve, reject);
      });
      return gltf.scene;
    }

    if (spec.modelFormat === 'stl') {
      const geometry = this.stlLoader.parse(buffer);
      geometry.computeVertexNormals();
      // Subtle elevation-based dusty gradient shader look using vertex colors for STL relief
      const pos = geometry.attributes.position;
      const box = new THREE.Box3().setFromBufferAttribute(pos as THREE.BufferAttribute);
      const minY = box.min.y;
      const spanY = Math.max(0.001, box.max.y - minY);
      const baseCol = new THREE.Color(spec.stlTintHex || '#d4a373');
      const tipCol = new THREE.Color(spec.accentHex || '#38bdf8');
      const colors = new Float32Array(pos.count * 3);
      const tmp = new THREE.Color();
      for (let i = 0; i < pos.count; i++) {
        const t = Math.max(0, Math.min(1, (pos.getY(i) - minY) / spanY));
        tmp.copy(baseCol).lerp(tipCol, Math.pow(t, 1.8) * 0.52);
        colors[i * 3] = tmp.r;
        colors[i * 3 + 1] = tmp.g;
        colors[i * 3 + 2] = tmp.b;
      }
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.06,
      });
      const mesh = new THREE.Mesh(geometry, mat);
      const grp = new THREE.Group();
      grp.add(mesh);
      return grp;
    }

    // OBJ text fallback
    const text = new TextDecoder().decode(buffer);
    return this.objLoader.parse(text);
  }

  hasCached(id: string): boolean {
    return this.cache.has(id);
  }

  clearCache(): void {
    for (const entry of this.cache.values()) {
      disposeObject3D(entry.rawRoot);
    }
    this.cache.clear();
  }

  disposeDecoders(): void {
    this.dracoLoader?.dispose();
    this.dracoLoader = null;
  }
}

export const scientificModelLoader = new OrionScientificModelLoader();
