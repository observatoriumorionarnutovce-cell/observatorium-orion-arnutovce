import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MAGAZINE_CATEGORIES,
  STATIC_MAGAZINE_EVENTS,
} from '../data/magazineData';
import { IMAGES } from '../data/observatoryData';
import {
  EditorialStatus,
  MagazineArticle,
  MagazineCategory,
  MagazineCategoryId,
  MagazineFilterCriteria,
  MagazineTag,
  MagazineViewMode,
} from '../types/magazine';
import { NavigateFn } from '../types/navigation';
import {
  computeArticleTags,
  filterAndSortArticles,
  formatDateSk,
  generateAutoCalendarEvents,
  getArticleReadingTime,
  getPublicArticles,
  getRelatedArticles,
  getRelatedEvents,
} from '../utils/magazineLogic';
import {
  AiScheduleConfig,
  applyAddComment,
  applyArticleRating,
  applyArticleStatus,
  applyModerateComment,
  applyToggleFavorite,
  applyUpsertArticle,
  computeRatingsSummary,
  GUEST_MAGAZINE_SESSION,
  loadMagazineState,
  MagazineStoreState,
  saveMagazineState,
} from '../utils/magazineStore';
import {
  approveAdminMagazineArticle,
  archiveAdminMagazineArticle,
  deleteAdminMagazineArticle,
  fetchAdminMagazineArticles,
  fetchAdminMagazineStatus,
  fetchPublicMagazineArticles,
  MagazineDbStatus,
  restoreAdminMagazineArticle,
  saveAdminMagazineArticle,
  syncSeedMagazineArticles,
  unapproveAdminMagazineArticle,
} from '../utils/magazineApiClient';
import { MagazineAdminPanel } from '../components/magazine/MagazineAdminPanel';
import { MagazineArticleDetail } from '../components/magazine/MagazineArticleDetail';
import { MagazineCategoryPage } from '../components/magazine/MagazineCategoryPage';
import {
  MagazineEventDetail,
  MagazineEventsOverview,
} from '../components/magazine/MagazineEventsView';
import { OrionParallaxHero } from '../components/OrionParallaxHero';
import { SmartImage } from '../components/SmartImage';

interface MagazinPageProps {
  onNavigate: NavigateFn;
  initialView?: MagazineViewMode;
  initialArticleSlug?: string;
  initialCategorySlug?: string;
  initialEventSlug?: string;
  onActiveArticleChange?: (
    article: MagazineArticle | null,
    category?: MagazineCategory
  ) => void;
}

const DEFAULT_FILTERS: MagazineFilterCriteria = {
  query: '',
  categoryId: 'all',
  tag: 'all',
  astronomicalObject: '',
  sourceOrganization: '',
  dateFrom: '',
  dateTo: '',
  sortBy: 'newest',
};

const TAG_OPTIONS: (MagazineTag | 'all')[] = [
  'all',
  'Najnovšie',
  'Odporúčané',
  'Vedecký objav',
  'Kozmonautika',
  'Astronomická udalosť',
  'Aktualizované',
  'Populárne',
];

export function MagazinPage({
  onNavigate,
  initialView = 'home',
  initialArticleSlug,
  initialCategorySlug,
  initialEventSlug,
  onActiveArticleChange,
}: MagazinPageProps) {
  const [store, setStore] = useState<MagazineStoreState>(() => loadMagazineState());
  const [viewMode, setViewMode] = useState<MagazineViewMode>(initialView);
  const [selectedArticleSlug, setSelectedArticleSlug] = useState<string | undefined>(
    initialArticleSlug
  );
  const [selectedCategoryId, setSelectedCategoryId] = useState<MagazineCategoryId>(() => {
    const matched = MAGAZINE_CATEGORIES.find(
      (c) => c.slug === initialCategorySlug || c.id === initialCategorySlug
    );
    return matched ? matched.id : 'astronomicke-novinky';
  });
  const [selectedEventSlug, setSelectedEventSlug] = useState<string | undefined>(
    initialEventSlug
  );
  const [filters, setFilters] = useState<MagazineFilterCriteria>(DEFAULT_FILTERS);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [dbStatus, setDbStatus] = useState<MagazineDbStatus | null>(null);

  const articlesSectionRef = useRef<HTMLDivElement>(null);
  const categoriesSectionRef = useRef<HTMLElement>(null);
  const adminLoadedRef = useRef<boolean>(false);

  // Persist consent-guarded store updates
  useEffect(() => {
    saveMagazineState(store);
  }, [store]);

  // Hydrate public published articles from backend Supabase feed on mount
  useEffect(() => {
    let active = true;
    async function loadPublicFeed() {
      const feed = await fetchPublicMagazineArticles();
      if (!active || !feed || !feed.ok) return;
      if (feed.source === 'supabase' && feed.dbAvailable && !adminLoadedRef.current) {
        const verifiedPublic = getPublicArticles(feed.articles);
        const publicIds = new Set(verifiedPublic.map((a) => a.id));
        setStore((prev) => {
          const nonPublished = prev.articles.filter(
            (a) => a.status !== 'Publikované' && !publicIds.has(a.id)
          );
          return {
            ...prev,
            articles: [...verifiedPublic, ...nonPublished],
          };
        });
      }
    }
    loadPublicFeed();
    return () => {
      active = false;
    };
  }, []);

  // Sync incoming external route prop updates
  useEffect(() => {
    setViewMode(initialView);
    if (initialArticleSlug !== undefined) setSelectedArticleSlug(initialArticleSlug);
    if (initialEventSlug !== undefined) setSelectedEventSlug(initialEventSlug);
    if (initialCategorySlug) {
      const cat = MAGAZINE_CATEGORIES.find(
        (c) => c.slug === initialCategorySlug || c.id === initialCategorySlug
      );
      if (cat) setSelectedCategoryId(cat.id);
    }
  }, [initialView, initialArticleSlug, initialCategorySlug, initialEventSlug]);

  const ratingsSummary = useMemo(
    () => computeRatingsSummary(store.ratings),
    [store.ratings]
  );

  const allEvents = useMemo(
    () => generateAutoCalendarEvents(STATIC_MAGAZINE_EVENTS),
    []
  );

  const publicArticles = useMemo(
    () => getPublicArticles(store.articles),
    [store.articles]
  );

  const featuredArticle = useMemo(() => {
    return (
      publicArticles.find((a) => a.isFeatured) ||
      publicArticles[0] ||
      null
    );
  }, [publicArticles]);

  const filteredArticles = useMemo(() => {
    return filterAndSortArticles(store.articles, filters, ratingsSummary);
  }, [store.articles, filters, ratingsSummary]);

  const hasActiveFilters = useMemo(() => {
    return (
      filters.query !== '' ||
      filters.categoryId !== 'all' ||
      filters.tag !== 'all' ||
      filters.astronomicalObject !== '' ||
      filters.sourceOrganization !== '' ||
      filters.dateFrom !== '' ||
      filters.dateTo !== '' ||
      filters.sortBy !== 'newest'
    );
  }, [filters]);

  const distinctObjects = useMemo(() => {
    const set = new Set<string>();
    for (const art of publicArticles) {
      for (const obj of art.astronomicalObjects) {
        set.add(obj);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'sk'));
  }, [publicArticles]);

  const distinctOrgs = useMemo(() => {
    const set = new Set<string>();
    for (const art of publicArticles) {
      for (const org of art.sourceOrganizations) {
        set.add(org);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'sk'));
  }, [publicArticles]);

  const activeArticle = useMemo(() => {
    if (viewMode !== 'article' || !selectedArticleSlug) return null;
    return publicArticles.find((a) => a.slug === selectedArticleSlug) || null;
  }, [viewMode, selectedArticleSlug, publicArticles]);

  const activeCategory = useMemo(
    () => MAGAZINE_CATEGORIES.find((c) => c.id === selectedCategoryId) || MAGAZINE_CATEGORIES[0],
    [selectedCategoryId]
  );

  const activeEvent = useMemo(() => {
    if (viewMode !== 'event-detail' || !selectedEventSlug) return null;
    return allEvents.find((e) => e.slug === selectedEventSlug) || allEvents[0] || null;
  }, [viewMode, selectedEventSlug, allEvents]);

  // Report active article metadata to App.tsx for live SEO <title>, <meta>, OG & JSON-LD
  useEffect(() => {
    if (!onActiveArticleChange) return;
    if (viewMode === 'article' && activeArticle) {
      const cat = MAGAZINE_CATEGORIES.find((c) => c.id === activeArticle.categoryId);
      onActiveArticleChange(activeArticle, cat);
    } else {
      onActiveArticleChange(null, viewMode === 'category' ? activeCategory : undefined);
    }
  }, [viewMode, activeArticle, activeCategory, onActiveArticleChange]);

  // Internal magazine navigation helper updating URL hash + scrolling smoothly
  const goMagazinView = useCallback(
    (
      mode: MagazineViewMode,
      opts?: { slug?: string; categoryId?: MagazineCategoryId; eventSlug?: string }
    ) => {
      setViewMode(mode);
      if (mode === 'article' && opts?.slug) {
        setSelectedArticleSlug(opts.slug);
        window.location.hash = `#magazin/clanok/${opts.slug}`;
      } else if (mode === 'category' && opts?.categoryId) {
        setSelectedCategoryId(opts.categoryId);
        const cat = MAGAZINE_CATEGORIES.find((c) => c.id === opts.categoryId);
        window.location.hash = `#magazin/kategoria/${cat?.slug || opts.categoryId}`;
      } else if (mode === 'event-detail' && opts?.eventSlug) {
        setSelectedEventSlug(opts.eventSlug);
        window.location.hash = `#magazin/udalost/${opts.eventSlug}`;
      } else if (mode === 'events') {
        window.location.hash = '#magazin/udalosti';
      } else if (mode === 'favorites') {
        window.location.hash = '#magazin/oblubene';
      } else if (mode === 'admin') {
        window.location.hash = '#magazin/administracia';
      } else {
        window.location.hash = '#magazin';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleRateArticle = useCallback((articleId: string, stars: number) => {
    setStore((prev) => applyArticleRating(prev, articleId, stars));
  }, []);

  const handleToggleFavorite = useCallback((articleId: string) => {
    setStore((prev) => applyToggleFavorite(prev, articleId));
  }, []);

  const handleSubmitComment = useCallback(
    (articleId: string, text: string) => {
      let resultError: string | undefined;
      setStore((prev) => {
        const res = applyAddComment(prev, articleId, text);
        resultError = res.error;
        return res.state;
      });
      return { error: resultError };
    },
    []
  );

  const handleModerateComment = useCallback(
    (commentId: string, action: 'remove' | 'restore' | 'delete') => {
      setStore((prev) => applyModerateComment(prev, commentId, action));
    },
    []
  );

  const handleSignInMember = useCallback(
    (displayName: string, username: string, email: string) => {
      setStore((prev) => ({
        ...prev,
        session: {
          id: `usr-${username}`,
          username,
          displayName,
          email,
          role: 'member',
          isAuthenticated: true,
        },
      }));
    },
    []
  );

  const refreshAdminPersistence = useCallback(async () => {
    const [statusRes, adminFeed] = await Promise.all([
      fetchAdminMagazineStatus(),
      fetchAdminMagazineArticles(),
    ]);
    if (statusRes) {
      setDbStatus(statusRes);
    }
    if (adminFeed && adminFeed.ok && adminFeed.source === 'supabase' && adminFeed.dbAvailable) {
      adminLoadedRef.current = true;
      setStore((prev) => ({
        ...prev,
        articles: adminFeed.articles,
      }));
    }
  }, []);

  const handleSignInAdmin = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      session: {
        id: 'admin-orion',
        username: 'redakcia_orion',
        displayName: 'Redakcia Observatória Orion',
        email: 'observatoriumorionarnutovce@gmail.com',
        role: 'admin',
        isAuthenticated: true,
      },
    }));
    void refreshAdminPersistence();
  }, [refreshAdminPersistence]);

  const handleSignOut = useCallback(() => {
    adminLoadedRef.current = false;
    setDbStatus(null);
    setStore((prev) => ({
      ...prev,
      session: GUEST_MAGAZINE_SESSION,
    }));
  }, []);

  const handleUpdateStatus = useCallback(
    async (
      articleId: string,
      status: EditorialStatus,
      options?: { scheduledPublishAt?: string; archived?: boolean }
    ): Promise<{ ok: boolean; error?: string }> => {
      const existing = store.articles.find((a) => a.id === articleId);
      let result;

      if (options?.archived === true) {
        result = await archiveAdminMagazineArticle(articleId);
      } else if (options?.archived === false && existing?.archived) {
        result = await restoreAdminMagazineArticle(articleId);
      } else if (status === 'Schválené') {
        result = await approveAdminMagazineArticle(articleId, false);
      } else if (status === 'Publikované') {
        result = await approveAdminMagazineArticle(articleId, true);
      } else if (
        (status === 'Čaká na schválenie' || status === 'Rozpracované') &&
        existing?.approvedByAdmin
      ) {
        result = await unapproveAdminMagazineArticle(articleId);
      } else if (existing) {
        const updatedDraft = applyArticleStatus(store, articleId, status, options).articles.find(
          (a) => a.id === articleId
        );
        if (!updatedDraft) {
          return { ok: false, error: 'Článok sa nenašiel.' };
        }
        result = await saveAdminMagazineArticle(updatedDraft, false);
      } else {
        return { ok: false, error: 'Článok sa nenašiel.' };
      }

      if (!result.ok || !result.data) {
        return {
          ok: false,
          error: result.error || 'Zmena stavu článku v databáze Supabase zlyhala.',
        };
      }

      setStore((prev) => applyUpsertArticle(prev, result.data!));
      return { ok: true };
    },
    [store]
  );

  const handleSaveArticle = useCallback(
    async (
      article: MagazineArticle,
      isNew?: boolean
    ): Promise<{ ok: boolean; error?: string }> => {
      const creating =
        typeof isNew === 'boolean' ? isNew : !store.articles.some((a) => a.id === article.id);
      const res = await saveAdminMagazineArticle(article, creating);
      if (!res.ok || !res.data) {
        return {
          ok: false,
          error: res.error || 'Uloženie článku do databázy Supabase zlyhalo.',
        };
      }
      setStore((prev) => applyUpsertArticle(prev, res.data!));
      return { ok: true };
    },
    [store.articles]
  );

  const handleDeleteArticle = useCallback(
    async (articleId: string): Promise<{ ok: boolean; error?: string }> => {
      const res = await deleteAdminMagazineArticle(articleId);
      if (!res.ok) {
        return {
          ok: false,
          error: res.error || 'Odstránenie článku z databázy Supabase zlyhalo.',
        };
      }
      setStore((prev) => ({
        ...prev,
        articles: prev.articles.filter((a) => a.id !== articleId),
      }));
      return { ok: true };
    },
    []
  );

  const handleSyncSeedArticles = useCallback(async (): Promise<{
    ok: boolean;
    message?: string;
    error?: string;
  }> => {
    const res = await syncSeedMagazineArticles();
    if (!res.ok || !res.data) {
      return {
        ok: false,
        error: res.error || 'Synchronizácia predvolených článkov do Supabase zlyhala.',
      };
    }
    await refreshAdminPersistence();
    return {
      ok: true,
      message: `Synchronizácia dokončená: pridaných ${res.data.inserted}, existujúcich zachovaných ${res.data.skipped}.`,
    };
  }, [refreshAdminPersistence]);

  const handleUpdateAiSchedule = useCallback((patch: Partial<AiScheduleConfig>) => {
    setStore((prev) => ({
      ...prev,
      aiSchedule: { ...prev.aiSchedule, ...patch },
    }));
  }, []);

  const favoriteArticles = useMemo(() => {
    const favSet = new Set(store.favorites);
    return publicArticles.filter((a) => favSet.has(a.id));
  }, [publicArticles, store.favorites]);

  const pendingDraftsCount = useMemo(
    () =>
      store.articles.filter(
        (a) => !a.archived && (a.status === 'Čaká na schválenie' || a.status === 'Rozpracované')
      ).length,
    [store.articles]
  );

  // Compact Magazine Sub-Nav Strip shared across portal views
  const renderSubNav = () => (
    <div className="border-b border-outline-variant/30 bg-surface-container-lowest/85 backdrop-blur-md sticky top-16 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 overflow-x-auto">
        <nav aria-label="Navigácia magazínu" className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => goMagazinView('home')}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'home'
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            Prehľad magazínu
          </button>
          <button
            type="button"
            onClick={() => {
              if (viewMode !== 'home') {
                goMagazinView('category', { categoryId: activeCategory.id });
              } else {
                categoriesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'category'
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            Kategórie (10)
          </button>
          <button
            type="button"
            onClick={() => goMagazinView('events')}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'events' || viewMode === 'event-detail'
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            Astronomické dianie
          </button>
          <button
            type="button"
            onClick={() => goMagazinView('favorites')}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === 'favorites'
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            Obľúbené ({favoriteArticles.length})
          </button>
          <button
            type="button"
            onClick={() => goMagazinView('admin')}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
              viewMode === 'admin'
                ? 'bg-primary text-on-primary font-semibold'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
            }`}
          >
            <span>Administrácia</span>
            {pendingDraftsCount > 0 && (
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-mono border ${
                  viewMode === 'admin'
                    ? 'bg-on-primary/15 text-on-primary border-on-primary/35'
                    : 'bg-[#E6AC49]/15 text-[#F59E0B] border-[#F59E0B]/40'
                }`}
              >
                {pendingDraftsCount}
              </span>
            )}
          </button>
        </nav>

        <span className="hidden lg:inline-block text-[11px] font-mono text-on-surface-variant shrink-0">
          Publikované články: {publicArticles.length}
        </span>
      </div>
    </div>
  );

  // Route 1: Standalone Article Detail View
  if (viewMode === 'article' && activeArticle) {
    const artCat = MAGAZINE_CATEGORIES.find((c) => c.id === activeArticle.categoryId);
    const relArticles = getRelatedArticles(activeArticle, store.articles, 3);
    const relEvents = getRelatedEvents(activeArticle, allEvents, 2);

    return (
      <div className="w-full">
        {renderSubNav()}
        <MagazineArticleDetail
          article={activeArticle}
          category={artCat}
          relatedArticles={relArticles}
          relatedEvents={relEvents}
          ratingSummary={ratingsSummary[activeArticle.id]}
          isFavorite={store.favorites.includes(activeArticle.id)}
          onBackHome={() => goMagazinView('home')}
          onSelectCategory={(catId) => goMagazinView('category', { categoryId: catId })}
          onSelectArticle={(slug) => goMagazinView('article', { slug })}
          onSelectEvent={(slug) => goMagazinView('event-detail', { eventSlug: slug })}
          onRateArticle={handleRateArticle}
          onToggleFavorite={handleToggleFavorite}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  // Route 2: Dedicated Category View
  if (viewMode === 'category') {
    return (
      <div className="w-full">
        {renderSubNav()}
        <MagazineCategoryPage
          category={activeCategory}
          allCategories={MAGAZINE_CATEGORIES}
          articles={store.articles}
          ratingsSummary={ratingsSummary}
          onSelectCategory={(catId) => goMagazinView('category', { categoryId: catId })}
          onSelectArticle={(slug) => goMagazinView('article', { slug })}
          onBackHome={() => goMagazinView('home')}
        />
      </div>
    );
  }

  // Route 3: Events Calendar Overview
  if (viewMode === 'events') {
    return (
      <div className="w-full">
        {renderSubNav()}
        <MagazineEventsOverview
          events={allEvents}
          articles={store.articles}
          onSelectEvent={(slug) => goMagazinView('event-detail', { eventSlug: slug })}
          onSelectArticle={(slug) => goMagazinView('article', { slug })}
          onBackHome={() => goMagazinView('home')}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  // Route 4: Event Detail Page
  if (viewMode === 'event-detail' && activeEvent) {
    return (
      <div className="w-full">
        {renderSubNav()}
        <MagazineEventDetail
          event={activeEvent}
          articles={store.articles}
          onBackEvents={() => goMagazinView('events')}
          onSelectArticle={(slug) => goMagazinView('article', { slug })}
          onNavigate={onNavigate}
        />
      </div>
    );
  }

  // Route 5: User Favorites List
  if (viewMode === 'favorites') {
    return (
      <div className="w-full">
        {renderSubNav()}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12 min-h-[70vh]">
          <button
            type="button"
            onClick={() => goMagazinView('home')}
            className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-primary transition-colors mb-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Späť na Astronomický magazín</span>
          </button>
          <h1 className="font-display-md text-3xl sm:text-4xl text-on-surface">
            Moje obľúbené články ({favoriteArticles.length})
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant mt-2 mb-8">
            Uložené vedecké články a pozorovacie sprievodce pre rýchly návrat.
          </p>

          {favoriteArticles.length === 0 ? (
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-8 text-center">
              <p className="text-on-surface-variant mb-4">
                Zatiaľ nemáte uložené žiadne obľúbené články. V ľubovoľnom článku kliknite na „Pridať do obľúbených“.
              </p>
              <button
                type="button"
                onClick={() => goMagazinView('home')}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Objaviť články
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {favoriteArticles.map((art) => {
                const cat = MAGAZINE_CATEGORIES.find((c) => c.id === art.categoryId);
                return (
                  <div
                    key={art.id}
                    className="rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/45 flex flex-col"
                  >
                    <button
                      type="button"
                      onClick={() => goMagazinView('article', { slug: art.slug })}
                      className="text-left flex-1 flex flex-col cursor-pointer group"
                    >
                      <div className="aspect-[16/10] w-full bg-black overflow-hidden">
                        <SmartImage
                          src={art.heroImage}
                          alt={art.heroAlt || art.title}
                          fallbackTitle={art.title}
                          placeholderLabel={cat?.title || 'Astronomický magazín'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                      <div className="p-5 flex flex-col gap-2">
                        <span className="text-[11px] font-mono text-celestial-gold">
                          {cat?.title} · {formatDateSk(art.publishedAt)}
                        </span>
                        <h2 className="font-headline-sm text-lg text-on-surface group-hover:text-primary transition-colors">
                          {art.title}
                        </h2>
                        <p className="text-xs text-on-surface-variant line-clamp-3">
                          {art.intro}
                        </p>
                      </div>
                    </button>
                    <div className="px-5 pb-4 pt-2 flex justify-between items-center border-t border-outline-variant/25">
                      <button
                        type="button"
                        onClick={() => goMagazinView('article', { slug: art.slug })}
                        className="text-xs font-semibold text-primary cursor-pointer"
                      >
                        Čítať článok →
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleFavorite(art.id)}
                        className="text-xs text-on-surface-variant hover:text-error cursor-pointer"
                      >
                        Odobrať
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Route 6: Editorial Admin CMS & AI Workflow
  if (viewMode === 'admin') {
    return (
      <div className="w-full">
        {renderSubNav()}
        <MagazineAdminPanel
          articles={store.articles}
          categories={MAGAZINE_CATEGORIES}
          events={allEvents}
          session={store.session}
          aiSchedule={store.aiSchedule}
          dbStatus={dbStatus}
          onUpdateStatus={handleUpdateStatus}
          onSaveArticle={handleSaveArticle}
          onDeleteArticle={handleDeleteArticle}
          onSyncSeed={handleSyncSeedArticles}
          onUpdateAiSchedule={handleUpdateAiSchedule}
          onSignInAdmin={handleSignInAdmin}
          onSignOutAdmin={handleSignOut}
          onOpenArticle={(slug) => goMagazinView('article', { slug })}
          onOpenEncyclopediaObject={(articleId) =>
            onNavigate('encyklopedia', { encyclopediaArticleId: articleId })
          }
          onNavigate={onNavigate}
          onBackHome={() => goMagazinView('home')}
        />
      </div>
    );
  }

  // Route 7: Magazine Home Overview (§2)
  const latestNonFeatured = filteredArticles.filter(
    (a) => hasActiveFilters || a.id !== featuredArticle?.id
  );

  return (
    <div className="w-full bg-transparent">
      {renderSubNav()}

      {/* 2.1 Úvodná sekcia */}
      <OrionParallaxHero
        bgImage={IMAGES.jwstPillars}
        bgAlt="Stĺpy stvorenia v hmlovine Orol (M16) zachytené teleskopom Jamesa Webba"
        badgeText="Vedecký informačný portál Observatória Orion"
        badgeIcon="auto_stories"
        align="left"
        heightClass="min-h-[450px] sm:min-h-[520px]"
        title={
          <span className="text-white">
            Astronomický{' '}
            <span className="text-celestial-gold">magazín</span>
          </span>
        }
        description="Objavuj vesmír, spoznávaj najnovšie astronomické objavy a sleduj fascinujúce príbehy z kozmu."
        photoCaption="Snímka: NASA, ESA, CSA, STScI · Stĺpy stvorenia (JWST)"
        rightSlot={
          featuredArticle && (
            <button
              type="button"
              onClick={() => goMagazinView('article', { slug: featuredArticle.slug })}
              className="w-full max-w-md text-left rounded-2xl overflow-hidden bg-[#0D1323]/92 backdrop-blur-xl border border-celestial-gold/35 hover:border-celestial-gold transition-colors shadow-2xl cursor-pointer group"
            >
              <div className="aspect-[16/9] w-full bg-black overflow-hidden">
                <SmartImage
                  src={featuredArticle.heroImage}
                  alt={featuredArticle.heroAlt || featuredArticle.title}
                  fallbackTitle={featuredArticle.title}
                  placeholderLabel="Astronomický magazín"
                  loading="eager"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4 sm:p-5 flex flex-col gap-1.5">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-celestial-gold">
                  Hlavný článok vydania · {formatDateSk(featuredArticle.publishedAt)}
                </span>
                <h2 className="font-headline-sm text-lg text-white group-hover:text-celestial-gold transition-colors leading-snug">
                  {featuredArticle.title}
                </h2>
                <span className="text-xs text-slate-300 mt-1">Otvoriť článok →</span>
              </div>
            </button>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-3 mt-2">
          <button
            type="button"
            onClick={() =>
              articlesSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
            }
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer shadow-lg whitespace-nowrap"
          >
            <span>Objaviť články</span>
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_downward
            </span>
          </button>
          <button
            type="button"
            onClick={() => goMagazinView('events')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-white font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px] text-celestial-gold" aria-hidden="true">
              event
            </span>
            <span>Astronomické dianie</span>
          </button>
        </div>
      </OrionParallaxHero>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col gap-14">
        {/* 2.2 Odporúčaný článok */}
        {featuredArticle && !hasActiveFilters && (
          <section aria-label="Odporúčaný článok">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-celestial-gold">
                Odporúčaný článok
              </span>
              <span className="text-xs text-on-surface-variant">
                Autor: {featuredArticle.author}
              </span>
            </div>

            <button
              type="button"
              onClick={() => goMagazinView('article', { slug: featuredArticle.slug })}
              className="group w-full text-left rounded-3xl overflow-hidden bg-surface-container-low/95 border border-outline-variant/50 hover:border-primary/65 grid grid-cols-1 lg:grid-cols-12 shadow-2xl transition-colors cursor-pointer"
            >
              <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:min-h-[380px] bg-black overflow-hidden">
                <SmartImage
                  src={featuredArticle.heroImage}
                  alt={featuredArticle.heroAlt || featuredArticle.title}
                  fallbackTitle={featuredArticle.title}
                  placeholderLabel="Odporúčaný článok"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center gap-3.5">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-celestial-gold uppercase tracking-wider">
                    {MAGAZINE_CATEGORIES.find((c) => c.id === featuredArticle.categoryId)?.title}
                  </span>
                  <span className="text-on-surface-variant">·</span>
                  <span className="text-on-surface-variant">
                    {formatDateSk(featuredArticle.publishedAt)}
                  </span>
                  <span className="text-on-surface-variant">·</span>
                  <span className="text-slate-300">
                    {getArticleReadingTime(featuredArticle)} min čítania
                  </span>
                </div>
                <h2 className="font-display-sm text-2xl sm:text-3xl text-on-surface group-hover:text-primary transition-colors leading-tight">
                  {featuredArticle.title}
                </h2>
                <p className="text-sm sm:text-base text-on-surface-variant leading-relaxed">
                  {featuredArticle.intro}
                </p>
                <div className="pt-3 flex items-center justify-between border-t border-outline-variant/30 text-xs sm:text-sm">
                  <span className="text-on-surface-variant">
                    {featuredArticle.verificationLevel}
                  </span>
                  <span className="text-primary font-semibold inline-flex items-center gap-1">
                    <span>Prečítať článok</span>
                    <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                      arrow_forward
                    </span>
                  </span>
                </div>
              </div>
            </button>
          </section>
        )}

        {/* 7. Pokročilé vyhľadávanie a filtrovanie + 2.3 Najnovšie články */}
        <section ref={articlesSectionRef} aria-label="Vyhľadávanie a najnovšie články">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-celestial-gold">
                Redakčný výber a archív
              </span>
              <h2 className="font-headline-md text-2xl sm:text-3xl text-on-surface mt-1">
                {hasActiveFilters
                  ? `Výsledky vyhľadávania (${filteredArticles.length})`
                  : 'Najnovšie články'}
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShowAdvancedFilters((s) => !s)}
                className="px-3.5 py-2 rounded-xl bg-surface-container-low border border-outline-variant/45 text-xs font-medium text-on-surface hover:border-primary/50 transition-colors cursor-pointer"
              >
                {showAdvancedFilters ? 'Skryť pokročilé filtre' : 'Pokročilé filtre'}
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setFilters(DEFAULT_FILTERS)}
                  className="px-3.5 py-2 rounded-xl bg-primary/15 border border-primary/40 text-xs font-semibold text-primary cursor-pointer"
                >
                  Zrušiť filtre
                </button>
              )}
            </div>
          </div>

          {/* Search & Filter Panel */}
          <div className="rounded-2xl bg-surface-container-low/90 border border-outline-variant/45 p-4 mb-8 flex flex-col gap-3">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <input
                type="search"
                value={filters.query}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, query: e.target.value }))
                }
                placeholder="Hľadať podľa názvu, kľúčových slov alebo témy…"
                aria-label="Hľadať v magazíne"
                className="md:col-span-2 px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
              />
              <select
                value={filters.categoryId}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    categoryId: e.target.value as MagazineCategoryId | 'all',
                  }))
                }
                aria-label="Filtrovať podľa kategórie"
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
              >
                <option value="all">Všetky kategórie (10)</option>
                {MAGAZINE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.number}. {c.title}
                  </option>
                ))}
              </select>
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as MagazineFilterCriteria['sortBy'],
                  }))
                }
                aria-label="Zoradiť výsledky"
                className="px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-sm text-on-surface"
              >
                <option value="newest">Najnovšie prvé</option>
                <option value="oldest">Najstaršie prvé</option>
                <option value="title">Abecedne (A–Z)</option>
                <option value="popular">Najlepšie hodnotené</option>
              </select>
            </div>

            {showAdvancedFilters && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-outline-variant/30">
                <select
                  value={filters.tag}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      tag: e.target.value as MagazineTag | 'all',
                    }))
                  }
                  aria-label="Štítok článku"
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs sm:text-sm text-on-surface"
                >
                  {TAG_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t === 'all' ? 'Všetky štítky' : t}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.astronomicalObject}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      astronomicalObject: e.target.value,
                    }))
                  }
                  aria-label="Astronomický objekt"
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs sm:text-sm text-on-surface"
                >
                  <option value="">Všetky objekty</option>
                  {distinctObjects.map((obj) => (
                    <option key={obj} value={obj}>
                      {obj}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.sourceOrganization}
                  onChange={(e) =>
                    setFilters((f) => ({
                      ...f,
                      sourceOrganization: e.target.value,
                    }))
                  }
                  aria-label="Zdrojová organizácia"
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs sm:text-sm text-on-surface"
                >
                  <option value="">Všetky organizácie (ESO, NASA, ESA…)</option>
                  {distinctOrgs.map((org) => (
                    <option key={org} value={org}>
                      {org}
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, dateFrom: e.target.value }))
                  }
                  aria-label="Publikované od dátumu"
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs sm:text-sm text-on-surface"
                />

                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, dateTo: e.target.value }))
                  }
                  aria-label="Publikované do dátumu"
                  className="px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/45 text-xs sm:text-sm text-on-surface"
                />
              </div>
            )}
          </div>

          {/* Magazine Asymmetric Grid (Large, Medium & Small Cards) */}
          {latestNonFeatured.length === 0 ? (
            <div className="rounded-2xl bg-surface-container-low border border-outline-variant/40 p-8 text-center">
              <p className="text-on-surface-variant mb-4">
                Nenašli sa žiadne publikované články zodpovedajúce zvoleným filtrom.
              </p>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-sm font-semibold cursor-pointer"
              >
                Zobraziť všetky články
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {latestNonFeatured.map((art, idx) => {
                const cat = MAGAZINE_CATEGORIES.find((c) => c.id === art.categoryId);
                const tags = computeArticleTags(art);
                const isLead = !hasActiveFilters && (art.cardVariant === 'large' || idx === 0);
                const isCompact = !hasActiveFilters && art.cardVariant === 'small';

                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => goMagazinView('article', { slug: art.slug })}
                    className={`group text-left rounded-2xl overflow-hidden bg-surface-container-low/95 border border-outline-variant/45 hover:border-primary/65 transition-colors cursor-pointer shadow-xl flex flex-col ${
                      isLead ? 'md:col-span-2 lg:col-span-2' : ''
                    }`}
                  >
                    <div
                      className={`w-full bg-black overflow-hidden relative ${
                        isLead
                          ? 'aspect-[16/9]'
                          : isCompact
                          ? 'aspect-[16/8]'
                          : 'aspect-[16/10]'
                      }`}
                    >
                      <SmartImage
                        src={art.heroImage}
                        alt={art.heroAlt || art.title}
                        fallbackTitle={art.title}
                        placeholderLabel={cat?.title || 'Astronomický magazín'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 flex flex-col gap-2.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                        <span style={{ color: cat?.accentHex || '#F59E0B' }}>
                          {cat?.title || art.categoryId}
                        </span>
                        <span className="text-on-surface-variant">·</span>
                        <span className="text-on-surface-variant">
                          {formatDateSk(art.publishedAt)}
                        </span>
                        <span className="text-on-surface-variant">·</span>
                        <span className="text-slate-300">
                          {getArticleReadingTime(art)} min čítania
                        </span>
                        {tags[0] && (
                          <span className="ml-auto text-slate-300">{tags[0]}</span>
                        )}
                      </div>
                      <h3
                        className={`font-headline-sm text-on-surface group-hover:text-primary transition-colors leading-snug ${
                          isLead ? 'text-xl sm:text-2xl' : 'text-lg'
                        }`}
                      >
                        {art.title}
                      </h3>
                      <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                        {art.intro}
                      </p>
                      <div className="mt-auto pt-3 border-t border-outline-variant/25 flex items-center justify-between text-xs text-on-surface-variant">
                        <span>{art.author}</span>
                        <span className="text-primary font-medium">Čítať →</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. Kategórie článkov (10 samostatných sekcií) */}
        <section ref={categoriesSectionRef} aria-label="10 kategórií astronomického magazínu">
          <div className="mb-6">
            <span className="text-xs font-mono uppercase tracking-[0.16em] text-celestial-gold">
              Tematické okruhy magazínu
            </span>
            <h2 className="font-headline-md text-2xl sm:text-3xl text-on-surface mt-1">
              10 kategórií poznania vesmíru
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {MAGAZINE_CATEGORIES.map((cat) => {
              const count = publicArticles.filter((a) => a.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => goMagazinView('category', { categoryId: cat.id })}
                  className="group relative text-left rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/45 hover:border-primary/70 min-h-[190px] flex flex-col justify-end p-4 transition-colors cursor-pointer shadow-lg"
                >
                  <div className="absolute inset-0">
                    <SmartImage
                      src={cat.heroImage}
                      alt={cat.title}
                      className="w-full h-full object-cover opacity-40 group-hover:opacity-55 group-hover:scale-105 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/80 to-[#060913]/35" />
                  </div>
                  <div className="relative z-10 flex flex-col gap-1.5">
                    <span
                      className="text-[11px] font-mono uppercase tracking-wider font-semibold"
                      style={{ color: cat.accentHex }}
                    >
                      {cat.number} · {count} {count === 1 ? 'článok' : count >= 2 && count <= 4 ? 'články' : 'článkov'}
                    </span>
                    <h3 className="font-headline-sm text-base text-white group-hover:text-celestial-gold transition-colors leading-snug">
                      {cat.title}
                    </h3>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 2.5 & 9. Astronomické dianie (aktuálne udalosti + efemeridy) */}
        <section aria-label="Aktuálne astronomické dianie">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-xs font-mono uppercase tracking-[0.16em] text-electric">
                Kalendár úkazov &amp; vesmírnych misií
              </span>
              <h2 className="font-headline-md text-2xl sm:text-3xl text-on-surface mt-1">
                Astronomické dianie na oblohe
              </h2>
            </div>
            <button
              type="button"
              onClick={() => goMagazinView('events')}
              className="w-fit text-xs sm:text-sm font-semibold text-primary hover:underline cursor-pointer"
            >
              Otvoriť celý kalendár udalostí →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {allEvents.slice(0, 4).map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => goMagazinView('event-detail', { eventSlug: ev.slug })}
                className="group text-left rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/45 hover:border-electric/65 flex flex-col transition-colors cursor-pointer"
              >
                <div className="aspect-[16/9] w-full bg-black overflow-hidden">
                  <SmartImage
                    src={ev.heroImage}
                    alt={ev.heroAlt}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-4 flex flex-col gap-1.5 flex-1">
                  <span className="text-[11px] font-mono text-celestial-gold">
                    {ev.eventType} · {ev.dateDisplay}
                  </span>
                  <h3 className="font-headline-sm text-base text-on-surface group-hover:text-electric transition-colors leading-snug">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant line-clamp-2 mt-1">
                    {ev.summary}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 2.6 Súvisiace témy (objekty & rýchle tematické prepojenie) */}
        <section
          aria-label="Súvisiace témy a astronomické objekty"
          className="rounded-2xl bg-surface-container-low/90 border border-outline-variant/45 p-6"
        >
          <span className="text-xs font-mono uppercase tracking-[0.16em] text-celestial-gold">
            Súvisiace témy podľa objektov a teleskopov
          </span>
          <h2 className="font-headline-sm text-xl text-on-surface mt-1 mb-4">
            Prepojenia medzi objektmi, misiami a praxou v Arnutovciach
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {distinctObjects.map((obj) => (
              <button
                key={obj}
                type="button"
                onClick={() => {
                  setFilters((f) => ({
                    ...DEFAULT_FILTERS,
                    astronomicalObject: obj,
                  }));
                  setShowAdvancedFilters(true);
                  articlesSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="px-3.5 py-2 rounded-xl bg-surface-container hover:bg-primary/15 border border-outline-variant/45 hover:border-primary/60 text-xs sm:text-sm text-on-surface transition-colors cursor-pointer"
              >
                {obj}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
