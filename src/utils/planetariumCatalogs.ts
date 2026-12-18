import { CONSTELLATIONS_88 } from '../data/constellations88';
import {
  DSO_SCIENTIFIC_METRICS,
  isEligibleDsoArticle,
  TOP_150_RANK_MAP,
} from '../data/dsoTop150Catalog';
import { ENCYCLOPEDIA_ARTICLES } from '../data/encyclopediaDatabase';
import { DsoLibraryRecord } from '../types/dsoLibrary';
import { EncyclopediaArticle } from '../types/encyclopedia';
import { apiUrl } from './apiBase';
import {
  computePlanetEphemeris,
  computeUpcomingLunarMilestones,
} from './astronomy';
import {
  computeDsoPhotoCalibration,
  DsoPhotoCalibration,
  resolveCanonicalSolarSystemId,
  resolveCorsSafeDsoTextureUrl,
  SOLAR_SYSTEM_BODY_MEDIA,
} from './planetariumTextures';
import { normalizeAstroQuery } from './stellariumPlanetarium';

const ARTICLE_BY_ID = new Map<string, EncyclopediaArticle>(
  ENCYCLOPEDIA_ARTICLES.map((art) => [art.id, art])
);

const CONSTELLATION_BY_CODE = new Map(
  CONSTELLATIONS_88.map((c) => [c.iauCode.toLowerCase(), c])
);

function extractCatalogTokens(text: string): string[] {
  if (!text) return [];
  const matches = text.toUpperCase().match(/\b(?:M|NGC|IC|CALDWELL|PGC|LBN|LDN|HIP|HD|NORAD)\s*\d+\b/g) || [];
  return matches.map((m) => m.replace(/\s+/g, ''));
}

const CATALOG_INDEX = new Map<string, EncyclopediaArticle>();
for (const art of ENCYCLOPEDIA_ARTICLES) {
  const tokens = [
    ...extractCatalogTokens(art.scientificDesignation),
    ...extractCatalogTokens(art.id.replace(/-/g, ' ')),
  ];
  for (const tok of tokens) {
    if (!CATALOG_INDEX.has(tok)) {
      CATALOG_INDEX.set(tok, art);
    }
  }
}

/**
 * Matches Stellarium object designations cleanly to an EncyclopediaArticle.
 * Avoids substring false positives such as "io" -> "orion" or "m1" -> "m13".
 */
export function matchEncyclopediaArticle(
  designations: string[],
  otype?: string
): EncyclopediaArticle | undefined {
  if (!designations || designations.length === 0) return undefined;

  // 1. Canonical Solar System mapping (Moon -> moon-luna, Mercury -> mercury, etc.)
  const ssoId = resolveCanonicalSolarSystemId(designations, otype);
  if (ssoId && SOLAR_SYSTEM_BODY_MEDIA[ssoId]) {
    const art = ARTICLE_BY_ID.get(SOLAR_SYSTEM_BODY_MEDIA[ssoId].encyclopediaId);
    if (art) return art;
  }

  // 2. Constellation code (`CON western Ori`)
  for (const d of designations) {
    const conMatch = d.match(/^CON\s+\w+\s+([A-Za-z]{3})$/i);
    if (conMatch) {
      const c = CONSTELLATION_BY_CODE.get(conMatch[1].toLowerCase());
      if (c?.linkedArticleId) {
        const art = ARTICLE_BY_ID.get(c.linkedArticleId);
        if (art) return art;
      }
      if (c) {
        const byName = ENCYCLOPEDIA_ARTICLES.find(
          (a) =>
            a.category === 'suhvezdia' &&
            normalizeAstroQuery(a.name.sk) === normalizeAstroQuery(c.skName)
        );
        if (byName) return byName;
      }
    }
  }

  // 3. Exact catalog code match (M42, NGC1976, IC434, HIP32349...)
  for (const d of designations) {
    const tokens = extractCatalogTokens(d);
    for (const tok of tokens) {
      const found = CATALOG_INDEX.get(tok);
      if (found) return found;
    }
  }

  // 4. Exact normalized star/DSO name match
  const normalizedNames = designations
    .map((d) => normalizeAstroQuery(d.replace(/^NAME\s+/i, '')))
    .filter((n) => n.length >= 3);

  for (const name of normalizedNames) {
    const found = ENCYCLOPEDIA_ARTICLES.find((art) => {
      const sk = normalizeAstroQuery(art.name.sk);
      const en = normalizeAstroQuery(art.name.en);
      return sk === name || en === name;
    });
    if (found) return found;
  }

  return undefined;
}

export interface DsoSkyPhotoSpec {
  articleId: string;
  designation: string;
  titleSk: string;
  category: 'galaxie' | 'hmloviny' | 'hviezdokopy';
  raDeg: number;
  decDeg: number;
  apparentMag: number;
  angularArcmin: number;
  minorArcmin?: number;
  orientationDeg: number;
  textureUrl: string;
  imageWidthPx?: number;
  imageHeightPx?: number;
  isTop150?: boolean;
  rankOrder?: number;
  calibration: DsoPhotoCalibration;
  author: string;
  sourceName: string;
  license: string;
}

const DEFAULT_ARCMIN_BY_CAT: Record<DsoSkyPhotoSpec['category'], number> = {
  galaxie: 10,
  hmloviny: 22,
  hviezdokopy: 16,
};

/**
 * Single authoritative DSO catalog backed directly by ENCYCLOPEDIA_ARTICLES
 * enriched with exact J2000 coordinates, angular dimensions, and position angles.
 */
export const DSO_SKY_PHOTO_CATALOG: DsoSkyPhotoSpec[] = ENCYCLOPEDIA_ARTICLES.filter(
  isEligibleDsoArticle
)
  .map((art): DsoSkyPhotoSpec | null => {
    const metrics = DSO_SCIENTIFIC_METRICS[art.id];
    const rawCandidateUrl = metrics?.preferredSkyTextureUrl || art.image;
    const textureUrl = resolveCorsSafeDsoTextureUrl(rawCandidateUrl, art.id);
    if (!textureUrl) return null;

    const angularArcmin = metrics?.majorArcmin ?? DEFAULT_ARCMIN_BY_CAT[art.category];
    const minorArcmin = metrics?.minorArcmin ?? angularArcmin;
    const orientationDeg = metrics?.orientationDeg ?? 0;
    const raDeg = metrics?.raDeg ?? (art.raHours ?? 0) * 15;
    const decDeg = metrics?.decDeg ?? art.decDeg ?? 0;
    const primaryDesig =
      art.scientificDesignation.split('·')[0].trim().replace(/^(M|NGC|IC)(\d)/i, '$1 $2') ||
      art.name.en;
    const rankOrder = TOP_150_RANK_MAP.get(art.id);

    return {
      articleId: art.id,
      designation: primaryDesig,
      titleSk: art.name.sk,
      category: art.category,
      raDeg,
      decDeg,
      apparentMag: typeof art.apparentMag === 'number' ? art.apparentMag : 9.5,
      angularArcmin,
      minorArcmin,
      orientationDeg,
      textureUrl,
      isTop150: Boolean(rankOrder),
      rankOrder,
      calibration: computeDsoPhotoCalibration(raDeg, decDeg, angularArcmin, orientationDeg, 1024),
      author: metrics?.preferredAuthor || art.imageAttribution?.author || 'Astrofotografický archív',
      sourceName: metrics?.preferredSourceName || art.imageAttribution?.sourceName || 'Encyklopédia Orion',
      license: metrics?.preferredLicense || art.imageAttribution?.license || 'CC BY 4.0',
    };
  })
  .filter((item): item is DsoSkyPhotoSpec => item !== null)
  .sort((a, b) => a.apparentMag - b.apparentMag);

let activeCatalogOverrides = new Map<string, DsoSkyPhotoSpec>();
let catalogLoadPromise: Promise<boolean> | null = null;

export function setPublicDsoLibraryOverrides(records: DsoLibraryRecord[]): void {
  const next = new Map<string, DsoSkyPhotoSpec>();
  const baseById = new Map(DSO_SKY_PHOTO_CATALOG.map((s) => [s.articleId, s]));

  for (const rec of records) {
    if (!rec.publicUrl || !rec.isPublished || rec.verificationStatus !== 'approved') continue;
    const safeUrl = resolveCorsSafeDsoTextureUrl(rec.publicUrl) || rec.publicUrl;
    if (!safeUrl.startsWith('https://')) continue;

    const base = baseById.get(rec.encyclopediaId);
    const widthPx = rec.width && rec.width >= 256 ? rec.width : 1024;
    const calibration = computeDsoPhotoCalibration(
      rec.raDeg,
      rec.decDeg,
      rec.angularSizeArcmin,
      rec.orientationDeg,
      widthPx
    );

    next.set(rec.encyclopediaId, {
      articleId: rec.encyclopediaId,
      designation: rec.catalogDesignations[0] || base?.designation || rec.nameEn,
      titleSk: rec.name || base?.titleSk || rec.nameEn,
      category: rec.category,
      raDeg: rec.raDeg,
      decDeg: rec.decDeg,
      apparentMag: base?.apparentMag ?? 8.5,
      angularArcmin: rec.angularSizeArcmin,
      minorArcmin: rec.minorSizeArcmin ?? base?.minorArcmin,
      orientationDeg: rec.orientationDeg,
      textureUrl: safeUrl,
      imageWidthPx: rec.width,
      imageHeightPx: rec.height,
      isTop150: rec.isTop150,
      rankOrder: rec.rankOrder,
      calibration,
      author: rec.author || base?.author || 'Overený archív',
      sourceName: rec.source || base?.sourceName || 'Observatórium Orion CDN',
      license: rec.license || base?.license || 'CC BY 4.0',
    });
  }
  activeCatalogOverrides = next;
}

export function getActiveDsoSkyPhotoCatalog(): DsoSkyPhotoSpec[] {
  if (activeCatalogOverrides.size === 0) return DSO_SKY_PHOTO_CATALOG;
  const merged = DSO_SKY_PHOTO_CATALOG.map(
    (spec) => activeCatalogOverrides.get(spec.articleId) || spec
  );
  const seen = new Set(merged.map((m) => m.articleId));
  for (const extra of activeCatalogOverrides.values()) {
    if (!seen.has(extra.articleId)) {
      merged.push(extra);
    }
  }
  return merged;
}

export async function loadPublicDsoLibraryCatalog(forceRefresh = false): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if (catalogLoadPromise && !forceRefresh) return catalogLoadPromise;
  catalogLoadPromise = (async () => {
    try {
      const res = await fetch(apiUrl('/api/dso-photos'), {
        method: 'GET',
        cache: 'no-store',
      });
      if (!res.ok) {
        activeCatalogOverrides.clear();
        return false;
      }
      const payload = (await res.json()) as {
        ok?: boolean;
        publicLibraryEnabled?: boolean;
        photos?: DsoLibraryRecord[];
      };
      if (
        payload.ok !== false &&
        payload.publicLibraryEnabled === true &&
        Array.isArray(payload.photos) &&
        payload.photos.length > 0
      ) {
        setPublicDsoLibraryOverrides(payload.photos);
        return true;
      }
      activeCatalogOverrides.clear();
      return false;
    } catch {
      activeCatalogOverrides.clear();
      return false;
    }
  })();
  return catalogLoadPromise;
}

export interface UpcomingPlanetariumEvent {
  id: string;
  date: Date;
  dateFormatted: string;
  categorySk: 'Fáza Mesiaca' | 'Planéty' | 'Meteorický roj' | 'Zatmenie';
  titleSk: string;
  detailSk: string;
  focusDesignation: string;
  recommendedFovDeg?: number;
}

const MAJOR_METEOR_SHOWERS = [
  {
    id: 'quadrantids',
    month: 1,
    day: 3,
    hour: 22,
    name: 'Maximum meteorického roja Kvadrantídy',
    zhr: '80–120 meteorov/hod',
    focus: 'CON western Boo',
  },
  {
    id: 'lyrids',
    month: 4,
    day: 22,
    hour: 23,
    name: 'Maximum meteorického roja Lyridy',
    zhr: '18 meteorov/hod',
    focus: 'NAME Vega',
  },
  {
    id: 'perseids',
    month: 8,
    day: 12,
    hour: 23,
    name: 'Maximum meteorického roja Perzeidy',
    zhr: '90–110 meteorov/hod',
    focus: 'CON western Per',
  },
  {
    id: 'orionids',
    month: 10,
    day: 21,
    hour: 23,
    name: 'Maximum meteorického roja Orionidy',
    zhr: '20 meteorov/hod',
    focus: 'CON western Ori',
  },
  {
    id: 'leonids',
    month: 11,
    day: 17,
    hour: 23,
    name: 'Maximum meteorického roja Leonidy',
    zhr: '15 meteorov/hod',
    focus: 'CON western Leo',
  },
  {
    id: 'geminids',
    month: 12,
    day: 14,
    hour: 22,
    name: 'Maximum meteorického roja Geminidy',
    zhr: '120–150 meteorov/hod',
    focus: 'NAME Castor',
  },
];

const VERIFIED_UPCOMING_ECLIPSES = [
  {
    id: 'eclipse-2026-08-12',
    iso: '2026-08-12T18:10:00Z',
    titleSk: 'Zatmenie Slnka (čiastočné zo Slovenska, úplné v Španielsku)',
    detailSk: 'Významný podvečerný úkaz pred západom Slnka nad severozápadným obzorom.',
    focusDesignation: 'NAME Sun',
    fovDeg: 4,
  },
  {
    id: 'eclipse-2026-08-28',
    iso: '2026-08-28T04:13:00Z',
    titleSk: 'Hlboké čiastočné zatmenie Mesiaca',
    detailSk: 'Zemský tieň zakryje vyše 93 % mesačného disku v ranných hodinách.',
    focusDesignation: 'NAME Moon',
    fovDeg: 3,
  },
  {
    id: 'eclipse-2027-02-20',
    iso: '2027-02-20T23:12:00Z',
    titleSk: 'Polotieňové zatmenie Mesiaca',
    detailSk: 'Jemné stmavenie severného okraja splnu Mesiaca vysoko nad obzorom.',
    focusDesignation: 'NAME Moon',
    fovDeg: 3,
  },
  {
    id: 'eclipse-2027-08-02',
    iso: '2027-08-02T10:07:00Z',
    titleSk: 'Zatmenie Slnka (čiastočné zo Slovenska, úplné v Stredomorí)',
    detailSk: 'Výrazné predpoludňajšie zatmenie Slnka pri jasnej letnej ekliptike.',
    focusDesignation: 'NAME Sun',
    fovDeg: 4,
  },
  {
    id: 'eclipse-2028-01-12',
    iso: '2028-01-12T04:13:00Z',
    titleSk: 'Čiastočné zatmenie Mesiaca',
    detailSk: 'Zimné ranné čiastočné zatmenie Mesiaca v súhvezdí Blížencov.',
    focusDesignation: 'NAME Moon',
    fovDeg: 3,
  },
];

export function computeUpcomingPlanetariumEvents(
  fromDate: Date = new Date(),
  latitude = 48.99,
  longitude = 20.53
): UpcomingPlanetariumEvent[] {
  const events: UpcomingPlanetariumEvent[] = [];
  const fmtDate = (d: Date) =>
    d.toLocaleString('sk-SK', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  // 1. Lunar phases (Meeus elongation solver)
  const lunarMilestones = computeUpcomingLunarMilestones(fromDate, 4);
  for (const m of lunarMilestones) {
    events.push({
      id: `lunar-${m.id}`,
      date: m.date,
      dateFormatted: fmtDate(m.date),
      categorySk: 'Fáza Mesiaca',
      titleSk: `Mesiac: ${m.phaseLabelSk} (${m.illuminationPct} %)`,
      detailSk:
        m.phaseType === 'new'
          ? 'Bezmesačná noc ideálna pre galaxie a slabé hmloviny.'
          : m.phaseType === 'full'
          ? 'Plne osvetlený mesačný kotúč celú noc.'
          : 'Výrazný mesačný terminátor s reliéfnymi tieňmi kráterov.',
      focusDesignation: 'NAME Moon',
      recommendedFovDeg: 3,
    });
  }

  // 2. Current planetary highlights + elongations
  const planets = computePlanetEphemeris(fromDate, latitude, longitude);
  for (const p of planets) {
    if (p.solarElongationDeg >= 135) {
      const evening = new Date(fromDate);
      evening.setHours(22, 0, 0, 0);
      events.push({
        id: `planet-opp-${p.id}`,
        date: evening,
        dateFormatted: fmtDate(evening),
        categorySk: 'Planéty',
        titleSk: `${p.nameSk} v priaznivej nočnej polohe`,
        detailSk: `Elongácia ${p.solarElongationDeg.toFixed(0)}°, uhlový priemer ${p.angularDiameterArcsec.toFixed(1)}″ · ${p.visibilityStatusSk}.`,
        focusDesignation: `NAME ${p.id === 'merkur' ? 'Mercury' : p.id === 'venusa' ? 'Venus' : p.id === 'uran' ? 'Uranus' : p.id === 'neptun' ? 'Neptune' : p.id.charAt(0).toUpperCase() + p.id.slice(1)}`,
        recommendedFovDeg: 0.4,
      });
    }
  }

  // 3. Meteor showers (next occurrence within 12 months)
  const baseYear = fromDate.getFullYear();
  for (const s of MAJOR_METEOR_SHOWERS) {
    let dt = new Date(baseYear, s.month - 1, s.day, s.hour, 0, 0);
    if (dt.getTime() < fromDate.getTime() - 12 * 3600_000) {
      dt = new Date(baseYear + 1, s.month - 1, s.day, s.hour, 0, 0);
    }
    events.push({
      id: `shower-${s.id}-${dt.getFullYear()}`,
      date: dt,
      dateFormatted: fmtDate(dt),
      categorySk: 'Meteorický roj',
      titleSk: s.name,
      detailSk: `Očakávaná aktivita: ${s.zhr}. Radiant vystupuje vysoko v druhej polovici noci.`,
      focusDesignation: s.focus,
      recommendedFovDeg: 75,
    });
  }

  // 4. Verified solar & lunar eclipses after fromDate
  for (const ec of VERIFIED_UPCOMING_ECLIPSES) {
    const dt = new Date(ec.iso);
    if (dt.getTime() >= fromDate.getTime() - 24 * 3600_000) {
      events.push({
        id: ec.id,
        date: dt,
        dateFormatted: fmtDate(dt),
        categorySk: 'Zatmenie',
        titleSk: ec.titleSk,
        detailSk: ec.detailSk,
        focusDesignation: ec.focusDesignation,
        recommendedFovDeg: ec.fovDeg,
      });
    }
  }

  events.sort((a, b) => a.date.getTime() - b.date.getTime());
  return events.slice(0, 12);
}
