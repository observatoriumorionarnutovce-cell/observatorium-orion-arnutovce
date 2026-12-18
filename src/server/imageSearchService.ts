import {
  MagazineCategoryId,
  MagazineImageAsset,
  MagazineImageSearchStatus,
} from '../types/magazine';

export interface ImageSearchInput {
  title: string;
  intro?: string;
  categoryId?: MagazineCategoryId;
  astronomicalObjects?: string[];
  imageSearchQueries?: string[];
  focusTopic?: string;
  preferredOrganization?: string;
  maxGalleryImages?: number;
}

export interface ImageSearchResult {
  hero: MagazineImageAsset | null;
  gallery: MagazineImageAsset[];
  candidates: MagazineImageAsset[];
  status: MagazineImageSearchStatus;
}

interface RawCandidate extends MagazineImageAsset {
  dedupeKey: string;
  score: number;
  fallbackUrl?: string;
}

const ALLOWED_IMAGE_HOST_SUFFIXES = [
  'images-api.nasa.gov',
  'images-assets.nasa.gov',
  'images.nasa.gov',
  'apod.nasa.gov',
  'science.nasa.gov',
  'commons.wikimedia.org',
  'upload.wikimedia.org',
  'cdn.eso.org',
  'www.eso.org',
  'eso.org',
  'esahubble.org',
  'cdn.esahubble.org',
  'esawebb.org',
  'cdn.esawebb.org',
  'www.esa.int',
  'hubblesite.org',
  'stsci-opo.org',
];

const SLOVAK_TO_ASTRONOMY_EN: Array<[RegExp, string]> = [
  [/hmlovin[aeyuáéí]/gi, 'nebula'],
  [/čiern[aeyuáé]\s+dier[aeyuá]/gi, 'black hole'],
  [/ciern[aeyuáé]\s+dier[aeyuá]/gi, 'black hole'],
  [/exoplan[eé]t[aeyuá]?/gi, 'exoplanet'],
  [/slnečn[aeyuá]\s+sústav[aey]/gi, 'solar system planets'],
  [/slnec\w+\s+sustav\w+/gi, 'solar system planets'],
  [/slnko|slnečn[aey]\s+erupci/gi, 'sun solar flare'],
  [/mesiac|mesačn[eé]\s+kráter/gi, 'moon lunar craters'],
  [/galaxi[aeyu]/gi, 'galaxy'],
  [/mliečn[aeyu]\s+cest[aey]/gi, 'milky way'],
  [/kom[eé]t[aeyu]/gi, 'comet'],
  [/supernov[aeyu]/gi, 'supernova remnant'],
  [/hviezdokop[aeyu]/gi, 'star cluster'],
  [/sveteln[eé]\s+znečistenie/gi, 'light pollution night sky'],
  [/svetelne\s+znecistenie/gi, 'light pollution night sky'],
  [/teleskop|ďalekohľad/gi, 'telescope observatory'],
  [/newtonov\w*\s+teleskop/gi, 'newtonian reflector telescope'],
  [/polárn[aey]\s+žiara|polarna\s+ziara/gi, 'aurora borealis'],
  [/zatmeni[ae]\s+mesiaca/gi, 'lunar eclipse'],
  [/zatmeni[ae]\s+slnka/gi, 'solar eclipse'],
  [/meteorick[ýy]\s+roj/gi, 'meteor shower'],
  [/saturn/gi, 'Saturn rings'],
  [/jupiter/gi, 'Jupiter'],
  [/mars/gi, 'Mars planet'],
  [/venuša|venusa/gi, 'Venus planet'],
  [/orion/gi, 'Orion Nebula M42'],
  [/andromeda/gi, 'Andromeda Galaxy M31'],
  [/krab[aie]?\s+hmlovin|krabia/gi, 'Crab Nebula M1'],
  [/webb|jwst/gi, 'James Webb Space Telescope'],
  [/hubble/gi, 'Hubble Space Telescope'],
];

const REJECT_FILENAME_PATTERN =
  /\b(logo|icon|flag|portrait|headshot|signature|autograph|coat[_ -]of[_ -]arms|stamp|coin|diagram|schematic|flowchart|locator[_ -]map|world[_ -]map|chart[_ -]of|blank[_ -]map|screenshot|book[_ -]cover|page[_ -]\d+)\b/i;

export function isAllowedAstronomicalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().trim();
  if (!host) return false;
  if (
    host === 'localhost' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) ||
    host.includes(':')
  ) {
    return false;
  }
  return ALLOWED_IMAGE_HOST_SUFFIXES.some(
    (allowed) => host === allowed || host.endsWith(`.${allowed}`)
  );
}

export function isSafeAllowedAstronomicalUrl(rawUrl: string): boolean {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    return isAllowedAstronomicalHost(parsed.hostname);
  } catch {
    return false;
  }
}

export function stripHtmlTags(raw: unknown, maxLen = 600): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function normalizeQueryTokens(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2);
}

export function buildAstronomicalImageQueries(input: ImageSearchInput): string[] {
  const queries: string[] = [];
  const seen = new Set<string>();

  const pushQuery = (q: string) => {
    const cleaned = q
      .replace(/["'`<>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 90);
    if (cleaned.length < 2) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    queries.push(cleaned);
  };

  // 1. Explicit Gemini / user-suggested queries first (usually highest specificity)
  if (Array.isArray(input.imageSearchQueries)) {
    for (const q of input.imageSearchQueries) {
      if (typeof q === 'string') pushQuery(q);
    }
  }

  // 2. Explicit astronomical objects combined with astronomy context when short
  if (Array.isArray(input.astronomicalObjects)) {
    for (const obj of input.astronomicalObjects.slice(0, 3)) {
      if (typeof obj !== 'string') continue;
      const trimmed = obj.trim();
      if (!trimmed) continue;
      const enMapped = translateTermsToEnglish(trimmed);
      if (enMapped !== trimmed) pushQuery(enMapped);
      else pushQuery(trimmed);
    }
  }

  // 3. Translate focusTopic / title fragments into English astronomical terms
  const sourceText = `${input.focusTopic || ''} ${input.title || ''}`.trim();
  const translated = translateTermsToEnglish(sourceText);
  if (translated && translated.toLowerCase() !== sourceText.toLowerCase()) {
    pushQuery(translated);
  }

  // 4. Direct English/scientific tokens from title/focusTopic (catalog numbers like M42, NGC 1976, JWST, ELT, Mars)
  const catalogMatches = sourceText.match(
    /\b(?:M\d{1,3}|NGC\s?\d{1,5}|IC\s?\d{1,4}|HD\s?\d+|TRAPPIST-\d+|JWST|Hubble|ALMA|VLT|ELT|Sagittarius\s+A\*?|Mars|Jupiter|Saturn|Venus|Mercury|Uranus|Neptune|Pluto|Orion|Andromeda|Perseids|Voyager|Artemis|Euclid|Chandra)\b/gi
  );
  if (catalogMatches && catalogMatches.length > 0) {
    pushQuery(Array.from(new Set(catalogMatches)).slice(0, 3).join(' '));
  }

  if (queries.length === 0 && input.focusTopic?.trim()) {
    pushQuery(input.focusTopic.trim());
  }
  if (queries.length === 0 && input.title?.trim()) {
    pushQuery(input.title.trim());
  }

  return queries.slice(0, 4);
}

function translateTermsToEnglish(text: string): string {
  const matchedTerms: string[] = [];
  for (const [pattern, replacement] of SLOVAK_TO_ASTRONOMY_EN) {
    if (pattern.test(text)) {
      matchedTerms.push(replacement);
    }
    pattern.lastIndex = 0;
  }
  return Array.from(new Set(matchedTerms)).slice(0, 4).join(' ');
}

export function isAcceptableWikimediaLicense(
  licenseShort: string,
  copyrightedVal?: string
): { acceptable: boolean; normalized: string; attributionRequired: boolean } {
  const raw = (licenseShort || '').trim();
  const lower = raw.toLowerCase();
  if (!raw) {
    return { acceptable: false, normalized: '', attributionRequired: true };
  }
  if (
    /non-free|fair use|all rights reserved|unknown|no permission|copyrighted|nc|nd/i.test(lower) &&
    !/public domain|cc0/i.test(lower)
  ) {
    return { acceptable: false, normalized: raw, attributionRequired: true };
  }
  if (
    copyrightedVal &&
    copyrightedVal.trim().toLowerCase() === 'true' &&
    !/cc|public domain|pd|nasa|eso|esa/i.test(lower)
  ) {
    return { acceptable: false, normalized: raw, attributionRequired: true };
  }

  if (/public domain|^pd\b|pd-|nasa/i.test(lower)) {
    return {
      acceptable: true,
      normalized: raw,
      attributionRequired: true, // Always keep clear scientific source credit
    };
  }
  if (/cc0/i.test(lower)) {
    return {
      acceptable: true,
      normalized: raw,
      attributionRequired: false,
    };
  }
  if (/^cc[\s-]by([\s-]sa)?[\s-]?(\d\.\d)?/i.test(lower)) {
    return {
      acceptable: true,
      normalized: raw,
      attributionRequired: true,
    };
  }
  return { acceptable: false, normalized: raw, attributionRequired: true };
}

function detectInstitutionalSource(text: string, fallback: string): {
  source: string;
  origin: MagazineImageAsset['origin'];
  boost: number;
} {
  const lower = text.toLowerCase();
  if (/\beso\b|european southern observatory|very large telescope|alma observatory/.test(lower)) {
    return { source: 'ESO', origin: 'eso', boost: 22 };
  }
  if (/\b(?:esa\/hubble|esa\/webb|european space agency|\besa\b)\b/.test(lower)) {
    return { source: 'ESA', origin: 'esa', boost: 20 };
  }
  if (/\b(?:nasa|jpl|stsci|gsfc|james webb|jwst|hubble|chandra|sdo)\b/.test(lower)) {
    return { source: 'NASA', origin: 'nasa', boost: 20 };
  }
  return {
    source: fallback,
    origin: fallback === 'NASA' ? 'nasa' : 'wikimedia',
    boost: 6,
  };
}

const GENERIC_QUERY_STOP_TOKENS = new Set([
  'nasa',
  'esa',
  'eso',
  'csa',
  'stsci',
  'jpl',
  'hubble',
  'jwst',
  'james',
  'webb',
  'space',
  'telescope',
  'observatory',
  'astronomy',
  'astronomical',
  'image',
  'photo',
  'picture',
  'vlt',
  'elt',
  'alma',
  'chandra',
]);

function extractSubjectTokens(query: string): string[] {
  const all = normalizeQueryTokens(query);
  const subject = all.filter((t) => !GENERIC_QUERY_STOP_TOKENS.has(t));
  return subject.length > 0 ? subject : all;
}

function computeRelevanceScore(
  candidateText: string,
  queryTokens: string[],
  subjectTokens: string[],
  preferredOrg?: string
): number {
  if (queryTokens.length === 0) return 10;
  const hay = candidateText
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  let subjectMatched = 0;
  for (const tok of subjectTokens) {
    if (hay.includes(tok)) subjectMatched += 1;
  }

  // Strictly require core subject match so generic agency/telescope words never match unrelated objects
  const minSubjectRequired = subjectTokens.length >= 2 ? Math.ceil(subjectTokens.length * 0.5) : 1;
  if (subjectMatched < minSubjectRequired) {
    return 0;
  }

  let matched = 0;
  for (const tok of queryTokens) {
    if (hay.includes(tok)) matched += 1;
  }
  const ratio = matched / queryTokens.length;
  let score = Math.round(ratio * 45) + subjectMatched * 14 + matched * 4;
  if (preferredOrg && hay.includes(preferredOrg.toLowerCase())) {
    score += 8;
  }
  return score;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit & { timeoutMs?: number } = {}
): Promise<Response> {
  const { timeoutMs = 5500, ...init } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

export async function searchNasaImageLibrary(
  query: string,
  queryTokens: string[],
  subjectTokens: string[],
  preferredOrg?: string
): Promise<RawCandidate[]> {
  const endpoint = `https://images-api.nasa.gov/search?q=${encodeURIComponent(query)}&media_type=image&page_size=12`;
  if (!isSafeAllowedAstronomicalUrl(endpoint)) return [];

  try {
    const res = await fetchWithTimeout(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      timeoutMs: 5500,
    });
    if (!res.ok) return [];

    const json = (await res.json()) as {
      collection?: {
        items?: Array<{
          href?: string;
          data?: Array<{
            nasa_id?: string;
            title?: string;
            description?: string;
            center?: string;
            photographer?: string;
            secondary_creator?: string;
            keywords?: string[];
          }>;
          links?: Array<{ href?: string; rel?: string; render?: string }>;
        }>;
      };
    };

    const items = json?.collection?.items;
    if (!Array.isArray(items)) return [];

    const candidates: RawCandidate[] = [];
    for (const item of items) {
      const meta = item?.data?.[0];
      const nasaId = (meta?.nasa_id || '').trim();
      const title = stripHtmlTags(meta?.title || '', 180);
      if (!nasaId || !title) continue;
      if (REJECT_FILENAME_PATTERN.test(title)) continue;

      const previewLink = item.links?.find(
        (l) => l?.render === 'image' && typeof l?.href === 'string' && l.href.startsWith('https://')
      )?.href;
      if (!previewLink || !isSafeAllowedAstronomicalUrl(previewLink)) continue;

      // Prefer medium asset URL rather than tiny ~thumb or ~small if NASA naming pattern matches
      const preferredUrl = previewLink.replace(/~(thumb|small)\.(jpg|jpeg|png)$/i, '~medium.$2');

      const desc = stripHtmlTags(meta?.description || title, 340);
      const author =
        stripHtmlTags(meta?.photographer || meta?.secondary_creator || '', 140) ||
        (meta?.center ? `NASA / ${meta.center}` : 'NASA');

      const relScore = computeRelevanceScore(
        `${title} ${desc} ${(meta?.keywords || []).join(' ')}`,
        queryTokens,
        subjectTokens,
        preferredOrg
      );
      if (relScore < 18) continue;

      const nowIso = new Date().toISOString().slice(0, 10);
      const attribution = `Autor / inštitúcia: ${author} · Zdroj: NASA Image and Video Library (Public Domain)`;

      candidates.push({
        url: isSafeAllowedAstronomicalUrl(preferredUrl) ? preferredUrl : previewLink,
        fallbackUrl: preferredUrl !== previewLink ? previewLink : undefined,
        sourcePageUrl: `https://images.nasa.gov/details/${encodeURIComponent(nasaId)}`,
        title,
        author,
        source: 'NASA Image Library',
        license: 'Public Domain (NASA Media Guidelines)',
        licenseUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
        attributionRequired: true,
        attribution,
        alt: title,
        caption: desc.length > 20 ? desc : title,
        verifiedAt: nowIso,
        origin: 'nasa',
        dedupeKey: `nasa:${nasaId.toLowerCase()}`,
        score: relScore + 18,
      });
    }

    return candidates;
  } catch {
    return [];
  }
}

export async function searchWikimediaCommonsImages(
  query: string,
  queryTokens: string[],
  subjectTokens: string[],
  preferredOrg?: string
): Promise<RawCandidate[]> {
  const params = new URLSearchParams({
    action: 'query',
    format: 'json',
    origin: '*',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '12',
    gsrsearch: `${query} filetype:bitmap`,
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
    iiurlwidth: '1600',
  });
  const endpoint = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  if (!isSafeAllowedAstronomicalUrl(endpoint)) return [];

  try {
    const res = await fetchWithTimeout(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'User-Agent': 'ObservatoriumOrionArnutovce/1.0 (https://observatorium-orion.sk)',
      },
      timeoutMs: 6000,
    });
    if (!res.ok) return [];

    const json = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              descriptionurl?: string;
              width?: number;
              height?: number;
              mime?: string;
              extmetadata?: Record<string, { value?: string }>;
            }>;
          }
        >;
      };
    };

    const pages = json?.query?.pages;
    if (!pages || typeof pages !== 'object') return [];

    const nowIso = new Date().toISOString().slice(0, 10);
    const candidates: RawCandidate[] = [];

    for (const page of Object.values(pages)) {
      const info = page?.imageinfo?.[0];
      if (!info) continue;

      const mime = (info.mime || '').toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) continue;

      const origW = Number(info.width || 0);
      const origH = Number(info.height || 0);
      if (origW < 800 || origH < 450) continue;
      const ratio = origW / Math.max(1, origH);
      if (ratio > 3.6 || ratio < 0.35) continue;

      const rawTitle = (page.title || '').replace(/^File:/i, '').replace(/\.[^.]+$/, '');
      if (!rawTitle || REJECT_FILENAME_PATTERN.test(rawTitle)) continue;

      const candidateUrl =
        origW > 1800 && info.thumburl && isSafeAllowedAstronomicalUrl(info.thumburl)
          ? info.thumburl
          : info.url || '';
      const sourcePageUrl = info.descriptionurl || '';
      if (!isSafeAllowedAstronomicalUrl(candidateUrl) || !isSafeAllowedAstronomicalUrl(sourcePageUrl)) {
        continue;
      }

      const ext = info.extmetadata || {};
      const licenseShort = stripHtmlTags(ext.LicenseShortName?.value || '', 100);
      const licenseUrl = stripHtmlTags(ext.LicenseUrl?.value || '', 260);
      const copyrightedVal = stripHtmlTags(ext.Copyrighted?.value || '', 20);
      const lic = isAcceptableWikimediaLicense(licenseShort, copyrightedVal);
      if (!lic.acceptable) continue;

      const objectTitle = stripHtmlTags(ext.ObjectName?.value || '', 180) || rawTitle.replace(/_/g, ' ');
      const description = stripHtmlTags(ext.ImageDescription?.value || '', 340) || objectTitle;
      const artistRaw = stripHtmlTags(ext.Artist?.value || ext.Credit?.value || '', 180);
      const creditRaw = stripHtmlTags(ext.Credit?.value || '', 180);

      const inst = detectInstitutionalSource(
        `${objectTitle} ${description} ${artistRaw} ${creditRaw}`,
        'Wikimedia Commons'
      );
      const author = artistRaw || inst.source;
      const relScore = computeRelevanceScore(
        `${rawTitle} ${objectTitle} ${description} ${creditRaw}`,
        queryTokens,
        subjectTokens,
        preferredOrg
      );
      if (relScore < 18) continue;

      const attribution = `Autor: ${author} · Zdroj: ${inst.source} (Wikimedia Commons) · Licencia: ${lic.normalized}`;

      candidates.push({
        url: candidateUrl,
        sourcePageUrl,
        title: objectTitle,
        author,
        source: inst.source === 'Wikimedia Commons' ? 'Wikimedia Commons' : `${inst.source} / Wikimedia Commons`,
        license: lic.normalized,
        ...(licenseUrl.startsWith('https://') ? { licenseUrl } : {}),
        attributionRequired: lic.attributionRequired,
        attribution,
        alt: objectTitle,
        caption: description,
        width: origW > 1800 && info.thumburl ? 1600 : origW,
        height:
          origW > 1800 && info.thumburl
            ? Math.round((origH * 1600) / origW)
            : origH,
        verifiedAt: nowIso,
        origin: inst.origin,
        dedupeKey: `wm:${rawTitle.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
        score: relScore + inst.boost,
      });
    }

    return candidates;
  } catch {
    return [];
  }
}

export async function verifyRemoteImageUrl(url: string): Promise<boolean> {
  if (!isSafeAllowedAstronomicalUrl(url)) return false;

  try {
    const headRes = await fetchWithTimeout(url, {
      method: 'HEAD',
      redirect: 'follow',
      timeoutMs: 4500,
    });
    if (headRes.url && !isSafeAllowedAstronomicalUrl(headRes.url)) {
      return false;
    }
    if (headRes.ok) {
      const ct = (headRes.headers.get('content-type') || '').toLowerCase();
      if (ct.startsWith('image/') && !ct.includes('svg')) {
        return true;
      }
    }
  } catch {
    // Fallback to minimal byte range GET in case CDN blocks HEAD
  }

  try {
    const getRes = await fetchWithTimeout(url, {
      method: 'GET',
      headers: { Range: 'bytes=0-31' },
      redirect: 'follow',
      timeoutMs: 4500,
    });
    if (getRes.url && !isSafeAllowedAstronomicalUrl(getRes.url)) {
      return false;
    }
    if (!getRes.ok && getRes.status !== 206) return false;
    const ct = (getRes.headers.get('content-type') || '').toLowerCase();
    return ct.startsWith('image/') && !ct.includes('svg');
  } catch {
    return false;
  }
}

export async function searchAstronomicalImages(
  input: ImageSearchInput
): Promise<ImageSearchResult> {
  const queries = buildAstronomicalImageQueries(input);
  const searchedAt = new Date().toISOString();
  const maxGallery = Math.min(4, Math.max(2, input.maxGalleryImages ?? 4));

  if (queries.length === 0) {
    return {
      hero: null,
      gallery: [],
      candidates: [],
      status: {
        attempted: true,
        queries: [],
        foundCount: 0,
        message: 'Pre článok sa nepodarilo odvodiť relevantný astronomický dopyt na vyhľadanie snímok.',
        searchedAt,
      },
    };
  }

  const allRaw: RawCandidate[] = [];
  const primaryQueries = queries.slice(0, 3);

  await Promise.all(
    primaryQueries.map(async (q) => {
      const tokens = normalizeQueryTokens(q);
      const subjectTokens = extractSubjectTokens(q);
      const [nasaItems, wmItems] = await Promise.all([
        searchNasaImageLibrary(q, tokens, subjectTokens, input.preferredOrganization),
        searchWikimediaCommonsImages(q, tokens, subjectTokens, input.preferredOrganization),
      ]);
      allRaw.push(...nasaItems, ...wmItems);
    })
  );

  // Deduplicate by dedupeKey and normalized URL
  const deduped = new Map<string, RawCandidate>();
  const seenUrls = new Set<string>();
  const sorted = [...allRaw].sort((a, b) => b.score - a.score);

  for (const item of sorted) {
    const urlKey = item.url.split('?')[0].toLowerCase();
    if (deduped.has(item.dedupeKey) || seenUrls.has(urlKey)) continue;
    deduped.set(item.dedupeKey, item);
    seenUrls.add(urlKey);
  }

  const topPool = Array.from(deduped.values()).slice(0, 10);

  // Verify live reachability & content-type of candidates in parallel
  const verifiedChecks = await Promise.all(
    topPool.map(async (cand) => {
      if (await verifyRemoteImageUrl(cand.url)) {
        return { cand, ok: true };
      }
      if (cand.fallbackUrl && (await verifyRemoteImageUrl(cand.fallbackUrl))) {
        return { cand: { ...cand, url: cand.fallbackUrl }, ok: true };
      }
      return { cand, ok: false };
    })
  );

  const verifiedAssets: MagazineImageAsset[] = verifiedChecks
    .filter((entry) => entry.ok)
    .map(({ cand }) => {
      const { dedupeKey: _k, score: _s, fallbackUrl: _f, ...asset } = cand;
      return asset;
    });

  if (verifiedAssets.length === 0) {
    return {
      hero: null,
      gallery: [],
      candidates: [],
      status: {
        attempted: true,
        queries: primaryQueries,
        foundCount: 0,
        message:
          'Nepodarilo sa nájsť dostatočne kvalitné, tématicky relevantné a licenčne overené snímky. Článok zostáva bez automatických obrázkov.',
        searchedAt,
      },
    };
  }

  const hero = verifiedAssets[0];
  const gallery = verifiedAssets.slice(1, 1 + maxGallery);

  return {
    hero,
    gallery,
    candidates: verifiedAssets.slice(0, 8),
    status: {
      attempted: true,
      queries: primaryQueries,
      foundCount: verifiedAssets.length,
      message: `Overené astronomické snímky nájdené: 1 titulný + ${gallery.length} doplnkových obrázkov (${hero.source}).`,
      searchedAt,
    },
  };
}
