import { INITIAL_MAGAZINE_ARTICLES } from '../data/magazineData';
import {
  EditorialStatus,
  MagazineArticle,
  MagazineComment,
  MagazineUserSession,
} from '../types/magazine';
import { transitionArticleStatus } from './magazineLogic';

export interface ArticleRatingStats {
  sum: number;
  count: number;
  userVote?: number;
}

export interface AiScheduleConfig {
  enabled: boolean;
  cadenceDays: number;
  lastCheckedAt: string | null;
  lastRelevanceNote: string | null;
}

export interface MagazineStoreState {
  articles: MagazineArticle[];
  comments: MagazineComment[];
  ratings: Record<string, ArticleRatingStats>;
  favorites: string[];
  session: MagazineUserSession;
  aiSchedule: AiScheduleConfig;
}

const STORAGE_KEY = 'orion_magazin_dec2026_v2';

export const GUEST_MAGAZINE_SESSION: MagazineUserSession = {
  id: 'guest',
  username: '',
  displayName: '',
  email: '',
  role: 'member',
  isAuthenticated: false,
};

export function createDefaultMagazineState(): MagazineStoreState {
  return {
    articles: INITIAL_MAGAZINE_ARTICLES,
    comments: [],
    ratings: {},
    favorites: [],
    session: GUEST_MAGAZINE_SESSION,
    aiSchedule: {
      enabled: true,
      cadenceDays: 7,
      lastCheckedAt: null,
      lastRelevanceNote: null,
    },
  };
}

export function loadMagazineState(): MagazineStoreState {
  const fallback = createDefaultMagazineState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<MagazineStoreState>;

    // Merge initial articles so code updates to seed articles appear while keeping user/admin edits
    const savedArticles = Array.isArray(parsed.articles) ? parsed.articles : [];
    const byId = new Map<string, MagazineArticle>();
    for (const seed of INITIAL_MAGAZINE_ARTICLES) {
      byId.set(seed.id, seed);
    }
    for (const saved of savedArticles) {
      if (saved && saved.id) {
        // Hard guard: never let unapproved AI article appear auto-published from stale storage
        if (saved.generatedByAi && saved.status === 'Publikované' && !saved.approvedByAdmin) {
          byId.set(saved.id, { ...saved, status: 'Čaká na schválenie' });
        } else {
          byId.set(saved.id, saved);
        }
      }
    }

    return {
      articles: Array.from(byId.values()),
      comments: Array.isArray(parsed.comments) ? parsed.comments : [],
      ratings: parsed.ratings && typeof parsed.ratings === 'object' ? parsed.ratings : {},
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      session:
        parsed.session && typeof parsed.session === 'object' && parsed.session.isAuthenticated
          ? parsed.session
          : GUEST_MAGAZINE_SESSION,
      aiSchedule:
        parsed.aiSchedule && typeof parsed.aiSchedule === 'object'
          ? {
              enabled: parsed.aiSchedule.enabled ?? true,
              cadenceDays: parsed.aiSchedule.cadenceDays ?? 7,
              lastCheckedAt: parsed.aiSchedule.lastCheckedAt ?? null,
              lastRelevanceNote: parsed.aiSchedule.lastRelevanceNote ?? null,
            }
          : fallback.aiSchedule,
    };
  } catch {
    return fallback;
  }
}

export function saveMagazineState(state: MagazineStoreState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors if blocked
  }
}

export function computeRatingsSummary(
  ratings: Record<string, ArticleRatingStats>
): Record<string, { average: number; count: number; userVote?: number }> {
  const out: Record<string, { average: number; count: number; userVote?: number }> = {};
  for (const [id, entry] of Object.entries(ratings)) {
    if (!entry || entry.count <= 0) continue;
    out[id] = {
      average: Number((entry.sum / entry.count).toFixed(1)),
      count: entry.count,
      userVote: entry.userVote,
    };
  }
  return out;
}

export function applyArticleRating(
  state: MagazineStoreState,
  articleId: string,
  stars: number
): MagazineStoreState {
  const clamped = Math.max(1, Math.min(5, Math.round(stars)));
  const existing = state.ratings[articleId];
  let nextStats: ArticleRatingStats;
  if (!existing) {
    nextStats = { sum: clamped, count: 1, userVote: clamped };
  } else if (existing.userVote) {
    nextStats = {
      sum: existing.sum - existing.userVote + clamped,
      count: existing.count,
      userVote: clamped,
    };
  } else {
    nextStats = {
      sum: existing.sum + clamped,
      count: existing.count + 1,
      userVote: clamped,
    };
  }

  return {
    ...state,
    ratings: {
      ...state.ratings,
      [articleId]: nextStats,
    },
  };
}

export function applyToggleFavorite(
  state: MagazineStoreState,
  articleId: string
): MagazineStoreState {
  const exists = state.favorites.includes(articleId);
  return {
    ...state,
    favorites: exists
      ? state.favorites.filter((id) => id !== articleId)
      : [articleId, ...state.favorites],
  };
}

export function applyAddComment(
  state: MagazineStoreState,
  articleId: string,
  text: string
): { state: MagazineStoreState; error?: string } {
  if (!state.session.isAuthenticated) {
    return {
      state,
      error: 'Komentáre môžu pridávať iba registrovaní a prihlásení používatelia.',
    };
  }
  const clean = text.trim();
  if (clean.length < 3) {
    return {
      state,
      error: 'Komentár musí obsahovať aspoň 3 znaky.',
    };
  }
  if (clean.length > 1500) {
    return {
      state,
      error: 'Komentár môže mať maximálne 1 500 znakov.',
    };
  }

  const newComment: MagazineComment = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    articleId,
    authorId: state.session.id,
    authorName: state.session.displayName || state.session.username,
    authorUsername: state.session.username,
    text: clean,
    createdAt: new Date().toISOString(),
    moderatedStatus: 'visible',
  };

  return {
    state: {
      ...state,
      comments: [newComment, ...state.comments],
    },
  };
}

export function applyModerateComment(
  state: MagazineStoreState,
  commentId: string,
  action: 'remove' | 'restore' | 'delete',
  reason?: string
): MagazineStoreState {
  if (action === 'delete') {
    return {
      ...state,
      comments: state.comments.filter((c) => c.id !== commentId),
    };
  }
  return {
    ...state,
    comments: state.comments.map((c) =>
      c.id === commentId
        ? {
            ...c,
            moderatedStatus: action === 'remove' ? 'removed' : 'visible',
            moderationReason: action === 'remove' ? reason || 'Odstránené moderátorom' : undefined,
          }
        : c
    ),
  };
}

export function applyArticleStatus(
  state: MagazineStoreState,
  articleId: string,
  nextStatus: EditorialStatus,
  options?: { scheduledPublishAt?: string; archived?: boolean }
): MagazineStoreState {
  return {
    ...state,
    articles: state.articles.map((art) =>
      art.id === articleId ? transitionArticleStatus(art, nextStatus, options) : art
    ),
  };
}

export function applyUpsertArticle(
  state: MagazineStoreState,
  article: MagazineArticle
): MagazineStoreState {
  const exists = state.articles.some((a) => a.id === article.id);
  const nextArticles = exists
    ? state.articles.map((a) => (a.id === article.id ? article : a))
    : [article, ...state.articles];

  return {
    ...state,
    articles: nextArticles,
  };
}
