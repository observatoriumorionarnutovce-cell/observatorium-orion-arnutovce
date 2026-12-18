import { computeMoonPhaseInfo } from './astronomy';
import {
  EditorialStatus,
  MagazineArticle,
  MagazineArticleSeo,
  MagazineCategory,
  MagazineCategoryId,
  MagazineEvent,
  MagazineFilterCriteria,
  MagazineImageAsset,
  MagazineImageSearchStatus,
  MagazineTag,
} from '../types/magazine';

export function normalizeTextSk(input: string): string {
  return (input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function slugifySk(input: string): string {
  const base = normalizeTextSk(input)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `clanok-${Date.now()}`;
}

export function formatDateSk(ymdOrIso: string): string {
  if (!ymdOrIso) return '—';
  const dateOnly = ymdOrIso.slice(0, 10);
  const parts = dateOnly.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return ymdOrIso;
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return dt.toLocaleDateString('sk-SK', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/**
 * Calculates estimated reading time in minutes for an article.
 */
export function getArticleReadingTime(article: MagazineArticle): number {
  if (article.readTimeMinutes && article.readTimeMinutes > 0) {
    return article.readTimeMinutes;
  }
  const allText = [
    article.title,
    article.intro,
    ...article.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`),
  ].join(' ');
  const words = allText.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(4, Math.ceil(words / 170));
}

/**
 * Automatically derives thematic tags from article category, verification level, dates, and content.
 */
export function computeArticleTags(
  article: MagazineArticle,
  referenceDate: Date = new Date()
): MagazineTag[] {
  const tags = new Set<MagazineTag>(article.manualTags || []);

  // Recency check: within 21 days -> Najnovšie
  const pubMs = Date.parse(`${article.publishedAt.slice(0, 10)}T12:00:00Z`);
  if (!Number.isNaN(pubMs)) {
    const diffDays = (referenceDate.getTime() - pubMs) / 86_400_000;
    if (diffDays <= 21 && diffDays >= -2) {
      tags.add('Najnovšie');
    }
  }

  if (article.isFeatured) {
    tags.add('Odporúčané');
  }

  if (
    article.categoryId === 'kozmonautika' ||
    article.astronomicalObjects.some((o) =>
      /voyager|webb|jwst|euclid|artemis|hubble|chandra|rosetta/i.test(o)
    )
  ) {
    tags.add('Kozmonautika');
  }

  if (
    article.verificationLevel === 'Potvrdený objav' &&
    (article.categoryId === 'astronomicke-novinky' ||
      article.categoryId === 'vedecke-vyskumy' ||
      article.categoryId === 'cierne-diery')
  ) {
    tags.add('Vedecký objav');
  }

  if (
    article.categoryId === 'aktualne-na-oblohe' ||
    article.linkedEventSlugs.length > 0
  ) {
    tags.add('Astronomická udalosť');
  }

  return Array.from(tags);
}

export function getPublicArticles(articles: MagazineArticle[]): MagazineArticle[] {
  return articles.filter(
    (a) => a.status === 'Publikované' && !a.archived && Boolean(a.approvedByAdmin)
  );
}

export function filterAndSortArticles(
  articles: MagazineArticle[],
  criteria: MagazineFilterCriteria,
  ratingsMap: Record<string, { average: number; count: number }> = {},
  referenceDate: Date = new Date()
): MagazineArticle[] {
  const q = normalizeTextSk(criteria.query);
  const objFilter = normalizeTextSk(criteria.astronomicalObject);
  const orgFilter = normalizeTextSk(criteria.sourceOrganization);

  const filtered = articles.filter((article) => {
    if (article.status !== 'Publikované' || article.archived || !article.approvedByAdmin) {
      return false;
    }

    if (criteria.categoryId !== 'all' && article.categoryId !== criteria.categoryId) {
      return false;
    }

    const effectiveTags = computeArticleTags(article, referenceDate);
    if (criteria.tag !== 'all' && !effectiveTags.includes(criteria.tag)) {
      return false;
    }

    if (objFilter) {
      const hasObj = article.astronomicalObjects.some((o) =>
        normalizeTextSk(o).includes(objFilter)
      );
      if (!hasObj) return false;
    }

    if (orgFilter) {
      const hasOrg = article.sourceOrganizations.some((o) =>
        normalizeTextSk(o).includes(orgFilter)
      );
      if (!hasOrg) return false;
    }

    if (criteria.dateFrom && article.publishedAt.slice(0, 10) < criteria.dateFrom) {
      return false;
    }
    if (criteria.dateTo && article.publishedAt.slice(0, 10) > criteria.dateTo) {
      return false;
    }

    if (q) {
      const haystack = normalizeTextSk(
        [
          article.title,
          article.intro,
          article.heroAlt,
          article.seo.keywords.join(' '),
          article.astronomicalObjects.join(' '),
          article.sourceOrganizations.join(' '),
          ...article.multimedia.map((m) => `${m.title} ${m.subtitle}`),
          ...article.sections.map((s) => `${s.heading} ${s.paragraphs.join(' ')}`),
        ].join(' ')
      );
      const terms = q.split(' ').filter(Boolean);
      if (!terms.every((t) => haystack.includes(t))) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (criteria.sortBy === 'oldest') {
      return a.publishedAt.localeCompare(b.publishedAt);
    }
    if (criteria.sortBy === 'title') {
      return a.title.localeCompare(b.title, 'sk');
    }
    if (criteria.sortBy === 'popular') {
      const ra = ratingsMap[a.id]?.average ?? 0;
      const rb = ratingsMap[b.id]?.average ?? 0;
      if (rb !== ra) return rb - ra;
      const ca = ratingsMap[a.id]?.count ?? 0;
      const cb = ratingsMap[b.id]?.count ?? 0;
      if (cb !== ca) return cb - ca;
      return b.publishedAt.localeCompare(a.publishedAt);
    }
    return b.publishedAt.localeCompare(a.publishedAt);
  });

  return sorted;
}

export function getRelatedArticles(
  current: MagazineArticle,
  allArticles: MagazineArticle[],
  limit = 3
): MagazineArticle[] {
  const candidates = getPublicArticles(allArticles).filter((a) => a.id !== current.id);
  const currentObjs = new Set(current.astronomicalObjects.map(normalizeTextSk));
  const currentTags = new Set(computeArticleTags(current));

  return candidates
    .map((candidate) => {
      let score = 0;
      if (candidate.categoryId === current.categoryId) score += 5;
      for (const obj of candidate.astronomicalObjects) {
        if (currentObjs.has(normalizeTextSk(obj))) score += 4;
      }
      for (const tag of computeArticleTags(candidate)) {
        if (currentTags.has(tag)) score += 1.5;
      }
      for (const ev of candidate.linkedEventSlugs) {
        if (current.linkedEventSlugs.includes(ev)) score += 3;
      }
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || b.candidate.publishedAt.localeCompare(a.candidate.publishedAt))
    .slice(0, limit)
    .map((x) => x.candidate);
}

export function getRelatedEvents(
  article: MagazineArticle,
  events: MagazineEvent[],
  limit = 3
): MagazineEvent[] {
  const direct = new Set(article.linkedEventSlugs);
  return [...events]
    .filter((ev) => {
      if (direct.has(ev.slug)) return true;
      return ev.linkedArticleSlugs.includes(article.slug);
    })
    .slice(0, limit);
}

export function buildArticleSeoMeta(
  article: Partial<MagazineArticle> & {
    title: string;
    slug?: string;
    intro: string;
    heroImage: string;
    heroAlt?: string;
    astronomicalObjects?: string[];
  },
  baseOrigin = 'https://observatorium-orion.sk'
): MagazineArticleSeo {
  const slug = article.slug || slugifySk(article.title);
  const rawDesc = (article.intro || '').trim();
  const metaDescription =
    rawDesc.length > 158 ? `${rawDesc.slice(0, 155).trimEnd()}…` : rawDesc;

  const autoKeywords = Array.from(
    new Set(
      [
        'Observatórium Orion',
        'astronómia',
        'Arnutovce',
        ...(article.astronomicalObjects || []),
        ...article.title
          .split(/\s+/)
          .map((w) => w.replace(/[^a-zA-ZáčďéíĺľňóôŕšťúýžÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ0-9-]/g, ''))
          .filter((w) => w.length >= 5),
      ].slice(0, 10)
    )
  );

  return {
    seoTitle: `${article.title} | Astronomický magazín · Observatórium Orion`,
    metaDescription,
    keywords: autoKeywords,
    canonicalUrl: `${baseOrigin}/#magazin/clanok/${slug}`,
    ogImage: article.heroImage,
    altText: article.heroAlt || `${article.title} — Observatórium Orion Arnutovce`,
  };
}

export function buildArticleJsonLd(
  article: MagazineArticle,
  category?: MagazineCategory
): string {
  const resolvedImg = article.seo.ogImage || article.heroImage;
  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: article.seo.seoTitle || article.title,
      description: article.seo.metaDescription || article.intro,
      ...(resolvedImg ? { image: [resolvedImg] } : {}),
      datePublished: article.publishedAt,
      dateModified: article.publishedAt,
      inLanguage: 'sk',
      author: {
        '@type':
          article.author &&
          article.author.trim() !== 'Observatórium Orion' &&
          !/observatóri/i.test(article.author)
            ? 'Person'
            : 'Organization',
        name: (article.author || '').trim() || 'Observatórium Orion',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Observatórium Orion – Arnutovce',
      },
      articleSection: category?.title || 'Astronomický magazín',
      keywords: article.seo.keywords.join(', '),
      mainEntityOfPage: article.seo.canonicalUrl,
    },
    null,
    2
  );
}

export function buildMagazineSitemapXml(
  articles: MagazineArticle[],
  categories: MagazineCategory[],
  events: MagazineEvent[],
  baseOrigin = 'https://observatorium-orion.sk'
): string {
  const pubArticles = getPublicArticles(articles);
  const urls: string[] = [
    `<url><loc>${baseOrigin}/#magazin</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`,
    ...categories.map(
      (c) =>
        `<url><loc>${baseOrigin}/#magazin/kategoria/${c.slug}</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`
    ),
    ...pubArticles.map(
      (a) =>
        `<url><loc>${baseOrigin}/#magazin/clanok/${a.slug}</loc><lastmod>${a.publishedAt.slice(0, 10)}</lastmod><changefreq>monthly</changefreq><priority>0.85</priority></url>`
    ),
    ...events.map(
      (e) =>
        `<url><loc>${baseOrigin}/#magazin/udalost/${e.slug}</loc><lastmod>${e.startDateIso.slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>0.75</priority></url>`
    ),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls.join('\n  ')}\n</urlset>`;
}

export function buildShareUrls(article: MagazineArticle, currentUrl: string) {
  const encodedUrl = encodeURIComponent(currentUrl);
  const encodedTitle = encodeURIComponent(`${article.title} — Observatórium Orion`);
  const encodedBody = encodeURIComponent(
    `${article.title}\n\n${article.intro}\n\nPrečítať článok: ${currentUrl}`
  );
  return {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    messenger: `https://www.facebook.com/dialog/send?link=${encodedUrl}&app_id=966242223397117&redirect_uri=${encodedUrl}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${article.title} — ${currentUrl}`)}`,
    email: `mailto:?subject=${encodedTitle}&body=${encodedBody}`,
    canonicalUrl: currentUrl,
  };
}

/**
 * Dynamically computes upcoming real Lunar phase milestones from synodic ephemeris
 * and combines them with verified astronomical calendar events.
 */
export function generateAutoCalendarEvents(
  staticVerifiedEvents: MagazineEvent[],
  referenceDate: Date = new Date()
): MagazineEvent[] {
  const lunarEvents: MagazineEvent[] = [];
  const start = new Date(
    Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate(), 21, 0, 0)
  );

  let lastPhaseKind = '';
  for (let dayOffset = 0; dayOffset <= 45 && lunarEvents.length < 3; dayOffset++) {
    const dt = new Date(start.getTime() + dayOffset * 86_400_000);
    const phase = computeMoonPhaseInfo(dt);
    let kind: 'Nov' | 'Spln' | 'Prvá štvrť' | '' = '';
    if (phase.illuminationPct >= 97) kind = 'Spln';
    else if (phase.illuminationPct <= 4) kind = 'Nov';
    else if (phase.ageDays >= 6.5 && phase.ageDays <= 8.2) kind = 'Prvá štvrť';

    if (kind && kind !== lastPhaseKind) {
      lastPhaseKind = kind;
      const iso = dt.toISOString().slice(0, 10);
      const slug = `mesiac-${slugifySk(kind)}-${iso}`;
      const desc =
        kind === 'Spln'
          ? 'Mesiac dosahuje plné osvetlenie (cca 100 %). Výborný cieľ pre mesačné more a lúče okolo kráterov Tycho a Copernicus cez mesačný filter; pre slabé hmloviny je vtedy obloha jasná.'
          : kind === 'Nov'
          ? 'Bezmesačná noc s minimálnym prirodzeným jasom oblohy. Najlepšie okno v mesiaci pre pozorovanie hmlovín M42, Andromedy (M31) a Mliečnej cesty v 130 mm reflektore.'
          : 'Okolo prvej štvrte vrhá slnečné svetlo dlhé tiene na mesačné pohorie Apeniny a okraje kráterov pozdĺž terminátora — najlepší 3D reliéf v 10 mm okulári.';

      lunarEvents.push({
        id: `auto-${slug}`,
        slug,
        title: `${kind} Mesiaca · Ephemeridový míľnik`,
        eventType: 'Fáza Mesiaca',
        startDateIso: iso,
        dateDisplay: formatDateSk(iso),
        visibilityWindow: kind === 'Nov' ? 'Celá noc (bez Mesiaca)' : 'Večerná a nočná obloha',
        summary: `Automaticky vypočítaná fáza Mesiaca (${phase.phaseNameSk}, osvetlenie ${phase.illuminationPct} %) pre polohu Arnutovce.`,
        detailedGuide: desc,
        observatoryEquipmentTip:
          kind === 'Prvá štvrť'
            ? 'Použite 20 mm okulár na celkový pohľad a 10 mm alebo 4 mm okulár na ostrú hranu terminátora.'
            : kind === 'Nov'
            ? 'Ideálna príležitosť pre širokouhlý 20 mm okulár a objekty hlbokého vesmíru.'
            : 'Pre pohodlný pohľad na jasný spln použite nižšie zväčšenie (20 mm) alebo tlmenie mesačným filtrom.',
        locationNote: 'Arnutovce · Hornádska kotlina (48.99° N, 20.53° E)',
        heroImage: 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/FullMoon2010.jpg/1280px-FullMoon2010.jpg',
        heroAlt: 'Povrch Mesiaca a jeho krátery na snímke v plnom rozlíšení',
        linkedArticleSlugs: ['zimna-obloha-nad-hornadskou-kotlinou'],
        skyTargetArticleId: 'moon-luna',
        isAutoGeneratedFromEphemeris: true,
      });
    }
  }

  return [...staticVerifiedEvents, ...lunarEvents].sort((a, b) =>
    a.startDateIso.localeCompare(b.startDateIso)
  );
}

/**
 * Editorial state guard: AI drafts ALWAYS enter as 'Čaká na schválenie' and never auto-publish.
 */
export function buildAiPendingArticle(
  payload: {
    title: string;
    categoryId: MagazineCategoryId;
    heroImage: string;
    heroAlt: string;
    heroImageMeta?: MagazineImageAsset;
    galleryImages?: MagazineImageAsset[];
    imageSearchStatus?: MagazineImageSearchStatus;
    intro: string;
    sections: MagazineArticle['sections'];
    astronomicalObjects: string[];
    sourceOrganizations: string[];
    verificationLevel: MagazineArticle['verificationLevel'];
    verificationSummary: string;
    adminSourcesForReview: MagazineArticle['adminSourcesForReview'];
    seo?: Partial<MagazineArticleSeo>;
  },
  now: Date = new Date()
): MagazineArticle {
  const iso = now.toISOString();
  const slug = `${slugifySk(payload.title)}-${iso.slice(0, 10)}`;
  const defaultSeo = buildArticleSeoMeta({
    title: payload.title,
    slug,
    intro: payload.intro,
    heroImage: payload.heroImage,
    heroAlt: payload.heroAlt,
    astronomicalObjects: payload.astronomicalObjects,
  });

  return {
    id: `ai-draft-${now.getTime()}`,
    slug,
    title: payload.title,
    categoryId: payload.categoryId,
    heroImage: payload.heroImage,
    heroAlt: payload.heroAlt,
    ...(payload.heroImageMeta ? { heroImageMeta: payload.heroImageMeta } : {}),
    ...(payload.galleryImages && payload.galleryImages.length > 0
      ? { galleryImages: payload.galleryImages }
      : {}),
    ...(payload.imageSearchStatus ? { imageSearchStatus: payload.imageSearchStatus } : {}),
    intro: payload.intro,
    publishedAt: iso.slice(0, 10),
    createdAt: iso,
    author: 'Observatórium Orion',
    sections: payload.sections,
    multimedia: [
      {
        id: `mm-ai-${now.getTime()}`,
        kind: 'infographic',
        title: 'Prehľad overenia a pozorovacieho statusu',
        subtitle: 'Klasifikácia istoty vedeckých výsledkov pripravená pre redakciu',
        metrics: [
          { label: 'Stav objavu', value: payload.verificationLevel },
          { label: 'Zdrojové inštitúcie', value: payload.sourceOrganizations.join(', ') || 'ESO / ESA / NASA' },
          { label: 'Autorizácia', value: 'Vyžaduje schválenie admina' },
        ],
      },
    ],
    manualTags: ['Aktualizované'],
    astronomicalObjects: payload.astronomicalObjects,
    sourceOrganizations: payload.sourceOrganizations,
    verificationLevel: payload.verificationLevel,
    verificationSummary: payload.verificationSummary,
    status: 'Čaká na schválenie',
    archived: false,
    isFeatured: false,
    cardVariant: 'medium',
    generatedByAi: true,
    approvedByAdmin: false,
    adminSourcesForReview: payload.adminSourcesForReview,
    linkedEventSlugs: [],
    seo: {
      ...defaultSeo,
      ...(payload.seo || {}),
    },
  };
}

export function transitionArticleStatus(
  article: MagazineArticle,
  nextStatus: EditorialStatus,
  options?: { scheduledPublishAt?: string; archived?: boolean }
): MagazineArticle {
  const updated: MagazineArticle = {
    ...article,
    status: nextStatus,
  };

  if (nextStatus === 'Schválené' || nextStatus === 'Publikované') {
    updated.approvedByAdmin = true;
    updated.archived = options?.archived ?? false;
  }
  if (nextStatus === 'Odmietnuté') {
    updated.approvedByAdmin = false;
  }
  if (nextStatus === 'Publikované' && !updated.publishedAt) {
    updated.publishedAt = new Date().toISOString().slice(0, 10);
  }
  if (options?.scheduledPublishAt !== undefined) {
    updated.scheduledPublishAt = options.scheduledPublishAt;
  }
  if (options?.archived !== undefined) {
    updated.archived = options.archived;
  }

  return updated;
}

export function validateArticleForPublish(
  article: MagazineArticle
): { ok: true } | { ok: false; error: string } {
  if (!article.title || article.title.trim().length < 3) {
    return { ok: false, error: 'Titulok článku musí mať aspoň 3 znaky pred publikovaním.' };
  }
  if (!article.intro || article.intro.trim().length < 10) {
    return { ok: false, error: 'Úvod (perex) článku musí mať aspoň 10 znakov pred publikovaním.' };
  }
  if (!article.slug || !/^[a-z0-9-]+$/.test(article.slug)) {
    return { ok: false, error: 'Článok nemá platný URL slug.' };
  }
  if (!Array.isArray(article.sections) || article.sections.length === 0) {
    return { ok: false, error: 'Článok musí obsahovať aspoň jednu textovú sekciu.' };
  }
  const hasContent = article.sections.some(
    (s) => Array.isArray(s.paragraphs) && s.paragraphs.some((p) => p.trim().length > 0)
  );
  if (!hasContent) {
    return { ok: false, error: 'Článok musí obsahovať vyplnený text odsekov.' };
  }
  return { ok: true };
}
