import {
  EncyclopediaArticle,
  EncyclopediaCategoryId,
  ImageVerificationStatus,
  Lang,
} from '../types/encyclopedia';

export const MIN_SCIENTIFIC_SENTENCES = 30;

export interface EncyclopediaArticleQualityReport {
  id: string;
  nameSk: string;
  nameEn: string;
  scientificDesignation: string;
  category: EncyclopediaCategoryId;
  subcategoryId?: string;
  uniqueSentenceCount: number;
  totalSentenceCount: number;
  duplicateSentenceCount: number;
  meetsMinSentences: boolean;
  hasValidImage: boolean;
  imageStatus: ImageVerificationStatus;
  isFullyProcessed: boolean;
  missingSentences: number;
}

export interface CategoryQualitySummary {
  categoryId: EncyclopediaCategoryId;
  totalCount: number;
  meeting30Count: number;
  under30Count: number;
  withImageCount: number;
  completionPercent: number;
}

export interface EncyclopediaDatabaseAuditReport {
  totalCount: number;
  meeting30Count: number;
  under30Count: number;
  fullyProcessedCount: number;
  remainingCount: number;
  completionPercent: number;
  withRealPhotoCount: number;
  withScientificIllustrationCount: number;
  withArtisticRepresentationCount: number;
  withPlaceholderCount: number;
  minSentencesFound: number;
  maxSentencesFound: number;
  avgSentencesFound: number;
  totalDuplicateSentences: number;
  categoryBreakdown: CategoryQualitySummary[];
  incompleteArticles: EncyclopediaArticleQualityReport[];
  under30Articles: EncyclopediaArticleQualityReport[];
}

const PROTECTED_ABBREVIATIONS = [
  'napr.',
  'cca.',
  'tzv.',
  'resp.',
  'atď.',
  't. j.',
  't.j.',
  'sv. r.',
  'mil.',
  'mld.',
  'tis.',
  'st.',
  'stor.',
  'č.',
  'obr.',
  'tab.',
  'kap.',
  'dr.',
  'prof.',
  'ing.',
  'mgr.',
  'e.g.',
  'i.e.',
  'vs.',
  'approx.',
  'ca.',
  'fig.',
  'no.',
  'al.',
  'et al.',
  'n. m.',
  'm n. m.',
  'p. n. l.',
  'př. n. l.',
];

/**
 * Splits a main-body scientific prose string into real sentences.
 * Excludes headings, short fragments (< 4 words), bullet markers,
 * numeric decimals, ordinal numbers, and protected abbreviations.
 */
export function extractRealSentences(text: string): string[] {
  if (!text || !text.trim()) return [];

  // Remove any Markdown headings or bullet-list-only lines
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      if (/^#{1,6}\s+/.test(line)) return false; // headings
      if (/^[-*•]\s+/.test(line) && !/[.!?]$/.test(line)) return false; // bullet labels without full sentence
      return true;
    });

  let normalized = lines.join(' ').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  // Protect abbreviations from triggering sentence breaks
  const PLACEHOLDER = '\u0001';
  for (const abbr of PROTECTED_ABBREVIATIONS) {
    const escaped = abbr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}`, 'gi');
    normalized = normalized.replace(regex, (m) => m.replace(/\./g, PLACEHOLDER));
  }

  // Protect decimal dots (e.g., 1.524, J2000.0) and ordinal numbers (e.g., 19. storočí)
  normalized = normalized.replace(/(\d)\.(\d)/g, `$1${PLACEHOLDER}$2`);
  normalized = normalized.replace(/(\b\d{1,4})\.\s+(?=[a-záčďéíĺľňóôŕšťúýž])/g, `$1${PLACEHOLDER} `);
  // Protect initials like "W. M. Keck" or "C. Rubin"
  normalized = normalized.replace(/\b([A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ])\.\s+(?=[A-ZÁČĎÉÍĹĽŇÓÔŔŠŤÚÝŽ])/g, `$1${PLACEHOLDER} `);

  const rawSegments = normalized.match(/[^.!?]+[.!?]+(?=\s|$)/g);
  if (!rawSegments) return [];

  const result: string[] = [];
  for (const seg of rawSegments) {
    const restored = seg.replace(/\u0001/g, '.').trim();
    const words = restored.split(/\s+/).filter(Boolean);
    if (words.length >= 4 && restored.length >= 22) {
      result.push(restored);
    }
  }
  return result;
}

export function normalizeSentenceFingerprint(sentence: string): string {
  return sentence
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Counts real, unique sentences strictly across main scientific prose fields
 * of an encyclopedia article (explicitly excluding headings, parameter tables,
 * references, image captions, and image attributions).
 */
export function collectArticleMainProseSentences(
  article: EncyclopediaArticle,
  lang: Lang = 'sk'
): {
  sentences: string[];
  uniqueSentences: string[];
  duplicateCount: number;
} {
  const proseBlocks: string[] = [
    article.summary?.[lang] ?? '',
    article.scientificOverview?.[lang] ?? '',
    article.geologyOrStructure?.[lang] ?? '',
    article.atmosphereOrMedium?.[lang] ?? '',
    article.moonsAndRings?.[lang] ?? '',
    article.originAndEvolution?.[lang] ?? '',
    article.observabilityFromEarth?.[lang] ?? '',
    article.arnutovceTelescopeNote?.[lang] ?? '',
  ];

  if (Array.isArray(article.extendedSections)) {
    for (const sec of article.extendedSections) {
      if (sec?.content?.[lang]) {
        proseBlocks.push(sec.content[lang]);
      }
    }
  }

  const allSentences: string[] = [];
  for (const block of proseBlocks) {
    const extracted = extractRealSentences(block);
    allSentences.push(...extracted);
  }

  const seen = new Set<string>();
  const uniqueSentences: string[] = [];
  let duplicateCount = 0;

  for (const sentence of allSentences) {
    const fp = normalizeSentenceFingerprint(sentence);
    if (!fp) continue;
    if (seen.has(fp)) {
      duplicateCount++;
    } else {
      seen.add(fp);
      uniqueSentences.push(sentence);
    }
  }

  return {
    sentences: allSentences,
    uniqueSentences,
    duplicateCount,
  };
}

export function analyzeArticleQuality(
  article: EncyclopediaArticle,
  lang: Lang = 'sk'
): EncyclopediaArticleQualityReport {
  const { sentences, uniqueSentences, duplicateCount } = collectArticleMainProseSentences(
    article,
    lang
  );
  const uniqueSentenceCount = uniqueSentences.length;
  const meetsMinSentences = uniqueSentenceCount >= MIN_SCIENTIFIC_SENTENCES;
  const imageStatus: ImageVerificationStatus =
    article.imageAttribution?.status ??
    (article.image && article.image.trim().length > 0 ? 'verified' : 'neutral_placeholder');
  const hasValidImage =
    Boolean(article.image && article.image.trim().length > 0) &&
    imageStatus !== 'neutral_placeholder';

  return {
    id: article.id,
    nameSk: article.name.sk,
    nameEn: article.name.en,
    scientificDesignation: article.scientificDesignation,
    category: article.category,
    subcategoryId: article.subcategoryId,
    uniqueSentenceCount,
    totalSentenceCount: sentences.length,
    duplicateSentenceCount: duplicateCount,
    meetsMinSentences,
    hasValidImage,
    imageStatus,
    isFullyProcessed: meetsMinSentences && hasValidImage && duplicateCount === 0,
    missingSentences: Math.max(0, MIN_SCIENTIFIC_SENTENCES - uniqueSentenceCount),
  };
}

export function auditEncyclopediaDatabase(
  articles: EncyclopediaArticle[],
  lang: Lang = 'sk'
): EncyclopediaDatabaseAuditReport {
  const totalCount = articles.length;
  let meeting30Count = 0;
  let under30Count = 0;
  let fullyProcessedCount = 0;
  let withRealPhotoCount = 0;
  let withScientificIllustrationCount = 0;
  let withArtisticRepresentationCount = 0;
  let withPlaceholderCount = 0;
  let minSentencesFound = totalCount > 0 ? Infinity : 0;
  let maxSentencesFound = 0;
  let totalSentencesSum = 0;
  let totalDuplicateSentences = 0;

  const categoryAccumulator = new Map<
    EncyclopediaCategoryId,
    { total: number; meeting30: number; withImg: number }
  >();
  const incompleteArticles: EncyclopediaArticleQualityReport[] = [];
  const under30Articles: EncyclopediaArticleQualityReport[] = [];

  for (const article of articles) {
    const report = analyzeArticleQuality(article, lang);
    totalSentencesSum += report.uniqueSentenceCount;
    totalDuplicateSentences += report.duplicateSentenceCount;

    if (report.uniqueSentenceCount < minSentencesFound) {
      minSentencesFound = report.uniqueSentenceCount;
    }
    if (report.uniqueSentenceCount > maxSentencesFound) {
      maxSentencesFound = report.uniqueSentenceCount;
    }

    if (report.meetsMinSentences) {
      meeting30Count++;
    } else {
      under30Count++;
      under30Articles.push(report);
    }

    if (report.isFullyProcessed) {
      fullyProcessedCount++;
    } else {
      incompleteArticles.push(report);
    }

    if (report.imageStatus === 'verified') withRealPhotoCount++;
    else if (report.imageStatus === 'scientific_visualization') withScientificIllustrationCount++;
    else if (report.imageStatus === 'artistic_representation') withArtisticRepresentationCount++;
    else withPlaceholderCount++;

    const prevCat = categoryAccumulator.get(article.category) ?? {
      total: 0,
      meeting30: 0,
      withImg: 0,
    };
    prevCat.total += 1;
    if (report.meetsMinSentences) prevCat.meeting30 += 1;
    if (report.hasValidImage) prevCat.withImg += 1;
    categoryAccumulator.set(article.category, prevCat);
  }

  if (minSentencesFound === Infinity) minSentencesFound = 0;

  const remainingCount = totalCount - fullyProcessedCount;
  const completionPercent =
    totalCount > 0 ? Math.round((fullyProcessedCount / totalCount) * 1000) / 10 : 0;

  const categoryBreakdown: CategoryQualitySummary[] = Array.from(
    categoryAccumulator.entries()
  ).map(([categoryId, data]) => ({
    categoryId,
    totalCount: data.total,
    meeting30Count: data.meeting30,
    under30Count: data.total - data.meeting30,
    withImageCount: data.withImg,
    completionPercent:
      data.total > 0 ? Math.round((data.meeting30 / data.total) * 1000) / 10 : 0,
  }));

  incompleteArticles.sort((a, b) => a.uniqueSentenceCount - b.uniqueSentenceCount);
  under30Articles.sort((a, b) => a.uniqueSentenceCount - b.uniqueSentenceCount);

  return {
    totalCount,
    meeting30Count,
    under30Count,
    fullyProcessedCount,
    remainingCount,
    completionPercent,
    withRealPhotoCount,
    withScientificIllustrationCount,
    withArtisticRepresentationCount,
    withPlaceholderCount,
    minSentencesFound,
    maxSentencesFound,
    avgSentencesFound: totalCount > 0 ? Math.round((totalSentencesSum / totalCount) * 10) / 10 : 0,
    totalDuplicateSentences,
    categoryBreakdown,
    incompleteArticles,
    under30Articles,
  };
}
