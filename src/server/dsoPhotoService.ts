import crypto from 'crypto';
import {
  DsoCandidatePreview,
  DsoLibraryRecord,
  DsoLibraryReport,
  DsoLibrarySettings,
  DsoLibraryStats,
  DsoPostUploadVerificationResult,
  DsoReportEntry,
  DsoSyncProgress,
} from '../types/dsoLibrary';
import { computeDsoPhotoCalibration } from '../utils/planetariumTextures';
import {
  DSO_PHOTOS_BUCKET,
  DsoPhotoRepository,
  DsoReadinessStatus,
  SupabaseDsoPhotoRepository,
} from './dsoRepository';
import { isAllowedAstronomicalHost, stripHtmlTags } from './imageSearchService';
import { RepositoryError } from './magazineRepository';

const MAX_DSO_IMAGE_BYTES = 15_728_640; // 15 MB
const MIN_DSO_IMAGE_WIDTH = 320;
const MIN_DSO_IMAGE_HEIGHT = 240;

let cachedBuildSeedDsoLibraryRecords:
  | ((options?: { includeExtended?: boolean }) => DsoLibraryRecord[])
  | null = null;

async function loadSeedDsoLibraryRecords(options?: {
  includeExtended?: boolean;
}): Promise<DsoLibraryRecord[]> {
  if (!cachedBuildSeedDsoLibraryRecords) {
    const mod = await import('../data/dsoTop150Catalog');
    cachedBuildSeedDsoLibraryRecords = mod.buildSeedDsoLibraryRecords;
  }
  return cachedBuildSeedDsoLibraryRecords(options);
}

const FORBIDDEN_SUBJECT_RE =
  /\b(moon|lunar|sun\s*spot|solar\s*flare|diagram|schematic|locator\s*map|star\s*chart|constellation\s*chart|artist['’]?s?\s*(?:impression|concept|illustration)|illustration|infographic|poster|spectrum|spectrogram|graph|plot|flowchart|logo|icon|map\s*of|blank\s*map|footprint)\b/i;

export interface ParsedImageBinaryMeta {
  format: 'jpeg' | 'png' | 'webp';
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  width: number;
  height: number;
  fileSizeBytes: number;
  sha256: string;
}

export function isAllowedDsoDownloadUrl(rawUrl: string): boolean {
  if (typeof rawUrl !== 'string') return false;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (host === 'thumb.wikimedia.org' || host.endsWith('.supabase.co')) return true;
    return isAllowedAstronomicalHost(host);
  } catch {
    return false;
  }
}

/**
 * Inspects real image binary headers (JPEG SOF, PNG IHDR, WebP VP8/VP8L/VP8X)
 * without trusting HTTP headers or file extensions.
 */
export function parseImageBinaryMetadata(buffer: Buffer): {
  format: 'jpeg' | 'png' | 'webp';
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  width: number;
  height: number;
  fileSizeBytes: number;
  sha256: string;
} | null {
  if (!Buffer.isBuffer(buffer) || buffer.length < 24) return null;
  if (buffer.length > MAX_DSO_IMAGE_BYTES) return null;

  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');

  // 1. PNG: 89 50 4E 47 0D 0A 1A 0A + IHDR
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a &&
    buffer.toString('ascii', 12, 16) === 'IHDR'
  ) {
    const width = buffer.readUInt32BE(16);
    const height = buffer.readUInt32BE(20);
    if (width > 0 && height > 0) {
      return {
        format: 'png',
        mimeType: 'image/png',
        width,
        height,
        fileSizeBytes: buffer.length,
        sha256,
      };
    }
    return null;
  }

  // 2. WEBP: RIFF....WEBP
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP' &&
    buffer.length >= 30
  ) {
    const chunk = buffer.toString('ascii', 12, 16);
    if (chunk === 'VP8X' && buffer.length >= 30) {
      const width = 1 + (buffer[24] | (buffer[25] << 8) | (buffer[26] << 16));
      const height = 1 + (buffer[27] | (buffer[28] << 8) | (buffer[29] << 16));
      return {
        format: 'webp',
        mimeType: 'image/webp',
        width,
        height,
        fileSizeBytes: buffer.length,
        sha256,
      };
    }
    if (chunk === 'VP8L' && buffer.length >= 25) {
      const bits = buffer.readUInt32LE(21);
      const width = (bits & 0x3fff) + 1;
      const height = ((bits >> 14) & 0x3fff) + 1;
      return {
        format: 'webp',
        mimeType: 'image/webp',
        width,
        height,
        fileSizeBytes: buffer.length,
        sha256,
      };
    }
    if (chunk === 'VP8 ' && buffer.length >= 30) {
      const width = buffer.readUInt16LE(26) & 0x3fff;
      const height = buffer.readUInt16LE(28) & 0x3fff;
      return {
        format: 'webp',
        mimeType: 'image/webp',
        width,
        height,
        fileSizeBytes: buffer.length,
        sha256,
      };
    }
  }

  // 3. JPEG: FF D8 ... SOF0..SOF15 (excluding C4 DHT, C8 JPG, CC DAC)
  if (buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 4 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      while (offset < buffer.length && buffer[offset] === 0xff) {
        offset += 1;
      }
      if (offset >= buffer.length) break;
      const marker = buffer[offset];
      offset += 1;

      if (marker === 0xd8 || marker === 0xd9 || marker === 0x00 || (marker >= 0xd0 && marker <= 0xd7)) {
        continue;
      }
      if (offset + 2 > buffer.length) break;
      const segLength = buffer.readUInt16BE(offset);
      if (segLength < 2 || offset + segLength > buffer.length) break;

      const isSof =
        marker >= 0xc0 &&
        marker <= 0xcf &&
        marker !== 0xc4 &&
        marker !== 0xc8 &&
        marker !== 0xcc;

      if (isSof && segLength >= 7) {
        const height = buffer.readUInt16BE(offset + 3);
        const width = buffer.readUInt16BE(offset + 5);
        if (width > 0 && height > 0) {
          return {
            format: 'jpeg',
            mimeType: 'image/jpeg',
            width,
            height,
            fileSizeBytes: buffer.length,
            sha256,
          };
        }
        return null;
      }
      offset += segLength;
    }
  }

  return null;
}

function extractCatalogIds(text: string): string[] {
  const upper = text.toUpperCase();
  const out = new Set<string>();

  // Match "MESSIER 24", "Messier62", "M31", "NGC 224", "IC 434", etc.
  const messierWordMatches = upper.match(/\bMESSIER\s*0*(\d{1,3})\b/g) || [];
  for (const m of messierWordMatches) {
    const num = m.replace(/\D+/g, '').replace(/^0+/, '');
    if (num) out.add(`M${num}`);
  }

  // Handle "NGC 2237 / 2244" slash-separated companion designations
  const slashCatalogMatches = upper.match(/\b(M|NGC|IC|MELOTTE|MEL|CR|COLLINDER|CALDWELL|C)\s*0*(\d{1,5})\s*\/\s*0*(\d{1,5})\b/g) || [];
  for (const s of slashCatalogMatches) {
    const parsed = s.match(/^(M|NGC|IC|MELOTTE|MEL|CR|COLLINDER|CALDWELL|C)\s*0*(\d{1,5})\s*\/\s*0*(\d{1,5})$/);
    if (parsed) {
      out.add(`${parsed[1]}${parsed[2]}`);
      out.add(`${parsed[1]}${parsed[3]}`);
    }
  }

  const matches = upper.match(/\b(?:M|NGC|IC|MELOTTE|MEL|CR|COLLINDER|CALDWELL|C)\s*0*\d{1,5}\b/g) || [];
  for (const m of matches) {
    out.add(
      m
        .replace(/\s+/g, '')
        .replace(/^(M|NGC|IC|MELOTTE|MEL|CR|COLLINDER|CALDWELL|C)0*(\d+)$/, '$1$2')
    );
  }
  return Array.from(out);
}

/**
 * Verifies that a candidate photograph genuinely depicts the target DSO rather than
 * the Moon, a schematic diagram, or another nearby catalog object (e.g. M32 instead of M31).
 */
export function evaluateDsoCandidateMatch(
  record: Pick<DsoLibraryRecord, 'id' | 'name' | 'nameEn' | 'catalogDesignations'>,
  title: string,
  description: string,
  width?: number,
  height?: number
): { accepted: boolean; score: number; reason: string } {
  const combined = `${title} ${description}`.trim();
  if (!combined) {
    return { accepted: false, score: 0, reason: 'Chýba popis a názov objektu v zdrojových metadatách.' };
  }

  if (FORBIDDEN_SUBJECT_RE.test(combined)) {
    return {
      accepted: false,
      score: 0,
      reason: 'Odmietnuté: zdroj obsahuje nepovolený typ obsahu (diagram, mapa, ilustrácia, Mesiac alebo graf).',
    };
  }

  if (width !== undefined && height !== undefined) {
    if (width < MIN_DSO_IMAGE_WIDTH || height < MIN_DSO_IMAGE_HEIGHT) {
      return {
        accepted: false,
        score: 0,
        reason: `Príliš nízke rozlíšenie (${width}×${height} px). Minimum je ${MIN_DSO_IMAGE_WIDTH}×${MIN_DSO_IMAGE_HEIGHT} px.`,
      };
    }
  }

  const targetTokens = extractCatalogIds(
    `${record.id.replace(/-/g, ' ')} ${record.catalogDesignations.join(' ')} ${record.nameEn}`
  );
  const candidateTokens = extractCatalogIds(combined);
  const hasExactCatalogHit = targetTokens.some((tok) => candidateTokens.includes(tok));

  const englishKeywords = record.nameEn
    .replace(/\([^)]*\)/g, ' ')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !['cluster', 'nebula', 'galaxy', 'open', 'globular', 'great'].includes(w));

  const lowerCombined = combined.toLowerCase();
  const hasNameHit = englishKeywords.some((kw) => lowerCombined.includes(kw));

  if (!hasExactCatalogHit && !hasNameHit) {
    return {
      accepted: false,
      score: 0,
      reason: 'Katalógové označenie ani anglický názov cieľového DSO sa v zdroji nepotvrdil.',
    };
  }

  // Prevent catalog confusion (e.g., M1 vs M13 or M31 vs M32) when candidate mentions other primary catalog codes and NOT target
  if (!hasExactCatalogHit && targetTokens.length > 0 && candidateTokens.length > 0) {
    return {
      accepted: false,
      score: 0,
      reason: `Konflikt katalógového čísla (kandidát obsahuje ${candidateTokens.join(', ')}, cieľ je ${targetTokens.join(', ')}).`,
    };
  }

  let score = 40;
  if (hasExactCatalogHit) score += 35;
  if (hasNameHit) score += 15;
  if (/\b(hubble|jwst|webb|eso|vlt|vista|nasa|chandra)\b/i.test(combined)) score += 12;
  if (width && width >= 1000) score += 10;

  return {
    accepted: true,
    score,
    reason: hasExactCatalogHit
      ? `Potvrdené katalógové označenie (${targetTokens.join(', ')})`
      : `Potvrdený astronomický názov (${englishKeywords.join(', ')})`,
  };
}

export function isAllowedDsoLicense(license: string | undefined | null): {
  acceptable: boolean;
  normalized: string;
  reason?: string;
} {
  const raw = (license || '').trim();
  if (!raw) {
    return {
      acceptable: false,
      normalized: '',
      reason: 'Chýba licencia fotografie DSO.',
    };
  }
  const lower = raw.toLowerCase();

  if (
    /non-free|fair use|all rights reserved|unknown|no permission|copyrighted|\bnc\b|non-commercial|noncommercial|\bnd\b|no derivatives|restricted/i.test(
      lower
    ) &&
    !/public domain|cc0|nasa/i.test(lower)
  ) {
    return {
      acceptable: false,
      normalized: raw,
      reason: `Nepovolená alebo reštriktívna licencia "${raw}". Vyžaduje sa otvorená licencia (Public Domain, CC0, CC BY, CC BY-SA, NASA/ESA/ESO).`,
    };
  }

  if (/public domain|\bpd\b|pd-|cc0|cc[\s-]by|nasa|esa|eso|stsci/i.test(lower)) {
    return {
      acceptable: true,
      normalized: raw,
    };
  }

  return {
    acceptable: false,
    normalized: raw,
    reason: `Neoverená licencia "${raw}". Povolené sú iba Public Domain, CC0, CC BY, CC BY-SA alebo otvorené archívy NASA/ESA/ESO.`,
  };
}

function extractUrlFilenameHint(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const segments = u.pathname.split('/').filter(Boolean);
    const lastSeg = segments[segments.length - 1] || '';
    const decoded = decodeURIComponent(lastSeg).replace(/^\d+px-/, '');
    return decoded.replace(/[_-]+/g, ' ').trim();
  } catch {
    return rawUrl;
  }
}

export function verifyDsoPreUploadIdentity(
  record: Pick<DsoLibraryRecord, 'id' | 'name' | 'nameEn' | 'catalogDesignations'>,
  options: {
    url: string;
    sourcePageUrl?: string;
    title?: string;
    description?: string;
    width: number;
    height: number;
    isCuratedPrimary?: boolean;
  }
): { accepted: boolean; reason: string } {
  if (options.width < MIN_DSO_IMAGE_WIDTH || options.height < MIN_DSO_IMAGE_HEIGHT) {
    return {
      accepted: false,
      reason: `Príliš nízke rozlíšenie (${options.width}×${options.height} px, min. ${MIN_DSO_IMAGE_WIDTH}×${MIN_DSO_IMAGE_HEIGHT}).`,
    };
  }

  const urlHint = extractUrlFilenameHint(options.url);
  if (FORBIDDEN_SUBJECT_RE.test(urlHint) || FORBIDDEN_SUBJECT_RE.test(options.title || '')) {
    return {
      accepted: false,
      reason: 'Odmietnuté: súbor alebo názov obsahuje nepovolený typ obsahu (diagram, mapa, ilustrácia, Mesiac alebo graf).',
    };
  }

  if (!options.isCuratedPrimary) {
    const match = evaluateDsoCandidateMatch(
      record,
      options.title || urlHint,
      options.description || options.sourcePageUrl || record.catalogDesignations.join(' '),
      options.width,
      options.height
    );
    return { accepted: match.accepted, reason: match.reason };
  }

  // Curated primary URL: verify URL/page does not explicitly refer to a conflicting different catalog object
  const targetTokens = extractCatalogIds(
    `${record.id.replace(/-/g, ' ')} ${record.catalogDesignations.join(' ')} ${record.nameEn}`
  );
  const urlTokens = extractCatalogIds(`${urlHint} ${options.sourcePageUrl || ''}`);
  if (
    urlTokens.length > 0 &&
    targetTokens.length > 0 &&
    !targetTokens.some((tok) => urlTokens.includes(tok))
  ) {
    // Allow when English common name matches URL filename (e.g. Veil_Nebula for NGC 6992, Pleiades for M45)
    const englishKeywords = record.nameEn
      .replace(/\([^)]*\)/g, ' ')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4 && !['cluster', 'nebula', 'galaxy', 'open', 'globular', 'great'].includes(w));
    const urlLower = urlHint.toLowerCase();
    const hasNameInUrl = englishKeywords.some((kw) => urlLower.includes(kw));
    if (!hasNameInUrl) {
      return {
        accepted: false,
        reason: `Konflikt identity v URL (${urlTokens.join(', ')} namiesto ${targetTokens.join(', ')}).`,
      };
    }
  }

  return {
    accepted: true,
    reason: `Overená identita objektu (${record.catalogDesignations[0] || record.id})`,
  };
}

export async function downloadAndInspectDsoImage(rawUrl: string): Promise<{
  buffer: Buffer;
  meta: NonNullable<ReturnType<typeof parseImageBinaryMetadata>>;
  finalUrl: string;
}> {
  if (!isAllowedDsoDownloadUrl(rawUrl)) {
    throw new RepositoryError(
      'Zdrojová URL obrázka nepatrí medzi povolené dôveryhodné astronomické archívy (HTTPS).',
      400,
      'DISALLOWED_IMAGE_HOST'
    );
  }

  let currentUrl = rawUrl.trim();
  for (let hop = 0; hop < 4; hop += 1) {
    const res = await fetch(currentUrl, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        'User-Agent': 'ObservatoriumOrion/2.0 (https://observatorium-orion.sk)',
        Accept: 'image/jpeg,image/png,image/webp,image/*;q=0.8',
      },
      signal: AbortSignal.timeout(15_000),
    });

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) {
        throw new RepositoryError(`Chýba cieľ presmerovania z ${currentUrl}`, 502, 'IMAGE_DOWNLOAD_ERROR');
      }
      const nextUrl = new URL(location, currentUrl).toString();
      if (!isAllowedDsoDownloadUrl(nextUrl)) {
        throw new RepositoryError(
          'Presmerovanie obrázka smerovalo mimo povolených dôveryhodných domén.',
          400,
          'DISALLOWED_REDIRECT_HOST'
        );
      }
      currentUrl = nextUrl;
      continue;
    }

    if (!res.ok) {
      throw new RepositoryError(
        `Sťahovanie obrázka zlyhalo (HTTP ${res.status}).`,
        502,
        'IMAGE_DOWNLOAD_ERROR'
      );
    }

    const declaredLength = Number(res.headers.get('content-length') || '0');
    if (declaredLength > MAX_DSO_IMAGE_BYTES) {
      throw new RepositoryError(
        'Súbor presahuje maximálnu povolenú veľkosť 15 MB.',
        400,
        'IMAGE_TOO_LARGE'
      );
    }

    const arrayBuf = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    if (buffer.length > MAX_DSO_IMAGE_BYTES) {
      throw new RepositoryError(
        'Stiahnutý obrázok presahuje maximálnu veľkosť 15 MB.',
        400,
        'IMAGE_TOO_LARGE'
      );
    }

    const meta = parseImageBinaryMetadata(buffer);
    if (!meta) {
      throw new RepositoryError(
        'Stiahnuté dáta nie sú platný obrázok formátu JPEG, PNG alebo WebP.',
        400,
        'INVALID_IMAGE_BINARY'
      );
    }

    if (meta.width < MIN_DSO_IMAGE_WIDTH || meta.height < MIN_DSO_IMAGE_HEIGHT) {
      throw new RepositoryError(
        `Obrázok má nedostatočné rozlíšenie (${meta.width}×${meta.height} px, min. ${MIN_DSO_IMAGE_WIDTH}×${MIN_DSO_IMAGE_HEIGHT}).`,
        400,
        'IMAGE_TOO_SMALL'
      );
    }

    return { buffer, meta, finalUrl: currentUrl };
  }

  throw new RepositoryError('Príliš veľa presmerovaní pri sťahovaní obrázka.', 502, 'IMAGE_DOWNLOAD_ERROR');
}

function buildDsoSearchQueries(record: DsoLibraryRecord): string[] {
  const raw: string[] = [];
  const primaryDesig = record.catalogDesignations[0] || record.id.toUpperCase();
  const cleanEn = record.nameEn.replace(/\([^)]*\)/g, '').trim();

  if (primaryDesig) raw.push(primaryDesig);
  if (cleanEn && cleanEn.toLowerCase() !== primaryDesig.toLowerCase()) {
    raw.push(`${cleanEn} ${primaryDesig}`.trim());
  }
  if (record.catalogDesignations[1]) {
    raw.push(record.catalogDesignations[1]);
  }
  return Array.from(new Set(raw)).slice(0, 3);
}

async function queryNasaImagesForDso(
  record: DsoLibraryRecord,
  query: string
): Promise<DsoCandidatePreview[]> {
  try {
    const endpoint = new URL('https://images-api.nasa.gov/search');
    endpoint.searchParams.set('q', query);
    endpoint.searchParams.set('media_type', 'image');
    endpoint.searchParams.set('page_size', '8');

    const res = await fetch(endpoint.toString(), {
      headers: { 'User-Agent': 'ObservatoriumOrion/2.0' },
      signal: AbortSignal.timeout(7000),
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
            photographer?: string;
            center?: string;
          }>;
          links?: Array<{ href?: string; rel?: string }>;
        }>;
      };
    };

    const out: DsoCandidatePreview[] = [];
    for (const item of json.collection?.items || []) {
      const meta = item.data?.[0];
      if (!meta?.nasa_id) continue;
      const previewLink = item.links?.find((l) => l.rel === 'preview')?.href;
      if (!previewLink || !previewLink.startsWith('https://')) continue;
      const candidateUrl = previewLink.replace('~thumb.', '~medium.');
      if (!isAllowedDsoDownloadUrl(candidateUrl)) continue;

      const title = stripHtmlTags(meta.title, 180);
      const desc = stripHtmlTags(meta.description, 400);
      const check = evaluateDsoCandidateMatch(record, title, desc);
      if (!check.accepted) continue;

      out.push({
        url: candidateUrl,
        sourcePageUrl: `https://images.nasa.gov/details/${encodeURIComponent(meta.nasa_id)}`,
        title: title || record.nameEn,
        author: stripHtmlTags(meta.photographer || meta.center || 'NASA', 120) || 'NASA',
        source: 'NASA Image Archive',
        license: 'Public Domain (NASA)',
        licenseUrl: 'https://www.nasa.gov/nasa-brand-center/images-and-media/',
        score: check.score + 8,
        matchReason: check.reason,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function queryWikimediaForDso(
  record: DsoLibraryRecord,
  query: string
): Promise<DsoCandidatePreview[]> {
  try {
    const endpoint = new URL('https://commons.wikimedia.org/w/api.php');
    endpoint.searchParams.set('action', 'query');
    endpoint.searchParams.set('generator', 'search');
    endpoint.searchParams.set('gsrsearch', `filetype:bitmap ${query}`);
    endpoint.searchParams.set('gsrnamespace', '6');
    endpoint.searchParams.set('gsrlimit', '10');
    endpoint.searchParams.set('prop', 'imageinfo');
    endpoint.searchParams.set('iiprop', 'url|size|mime|extmetadata');
    endpoint.searchParams.set('iiurlwidth', '1280');
    endpoint.searchParams.set('format', 'json');
    endpoint.searchParams.set('origin', '*');

    const res = await fetch(endpoint.toString(), {
      headers: { 'User-Agent': 'ObservatoriumOrion/2.0 (astronomical research)' },
      signal: AbortSignal.timeout(7000),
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
              extmetadata?: {
                Artist?: { value?: string };
                Credit?: { value?: string };
                LicenseShortName?: { value?: string };
                LicenseUrl?: { value?: string };
                ImageDescription?: { value?: string };
                ObjectName?: { value?: string };
              };
            }>;
          }
        >;
      };
    };

    const out: DsoCandidatePreview[] = [];
    for (const page of Object.values(json.query?.pages || {})) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      if (info.mime && !['image/jpeg', 'image/png', 'image/webp'].includes(info.mime)) continue;

      const candidateUrl =
        info.thumburl && info.thumburl.startsWith('https://')
          ? info.thumburl
          : info.url && info.url.startsWith('https://')
            ? info.url
            : '';
      if (!candidateUrl || !isAllowedDsoDownloadUrl(candidateUrl)) continue;

      const title = stripHtmlTags(info.extmetadata?.ObjectName?.value || page.title || '', 180).replace(/^File:/i, '');
      const desc = stripHtmlTags(info.extmetadata?.ImageDescription?.value || '', 400);
      const check = evaluateDsoCandidateMatch(record, title, desc, info.width, info.height);
      if (!check.accepted) continue;

      const credit = stripHtmlTags(
        info.extmetadata?.Credit?.value || info.extmetadata?.Artist?.value || 'Wikimedia Commons',
        120
      );
      const license = stripHtmlTags(info.extmetadata?.LicenseShortName?.value || '', 60);
      const licCheck = isAllowedDsoLicense(license);
      if (!licCheck.acceptable) {
        continue;
      }

      const lowerText = `${title} ${desc} ${credit}`.toLowerCase();
      const sourceLabel = lowerText.includes('eso')
        ? 'ESO / Wikimedia'
        : lowerText.includes('hubble') || lowerText.includes('esahubble')
          ? 'ESA/Hubble / Wikimedia'
          : lowerText.includes('webb') || lowerText.includes('jwst')
            ? 'ESA/Webb / Wikimedia'
            : lowerText.includes('nasa')
              ? 'NASA / Wikimedia'
              : 'Wikimedia Commons';

      out.push({
        url: candidateUrl,
        sourcePageUrl: info.descriptionurl || '',
        title: title || record.nameEn,
        author: credit || 'Astrofotografický archív',
        source: sourceLabel,
        license: license || 'CC BY 4.0',
        licenseUrl: info.extmetadata?.LicenseUrl?.value,
        width: info.width,
        height: info.height,
        score: check.score + (sourceLabel.includes('Wikimedia Commons') ? 0 : 8),
        matchReason: check.reason,
      });
    }
    return out;
  } catch {
    return [];
  }
}

export function computeDsoLibraryStats(records: DsoLibraryRecord[]): DsoLibraryStats {
  let top150Count = 0;
  let approved = 0;
  let available = 0;
  let storedInSupabase = 0;
  let missing = 0;
  let invalid = 0;
  let pending = 0;
  let published = 0;

  for (const r of records) {
    if (r.isTop150) top150Count += 1;
    if (r.verificationStatus === 'approved') approved += 1;
    if (r.availabilityStatus === 'available') available += 1;
    if (r.sha256 && r.storagePath) storedInSupabase += 1;
    if (r.verificationStatus === 'missing' || r.availabilityStatus === 'missing') missing += 1;
    else if (r.verificationStatus === 'invalid' || r.availabilityStatus === 'error' || r.verificationStatus === 'rejected') {
      invalid += 1;
    } else if (r.verificationStatus === 'pending') {
      pending += 1;
    }
    if (r.isPublished && r.verificationStatus === 'approved') published += 1;
  }

  return {
    total: records.length,
    top150Count,
    approved,
    available,
    storedInSupabase,
    missing,
    invalid,
    pending,
    published,
  };
}

export class DsoLibraryService {
  private readonly repoFactory: () => DsoPhotoRepository;
  private progressState: DsoSyncProgress = {
    running: false,
    total: 0,
    processed: 0,
    succeeded: 0,
    missing: 0,
    invalid: 0,
  };

  constructor(repoOverride?: DsoPhotoRepository) {
    this.repoFactory = () => repoOverride ?? new SupabaseDsoPhotoRepository();
  }

  private getRepo(): DsoPhotoRepository {
    return this.repoFactory();
  }

  getSyncProgress(): DsoSyncProgress {
    return { ...this.progressState };
  }

  async ensureDefaultOffIfLegacy(): Promise<void> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) return;
    try {
      const settings = await repo.getSettings();
      if (settings.publicLibraryEnabled && !settings.lastSyncSummary?.visibilityManagedByAdmin) {
        await repo.updateSettings({
          publicLibraryEnabled: false,
          stageLabel: 'Pripravuje sa etapa 1 (TOP 150 DSO)',
          lastSyncSummary: {
            ...(settings.lastSyncSummary || {}),
            visibilityManagedByAdmin: true,
          },
        });
      }
    } catch {
      // Ignore during startup if DB is unavailable or unmigrated
    }
  }

  async getPublicPhotos(): Promise<{
    publicLibraryEnabled: boolean;
    source: 'supabase' | 'disabled';
    photos: DsoLibraryRecord[];
  }> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      return { publicLibraryEnabled: false, source: 'disabled', photos: [] };
    }
    try {
      const settings = await repo.getSettings();
      if (settings.publicLibraryEnabled && !settings.lastSyncSummary?.visibilityManagedByAdmin) {
        await this.ensureDefaultOffIfLegacy();
        return { publicLibraryEnabled: false, source: 'disabled', photos: [] };
      }
      if (!settings.publicLibraryEnabled) {
        return { publicLibraryEnabled: false, source: 'disabled', photos: [] };
      }
      const photos = await repo.listPublicPublished();
      return {
        publicLibraryEnabled: true,
        source: 'supabase',
        photos,
      };
    } catch {
      return { publicLibraryEnabled: false, source: 'disabled', photos: [] };
    }
  }

  async getAdminOverview(includeExtended = false): Promise<{
    readiness: DsoReadinessStatus;
    settings: DsoLibrarySettings;
    stats: DsoLibraryStats;
    progress: DsoSyncProgress;
    records: DsoLibraryRecord[];
  }> {
    const repo = this.getRepo();
    const readiness = await repo.checkReadiness();
    const seed = await loadSeedDsoLibraryRecords({ includeExtended });

    if (!readiness.configured || !readiness.tableReady) {
      return {
        readiness,
        settings: {
          id: 'global',
          publicLibraryEnabled: false,
          stageLabel: 'Pripravuje sa etapa 1 (TOP 150 DSO)',
        },
        stats: computeDsoLibraryStats(seed),
        progress: this.getSyncProgress(),
        records: seed,
      };
    }

    await this.ensureDefaultOffIfLegacy();
    const [settings, dbRecords] = await Promise.all([repo.getSettings(), repo.listAllWithSignedUrls()]);
    const dbById = new Map(dbRecords.map((r) => [r.id, r]));
    const merged = seed.map((s) => dbById.get(s.id) || s);
    for (const dbItem of dbRecords) {
      if (!merged.some((m) => m.id === dbItem.id)) {
        merged.push(dbItem);
      }
    }
    merged.sort((a, b) => a.rankOrder - b.rankOrder);

    return {
      readiness,
      settings,
      stats: computeDsoLibraryStats(merged),
      progress: this.getSyncProgress(),
      records: merged,
    };
  }

  async syncCatalogSeed(includeExtended = false): Promise<{
    inserted: number;
    skipped: number;
    total: number;
  }> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }
    const seed = await loadSeedDsoLibraryRecords({ includeExtended });
    const res = await repo.bulkInsertMissing(seed);
    return { ...res, total: seed.length };
  }

  async searchCandidatesForDso(id: string): Promise<{
    record: DsoLibraryRecord;
    candidates: DsoCandidatePreview[];
  }> {
    const overview = await this.getAdminOverview(true);
    const record = overview.records.find((r) => r.id === id);
    if (!record) {
      throw new RepositoryError(`Objekt DSO "${id}" sa v katalógu nenašiel.`, 404, 'NOT_FOUND');
    }

    const candidates: DsoCandidatePreview[] = [];
    const seenUrls = new Set<string>();

    if (record.originalUrl && isAllowedDsoDownloadUrl(record.originalUrl)) {
      seenUrls.add(record.originalUrl);
      candidates.push({
        url: record.originalUrl,
        sourcePageUrl: record.sourcePageUrl || '',
        title: `${record.nameEn} (${record.catalogDesignations[0] || record.id})`,
        author: record.author || 'Astrofotografický archív',
        source: record.source || 'Encyklopédia Orion',
        license: record.license || 'CC BY 4.0',
        width: record.width,
        height: record.height,
        score: 95,
        matchReason: 'Primárny kurátorský záznam z Encyklopédie Orion',
      });
    }

    const queries = buildDsoSearchQueries(record);
    const batches = await Promise.all(
      queries.slice(0, 2).flatMap((q) => [
        queryWikimediaForDso(record, q),
        queryNasaImagesForDso(record, q),
      ])
    );

    for (const batch of batches) {
      for (const c of batch) {
        if (!seenUrls.has(c.url)) {
          seenUrls.add(c.url);
          candidates.push(c);
        }
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    return { record, candidates: candidates.slice(0, 12) };
  }

  async applyCandidateToDso(
    id: string,
    input: {
      url: string;
      source?: string;
      author?: string;
      license?: string;
      licenseUrl?: string;
      sourcePageUrl?: string;
      publishImmediately?: boolean;
    }
  ): Promise<DsoLibraryRecord> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    const overview = await this.getAdminOverview(true);
    const existing = overview.records.find((r) => r.id === id);
    if (!existing) {
      throw new RepositoryError(`Objekt DSO "${id}" sa v katalógu nenašiel.`, 404, 'NOT_FOUND');
    }

    const url = typeof input.url === 'string' ? input.url.trim() : '';
    if (!url || !isAllowedDsoDownloadUrl(url)) {
      throw new RepositoryError(
        'Zadaná URL fotografie musí používať HTTPS a dôveryhodný astronomický archív.',
        400,
        'DISALLOWED_IMAGE_HOST'
      );
    }

    const effectiveLicense = input.license?.trim() || existing.license || '';
    const licCheck = isAllowedDsoLicense(effectiveLicense);
    if (!licCheck.acceptable) {
      throw new RepositoryError(
        licCheck.reason || 'Nepovolená licencia fotografie DSO.',
        400,
        'UNSUPPORTED_IMAGE_LICENSE'
      );
    }

    const { buffer, meta, finalUrl } = await downloadAndInspectDsoImage(url);
    const identityCheck = verifyDsoPreUploadIdentity(existing, {
      url: finalUrl,
      sourcePageUrl: input.sourcePageUrl?.trim() || existing.sourcePageUrl,
      title: `${existing.nameEn} ${extractUrlFilenameHint(finalUrl)}`,
      description: existing.catalogDesignations.join(' '),
      width: meta.width,
      height: meta.height,
      isCuratedPrimary: true,
    });
    if (!identityCheck.accepted) {
      throw new RepositoryError(identityCheck.reason, 400, 'DSO_IDENTITY_MISMATCH');
    }

    const allDbRecords = await repo.listAll();
    const duplicateOwner = allDbRecords.find(
      (r) => r.id !== existing.id && r.sha256 && r.sha256 === meta.sha256
    );
    if (duplicateOwner) {
      throw new RepositoryError(
        `Duplicitná fotografia: zhodný odtlačok SHA-256 už patrí objektu "${duplicateOwner.name}" (${duplicateOwner.id}).`,
        409,
        'DUPLICATE_IMAGE_SHA256'
      );
    }

    const ext = meta.format === 'jpeg' ? 'jpg' : meta.format;
    const storagePath = `top150/${existing.id}.${ext}`;

    // Skip redundant upload if identical bytes are already stored for this exact DSO object
    let publicUrl = existing.publicUrl;
    const alreadyStoredSameHash =
      existing.sha256 === meta.sha256 &&
      existing.storagePath === storagePath &&
      Boolean(existing.sha256) &&
      (await repo.checkStorageObjectExists(storagePath));

    if (!alreadyStoredSameHash) {
      const uploadRes = await repo.uploadPhotoToStorage(storagePath, buffer, meta.mimeType);
      publicUrl = uploadRes.publicUrl;
    }

    const wcsCalibration = {
      ...computeDsoPhotoCalibration(
        existing.raDeg,
        existing.decDeg,
        existing.angularSizeArcmin,
        existing.orientationDeg,
        meta.width
      ),
      skySpanArcmin: existing.angularSizeArcmin,
      source: 'verified-pixel-calibration',
    };

    const updated: DsoLibraryRecord = {
      ...existing,
      storageBucket: DSO_PHOTOS_BUCKET,
      storagePath,
      publicUrl,
      width: meta.width,
      height: meta.height,
      format: meta.format,
      fileSizeBytes: meta.fileSizeBytes,
      sha256: meta.sha256,
      source: input.source?.trim() || existing.source || 'Overený archív',
      author: input.author?.trim() || existing.author || 'Astrofotografický archív',
      license: licCheck.normalized,
      licenseUrl: input.licenseUrl?.trim() || existing.licenseUrl,
      originalUrl: finalUrl,
      sourcePageUrl: input.sourcePageUrl?.trim() || existing.sourcePageUrl,
      fetchedAt: new Date().toISOString(),
      wcsCalibration,
      verificationStatus: 'approved',
      availabilityStatus: 'available',
      isPublished: Boolean(input.publishImmediately),
      failureReason: undefined,
    };

    return repo.upsertRecord(updated);
  }

  async reverifyDsoRecord(id: string): Promise<DsoLibraryRecord> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    const existing = await repo.getById(id);
    const seed = (await loadSeedDsoLibraryRecords({ includeExtended: true })).find((r) => r.id === id);
    const target = existing || seed;
    if (!target) {
      throw new RepositoryError(`Objekt DSO "${id}" neexistuje.`, 404, 'NOT_FOUND');
    }

    const inspectUrl = target.publicUrl || target.originalUrl;
    if (!inspectUrl) {
      return repo.upsertRecord({
        ...target,
        verificationStatus: 'missing',
        availabilityStatus: 'missing',
        isPublished: false,
        failureReason: 'Pre objekt zatiaľ nie je nastavená žiadna zdrojová URL.',
      });
    }

    try {
      const { meta } = await downloadAndInspectDsoImage(inspectUrl);
      const storageExists = target.sha256
        ? await repo.checkStorageObjectExists(target.storagePath)
        : false;

      const updated: DsoLibraryRecord = {
        ...target,
        width: meta.width,
        height: meta.height,
        format: meta.format,
        fileSizeBytes: meta.fileSizeBytes,
        sha256: meta.sha256,
        wcsCalibration: {
          ...computeDsoPhotoCalibration(
            target.raDeg,
            target.decDeg,
            target.angularSizeArcmin,
            target.orientationDeg,
            meta.width
          ),
          skySpanArcmin: target.angularSizeArcmin,
          source: 'reverified-pixel-calibration',
        },
        verificationStatus: storageExists || !target.sha256 ? 'approved' : 'pending',
        availabilityStatus: 'available',
        failureReason: undefined,
      };
      return repo.upsertRecord(updated);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Overenie súboru zlyhalo.';
      return repo.upsertRecord({
        ...target,
        verificationStatus: 'invalid',
        availabilityStatus: 'error',
        isPublished: false,
        failureReason: msg.slice(0, 300),
      });
    }
  }

  async updateDsoMetadata(
    id: string,
    patch: Partial<{
      raDeg: number;
      decDeg: number;
      angularSizeArcmin: number;
      minorSizeArcmin: number;
      orientationDeg: number;
      source: string;
      author: string;
      license: string;
      sourcePageUrl: string;
      verificationStatus: DsoLibraryRecord['verificationStatus'];
      isPublished: boolean;
    }>
  ): Promise<DsoLibraryRecord> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    const overview = await this.getAdminOverview(true);
    const current = overview.records.find((r) => r.id === id);
    if (!current) {
      throw new RepositoryError(`Objekt DSO "${id}" neexistuje.`, 404, 'NOT_FOUND');
    }

    const raDeg =
      typeof patch.raDeg === 'number' && Number.isFinite(patch.raDeg)
        ? Math.max(0, Math.min(360, patch.raDeg))
        : current.raDeg;
    const decDeg =
      typeof patch.decDeg === 'number' && Number.isFinite(patch.decDeg)
        ? Math.max(-90, Math.min(90, patch.decDeg))
        : current.decDeg;
    const angularSizeArcmin =
      typeof patch.angularSizeArcmin === 'number' && Number.isFinite(patch.angularSizeArcmin)
        ? Math.max(0.5, Math.min(400, patch.angularSizeArcmin))
        : current.angularSizeArcmin;
    const minorSizeArcmin =
      typeof patch.minorSizeArcmin === 'number' && Number.isFinite(patch.minorSizeArcmin)
        ? Math.max(0.5, Math.min(400, patch.minorSizeArcmin))
        : current.minorSizeArcmin;
    const orientationDeg =
      typeof patch.orientationDeg === 'number' && Number.isFinite(patch.orientationDeg)
        ? ((patch.orientationDeg % 360) + 360) % 360
        : current.orientationDeg;

    const pixelWidth = current.width && current.width >= 256 ? current.width : 1024;
    const wcsCalibration = {
      ...computeDsoPhotoCalibration(raDeg, decDeg, angularSizeArcmin, orientationDeg, pixelWidth),
      skySpanArcmin: angularSizeArcmin,
      source: 'admin-calibrated',
    };

    const nextVerification = patch.verificationStatus ?? current.verificationStatus;
    const canPublish =
      typeof patch.isPublished === 'boolean' ? patch.isPublished : current.isPublished;

    const updated: DsoLibraryRecord = {
      ...current,
      raDeg,
      decDeg,
      angularSizeArcmin,
      minorSizeArcmin,
      orientationDeg,
      wcsCalibration,
      source: typeof patch.source === 'string' ? patch.source.trim().slice(0, 120) : current.source,
      author: typeof patch.author === 'string' ? patch.author.trim().slice(0, 160) : current.author,
      license: typeof patch.license === 'string' ? patch.license.trim().slice(0, 100) : current.license,
      sourcePageUrl:
        typeof patch.sourcePageUrl === 'string'
          ? patch.sourcePageUrl.trim().slice(0, 400)
          : current.sourcePageUrl,
      verificationStatus: nextVerification,
      isPublished: Boolean(canPublish && nextVerification === 'approved' && current.sha256 && current.storagePath),
    };

    return repo.upsertRecord(updated);
  }

  async setPublicLibraryEnabled(enabled: boolean): Promise<DsoLibrarySettings> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    if (enabled) {
      const records = await repo.listAll();
      const readyCount = records.filter(
        (r) => r.verificationStatus === 'approved' && r.availabilityStatus === 'available' && Boolean(r.sha256 && r.storagePath)
      ).length;
      if (readyCount === 0) {
        throw new RepositoryError(
          'Pred verejnou aktiváciou musí byť aspoň 1 fotografia DSO overená a uložená v Supabase Storage.',
          400,
          'NO_VERIFIED_PHOTOS'
        );
      }

      // Mark approved Storage photos as published atomically when activating stage 1
      for (const r of records) {
        if (
          r.verificationStatus === 'approved' &&
          r.availabilityStatus === 'available' &&
          r.sha256 && r.storagePath &&
          !r.isPublished
        ) {
          await repo.upsertRecord({ ...r, isPublished: true });
        }
      }
    }

    const current = await repo.getSettings();
    return repo.updateSettings({
      publicLibraryEnabled: enabled,
      stageLabel: enabled
        ? 'Aktívna etapa 1 (overená DSO knižnica v Supabase CDN)'
        : 'Pripravuje sa etapa 1 (TOP 150 DSO)',
      lastSyncSummary: {
        ...(current.lastSyncSummary || {}),
        visibilityManagedByAdmin: true,
      },
    });
  }

  /**
   * Prepares TOP 150 DSO photographs in safe batches:
   * 1. Seeds missing DB entries (never overwrites curated records).
   * 2. Downloads, verifies binary image headers (JPEG/PNG/WebP), computes SHA-256 & pixel calibration.
   * 3. Searches alternative NASA/Wikimedia candidates if original URL fails or is missing.
   * 4. Uploads to Supabase Storage (`dso-photos`), keeps `isPublished = false` until staged activation.
   */
  async prepareTop150Library(options?: {
    onlyUnresolved?: boolean;
    limit?: number;
  }): Promise<{
    settings: DsoLibrarySettings;
    stats: DsoLibraryStats;
    progress: DsoSyncProgress;
  }> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    if (this.progressState.running) {
      throw new RepositoryError(
        'Príprava TOP 150 knižnice práve prebieha. Počkajte prosím na dokončenie aktuálnej dávky.',
        409,
        'SYNC_IN_PROGRESS'
      );
    }

    await this.syncCatalogSeed(false);
    const [allDbRecords, existingStorageFiles, currentSettings] = await Promise.all([
      repo.listAll(),
      repo.listStorageObjects ? repo.listStorageObjects('top150') : Promise.resolve(null),
      repo.getSettings(),
    ]);
    const allRecords = allDbRecords.filter((r) => r.isTop150);
    const targets = options?.onlyUnresolved
      ? allRecords.filter(
          (r) =>
            r.verificationStatus !== 'approved' ||
            !r.sha256 ||
            r.availabilityStatus !== 'available' ||
            (existingStorageFiles ? !existingStorageFiles.has(r.storagePath) : false)
        )
      : allRecords;

    const batchLimit = Math.max(1, Math.min(150, options?.limit ?? 25));
    const queue = targets.slice(0, batchLimit);

    this.progressState = {
      running: true,
      total: queue.length,
      processed: 0,
      succeeded: 0,
      duplicatesSkipped: 0,
      missing: 0,
      invalid: 0,
      startedAt: new Date().toISOString(),
      message: `Overujem a nahrávam ${queue.length} TOP DSO objektov do Supabase Storage…`,
    };

    const seenHashes = new Map<string, string>();
    for (const r of allDbRecords) {
      if (r.sha256 && !seenHashes.has(r.sha256)) seenHashes.set(r.sha256, r.id);
    }

    try {
      for (const item of queue) {
        this.progressState.currentObjectId = item.id;
        let done = false;
        let lastFailureReason = '';

        // Preserve already verified & stored record without duplicate upload
        const isAlreadyStoredInBucket =
          item.verificationStatus === 'approved' &&
          item.availabilityStatus === 'available' &&
          Boolean(item.sha256) &&
          Boolean(item.sha256) &&
          Boolean(item.width && item.width >= MIN_DSO_IMAGE_WIDTH) &&
          Boolean(item.height && item.height >= MIN_DSO_IMAGE_HEIGHT) &&
          isAllowedDsoLicense(item.license).acceptable &&
          (existingStorageFiles
            ? existingStorageFiles.has(item.storagePath)
            : await repo.checkStorageObjectExists(item.storagePath));

        if (isAlreadyStoredInBucket) {
          this.progressState.succeeded += 1;
          this.progressState.duplicatesSkipped = (this.progressState.duplicatesSkipped ?? 0) + 1;
          this.progressState.processed += 1;
          continue;
        }

        // First try primary originalUrl if allowed & licensed
        const primaryLicense = isAllowedDsoLicense(item.license);
        if (item.originalUrl && isAllowedDsoDownloadUrl(item.originalUrl) && primaryLicense.acceptable) {
          try {
            const { buffer, meta, finalUrl } = await downloadAndInspectDsoImage(item.originalUrl);
            const identityCheck = verifyDsoPreUploadIdentity(item, {
              url: finalUrl,
              sourcePageUrl: item.sourcePageUrl,
              title: item.nameEn,
              description: item.catalogDesignations.join(' '),
              width: meta.width,
              height: meta.height,
              isCuratedPrimary: true,
            });
            if (!identityCheck.accepted) {
              throw new RepositoryError(identityCheck.reason, 400, 'DSO_IDENTITY_MISMATCH');
            }

            const duplicateOf = seenHashes.get(meta.sha256);
            if (duplicateOf && duplicateOf !== item.id) {
              throw new RepositoryError(
                `Duplicitná fotografia SHA-256 (zhoda s ${duplicateOf}).`,
                409,
                'DUPLICATE_IMAGE_SHA256'
              );
            }

            const ext = meta.format === 'jpeg' ? 'jpg' : meta.format;
            const storagePath = `top150/${item.id}.${ext}`;
            let publicUrl = item.publicUrl;
            const existsSameHash =
              item.sha256 === meta.sha256 &&
              item.storagePath === storagePath &&
              Boolean(item.sha256) &&
              (existingStorageFiles
                ? existingStorageFiles.has(storagePath)
                : await repo.checkStorageObjectExists(storagePath));

            if (existsSameHash) {
              this.progressState.duplicatesSkipped = (this.progressState.duplicatesSkipped ?? 0) + 1;
            } else {
              const uploadRes = await repo.uploadPhotoToStorage(storagePath, buffer, meta.mimeType);
              publicUrl = uploadRes.publicUrl;
              existingStorageFiles?.add(storagePath);
            }

            seenHashes.set(meta.sha256, item.id);
            await repo.upsertRecord({
              ...item,
              storageBucket: DSO_PHOTOS_BUCKET,
              storagePath,
              publicUrl,
              width: meta.width,
              height: meta.height,
              format: meta.format,
              fileSizeBytes: meta.fileSizeBytes,
              sha256: meta.sha256,
              originalUrl: finalUrl,
              fetchedAt: new Date().toISOString(),
              wcsCalibration: {
                ...computeDsoPhotoCalibration(
                  item.raDeg,
                  item.decDeg,
                  item.angularSizeArcmin,
                  item.orientationDeg,
                  meta.width
                ),
                skySpanArcmin: item.angularSizeArcmin,
                source: 'verified-pixel-calibration',
              },
              verificationStatus: 'approved',
              availabilityStatus: 'available',
              // Keep public map off until explicit staged activation
              isPublished: Boolean(item.isPublished && currentSettings.publicLibraryEnabled),
              failureReason: undefined,
            });
            this.progressState.succeeded += 1;
            done = true;
          } catch (err) {
            lastFailureReason = err instanceof Error ? err.message : 'Primárne overenie zlyhalo.';
          }
        } else if (!primaryLicense.acceptable) {
          lastFailureReason = primaryLicense.reason || 'Nepovolená licencia zdroja.';
        }

        if (!done) {
          const { candidates } = await this.searchCandidatesForDso(item.id);
          let uploadedFromSearch = false;
          for (const candidate of candidates.slice(0, 4)) {
            if (!isAllowedDsoDownloadUrl(candidate.url)) continue;
            const candLic = isAllowedDsoLicense(candidate.license);
            if (!candLic.acceptable) continue;

            try {
              const { buffer, meta, finalUrl } = await downloadAndInspectDsoImage(candidate.url);
              const identityCheck = verifyDsoPreUploadIdentity(item, {
                url: finalUrl,
                sourcePageUrl: candidate.sourcePageUrl,
                title: candidate.title,
                description: `${candidate.matchReason} ${item.catalogDesignations.join(' ')}`,
                width: meta.width,
                height: meta.height,
                isCuratedPrimary: false,
              });
              if (!identityCheck.accepted) {
                lastFailureReason = identityCheck.reason;
                continue;
              }

              const duplicateOf = seenHashes.get(meta.sha256);
              if (duplicateOf && duplicateOf !== item.id) {
                lastFailureReason = `Duplicitná fotografia SHA-256 (zhoda s ${duplicateOf}).`;
                continue;
              }

              const ext = meta.format === 'jpeg' ? 'jpg' : meta.format;
              const storagePath = `top150/${item.id}.${ext}`;
              let publicUrl = item.publicUrl;
              const existsSameHash =
                item.sha256 === meta.sha256 &&
                item.storagePath === storagePath &&
                Boolean(item.sha256) &&
                (existingStorageFiles
                  ? existingStorageFiles.has(storagePath)
                  : await repo.checkStorageObjectExists(storagePath));

              if (existsSameHash) {
                this.progressState.duplicatesSkipped = (this.progressState.duplicatesSkipped ?? 0) + 1;
              } else {
                const uploadRes = await repo.uploadPhotoToStorage(storagePath, buffer, meta.mimeType);
                publicUrl = uploadRes.publicUrl;
                existingStorageFiles?.add(storagePath);
              }

              seenHashes.set(meta.sha256, item.id);
              await repo.upsertRecord({
                ...item,
                storageBucket: DSO_PHOTOS_BUCKET,
                storagePath,
                publicUrl,
                width: meta.width,
                height: meta.height,
                format: meta.format,
                fileSizeBytes: meta.fileSizeBytes,
                sha256: meta.sha256,
                source: candidate.source,
                author: candidate.author,
                license: candLic.normalized,
                licenseUrl: candidate.licenseUrl,
                originalUrl: finalUrl,
                sourcePageUrl: candidate.sourcePageUrl,
                fetchedAt: new Date().toISOString(),
                wcsCalibration: {
                  ...computeDsoPhotoCalibration(
                    item.raDeg,
                    item.decDeg,
                    item.angularSizeArcmin,
                    item.orientationDeg,
                    meta.width
                  ),
                  skySpanArcmin: item.angularSizeArcmin,
                  source: 'verified-pixel-calibration',
                },
                verificationStatus: 'approved',
                availabilityStatus: 'available',
                isPublished: Boolean(item.isPublished && currentSettings.publicLibraryEnabled),
                failureReason: undefined,
              });
              this.progressState.succeeded += 1;
              uploadedFromSearch = true;
              break;
            } catch (err) {
              lastFailureReason = err instanceof Error ? err.message : lastFailureReason;
            }
          }

          if (!uploadedFromSearch) {
            const isInvalidFailure =
              lastFailureReason.includes('licenc') ||
              lastFailureReason.includes('rozlíšenie') ||
              lastFailureReason.includes('Duplicitná') ||
              lastFailureReason.includes('Konflikt') ||
              lastFailureReason.includes('nepovolený typ obsahu');

            await repo.upsertRecord({
              ...item,
              verificationStatus: isInvalidFailure ? 'invalid' : 'missing',
              availabilityStatus: isInvalidFailure ? 'error' : 'missing',
              isPublished: false,
              failureReason:
                lastFailureReason.slice(0, 280) ||
                'Nepodarilo sa získať alebo overiť žiadnu fotografiu z povolených zdrojov.',
            });
            if (isInvalidFailure) this.progressState.invalid += 1;
            else this.progressState.missing += 1;
          }
        }

        this.progressState.processed += 1;
      }

      const finalRecords = await repo.listAll();
      const stats = computeDsoLibraryStats(finalRecords);
      const settings = await repo.updateSettings({
        lastSyncAt: new Date().toISOString(),
        lastSyncSummary: {
          total: stats.total,
          approved: stats.approved,
          uploaded: stats.storedInSupabase,
          missing: stats.missing,
          invalid: stats.invalid,
          duplicatesSkipped: this.progressState.duplicatesSkipped ?? 0,
          mode: 'top150-batch',
        },
      });

      this.progressState.running = false;
      this.progressState.finishedAt = new Date().toISOString();
      this.progressState.currentObjectId = undefined;
      this.progressState.message = `Dávka dokončená: ${this.progressState.succeeded} overených (preskočených duplicít: ${this.progressState.duplicatesSkipped ?? 0}), ${this.progressState.missing} chýbajúcich, ${this.progressState.invalid} chybných.`;

      return { settings, stats, progress: this.getSyncProgress() };
    } catch (err) {
      this.progressState.running = false;
      this.progressState.finishedAt = new Date().toISOString();
      this.progressState.message = err instanceof Error ? err.message : 'Synchronizácia DSO knižnice zlyhala.';
      throw err;
    }
  }

  private buildReport(
    records: DsoLibraryRecord[],
    readiness: DsoReadinessStatus,
    settings: DsoLibrarySettings,
    storageObjects?: Set<string> | null,
    cdnResults?: Map<string, boolean>
  ): DsoLibraryReport {
    const hashCounts = new Map<string, number>();
    for (const r of records) {
      if (r.sha256) {
        hashCounts.set(r.sha256, (hashCounts.get(r.sha256) || 0) + 1);
      }
    }
    let duplicateHashes = 0;
    for (const count of hashCounts.values()) {
      if (count > 1) duplicateHashes += count - 1;
    }

    const uploaded: DsoReportEntry[] = [];
    const missing: DsoReportEntry[] = [];
    const invalid: DsoReportEntry[] = [];
    const pending: DsoReportEntry[] = [];
    let verifiedStorageFiles = 0;

    for (const r of records) {
      const hasStorageCheck = Boolean(storageObjects);
      const storageExists = hasStorageCheck
        ? Boolean(r.storagePath && storageObjects?.has(r.storagePath))
        : undefined;
      if (storageExists) verifiedStorageFiles += 1;

      const entry: DsoReportEntry = {
        id: r.id,
        encyclopediaId: r.encyclopediaId,
        rankOrder: r.rankOrder,
        name: r.name,
        nameEn: r.nameEn,
        catalogDesignations: r.catalogDesignations,
        category: r.category,
        verificationStatus: r.verificationStatus,
        availabilityStatus: r.availabilityStatus,
        isPublished: r.isPublished,
        storagePath: r.storagePath,
        publicUrl: r.publicUrl,
        ...(storageExists !== undefined ? { storageExists } : {}),
        ...(cdnResults && cdnResults.has(r.id) ? { cdnReachable: cdnResults.get(r.id) } : {}),
        width: r.width,
        height: r.height,
        format: r.format,
        fileSizeBytes: r.fileSizeBytes,
        sha256: r.sha256,
        source: r.source,
        author: r.author,
        license: r.license,
        failureReason: r.failureReason,
      };

      const isInvalid =
        r.verificationStatus === 'invalid' ||
        r.verificationStatus === 'rejected' ||
        r.availabilityStatus === 'error' ||
        (r.sha256 && hasStorageCheck && storageExists === false);
      const isMissing =
        r.verificationStatus === 'missing' ||
        r.availabilityStatus === 'missing';
      const isUploaded =
        !isInvalid &&
        !isMissing &&
        r.verificationStatus === 'approved' &&
        r.availabilityStatus === 'available' &&
        Boolean(r.sha256 && r.storagePath) &&
        (!hasStorageCheck || storageExists === true);

      if (isUploaded) {
        uploaded.push(entry);
      } else if (isInvalid) {
        invalid.push(entry);
      } else if (isMissing) {
        missing.push(entry);
      } else {
        pending.push(entry);
      }
    }

    return {
      generatedAt: new Date().toISOString(),
      readiness,
      publicLibraryEnabled: settings.publicLibraryEnabled,
      summary: {
        ...computeDsoLibraryStats(records),
        verifiedStorageFiles,
        duplicateHashes,
      },
      uploaded,
      missing,
      invalid,
      pending,
    };
  }

  async getIngestionReport(options?: {
    includeExtended?: boolean;
    verifyStorage?: boolean;
  }): Promise<DsoLibraryReport> {
    const overview = await this.getAdminOverview(Boolean(options?.includeExtended));
    const repo = this.getRepo();
    let storageObjects: Set<string> | null = null;
    if (options?.verifyStorage !== false && overview.readiness.available && repo.listStorageObjects) {
      storageObjects = await repo.listStorageObjects('top150');
    }
    return this.buildReport(overview.records, overview.readiness, overview.settings, storageObjects);
  }

  /**
   * Post-upload verification of every DB record and Storage object:
   * - Confirms each uploaded record exists in Storage bucket `dso-photos`
   * - Confirms DB metadata completeness (sha256, dimensions >= 320x240, valid open license)
   * - Detects cross-object duplicate SHA-256 hashes
   * - Optionally downloads & validates CDN binary integrity and SHA-256 parity
   */
  async verifyUploadedLibrary(options?: {
    checkCdnHttp?: boolean;
    scope?: 'top150' | 'all';
  }): Promise<DsoPostUploadVerificationResult> {
    const repo = this.getRepo();
    if (!repo.isConfigured()) {
      throw new RepositoryError(
        'Databáza Supabase nie je na serveri nakonfigurovaná.',
        503,
        'DB_UNCONFIGURED'
      );
    }

    const readiness = await repo.checkReadiness();
    if (!readiness.available) {
      throw new RepositoryError(readiness.message, 503, 'DB_UNCONFIGURED');
    }

    const [allDbRecords, settings, storageObjects] = await Promise.all([
      repo.listAllWithSignedUrls(),
      repo.getSettings(),
      repo.listStorageObjects ? repo.listStorageObjects('top150') : Promise.resolve(null),
    ]);

    const scopeRecords =
      options?.scope === 'all' ? allDbRecords : allDbRecords.filter((r) => r.isTop150);

    const seenHashes = new Map<string, string>();
    const cdnResults = new Map<string, boolean>();
    let checkedCount = 0;
    let verifiedCount = 0;
    let missingCount = 0;
    let invalidCount = 0;
    let duplicateHashesFound = 0;

    for (const rec of scopeRecords) {
      checkedCount += 1;

      if (!rec.sha256 || !rec.storagePath) {
        if (rec.verificationStatus === 'missing' || rec.availabilityStatus === 'missing') {
          missingCount += 1;
        }
        continue;
      }

      const existsInStorage = storageObjects
        ? storageObjects.has(rec.storagePath)
        : await repo.checkStorageObjectExists(rec.storagePath);

      if (!existsInStorage) {
        invalidCount += 1;
        cdnResults.set(rec.id, false);
        await repo.upsertRecord({
          ...rec,
          verificationStatus: 'invalid',
          availabilityStatus: 'error',
          isPublished: false,
          failureReason: `Súbor "${rec.storagePath}" chýba v Supabase Storage buckete ${DSO_PHOTOS_BUCKET}.`,
        });
        continue;
      }

      const licCheck = isAllowedDsoLicense(rec.license);
      if (!licCheck.acceptable) {
        invalidCount += 1;
        cdnResults.set(rec.id, false);
        await repo.upsertRecord({
          ...rec,
          verificationStatus: 'invalid',
          availabilityStatus: 'error',
          isPublished: false,
          failureReason: licCheck.reason || 'Nepovolená licencia fotografie.',
        });
        continue;
      }

      if (!rec.sha256 || !rec.width || !rec.height || rec.width < MIN_DSO_IMAGE_WIDTH || rec.height < MIN_DSO_IMAGE_HEIGHT) {
        invalidCount += 1;
        cdnResults.set(rec.id, false);
        await repo.upsertRecord({
          ...rec,
          verificationStatus: 'invalid',
          availabilityStatus: 'error',
          isPublished: false,
          failureReason: 'Chýbajúce alebo nedostatočné metadáta súboru (rozlíšenie alebo SHA-256).',
        });
        continue;
      }

      const existingOwner = seenHashes.get(rec.sha256);
      if (existingOwner && existingOwner !== rec.id) {
        duplicateHashesFound += 1;
        invalidCount += 1;
        cdnResults.set(rec.id, false);
        await repo.upsertRecord({
          ...rec,
          verificationStatus: 'invalid',
          availabilityStatus: 'error',
          isPublished: false,
          failureReason: `Duplicitný SHA-256 súbor (zhoda s objektom ${existingOwner}).`,
        });
        continue;
      }
      seenHashes.set(rec.sha256, rec.id);

      if (options?.checkCdnHttp !== false) {
        try {
          const { meta } = await downloadAndInspectDsoImage(rec.publicUrl);
          if (meta.sha256 !== rec.sha256) {
            invalidCount += 1;
            cdnResults.set(rec.id, false);
            await repo.upsertRecord({
              ...rec,
              verificationStatus: 'invalid',
              availabilityStatus: 'error',
              isPublished: false,
              failureReason: 'Kontrolný súčet SHA-256 súboru v CDN sa nezhoduje so záznamom v databáze.',
            });
            continue;
          }
          cdnResults.set(rec.id, true);
        } catch (err) {
          invalidCount += 1;
          cdnResults.set(rec.id, false);
          await repo.upsertRecord({
            ...rec,
            verificationStatus: 'invalid',
            availabilityStatus: 'error',
            isPublished: false,
            failureReason:
              err instanceof Error ? err.message.slice(0, 260) : 'Verejná CDN URL nie je dostupná.',
          });
          continue;
        }
      }

      if (rec.verificationStatus !== 'approved' || rec.availabilityStatus !== 'available') {
        await repo.upsertRecord({
          ...rec,
          verificationStatus: 'approved',
          availabilityStatus: 'available',
          failureReason: undefined,
        });
      }
      verifiedCount += 1;
    }

    const refreshedRecords = await repo.listAllWithSignedUrls();
    const refreshedScope =
      options?.scope === 'all' ? refreshedRecords : refreshedRecords.filter((r) => r.isTop150);
    const updatedStats = computeDsoLibraryStats(refreshedScope);

    const updatedSettings = await repo.updateSettings({
      lastSyncAt: new Date().toISOString(),
      lastSyncSummary: {
        total: updatedStats.total,
        approved: updatedStats.approved,
        uploaded: updatedStats.storedInSupabase,
        missing: updatedStats.missing,
        invalid: updatedStats.invalid,
        duplicatesRemoved: duplicateHashesFound,
        mode: 'post-upload-verify',
      },
    });

    const report = this.buildReport(
      refreshedScope,
      readiness,
      updatedSettings,
      storageObjects,
      cdnResults
    );

    return {
      checkedAt: new Date().toISOString(),
      checkedCount,
      verifiedCount,
      missingCount: report.missing.length,
      invalidCount: report.invalid.length,
      duplicateHashesFound,
      report,
    };
  }

  /**
   * Read-only pre-flight audit of TOP 150 curated DSO sources without requiring Supabase secrets.
   */
  async dryRunAuditTop150(options?: {
    limit?: number;
    inspectNetwork?: boolean;
  }): Promise<{
    totalCatalog: number;
    checked: number;
    ready: number;
    missingOrUnverified: number;
    invalid: number;
    duplicates: number;
    items: Array<{
      id: string;
      rankOrder: number;
      name: string;
      status: 'ready' | 'missing' | 'invalid';
      originalUrl: string;
      license: string;
      width?: number;
      height?: number;
      format?: string;
      sha256?: string;
      reason?: string;
    }>;
  }> {
    const seed = await loadSeedDsoLibraryRecords({ includeExtended: false });
    const limit = Math.max(1, Math.min(150, options?.limit ?? 150));
    const subset = seed.slice(0, limit);
    const seenHashes = new Map<string, string>();
    const results: Array<{
      id: string;
      rankOrder: number;
      name: string;
      status: 'ready' | 'missing' | 'invalid';
      originalUrl: string;
      license: string;
      width?: number;
      height?: number;
      format?: string;
      sha256?: string;
      reason?: string;
    }> = [];

    for (const item of subset) {
      if (!item.originalUrl) {
        results.push({
          id: item.id,
          rankOrder: item.rankOrder,
          name: item.name,
          status: 'missing',
          originalUrl: '',
          license: item.license,
          reason: 'Chýba zdrojová URL.',
        });
        continue;
      }
      if (!isAllowedDsoDownloadUrl(item.originalUrl)) {
        results.push({
          id: item.id,
          rankOrder: item.rankOrder,
          name: item.name,
          status: 'invalid',
          originalUrl: item.originalUrl,
          license: item.license,
          reason: 'Doména zdrojovej URL nie je v povolenom archíve.',
        });
        continue;
      }
      const lic = isAllowedDsoLicense(item.license);
      if (!lic.acceptable) {
        results.push({
          id: item.id,
          rankOrder: item.rankOrder,
          name: item.name,
          status: 'invalid',
          originalUrl: item.originalUrl,
          license: item.license,
          reason: lic.reason,
        });
        continue;
      }

      if (!options?.inspectNetwork) {
        const idCheck = verifyDsoPreUploadIdentity(item, {
          url: item.originalUrl,
          sourcePageUrl: item.sourcePageUrl,
          title: item.nameEn,
          description: item.catalogDesignations.join(' '),
          width: MIN_DSO_IMAGE_WIDTH,
          height: MIN_DSO_IMAGE_HEIGHT,
          isCuratedPrimary: true,
        });
        results.push({
          id: item.id,
          rankOrder: item.rankOrder,
          name: item.name,
          status: idCheck.accepted ? 'ready' : 'invalid',
          originalUrl: item.originalUrl,
          license: lic.normalized,
          reason: idCheck.accepted ? 'Statická kontrola URL, identity a licencie OK' : idCheck.reason,
        });
        continue;
      }

      try {
        const { meta, finalUrl } = await downloadAndInspectDsoImage(item.originalUrl);
        const idCheck = verifyDsoPreUploadIdentity(item, {
          url: finalUrl,
          sourcePageUrl: item.sourcePageUrl,
          title: item.nameEn,
          description: item.catalogDesignations.join(' '),
          width: meta.width,
          height: meta.height,
          isCuratedPrimary: true,
        });
        if (!idCheck.accepted) {
          results.push({
            id: item.id,
            rankOrder: item.rankOrder,
            name: item.name,
            status: 'invalid',
            originalUrl: finalUrl,
            license: lic.normalized,
            width: meta.width,
            height: meta.height,
            format: meta.format,
            sha256: meta.sha256,
            reason: idCheck.reason,
          });
          continue;
        }
        const dup = seenHashes.get(meta.sha256);
        if (dup && dup !== item.id) {
          results.push({
            id: item.id,
            rankOrder: item.rankOrder,
            name: item.name,
            status: 'invalid',
            originalUrl: finalUrl,
            license: lic.normalized,
            width: meta.width,
            height: meta.height,
            format: meta.format,
            sha256: meta.sha256,
            reason: `Duplicitný SHA-256 (zhoda s ${dup})`,
          });
          continue;
        }
        seenHashes.set(meta.sha256, item.id);
        results.push({
          id: item.id,
          rankOrder: item.rankOrder,
          name: item.name,
          status: 'ready',
          originalUrl: finalUrl,
          license: lic.normalized,
          width: meta.width,
          height: meta.height,
          format: meta.format,
          sha256: meta.sha256,
        });
      } catch (err) {
        results.push({
          id: item.id,
          rankOrder: item.rankOrder,
          name: item.name,
          status: 'missing',
          originalUrl: item.originalUrl,
          license: lic.normalized,
          reason: err instanceof Error ? err.message : 'Sťahovanie zlyhalo.',
        });
      }
    }

    const ready = results.filter((r) => r.status === 'ready').length;
    const invalid = results.filter((r) => r.status === 'invalid').length;
    const missingOrUnverified = results.filter((r) => r.status === 'missing').length;
    const duplicates = results.filter((r) => r.reason?.includes('Duplicitný')).length;

    return {
      totalCatalog: seed.length,
      checked: results.length,
      ready,
      missingOrUnverified,
      invalid,
      duplicates,
      items: results,
    };
  }
}
