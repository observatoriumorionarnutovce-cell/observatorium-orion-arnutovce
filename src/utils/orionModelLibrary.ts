import {
  MODEL_LIBRARY_CATEGORIES,
  ModelGeneratorParams,
  ModelLibraryCategory,
  ModelQualityClassification,
  ParsedGlbDiagnostics,
  generateRealGlbFromParams,
  parseGlbDiagnostics,
} from './orionModelGenerator';
import { getScientificModelSpec } from './orionUniverseRealModels';

export type LibraryModelStatus =
  | 'Pripravený'
  | 'Načítava sa'
  | 'Načítaný'
  | 'Chybný'
  | 'Chýbajúce textúry'
  | 'Nepriradený'
  | 'Vyžaduje aktualizáciu';

export interface ModelVersionEntry {
  version: number;
  updatedAt: string;
  author: string;
  note: string;
  byteLength: number;
  triangleCount: number;
  vertexCount: number;
  params?: ModelGeneratorParams;
}

export interface StoredModel3DRecord {
  id: string;
  name: string;
  category: ModelLibraryCategory;
  description: string;
  astronomicalSource: string;
  qualityTier: ModelQualityClassification;
  format: 'glb' | 'gltf' | 'procedural';
  status: LibraryModelStatus;
  assignedObjectIds: string[];
  version: number;
  versions: ModelVersionEntry[];
  createdAt: string;
  updatedAt: string;
  hasBinary: boolean;
  byteLength: number;
  triangleCount: number;
  vertexCount: number;
  meshCount: number;
  textureCount: number;
  textureNames: string[];
  maxDimension?: number;
  estimatedVramBytes: number;
  diagnostics: ParsedGlbDiagnostics;
  generatorParams?: ModelGeneratorParams;
  overrideAtlasRenderer?: boolean;
  tags: string[];
}

export interface SeedShowcaseSpec {
  id: string;
  name: string;
  category: ModelLibraryCategory;
  objectId?: string;
  description: string;
  astronomicalSource: string;
  qualityTier: ModelQualityClassification;
  params: ModelGeneratorParams;
  tags: string[];
}

export const SHOWCASE_LIBRARY_SEEDS: SeedShowcaseSpec[] = [
  {
    id: 'lib-earth-pbr',
    name: 'Zem (PBR Glóbus + Polárne žiary)',
    category: 'Planéty',
    objectId: 'earth',
    description: 'Viacvrstvový 3D model Zeme s reliéfom kôry, oblačným plášťom a polárnymi oválmi.',
    astronomicalSource: 'NASA Blue Marble / NOAA OVATION Prime',
    qualityTier: 'B',
    tags: ['planéta', 'zem', 'polárna žiara', 'terestrická'],
    params: {
      name: 'Zem (PBR Glóbus)',
      category: 'Planéty',
      subtype: 'terestrická planéta',
      primaryColor: '#1d4ed8',
      secondaryColor: '#22c55e',
      accentColor: '#34d399',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.58,
      metalness: 0.08,
      emissiveStrength: 0.32,
      oblateness: 0.004,
      axialTiltDeg: 23.44,
      hasRings: false,
      ringColor: '#94a3b8',
      seed: 101,
    },
  },
  {
    id: 'lib-saturn-rings',
    name: 'Saturn (Oblátny plyn + prstence A–F)',
    category: 'Planéty',
    objectId: 'saturn',
    description: 'Pásový plynný obor so sploštením pólov 9,8 % a systémom prstencov.',
    astronomicalSource: 'NASA/JPL Cassini-Huygens',
    qualityTier: 'B',
    tags: ['planéta', 'saturn', 'prstence'],
    params: {
      name: 'Saturn',
      category: 'Planéty',
      subtype: 'plynný obor',
      primaryColor: '#d9b578',
      secondaryColor: '#b08952',
      accentColor: '#f3d9a4',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.65,
      metalness: 0.04,
      emissiveStrength: 0.12,
      oblateness: 0.098,
      axialTiltDeg: 26.73,
      hasRings: true,
      ringColor: '#e2cba2',
      seed: 202,
    },
  },
  {
    id: 'lib-pluto-nh',
    name: 'Pluto (Tombaugh Regio)',
    category: 'Trpasličie planéty',
    objectId: 'pluto',
    description: 'Ľadovo-kamenná trpasličia planéta s dusíkovou planinou Sputnik Planitia a tholínovým plášťom.',
    astronomicalSource: 'NASA New Horizons',
    qualityTier: 'B',
    tags: ['trpasličia planéta', 'kuiperov pás'],
    params: {
      name: 'Pluto',
      category: 'Trpasličie planéty',
      subtype: 'trpasličia planéta',
      primaryColor: '#c7a48a',
      secondaryColor: '#7a4f3b',
      accentColor: '#f1e7dc',
      detailLevel: 'medium',
      scaleFactor: 0.95,
      roughness: 0.78,
      metalness: 0.03,
      emissiveStrength: 0.02,
      oblateness: 0.01,
      axialTiltDeg: 122.5,
      hasRings: false,
      ringColor: '#cbd5e1',
      seed: 303,
    },
  },
  {
    id: 'lib-moon-lro',
    name: 'Mesiac (LRO Kráterový reliéf)',
    category: 'Prirodzené mesiace',
    objectId: 'moon-luna',
    description: 'Anortozitová vysočina a bazaltové moria na základe dát NASA LRO LOLA.',
    astronomicalSource: 'NASA Lunar Reconnaissance Orbiter',
    qualityTier: 'B',
    tags: ['mesiac', 'krátery', 'lro'],
    params: {
      name: 'Mesiac',
      category: 'Prirodzené mesiace',
      subtype: 'kamenný mesiac',
      primaryColor: '#94a3b8',
      secondaryColor: '#475569',
      accentColor: '#e2e8f0',
      detailLevel: 'medium',
      scaleFactor: 0.92,
      roughness: 0.9,
      metalness: 0.04,
      emissiveStrength: 0.0,
      oblateness: 0.01,
      axialTiltDeg: 6.68,
      hasRings: false,
      ringColor: '#cbd5e1',
      seed: 404,
    },
  },
  {
    id: 'lib-betelgeuse-var',
    name: 'Betelgeuze (Pulzujúci červený nadobor)',
    category: 'Hviezdy',
    objectId: 'betelgeuse',
    description: 'Konvekčná fotosféra červeného nadobra s chromosférou a magnetickými protuberanciami.',
    astronomicalSource: 'ESO VLT/VLTI & Gaia DR3',
    qualityTier: 'B',
    tags: ['hviezda', 'premenná hviezda', 'nadobor'],
    params: {
      name: 'Betelgeuze',
      category: 'Hviezdy',
      subtype: 'pulzujúci červený nadobor',
      primaryColor: '#f97316',
      secondaryColor: '#ef4444',
      accentColor: '#fde047',
      detailLevel: 'medium',
      scaleFactor: 1.1,
      roughness: 0.42,
      metalness: 0.0,
      emissiveStrength: 1.15,
      oblateness: 0.02,
      axialTiltDeg: 18,
      hasRings: false,
      ringColor: '#fde047',
      seed: 505,
    },
  },
  {
    id: 'lib-trappist1e-exo',
    name: 'TRAPPIST-1e (Kamenná exoplanéta)',
    category: 'Exoplanéty',
    objectId: 'trappist-1e',
    description: 'Viazane rotujúca kamenná exoplanéta v obývateľnej zóne červeného trpaslíka.',
    astronomicalSource: 'NASA Exoplanet Archive / JWST',
    qualityTier: 'B',
    tags: ['exoplanéta', 'trappist', 'obývateľná zóna'],
    params: {
      name: 'TRAPPIST-1e',
      category: 'Exoplanéty',
      subtype: 'kamenná exoplanéta',
      primaryColor: '#0369a1',
      secondaryColor: '#92400e',
      accentColor: '#38bdf8',
      detailLevel: 'medium',
      scaleFactor: 0.96,
      roughness: 0.62,
      metalness: 0.06,
      emissiveStrength: 0.18,
      oblateness: 0.01,
      axialTiltDeg: 2.0,
      hasRings: false,
      ringColor: '#38bdf8',
      seed: 606,
    },
  },
  {
    id: 'lib-67p-churyumov',
    name: 'Kométa 67P/Čurjumov-Gerasimenko',
    category: 'Kométy',
    objectId: '67p',
    description: 'Dvojlalokové kometárne jadro s aktívnou komou, iónovým a prachovým chvostom.',
    astronomicalSource: 'ESA Rosetta OSIRIS Shape Model',
    qualityTier: 'A',
    tags: ['kométa', 'rosetta', 'esa'],
    params: {
      name: 'Kométa 67P',
      category: 'Kométy',
      subtype: 'dvojlaloková kométa',
      primaryColor: '#475569',
      secondaryColor: '#94a3b8',
      accentColor: '#38bdf8',
      detailLevel: 'medium',
      scaleFactor: 0.95,
      roughness: 0.92,
      metalness: 0.04,
      emissiveStrength: 0.45,
      oblateness: 0.0,
      axialTiltDeg: 38,
      hasRings: false,
      ringColor: '#38bdf8',
      seed: 707,
    },
  },
  {
    id: 'lib-bennu-ast',
    name: 'Asteroid (101955) Bennu',
    category: 'Asteroidy',
    objectId: 'bennu',
    description: 'Uhlíkatý asteroid triedy rubble-pile s rovníkovým valom a povrchovými balvanmi.',
    astronomicalSource: 'NASA OSIRIS-REx OLA Shape Model',
    qualityTier: 'A',
    tags: ['asteroid', 'osiris-rex', 'nasa'],
    params: {
      name: 'Asteroid Bennu',
      category: 'Asteroidy',
      subtype: 'rubble-pile asteroid',
      primaryColor: '#57534e',
      secondaryColor: '#78716c',
      accentColor: '#d6d3d1',
      detailLevel: 'medium',
      scaleFactor: 0.95,
      roughness: 0.94,
      metalness: 0.14,
      emissiveStrength: 0.0,
      oblateness: 0.12,
      axialTiltDeg: 177,
      hasRings: false,
      ringColor: '#a8a29e',
      seed: 808,
    },
  },
  {
    id: 'lib-m104-sombrero',
    name: 'Galaxia Sombrero (M104)',
    category: 'Galaxie',
    objectId: 'm104',
    description: 'Galaxia s dominantnou centrálnou výduťou a výrazným prachovým prstencom v rovine disku.',
    astronomicalSource: 'NASA/ESA Hubble Legacy & Spitzer IR',
    qualityTier: 'B',
    tags: ['galaxia', 'sombrero', 'prachový pás', 's0/sa'],
    params: {
      name: 'M104 Sombrero',
      category: 'Galaxie',
      subtype: 'sombrero prachový pás',
      primaryColor: '#fef3c7',
      secondaryColor: '#f59e0b',
      accentColor: '#93c5fd',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.55,
      metalness: 0.0,
      emissiveStrength: 0.68,
      oblateness: 0.18,
      axialTiltDeg: 84,
      hasRings: false,
      ringColor: '#fbbf24',
      seed: 909,
    },
  },
  {
    id: 'lib-eta-carinae-homunculus',
    name: 'Eta Carinae – Homunculus Nebula',
    category: 'Hmloviny',
    objectId: 'eta-carinae',
    description: 'Vedecká 3D morfologická rekonštrukcia bipolárnych lalokov hmloviny Homunculus.',
    astronomicalSource: 'NASA Chandra / ESO VLT X-Shooter (Steffen et al.)',
    qualityTier: 'A',
    tags: ['hmlovina', 'eta carinae', 'bipolárna'],
    params: {
      name: 'Eta Carinae Homunculus',
      category: 'Hmloviny',
      subtype: 'bipolárna hmlovina',
      primaryColor: '#f97316',
      secondaryColor: '#ec4899',
      accentColor: '#38bdf8',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.65,
      metalness: 0.0,
      emissiveStrength: 0.72,
      oblateness: 0.0,
      axialTiltDeg: 41,
      hasRings: false,
      ringColor: '#38bdf8',
      seed: 1010,
    },
  },
  {
    id: 'lib-m13-hercules',
    name: 'Guľová hviezdokopa M13',
    category: 'Hviezdokopy',
    objectId: 'm13-hercules',
    description: 'Viacvrstvová sférická distribúcia starých obrov a modrých oneskorencov v jadre M13.',
    astronomicalSource: 'ESA Gaia DR3 / Hubble ACS',
    qualityTier: 'B',
    tags: ['hviezdokopa', 'm13', 'guľová'],
    params: {
      name: 'M13 v Herkulovi',
      category: 'Hviezdokopy',
      subtype: 'guľová hviezdokopa',
      primaryColor: '#fef08a',
      secondaryColor: '#fb923c',
      accentColor: '#bae6fd',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.3,
      metalness: 0.0,
      emissiveStrength: 0.9,
      oblateness: 0.02,
      axialTiltDeg: 0,
      hasRings: false,
      ringColor: '#fef08a',
      seed: 1111,
    },
  },
  {
    id: 'lib-sgr-a-star',
    name: 'Sagittarius A* (Relativistický akrečný disk)',
    category: 'Čierne diery',
    objectId: 'sgr-a-star',
    description: 'Horizont udalostí, fotónová sféra a dopplerovsky posunutý akrečný disk.',
    astronomicalSource: 'Event Horizon Telescope (EHT) / GRAVITY',
    qualityTier: 'B',
    tags: ['čierna diera', 'eht', 'akrečný disk'],
    params: {
      name: 'Sagittarius A*',
      category: 'Čierne diery',
      subtype: 'supermasívna čierna diera',
      primaryColor: '#f59e0b',
      secondaryColor: '#ef4444',
      accentColor: '#38bdf8',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.32,
      metalness: 0.05,
      emissiveStrength: 1.1,
      oblateness: 0.0,
      axialTiltDeg: 28,
      hasRings: true,
      ringColor: '#f59e0b',
      seed: 1212,
    },
  },
  {
    id: 'lib-cas-a-snr',
    name: 'Cassiopeia A (Zvyšok supernovy)',
    category: 'Zvyšky supernov',
    objectId: 'cassiopeia-a',
    description: '3D priestorová rekonštrukcia rázových vláken, ejekty Si/Fe a centrálnej neutrónovej hviezdy.',
    astronomicalSource: 'NASA Chandra X-ray / Smithsonian 3D',
    qualityTier: 'A',
    tags: ['supernova', 'chandra', 'cas a'],
    params: {
      name: 'Cassiopeia A',
      category: 'Zvyšky supernov',
      subtype: 'zvyšok supernovy',
      primaryColor: '#f97316',
      secondaryColor: '#22d3ee',
      accentColor: '#a855f7',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.68,
      metalness: 0.02,
      emissiveStrength: 0.85,
      oblateness: 0.0,
      axialTiltDeg: 15,
      hasRings: false,
      ringColor: '#22d3ee',
      seed: 1313,
    },
  },
  {
    id: 'lib-jwst-l2-other',
    name: 'Kvazar / Gravitačná šošovka 3C 273',
    category: 'Ostatné astronomické objekty',
    objectId: 'bh-3c273',
    description: 'Relativistický kvazar s jadrovým výtryskom a gravitačno-šošovkovou štruktúrou.',
    astronomicalSource: 'NASA/ESA Hubble / Chandra',
    qualityTier: 'B',
    tags: ['kvazar', 'agn', 'ostatné'],
    params: {
      name: 'Kvazar 3C 273',
      category: 'Ostatné astronomické objekty',
      subtype: 'aktívne jadro kvazaru',
      primaryColor: '#60a5fa',
      secondaryColor: '#f472b6',
      accentColor: '#e0f2fe',
      detailLevel: 'medium',
      scaleFactor: 1.0,
      roughness: 0.4,
      metalness: 0.12,
      emissiveStrength: 0.88,
      oblateness: 0.0,
      axialTiltDeg: 34,
      hasRings: false,
      ringColor: '#60a5fa',
      seed: 1414,
    },
  },
];

const DB_NAME = 'orion_3d_model_library_v1';
const DB_VERSION = 1;
const STORE_META = 'models_meta';
const STORE_BIN = 'models_binary';

// Fallback in-memory storage when IndexedDB is unavailable (e.g., Node.js tsx unit tests)
const memoryMetaStore = new Map<string, StoredModel3DRecord>();
const memoryBinStore = new Map<string, ArrayBuffer>();

function hasIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openLibraryDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_BIN)) {
        db.createObjectStore(STORE_BIN);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('IndexedDB open error'));
  });
}

export async function listLibraryRecords(): Promise<StoredModel3DRecord[]> {
  if (!hasIndexedDb()) {
    return Array.from(memoryMetaStore.values()).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }
  const db = await openLibraryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_META, 'readonly');
    const store = tx.objectStore(STORE_META);
    const req = store.getAll();
    req.onsuccess = () => {
      const rows = (req.result || []) as StoredModel3DRecord[];
      rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      resolve(rows);
    };
    req.onerror = () => reject(req.error || new Error('IndexedDB list error'));
  });
}

export async function getLibraryBinary(id: string): Promise<ArrayBuffer | null> {
  if (!hasIndexedDb()) {
    return memoryBinStore.get(id) ?? null;
  }
  const db = await openLibraryDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BIN, 'readonly');
    const store = tx.objectStore(STORE_BIN);
    const req = store.get(id);
    req.onsuccess = () => {
      const res = req.result;
      if (res instanceof ArrayBuffer) {
        resolve(res);
      } else if (ArrayBuffer.isView(res)) {
        const copy = new Uint8Array(res.byteLength);
        copy.set(new Uint8Array(res.buffer, res.byteOffset, res.byteLength));
        resolve(copy.buffer);
      } else {
        resolve(null);
      }
    };
    req.onerror = () => reject(req.error || new Error('IndexedDB binary get error'));
  });
}

export async function saveLibraryModel(
  record: StoredModel3DRecord,
  binaryBuffer?: ArrayBuffer
): Promise<StoredModel3DRecord> {
  if (!hasIndexedDb()) {
    memoryMetaStore.set(record.id, record);
    if (binaryBuffer) memoryBinStore.set(record.id, binaryBuffer);
    return record;
  }
  const db = await openLibraryDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_META, STORE_BIN], 'readwrite');
    tx.objectStore(STORE_META).put(record);
    if (binaryBuffer) {
      tx.objectStore(STORE_BIN).put(binaryBuffer, record.id);
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('IndexedDB save error'));
  });

  // Best-effort sync to Express backend if running in full-stack mode (ignored silently on static GH Pages)
  void syncModelToServer(record, binaryBuffer).catch(() => undefined);
  return record;
}

export async function deleteLibraryModel(id: string): Promise<void> {
  if (!hasIndexedDb()) {
    memoryMetaStore.delete(id);
    memoryBinStore.delete(id);
    return;
  }
  const db = await openLibraryDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([STORE_META, STORE_BIN], 'readwrite');
    tx.objectStore(STORE_META).delete(id);
    tx.objectStore(STORE_BIN).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('IndexedDB delete error'));
  });

  if (typeof fetch !== 'undefined' && typeof window !== 'undefined') {
    void fetch(`/api/universe-models/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => undefined);
  }
}

export async function duplicateLibraryModel(sourceId: string): Promise<StoredModel3DRecord | null> {
  const all = await listLibraryRecords();
  const src = all.find((r) => r.id === sourceId);
  if (!src) return null;
  const bin = await getLibraryBinary(sourceId);
  const now = new Date().toISOString();
  const newId = `lib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const copyRecord: StoredModel3DRecord = {
    ...src,
    id: newId,
    name: `${src.name} (kópia)`,
    assignedObjectIds: [],
    status: src.diagnostics.valid ? 'Nepriradený' : 'Chybný',
    version: 1,
    versions: [
      {
        version: 1,
        updatedAt: now,
        author: 'Observatórium Orion Knižnica',
        note: `Duplikované z modelu "${src.name}"`,
        byteLength: src.byteLength,
        triangleCount: src.triangleCount,
        vertexCount: src.vertexCount,
        params: src.generatorParams,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
  await saveLibraryModel(copyRecord, bin ?? undefined);
  return copyRecord;
}

export function deriveModelStatus(
  record: Pick<StoredModel3DRecord, 'diagnostics' | 'hasBinary' | 'assignedObjectIds' | 'textureNames' | 'format'>
): LibraryModelStatus {
  if (!record.hasBinary || !record.diagnostics.valid) {
    return 'Chybný';
  }
  if (record.format === 'gltf' && record.diagnostics.textureCount > 0 && record.textureNames.length === 0) {
    return 'Chýbajúce textúry';
  }
  if (record.assignedObjectIds.length === 0) {
    return 'Nepriradený';
  }
  return 'Pripravený';
}

export async function ensureModelLibrarySeeded(): Promise<StoredModel3DRecord[]> {
  const existing = await listLibraryRecords();
  if (existing.length >= SHOWCASE_LIBRARY_SEEDS.length) {
    return existing;
  }

  const existingIds = new Set(existing.map((r) => r.id));
  const now = new Date().toISOString();

  for (const seed of SHOWCASE_LIBRARY_SEEDS) {
    if (existingIds.has(seed.id)) continue;
    const generated = await generateRealGlbFromParams({
      ...seed.params,
      generateTextures: typeof document !== 'undefined',
    });
    const registryEntry = seed.objectId ? getScientificModelSpec(seed.objectId) : undefined;
    const assigned = seed.objectId ? [seed.objectId] : [];
    const mappedQualityTier: ModelQualityClassification =
      registryEntry?.qualityTier === 'real_3d_model'
        ? 'A'
        : registryEntry?.qualityTier === 'photo_2d'
          ? 'C'
          : seed.qualityTier;

    const record: StoredModel3DRecord = {
      id: seed.id,
      name: seed.name,
      category: seed.category,
      description: seed.description,
      astronomicalSource: registryEntry?.sourceOrg || seed.astronomicalSource,
      qualityTier: mappedQualityTier,
      format: 'glb',
      status: assigned.length > 0 ? 'Pripravený' : 'Nepriradený',
      assignedObjectIds: assigned,
      version: 1,
      versions: [
        {
          version: 1,
          updatedAt: now,
          author: 'Observatórium Orion Atlas',
          note: 'Vedecký predvolený 3D GLB model Fázy 7',
          byteLength: generated.glbBuffer.byteLength,
          triangleCount: generated.stats.triangleCount,
          vertexCount: generated.stats.vertexCount,
          params: seed.params,
        },
      ],
      createdAt: now,
      updatedAt: now,
      hasBinary: true,
      byteLength: generated.glbBuffer.byteLength,
      triangleCount: generated.stats.triangleCount,
      vertexCount: generated.stats.vertexCount,
      meshCount: generated.stats.meshCount,
      textureCount: generated.stats.textureCount,
      textureNames: generated.textureNames,
      maxDimension: generated.stats.maxDimension,
      estimatedVramBytes: generated.stats.estimatedVramBytes,
      diagnostics: generated.stats,
      generatorParams: seed.params,
      overrideAtlasRenderer: false,
      tags: seed.tags,
    };

    await saveLibraryModel(record, generated.glbBuffer);
  }

  return listLibraryRecords();
}

export async function createOrRegenerateGeneratedModel(input: {
  existingRecord?: StoredModel3DRecord;
  name: string;
  category: ModelLibraryCategory;
  description: string;
  astronomicalSource: string;
  qualityTier: ModelQualityClassification;
  assignedObjectIds: string[];
  params: ModelGeneratorParams;
  versionNote?: string;
  tags?: string[];
}): Promise<{ record: StoredModel3DRecord; glbBuffer: ArrayBuffer }> {
  const generated = await generateRealGlbFromParams({
    ...input.params,
    name: input.name,
    category: input.category,
    generateTextures: typeof document !== 'undefined',
  });
  const now = new Date().toISOString();
  const id = input.existingRecord?.id || `lib-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const nextVersion = input.existingRecord ? input.existingRecord.version + 1 : 1;

  const baseRecord: StoredModel3DRecord = {
    id,
    name: input.name.trim() || input.params.name,
    category: MODEL_LIBRARY_CATEGORIES.includes(input.category) ? input.category : 'Ostatné astronomické objekty',
    description: input.description.trim() || 'Vlastný astronomický 3D model z Knižnice 3D modelov.',
    astronomicalSource: input.astronomicalSource.trim() || 'Observatórium Orion – procedurálne vedecké modelovanie',
    qualityTier: input.qualityTier,
    format: 'glb',
    status: 'Pripravený',
    assignedObjectIds: Array.from(new Set(input.assignedObjectIds.filter(Boolean))),
    version: nextVersion,
    versions: [
      {
        version: nextVersion,
        updatedAt: now,
        author: 'Observatórium Orion Štúdio',
        note: input.versionNote?.trim() || (nextVersion === 1 ? 'Prvé vygenerovanie GLB geometrie' : `Aktualizácia parametrov v${nextVersion}`),
        byteLength: generated.glbBuffer.byteLength,
        triangleCount: generated.stats.triangleCount,
        vertexCount: generated.stats.vertexCount,
        params: input.params,
      },
      ...(input.existingRecord?.versions || []),
    ].slice(0, 15),
    createdAt: input.existingRecord?.createdAt || now,
    updatedAt: now,
    hasBinary: true,
    byteLength: generated.glbBuffer.byteLength,
    triangleCount: generated.stats.triangleCount,
    vertexCount: generated.stats.vertexCount,
    meshCount: generated.stats.meshCount,
    textureCount: generated.stats.textureCount,
    textureNames: generated.textureNames,
    maxDimension: generated.stats.maxDimension,
    estimatedVramBytes: generated.stats.estimatedVramBytes,
    diagnostics: generated.stats,
    generatorParams: input.params,
    overrideAtlasRenderer: true,
    tags: input.tags || input.existingRecord?.tags || [input.category.toLowerCase()],
  };

  baseRecord.status = deriveModelStatus(baseRecord);
  await saveLibraryModel(baseRecord, generated.glbBuffer);
  return { record: baseRecord, glbBuffer: generated.glbBuffer };
}

export async function assignModelToObjectId(
  modelId: string,
  objectId: string,
  assign: boolean
): Promise<StoredModel3DRecord[]> {
  const all = await listLibraryRecords();
  for (const rec of all) {
    let changed = false;
    let nextIds = [...rec.assignedObjectIds];
    if (rec.id === modelId) {
      if (assign && !nextIds.includes(objectId)) {
        nextIds.push(objectId);
        changed = true;
      } else if (!assign && nextIds.includes(objectId)) {
        nextIds = nextIds.filter((x) => x !== objectId);
        changed = true;
      }
    } else if (assign && nextIds.includes(objectId)) {
      // Unassign object from any previous competing model so each catalog object has 1 clear active model
      nextIds = nextIds.filter((x) => x !== objectId);
      changed = true;
    }

    if (changed) {
      const updated: StoredModel3DRecord = {
        ...rec,
        assignedObjectIds: nextIds,
        overrideAtlasRenderer: assign ? true : rec.overrideAtlasRenderer,
        updatedAt: new Date().toISOString(),
        status: deriveModelStatus({ ...rec, assignedObjectIds: nextIds }),
      };
      await saveLibraryModel(updated);
    }
  }
  return listLibraryRecords();
}

export async function getAssignedModelsBufferMap(): Promise<
  Record<string, { recordId: string; version: number; name: string; buffer: ArrayBuffer }>
> {
  const records = await listLibraryRecords();
  const map: Record<string, { recordId: string; version: number; name: string; buffer: ArrayBuffer }> = {};
  for (const rec of records) {
    if (!rec.overrideAtlasRenderer) continue;
    if (!rec.hasBinary || !rec.diagnostics.valid || rec.assignedObjectIds.length === 0) continue;
    const bin = await getLibraryBinary(rec.id);
    if (!bin) continue;
    for (const objId of rec.assignedObjectIds) {
      map[objId] = {
        recordId: rec.id,
        version: rec.version,
        name: rec.name,
        buffer: bin,
      };
    }
  }
  return map;
}

export async function importGlbFileIntoLibrary(input: {
  fileName: string;
  buffer: ArrayBuffer;
  category: ModelLibraryCategory;
  name?: string;
  astronomicalSource?: string;
  qualityTier?: ModelQualityClassification;
  assignedObjectIds?: string[];
}): Promise<{ ok: boolean; record?: StoredModel3DRecord; error?: string }> {
  const diag = parseGlbDiagnostics(input.buffer);
  if (!diag.valid) {
    return { ok: false, error: diag.error || 'Súbor nie je platný binárny .glb (glTF 2.0).' };
  }
  const now = new Date().toISOString();
  const cleanName = (input.name || input.fileName.replace(/\.(glb|gltf)$/i, '')).trim() || 'Importovaný 3D model';
  const assigned = Array.from(new Set((input.assignedObjectIds || []).filter(Boolean)));
  const record: StoredModel3DRecord = {
    id: `lib-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    category: MODEL_LIBRARY_CATEGORIES.includes(input.category) ? input.category : 'Ostatné astronomické objekty',
    description: `Importovaný binárny 3D model (${input.fileName}).`,
    astronomicalSource: input.astronomicalSource?.trim() || 'Používateľský import (.glb)',
    qualityTier: input.qualityTier || 'B',
    format: 'glb',
    status: assigned.length > 0 ? 'Pripravený' : 'Nepriradený',
    assignedObjectIds: assigned,
    version: 1,
    versions: [
      {
        version: 1,
        updatedAt: now,
        author: 'Import',
        note: `Importované zo súboru ${input.fileName}`,
        byteLength: input.buffer.byteLength,
        triangleCount: diag.triangleCount,
        vertexCount: diag.vertexCount,
      },
    ],
    createdAt: now,
    updatedAt: now,
    hasBinary: true,
    byteLength: input.buffer.byteLength,
    triangleCount: diag.triangleCount,
    vertexCount: diag.vertexCount,
    meshCount: diag.meshCount,
    textureCount: diag.textureCount,
    textureNames: diag.textureNames,
    maxDimension: diag.maxDimension,
    estimatedVramBytes: diag.estimatedVramBytes,
    diagnostics: diag,
    overrideAtlasRenderer: true,
    tags: ['import', 'glb', input.category.toLowerCase()],
  };
  record.status = deriveModelStatus(record);
  await saveLibraryModel(record, input.buffer);
  return { ok: true, record };
}

function arrayBufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

async function syncModelToServer(record: StoredModel3DRecord, binaryBuffer?: ArrayBuffer): Promise<void> {
  if (typeof fetch === 'undefined' || typeof window === 'undefined') return;
  if (binaryBuffer && binaryBuffer.byteLength > 2_800_000) return;
  await fetch('/api/universe-models', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      record,
      ...(binaryBuffer ? { glbBase64: arrayBufferToBase64(binaryBuffer) } : {}),
    }),
  });
}

export function clearMemoryLibraryForTests(): void {
  memoryMetaStore.clear();
  memoryBinStore.clear();
}
