import { SupabaseClient } from '@supabase/supabase-js';
import {
  AdminSourceRecord,
  ArticleSection,
  EditorialStatus,
  MagazineArticle,
  MagazineArticleSeo,
  MagazineCategoryId,
  MagazineImageAsset,
  MagazineImageSearchStatus,
  MagazineMultimediaBlock,
  MagazineTag,
  VerificationLevel,
} from '../types/magazine';
import { buildArticleSeoMeta, slugifySk } from '../utils/magazineLogic';

export class RepositoryError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 500, code = 'REPOSITORY_ERROR') {
    super(message);
    this.name = 'RepositoryError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export interface MagazineRepository {
  isConfigured(): boolean;
  checkConnection(): Promise<{ available: boolean; message: string }>;
  listAll(): Promise<MagazineArticle[]>;
  getById(id: string): Promise<MagazineArticle | null>;
  getBySlug(slug: string): Promise<MagazineArticle | null>;
  create(article: MagazineArticle): Promise<MagazineArticle>;
  update(id: string, article: MagazineArticle): Promise<MagazineArticle>;
  delete(id: string): Promise<boolean>;
  seedMissing(seedArticles: MagazineArticle[]): Promise<{ inserted: number; skipped: number }>;
}

const VALID_CATEGORIES = new Set<MagazineCategoryId>([
  'astronomicke-novinky',
  'slnecna-sustava',
  'hviezdy-hmloviny-galaxie',
  'cierne-diery',
  'kozmonautika',
  'teleskopy-technika',
  'aktualne-na-oblohe',
  'vedecke-vyskumy',
  'historia-astronomie',
  'zo-zivota-orionu',
]);

const VALID_STATUSES = new Set<EditorialStatus>([
  'Rozpracované',
  'Čaká na schválenie',
  'Schválené',
  'Publikované',
  'Odmietnuté',
]);

const VALID_VERIFICATION_LEVELS = new Set<VerificationLevel>([
  'Potvrdený objav',
  'Vedecká hypotéza',
  'Predbežný výsledok',
  'Pozorovanie a prax',
]);

export function isSafeMediaOrHttpUrl(rawUrl: string): boolean {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('vbscript:') ||
    lower.startsWith('data:text/html') ||
    lower.startsWith('data:image/svg')
  ) {
    return false;
  }
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return true;
  }
  if (trimmed.startsWith('/') || trimmed.startsWith('./')) {
    return true;
  }
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(trimmed)) {
    return trimmed.length <= 2_500_000;
  }
  return false;
}

export function sanitizePlainText(value: unknown, maxLength = 8000): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim().slice(0, maxLength);
}

/**
 * Enforces core editorial security invariants:
 * - AI-generated articles without explicit admin approval can NEVER be 'Publikované'.
 * - Unapproved articles can NEVER be 'Publikované'.
 */
export function enforceEditorialInvariants(article: MagazineArticle): MagazineArticle {
  const generatedByAi = Boolean(article.generatedByAi);
  const approvedByAdmin = Boolean(article.approvedByAdmin);
  const archived = Boolean(article.archived);

  let status: EditorialStatus = VALID_STATUSES.has(article.status)
    ? article.status
    : 'Čaká na schválenie';

  if (status === 'Publikované' && !approvedByAdmin) {
    status = generatedByAi ? 'Čaká na schválenie' : 'Rozpracované';
  }
  if (generatedByAi && !approvedByAdmin && status === 'Schválené') {
    status = 'Čaká na schválenie';
  }

  return {
    ...article,
    status,
    archived,
    generatedByAi,
    approvedByAdmin,
  };
}

function parseJsonValue<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    try {
      return JSON.parse(trimmed) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

function normalizeSections(rawSections: unknown, rawContent?: unknown, fallbackIntro = ''): ArticleSection[] {
  const parsed = parseJsonValue<unknown>(rawSections, null);
  if (Array.isArray(parsed) && parsed.length > 0) {
    const out: ArticleSection[] = [];
    for (let i = 0; i < parsed.length; i++) {
      const item = parsed[i] as Record<string, unknown> | null;
      if (!item || typeof item !== 'object') continue;
      const heading = sanitizePlainText(item.heading, 240) || `Sekcia ${i + 1}`;
      const paragraphsRaw = Array.isArray(item.paragraphs) ? item.paragraphs : [];
      const paragraphs = paragraphsRaw
        .map((p) => sanitizePlainText(p, 12000))
        .filter(Boolean);
      const sec: ArticleSection = {
        id: sanitizePlainText(item.id, 120) || `sec-${i + 1}`,
        heading,
        paragraphs: paragraphs.length > 0 ? paragraphs : [fallbackIntro || 'Obsah sekcie.'],
      };
      if (typeof item.calloutTitle === 'string' && item.calloutTitle.trim()) {
        sec.calloutTitle = sanitizePlainText(item.calloutTitle, 200);
      }
      if (typeof item.calloutText === 'string' && item.calloutText.trim()) {
        sec.calloutText = sanitizePlainText(item.calloutText, 2000);
      }
      if (item.inlineImage && typeof item.inlineImage === 'object') {
        const img = item.inlineImage as Record<string, unknown>;
        const imgUrl = typeof img.url === 'string' ? img.url.trim() : '';
        if (imgUrl && isSafeMediaOrHttpUrl(imgUrl)) {
          sec.inlineImage = {
            url: imgUrl,
            alt: sanitizePlainText(img.alt, 300),
            caption: sanitizePlainText(img.caption, 400),
          };
        }
      }
      out.push(sec);
    }
    if (out.length > 0) return out;
  }

  if (typeof rawContent === 'string' && rawContent.trim()) {
    const blocks = rawContent.split(/\n{2,}/).map((p) => sanitizePlainText(p, 12000)).filter(Boolean);
    return [
      {
        id: 'sec-1',
        heading: 'Obsah článku',
        paragraphs: blocks.length > 0 ? blocks : [fallbackIntro || rawContent.trim()],
      },
    ];
  }

  return [
    {
      id: 'sec-1',
      heading: 'Obsah článku',
      paragraphs: [fallbackIntro || 'Text článku.'],
    },
  ];
}

const VALID_IMAGE_ORIGINS = new Set<NonNullable<MagazineImageAsset['origin']>>([
  'nasa',
  'wikimedia',
  'eso',
  'esa',
  'manual',
  'upload',
]);

function normalizeImageAsset(raw: unknown): MagazineImageAsset | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const item = raw as Record<string, unknown>;
  const url = typeof item.url === 'string' ? item.url.trim() : '';
  if (!url || !isSafeMediaOrHttpUrl(url)) return undefined;

  const rawSourcePage = typeof item.sourcePageUrl === 'string' ? item.sourcePageUrl.trim() : '';
  const sourcePageUrl =
    rawSourcePage && isSafeMediaOrHttpUrl(rawSourcePage) ? rawSourcePage : '';

  const rawLicenseUrl = typeof item.licenseUrl === 'string' ? item.licenseUrl.trim() : '';
  const licenseUrl =
    rawLicenseUrl && isSafeMediaOrHttpUrl(rawLicenseUrl) ? rawLicenseUrl : undefined;

  const rawOrigin = sanitizePlainText(item.origin, 20) as NonNullable<MagazineImageAsset['origin']>;

  return {
    url,
    sourcePageUrl,
    title: sanitizePlainText(item.title, 260) || 'Astronomická snímka',
    author: sanitizePlainText(item.author, 200) || 'Neznámy autor',
    source: sanitizePlainText(item.source, 160) || 'Overený archív',
    license: sanitizePlainText(item.license, 180) || 'Licencia vyžaduje overenie',
    ...(licenseUrl ? { licenseUrl } : {}),
    attributionRequired: item.attributionRequired !== false,
    attribution:
      sanitizePlainText(item.attribution, 360) ||
      `${sanitizePlainText(item.author, 140) || 'Zdroj'} · ${sanitizePlainText(item.license, 120) || ''}`.trim(),
    alt: sanitizePlainText(item.alt, 300) || sanitizePlainText(item.title, 300) || 'Astronomický objekt',
    caption: sanitizePlainText(item.caption, 500) || sanitizePlainText(item.title, 300) || '',
    ...(typeof item.width === 'number' && item.width > 0 ? { width: Math.round(item.width) } : {}),
    ...(typeof item.height === 'number' && item.height > 0 ? { height: Math.round(item.height) } : {}),
    ...(typeof item.verifiedAt === 'string' && item.verifiedAt.trim()
      ? { verifiedAt: sanitizePlainText(item.verifiedAt, 40) }
      : {}),
    ...(VALID_IMAGE_ORIGINS.has(rawOrigin) ? { origin: rawOrigin } : {}),
  };
}

function normalizeImageGallery(raw: unknown): MagazineImageAsset[] {
  const parsed = parseJsonValue<unknown>(raw, []);
  if (!Array.isArray(parsed)) return [];
  const out: MagazineImageAsset[] = [];
  const seen = new Set<string>();
  for (const entry of parsed) {
    const norm = normalizeImageAsset(entry);
    if (!norm || seen.has(norm.url)) continue;
    seen.add(norm.url);
    out.push(norm);
    if (out.length >= 6) break;
  }
  return out;
}

function normalizeImageSearchStatus(raw: unknown): MagazineImageSearchStatus | undefined {
  const parsed = parseJsonValue<unknown>(raw, null);
  if (!parsed || typeof parsed !== 'object') return undefined;
  const obj = parsed as Record<string, unknown>;
  const queries = Array.isArray(obj.queries)
    ? obj.queries.map((q) => sanitizePlainText(q, 120)).filter(Boolean).slice(0, 6)
    : [];
  return {
    attempted: Boolean(obj.attempted),
    queries,
    foundCount: typeof obj.foundCount === 'number' ? Math.max(0, Math.round(obj.foundCount)) : 0,
    ...(typeof obj.message === 'string' && obj.message.trim()
      ? { message: sanitizePlainText(obj.message, 400) }
      : {}),
    ...(typeof obj.searchedAt === 'string' && obj.searchedAt.trim()
      ? { searchedAt: sanitizePlainText(obj.searchedAt, 64) }
      : {}),
  };
}

/**
 * Safely maps any supported DB row layout (snake_case, camelCase, or legacy excerpt/content/category/date)
 * into a validated MagazineArticle.
 */
export function mapDbRowToArticle(row: Record<string, unknown>): MagazineArticle | null {
  if (!row || typeof row !== 'object') return null;
  const payloadObj =
    row.payload && typeof row.payload === 'object' ? (row.payload as Record<string, unknown>) : {};
  const merged = { ...payloadObj, ...row };

  const id = sanitizePlainText(merged.id, 160);
  const title = sanitizePlainText(merged.title, 300);
  if (!id || !title) return null;

  const slug = sanitizePlainText(merged.slug, 240) || slugifySk(title);
  const rawCategory = sanitizePlainText(
    merged.category_id ?? merged.categoryId ?? merged.category,
    80
  ) as MagazineCategoryId;
  const categoryId: MagazineCategoryId = VALID_CATEGORIES.has(rawCategory)
    ? rawCategory
    : 'astronomicke-novinky';

  const intro = sanitizePlainText(merged.intro ?? merged.excerpt, 4000);
  const rawHeroImage = sanitizePlainText(merged.hero_image ?? merged.heroImage, 2_500_000);
  const heroImage = rawHeroImage && isSafeMediaOrHttpUrl(rawHeroImage) ? rawHeroImage : '';
  const heroAlt = sanitizePlainText(merged.hero_alt ?? merged.heroAlt, 400) || title;
  const heroImageMeta = normalizeImageAsset(merged.hero_image_meta ?? merged.heroImageMeta);
  const galleryImages = normalizeImageGallery(merged.gallery_images ?? merged.galleryImages);
  const imageSearchStatus = normalizeImageSearchStatus(
    merged.image_search_status ?? merged.imageSearchStatus
  );

  const publishedAtRaw = sanitizePlainText(
    merged.published_at ?? merged.publishedAt ?? merged.date,
    40
  );
  const createdAtRaw = sanitizePlainText(merged.created_at ?? merged.createdAt, 64);
  const publishedAt = publishedAtRaw ? publishedAtRaw.slice(0, 10) : new Date().toISOString().slice(0, 10);
  const createdAt = createdAtRaw || `${publishedAt}T08:00:00Z`;

  const rawStatus = sanitizePlainText(merged.status, 60) as EditorialStatus;
  const status: EditorialStatus = VALID_STATUSES.has(rawStatus)
    ? rawStatus
    : 'Čaká na schválenie';

  const rawVerLevel = sanitizePlainText(
    merged.verification_level ?? merged.verificationLevel,
    80
  ) as VerificationLevel;
  const verificationLevel: VerificationLevel = VALID_VERIFICATION_LEVELS.has(rawVerLevel)
    ? rawVerLevel
    : 'Pozorovanie a prax';

  const sections = normalizeSections(merged.sections, merged.content, intro);
  const multimedia = parseJsonValue<MagazineMultimediaBlock[]>(merged.multimedia, []);
  const manualTags = parseJsonValue<MagazineTag[]>(merged.manual_tags ?? merged.manualTags, []);
  const astronomicalObjects = parseJsonValue<string[]>(
    merged.astronomical_objects ?? merged.astronomicalObjects,
    []
  );
  const sourceOrganizations = parseJsonValue<string[]>(
    merged.source_organizations ?? merged.sourceOrganizations,
    ['Observatórium Orion']
  );
  const adminSourcesForReview = parseJsonValue<AdminSourceRecord[]>(
    merged.admin_sources_for_review ?? merged.adminSourcesForReview ?? merged.sources,
    []
  );
  const linkedEventSlugs = parseJsonValue<string[]>(
    merged.linked_event_slugs ?? merged.linkedEventSlugs,
    []
  );
  const rawSeo = parseJsonValue<Partial<MagazineArticleSeo>>(merged.seo, {});
  const defaultSeo = buildArticleSeoMeta({
    title,
    slug,
    intro: intro || title,
    heroImage,
    heroAlt,
    astronomicalObjects,
  });

  const seo: MagazineArticleSeo = {
    seoTitle: sanitizePlainText(rawSeo.seoTitle, 300) || defaultSeo.seoTitle,
    metaDescription: sanitizePlainText(rawSeo.metaDescription, 400) || defaultSeo.metaDescription,
    keywords: Array.isArray(rawSeo.keywords)
      ? rawSeo.keywords.map((k) => sanitizePlainText(k, 80)).filter(Boolean)
      : defaultSeo.keywords,
    canonicalUrl:
      rawSeo.canonicalUrl && isSafeMediaOrHttpUrl(rawSeo.canonicalUrl)
        ? rawSeo.canonicalUrl
        : defaultSeo.canonicalUrl,
    ogImage:
      rawSeo.ogImage && isSafeMediaOrHttpUrl(rawSeo.ogImage)
        ? rawSeo.ogImage
        : defaultSeo.ogImage,
    altText: sanitizePlainText(rawSeo.altText, 300) || defaultSeo.altText,
  };

  const generatedByAi = Boolean(merged.generated_by_ai ?? merged.generatedByAi ?? false);
  const approvedByAdmin = Boolean(merged.approved_by_admin ?? merged.approvedByAdmin ?? false);
  const archived = Boolean(merged.archived ?? false);
  const isFeatured = Boolean(merged.is_featured ?? merged.isFeatured ?? false);

  const rawCardVariant = sanitizePlainText(merged.card_variant ?? merged.cardVariant, 20);
  const cardVariant =
    rawCardVariant === 'large' || rawCardVariant === 'small' || rawCardVariant === 'medium'
      ? rawCardVariant
      : 'medium';

  const article: MagazineArticle = {
    id,
    slug,
    title,
    categoryId,
    heroImage,
    heroAlt,
    ...(heroImageMeta ? { heroImageMeta } : {}),
    ...(galleryImages.length > 0 ? { galleryImages } : {}),
    ...(imageSearchStatus ? { imageSearchStatus } : {}),
    intro,
    publishedAt,
    createdAt,
    scheduledPublishAt:
      sanitizePlainText(merged.scheduled_publish_at ?? merged.scheduledPublishAt, 40) || undefined,
    author: sanitizePlainText(merged.author, 160) || 'Observatórium Orion',
    readTimeMinutes:
      typeof (merged.read_time_minutes ?? merged.readTimeMinutes) === 'number'
        ? Number(merged.read_time_minutes ?? merged.readTimeMinutes)
        : undefined,
    sections,
    multimedia: Array.isArray(multimedia) ? multimedia : [],
    manualTags: Array.isArray(manualTags) ? manualTags : [],
    astronomicalObjects: Array.isArray(astronomicalObjects) ? astronomicalObjects : [],
    sourceOrganizations: Array.isArray(sourceOrganizations) ? sourceOrganizations : [],
    verificationLevel,
    verificationSummary: sanitizePlainText(
      merged.verification_summary ?? merged.verificationSummary,
      1000
    ),
    status,
    archived,
    isFeatured,
    cardVariant,
    generatedByAi,
    approvedByAdmin: Boolean(merged.approved_by_admin ?? merged.approvedByAdmin ?? false),
    adminSourcesForReview: Array.isArray(adminSourcesForReview) ? adminSourcesForReview : [],
    linkedEventSlugs: Array.isArray(linkedEventSlugs) ? linkedEventSlugs : [],
    seo,
  };

  return enforceEditorialInvariants(article);
}

export function mapArticleToDbRow(article: MagazineArticle): Record<string, unknown> {
  const safe = enforceEditorialInvariants(article);
  return {
    id: safe.id,
    // The deployed magazine_articles schema requires the complete JSONB article payload.
    article: safe,
    slug: safe.slug,
    title: safe.title,
    category_id: safe.categoryId,
    hero_image: safe.heroImage,
    hero_alt: safe.heroAlt,
    hero_image_meta: safe.heroImageMeta ?? null,
    gallery_images: safe.galleryImages ?? [],
    image_search_status: safe.imageSearchStatus ?? null,
    intro: safe.intro,
    published_at: safe.publishedAt,
    created_at: safe.createdAt,
    updated_at: new Date().toISOString(),
    scheduled_publish_at: safe.scheduledPublishAt ?? null,
    author: safe.author,
    read_time_minutes: safe.readTimeMinutes ?? null,
    sections: safe.sections,
    multimedia: safe.multimedia,
    manual_tags: safe.manualTags,
    astronomical_objects: safe.astronomicalObjects,
    source_organizations: safe.sourceOrganizations,
    verification_level: safe.verificationLevel,
    verification_summary: safe.verificationSummary,
    status: safe.status,
    archived: Boolean(safe.archived),
    is_featured: Boolean(safe.isFeatured),
    card_variant: safe.cardVariant ?? 'medium',
    generated_by_ai: Boolean(safe.generatedByAi),
    approved_by_admin: Boolean(safe.approvedByAdmin),
    admin_sources_for_review: safe.adminSourcesForReview,
    linked_event_slugs: safe.linkedEventSlugs,
    seo: safe.seo,
  };
}

export function validateAndSanitizeArticleInput(
  input: unknown,
  options: { requireId?: boolean } = {}
): { ok: true; article: MagazineArticle } | { ok: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Chýbajú údaje článku.' };
  }

  const raw = input as Record<string, unknown>;
  const id = sanitizePlainText(raw.id, 160);
  if (options.requireId && !id) {
    return { ok: false, error: 'Chýba identifikátor článku (id).' };
  }

  const title = sanitizePlainText(raw.title, 260);
  if (title.length < 3) {
    return { ok: false, error: 'Titulok článku musí mať aspoň 3 znaky.' };
  }

  const intro = sanitizePlainText(raw.intro, 4000);
  if (intro.length < 10) {
    return { ok: false, error: 'Úvod (perex) článku musí mať aspoň 10 znakov.' };
  }

  const rawCategory = sanitizePlainText(raw.categoryId, 80) as MagazineCategoryId;
  if (!VALID_CATEGORIES.has(rawCategory)) {
    return { ok: false, error: 'Neplatná kategória článku.' };
  }

  const heroImage = sanitizePlainText(raw.heroImage, 2_500_000);
  if (heroImage && !isSafeMediaOrHttpUrl(heroImage)) {
    return { ok: false, error: 'Titulný obrázok obsahuje nepovolenú URL schému.' };
  }
  const heroImageMeta = normalizeImageAsset(raw.heroImageMeta);
  const galleryImages = normalizeImageGallery(raw.galleryImages);
  const imageSearchStatus = normalizeImageSearchStatus(raw.imageSearchStatus);

  const rawSlug = sanitizePlainText(raw.slug, 220);
  const slug = rawSlug ? slugifySk(rawSlug) : slugifySk(title);
  if (!/^[a-z0-9-]+$/.test(slug)) {
    return { ok: false, error: 'Slug článku smie obsahovať iba malé písmená bez diakritiky, číslice a pomlčky.' };
  }

  const sections = normalizeSections(raw.sections, raw.content, intro);
  if (sections.length === 0) {
    return { ok: false, error: 'Článok musí obsahovať aspoň jednu sekciu textu.' };
  }

  const adminSourcesRaw = Array.isArray(raw.adminSourcesForReview) ? raw.adminSourcesForReview : [];
  const adminSourcesForReview: AdminSourceRecord[] = [];
  for (const s of adminSourcesRaw) {
    if (!s || typeof s !== 'object') continue;
    const src = s as Record<string, unknown>;
    const url = typeof src.url === 'string' ? src.url.trim() : undefined;
    if (url && !isSafeMediaOrHttpUrl(url)) {
      return { ok: false, error: 'Zdroj článku obsahuje nebezpečnú URL adresu.' };
    }
    adminSourcesForReview.push({
      organization: sanitizePlainText(src.organization, 160) || 'Observatórium Orion',
      title: sanitizePlainText(src.title, 240) || 'Referencia',
      note: sanitizePlainText(src.note, 500),
      ...(url ? { url } : {}),
      ...(typeof src.verifiedAt === 'string' && src.verifiedAt.trim()
        ? { verifiedAt: sanitizePlainText(src.verifiedAt, 32) }
        : {}),
    });
  }

  const generatedByAi = Boolean(raw.generatedByAi);
  const requestedStatus = sanitizePlainText(raw.status, 60) as EditorialStatus;
  const status: EditorialStatus = VALID_STATUSES.has(requestedStatus)
    ? requestedStatus
    : generatedByAi
      ? 'Čaká na schválenie'
      : 'Rozpracované';

  const nowIso = new Date().toISOString();
  const publishedAt =
    sanitizePlainText(raw.publishedAt, 20).slice(0, 10) || nowIso.slice(0, 10);
  const createdAt = sanitizePlainText(raw.createdAt, 64) || nowIso;

  const astronomicalObjects = Array.isArray(raw.astronomicalObjects)
    ? raw.astronomicalObjects.map((x) => sanitizePlainText(x, 120)).filter(Boolean)
    : [];

  const sourceOrganizations = Array.isArray(raw.sourceOrganizations)
    ? raw.sourceOrganizations.map((x) => sanitizePlainText(x, 120)).filter(Boolean)
    : ['Observatórium Orion'];

  const verificationLevel = VALID_VERIFICATION_LEVELS.has(raw.verificationLevel as VerificationLevel)
    ? (raw.verificationLevel as VerificationLevel)
    : 'Pozorovanie a prax';

  const heroAlt = sanitizePlainText(raw.heroAlt, 300) || title;
  const rawSeo = raw.seo && typeof raw.seo === 'object' ? (raw.seo as Partial<MagazineArticleSeo>) : {};
  const defaultSeo = buildArticleSeoMeta({
    title,
    slug,
    intro,
    heroImage,
    heroAlt,
    astronomicalObjects,
  });

  const article = enforceEditorialInvariants({
    id: id || `art-custom-${Date.now()}`,
    slug,
    title,
    categoryId: rawCategory,
    heroImage,
    heroAlt,
    ...(heroImageMeta ? { heroImageMeta } : {}),
    ...(galleryImages.length > 0 ? { galleryImages } : {}),
    ...(imageSearchStatus ? { imageSearchStatus } : {}),
    intro,
    publishedAt,
    createdAt,
    scheduledPublishAt:
      typeof raw.scheduledPublishAt === 'string' && raw.scheduledPublishAt.trim()
        ? sanitizePlainText(raw.scheduledPublishAt, 32)
        : undefined,
    author: sanitizePlainText(raw.author, 160) || 'Observatórium Orion',
    readTimeMinutes:
      typeof raw.readTimeMinutes === 'number' && raw.readTimeMinutes > 0
        ? Math.round(raw.readTimeMinutes)
        : undefined,
    sections,
    multimedia: Array.isArray(raw.multimedia) ? (raw.multimedia as MagazineMultimediaBlock[]) : [],
    manualTags: Array.isArray(raw.manualTags) ? (raw.manualTags as MagazineTag[]) : [],
    astronomicalObjects,
    sourceOrganizations,
    verificationLevel,
    verificationSummary: sanitizePlainText(raw.verificationSummary, 600),
    status,
    archived: Boolean(raw.archived),
    isFeatured: Boolean(raw.isFeatured),
    cardVariant:
      raw.cardVariant === 'large' || raw.cardVariant === 'small' ? raw.cardVariant : 'medium',
    generatedByAi,
    approvedByAdmin: Boolean(raw.approvedByAdmin),
    adminSourcesForReview,
    linkedEventSlugs: Array.isArray(raw.linkedEventSlugs)
      ? raw.linkedEventSlugs.map((x) => sanitizePlainText(x, 160)).filter(Boolean)
      : [],
    seo: {
      seoTitle: sanitizePlainText(rawSeo.seoTitle, 300) || defaultSeo.seoTitle,
      metaDescription: sanitizePlainText(rawSeo.metaDescription, 400) || defaultSeo.metaDescription,
      keywords: Array.isArray(rawSeo.keywords)
        ? rawSeo.keywords.map((k) => sanitizePlainText(k, 80)).filter(Boolean)
        : defaultSeo.keywords,
      canonicalUrl:
        rawSeo.canonicalUrl && isSafeMediaOrHttpUrl(rawSeo.canonicalUrl)
          ? rawSeo.canonicalUrl
          : defaultSeo.canonicalUrl,
      ogImage:
        rawSeo.ogImage && isSafeMediaOrHttpUrl(rawSeo.ogImage)
          ? rawSeo.ogImage
          : defaultSeo.ogImage,
      altText: sanitizePlainText(rawSeo.altText, 300) || defaultSeo.altText,
    },
  });

  return { ok: true, article };
}

/**
 * Adapts a full snake_case DB row to legacy/alternative column layouts when PGRST204 occurs
 * (for example if migration 011 columns are not yet added, or legacy schema uses excerpt/category/content/date/sources).
 */
function buildAdaptiveRowVariants(article: MagazineArticle): Array<Record<string, unknown>> {
  const full = mapArticleToDbRow(article);
  const core009 = { ...full };
  delete core009.hero_image_meta;
  delete core009.gallery_images;
  delete core009.image_search_status;

  const minimalAlias: Record<string, unknown> = {
    id: full.id,
    slug: full.slug,
    title: full.title,
    excerpt: full.intro,
    content: article.sections.map((s) => `## ${s.heading}\n${s.paragraphs.join('\n\n')}`).join('\n\n'),
    category: full.category_id,
    author: full.author,
    date: full.published_at,
    status: full.status,
    generated_by_ai: full.generated_by_ai,
    approved_by_admin: full.approved_by_admin,
    archived: full.archived,
    seo: full.seo,
    sources: full.admin_sources_for_review,
    created_at: full.created_at,
    updated_at: full.updated_at,
  };
  return [full, core009, minimalAlias];
}

export class SupabaseMagazineRepository implements MagazineRepository {
  constructor(private readonly client: SupabaseClient | null) {}

  isConfigured(): boolean {
    return Boolean(this.client);
  }

  async checkConnection(): Promise<{ available: boolean; message: string }> {
    if (!this.client) {
      return { available: false, message: 'Serverový Supabase klient nie je nakonfigurovaný.' };
    }
    try {
      const { error } = await this.client.from('magazine_articles').select('id').limit(1);
      if (error) {
        return {
          available: false,
          message: 'Tabuľka public.magazine_articles nie je dostupná.',
        };
      }
      return { available: true, message: 'Pripojenie k Supabase je aktívne.' };
    } catch {
      return { available: false, message: 'Zlyhalo sieťové spojenie so Supabase.' };
    }
  }

  async listAll(): Promise<MagazineArticle[]> {
    if (!this.client) {
      throw new RepositoryError('Supabase nie je nakonfigurovaný.', 503, 'DB_UNCONFIGURED');
    }
    const { data, error } = await this.client
      .from('magazine_articles')
      .select('*')
      .order('published_at', { ascending: false });

    if (error) {
      // Fallback order if remote table uses `date` instead of `published_at`
      const retry = await this.client.from('magazine_articles').select('*');
      if (retry.error) {
        throw new RepositoryError(
          'Nepodarilo sa načítať články zo Supabase.',
          503,
          'DB_READ_FAILED'
        );
      }
      return (retry.data || [])
        .map((r) => mapDbRowToArticle(r as Record<string, unknown>))
        .filter((x): x is MagazineArticle => x !== null);
    }

    return (data || [])
      .map((r) => mapDbRowToArticle(r as Record<string, unknown>))
      .filter((x): x is MagazineArticle => x !== null);
  }

  async getById(id: string): Promise<MagazineArticle | null> {
    if (!this.client) {
      throw new RepositoryError('Supabase nie je nakonfigurovaný.', 503, 'DB_UNCONFIGURED');
    }
    const { data, error } = await this.client
      .from('magazine_articles')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      throw new RepositoryError('Nepodarilo sa načítať článok podľa ID.', 503, 'DB_READ_FAILED');
    }
    return data ? mapDbRowToArticle(data as Record<string, unknown>) : null;
  }

  async getBySlug(slug: string): Promise<MagazineArticle | null> {
    if (!this.client) {
      throw new RepositoryError('Supabase nie je nakonfigurovaný.', 503, 'DB_UNCONFIGURED');
    }
    const { data, error } = await this.client
      .from('magazine_articles')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (error) {
      throw new RepositoryError('Nepodarilo sa načítať článok podľa slugu.', 503, 'DB_READ_FAILED');
    }
    return data ? mapDbRowToArticle(data as Record<string, unknown>) : null;
  }

  async create(article: MagazineArticle): Promise<MagazineArticle> {
    if (!this.client) {
      throw new RepositoryError('Supabase nie je nakonfigurovaný.', 503, 'DB_UNCONFIGURED');
    }
    const variants = buildAdaptiveRowVariants(article);
    let lastError: { code?: string; message?: string } | null = null;

    for (const payload of variants) {
      const { data, error } = await this.client
        .from('magazine_articles')
        .insert(payload)
        .select('*')
        .single();

      if (!error && data) {
        return mapDbRowToArticle(data as Record<string, unknown>) || enforceEditorialInvariants(article);
      }
      lastError = error;
      if (error?.code === '23505') {
        throw new RepositoryError('Článok s rovnakým ID alebo slugom už existuje.', 409, 'DUPLICATE_ARTICLE');
      }
      if (error?.code !== 'PGRST204') {
        break;
      }
    }

    // Keep the database diagnostic in server logs only; never expose raw DB details to the browser.
    console.error('[Supabase magazine insert failed]', {
      code: lastError?.code || 'UNKNOWN',
      message: (lastError?.message || 'No database error message').slice(0, 500),
    });
    throw new RepositoryError(
      lastError?.code === '23505'
        ? 'Článok s rovnakým ID alebo slugom už existuje.'
        : 'Nepodarilo sa uložiť nový článok do Supabase.',
      lastError?.code === '23505' ? 409 : 503,
      'DB_WRITE_FAILED'
    );
  }

  async update(id: string, article: MagazineArticle): Promise<MagazineArticle> {
    if (!this.client) {
      throw new RepositoryError('Supabase nie je nakonfigurovaný.', 503, 'DB_UNCONFIGURED');
    }
    const variants = buildAdaptiveRowVariants(article);
    let lastError: { code?: string; message?: string } | null = null;

    for (const payload of variants) {
      const updatePayload = { ...payload };
      delete updatePayload.id;
      delete updatePayload.created_at;

      const { data, error } = await this.client
        .from('magazine_articles')
        .update(updatePayload)
        .eq('id', id)
        .select('*')
        .maybeSingle();

      if (!error && data) {
        return mapDbRowToArticle(data as Record<string, unknown>) || enforceEditorialInvariants(article);
      }
      if (!error && !data) {
        throw new RepositoryError('Požadovaný článok neexistuje.', 404, 'NOT_FOUND');
      }
      lastError = error;
      if (error?.code === '23505') {
        throw new RepositoryError('Článok s rovnakým slugom už existuje.', 409, 'DUPLICATE_SLUG');
      }
      if (error?.code !== 'PGRST204') {
        break;
      }
    }

    throw new RepositoryError(
      lastError?.code === '23505'
        ? 'Článok s rovnakým slugom už existuje.'
        : 'Nepodarilo sa aktualizovať článok v Supabase.',
      lastError?.code === '23505' ? 409 : 503,
      'DB_WRITE_FAILED'
    );
  }

  async delete(id: string): Promise<boolean> {
    if (!this.client) {
      throw new RepositoryError('Supabase nie je nakonfigurovaný.', 503, 'DB_UNCONFIGURED');
    }
    const { data, error } = await this.client
      .from('magazine_articles')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      throw new RepositoryError('Nepodarilo sa odstrániť článok zo Supabase.', 503, 'DB_DELETE_FAILED');
    }
    return Array.isArray(data) && data.length > 0;
  }

  async seedMissing(seedArticles: MagazineArticle[]): Promise<{ inserted: number; skipped: number }> {
    const existing = await this.listAll();
    const existingIds = new Set(existing.map((a) => a.id));
    const existingSlugs = new Set(existing.map((a) => a.slug));

    let inserted = 0;
    let skipped = 0;
    for (const seed of seedArticles) {
      if (existingIds.has(seed.id) || existingSlugs.has(seed.slug)) {
        skipped += 1;
        continue;
      }
      await this.create(enforceEditorialInvariants(seed));
      existingIds.add(seed.id);
      existingSlugs.add(seed.slug);
      inserted += 1;
    }

    return { inserted, skipped };
  }
}
