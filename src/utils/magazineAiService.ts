import { MAGAZINE_CATEGORIES } from '../data/magazineData';
import {
  AiDraftResponse,
  MagazineArticle,
  MagazineImageAsset,
  MagazineImageSearchStatus,
} from '../types/magazine';
import { buildAiPendingArticle } from './magazineLogic';
import { apiUrl } from './apiBase';

export interface AiDraftRequestResult {
  ok: boolean;
  shouldPublishProposal: boolean;
  relevanceReason: string;
  draftArticle?: MagazineArticle;
  imageSearchStatus?: MagazineImageSearchStatus;
  imageCandidates?: MagazineImageAsset[];
  serviceUnconfigured?: boolean;
  error?: string;
}

export async function requestAiMagazineDraft(options: {
  focusTopic?: string;
  preferredOrganization?: string;
  weeklyCheckMode?: boolean;
  adminToken?: string;
}): Promise<AiDraftRequestResult> {
  try {
    const token =
      options.adminToken ||
      (typeof window !== 'undefined' ? window.sessionStorage.getItem('orion_admin_jwt') || '' : '');
    const res = await fetch(apiUrl('/api/magazine/ai-draft'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
      body: JSON.stringify({
        focusTopic: options.focusTopic?.trim() || '',
        preferredOrganization: options.preferredOrganization || 'ESO',
        weeklyCheckMode: options.weeklyCheckMode ?? true,
      }),
    });

    const data = (await res.json()) as AiDraftResponse & {
      error?: string;
      serviceUnconfigured?: boolean;
    };

    if (!res.ok) {
      return {
        ok: false,
        shouldPublishProposal: false,
        relevanceReason:
          data.error || 'Služba AI rešerše momentálne nie je dostupná.',
        serviceUnconfigured: Boolean(data.serviceUnconfigured),
        error: data.error || 'Nepodarilo sa kontaktovať redakčný AI endpoint.',
      };
    }

    if (!data.shouldPublishProposal || !data.article) {
      return {
        ok: true,
        shouldPublishProposal: false,
        relevanceReason:
          data.relevanceReason ||
          'AI vyhodnotila, že v sledovanom období nevznikla dostatočne overená novinka na návrh článku.',
      };
    }

    const validCategoryId = MAGAZINE_CATEGORIES.some(
      (c) => c.id === data.article?.suggestedCategoryId
    )
      ? data.article.suggestedCategoryId
      : 'astronomicke-novinky';

    // Never substitute a random/unrelated placeholder when no verified image was found
    const verifiedHeroImage =
      data.article.heroImage && data.article.heroImage.startsWith('https://')
        ? data.article.heroImage
        : '';

    const heroMeta = verifiedHeroImage ? data.article.heroImageMeta : undefined;
    const galleryImages = Array.isArray(data.article.galleryImages)
      ? data.article.galleryImages.filter((img) => img && img.url.startsWith('https://'))
      : [];
    const imageSearchStatus = data.imageSearchStatus || data.article.imageSearchStatus;

    // Enforce editorial invariant: AI draft always starts as 'Čaká na schválenie' and approvedByAdmin: false
    const pendingArticle = buildAiPendingArticle({
      title: data.article.title,
      categoryId: validCategoryId,
      heroImage: verifiedHeroImage,
      heroAlt:
        data.article.heroAlt ||
        heroMeta?.alt ||
        `${data.article.title} — Astronomický magazín Observatórium Orion`,
      heroImageMeta: heroMeta,
      galleryImages,
      imageSearchStatus,
      intro: data.article.intro,
      sections:
        Array.isArray(data.article.sections) && data.article.sections.length > 0
          ? data.article.sections
          : [
              {
                id: 'ai-sec-1',
                heading: 'Súhrn vedeckých zistení',
                paragraphs: [data.article.intro],
              },
            ],
      astronomicalObjects: data.article.astronomicalObjects || [],
      sourceOrganizations: data.article.sourceOrganizations || ['ESO', 'NASA', 'ESA'],
      verificationLevel: data.article.verificationLevel || 'Predbežný výsledok',
      verificationSummary:
        data.article.verificationSummary ||
        'Vyžaduje odbornú kontrolu editora pred schválením.',
      adminSourcesForReview: [
        ...(data.article.adminSourcesForReview || []),
        ...(data.groundedSources || []).map((g) => ({
          organization: options.preferredOrganization || 'Overený webový zdroj',
          title: g.title,
          note: 'Zachytené vyhľadávaním cez Gemini Search Grounding na kontrolu pre administrátora.',
          url: g.url,
        })),
      ],
      seo: data.article.seo,
    });

    return {
      ok: true,
      shouldPublishProposal: true,
      relevanceReason: data.relevanceReason,
      draftArticle: pendingArticle,
      imageSearchStatus,
      imageCandidates: data.imageCandidates,
    };
  } catch {
    return {
      ok: false,
      shouldPublishProposal: false,
      relevanceReason: 'Chyba siete pri komunikácii s redakčným AI endpointom.',
      error: 'Nepodarilo sa spojiť so serverom Observatória Orion.',
    };
  }
}
