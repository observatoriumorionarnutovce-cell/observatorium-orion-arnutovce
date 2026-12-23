import { Component, ComponentType, ReactNode, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { OPTIC_EASE } from './components/MotionPrimitives';
import { StarfieldBackdrop } from './components/StarfieldBackdrop';
import { QuickNavModal } from './components/QuickNavModal';
import {
  BackToTopButton,
  BreadcrumbContextBar,
  ScrollProgressBar,
  SectionFlowBar,
  SkipToContentLink,
} from './components/NavigationChrome';
import { DEFAULT_WEATHER, WeatherState } from './data/observatoryData';
import {
  fetchOpenMeteoWeather,
  WEATHER_AUTO_REFRESH_MS,
} from './utils/weather';
import {
  MainPageId,
  NavigateOptions,
  ObservingSubSection,
  ProgramId,
  SkySubSection,
} from './types/navigation';
import { buildAppHash, parseAppLocation } from './utils/appRouting';
import { buildBreadcrumbs, getPageSeoMetadata } from './utils/navigationCatalog';
import { buildArticleJsonLd } from './utils/magazineLogic';
import { MagazineArticle, MagazineCategory, MagazineViewMode } from './types/magazine';
import { AuthProvider } from './context/AuthContext';
import { DomovPage } from './pages/DomovPage';

function lazyWithRetry<T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>
) {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await factory();
      } catch (err) {
        lastError = err;
        if (attempt < 2) {
          await new Promise((resolve) => setTimeout(resolve, 350 * (attempt + 1)));
        }
      }
    }
    throw lastError;
  });
}

class RouteErrorBoundary extends Component<
  { routeKey: string; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: { routeKey: string }) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-[60vh] w-full flex flex-col items-center justify-center gap-4 px-margin py-space-xl text-center"
          role="alert"
        >
          <span className="material-symbols-outlined text-4xl text-primary" aria-hidden="true">
            cloud_off
          </span>
          <h2 className="font-headline-md text-headline-md text-on-surface">
            Nepodarilo sa načítať túto sekciu
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-md">
            Spojenie so serverom bolo dočasne prerušené. Skúste sekciu načítať znova.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary font-semibold text-sm hover:opacity-90 transition-opacity cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              refresh
            </span>
            <span>Obnoviť stránku</span>
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const AktualneNaOblohePage = lazyWithRetry(() =>
  import('./pages/AktualneNaOblohePage').then((m) => ({
    default: m.AktualneNaOblohePage,
  }))
);
const PozorovanieAstrofotografiaPage = lazyWithRetry(() =>
  import('./pages/PozorovanieAstrofotografiaPage').then((m) => ({
    default: m.PozorovanieAstrofotografiaPage,
  }))
);
const ONasPage = lazyWithRetry(() =>
  import('./pages/ONasPage').then((m) => ({ default: m.ONasPage }))
);
const EncyklopediaPage = lazyWithRetry(() =>
  import('./pages/EncyklopediaPage').then((m) => ({ default: m.EncyklopediaPage }))
);
const KontaktPage = lazyWithRetry(() =>
  import('./pages/KontaktPage').then((m) => ({ default: m.KontaktPage }))
);
const PravidlaPage = lazyWithRetry(() =>
  import('./pages/PravidlaPage').then((m) => ({ default: m.PravidlaPage }))
);
const ProfilePage = lazyWithRetry(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const MagazinPage = lazyWithRetry(() =>
  import('./pages/MagazinPage').then((m) => ({ default: m.MagazinPage }))
);
const LegalPage = lazyWithRetry(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);

function PageLoader() {
  return (
    <div
      className="min-h-[60vh] w-full flex flex-col items-center justify-center gap-4 px-margin py-space-xl"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex items-center justify-center w-12 h-12">
        <span className="absolute inset-0 rounded-full border-2 border-primary/20" />
        <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary animate-spin" />
        <span className="w-2 h-2 rounded-full bg-primary" />
      </div>
      <span className="font-label-md text-label-md text-on-surface-variant tracking-wide">
        Načítavam sekciu observatória…
      </span>
    </div>
  );
}

const initialRoute = parseAppLocation();

export function App() {
  const [currentPage, setCurrentPage] = useState<MainPageId>(initialRoute.page);
  const [skySection, setSkySection] = useState<SkySubSection>(
    initialRoute.skySection || 'prehlad'
  );
  const [observingSection, setObservingSection] = useState<ObservingSubSection>(
    initialRoute.observingSection || 'prehlad'
  );
  const [encyclopediaArticleId, setEncyclopediaArticleId] = useState<string | undefined>(
    initialRoute.encyclopediaArticleId
  );
  const [encyclopediaHubMode, setEncyclopediaHubMode] = useState<
    'catalog' | 'atlas' | 'science' | undefined
  >(initialRoute.encyclopediaHubMode);
  const [encyclopediaCategory, setEncyclopediaCategory] = useState<string | undefined>(
    initialRoute.encyclopediaCategory
  );
  const [skyTargetArticleId, setSkyTargetArticleId] = useState<string | undefined>(
    initialRoute.skyTargetArticleId
  );
  const [universeScale, setUniverseScale] = useState<string | undefined>(
    initialRoute.universeScale
  );
  const [universeObjectId, setUniverseObjectId] = useState<string | undefined>(
    initialRoute.universeObjectId
  );
  const [universeView, setUniverseView] = useState<'atlas' | 'library'>(
    initialRoute.universeView || 'atlas'
  );
  const [selectedProgram, setSelectedProgram] = useState<ProgramId | undefined>(
    initialRoute.program
  );
  const [profileUsername, setProfileUsername] = useState<string | undefined>(initialRoute.username);
  const [magazineView, setMagazineView] = useState<MagazineViewMode | undefined>(
    initialRoute.magazineView
  );
  const [magazineSlug, setMagazineSlug] = useState<string | undefined>(initialRoute.magazineSlug);
  const [magazineCategorySlug, setMagazineCategorySlug] = useState<string | undefined>(
    initialRoute.magazineCategorySlug
  );
  const [magazineEventSlug, setMagazineEventSlug] = useState<string | undefined>(
    initialRoute.magazineEventSlug
  );
  const [activeAnchor, setActiveAnchor] = useState<string | undefined>(initialRoute.anchor);
  const [activeMagArticle, setActiveMagArticle] = useState<MagazineArticle | null>(null);
  const [activeMagCategory, setActiveMagCategory] = useState<MagazineCategory | undefined>(
    undefined
  );
  const [weather, setWeather] = useState<WeatherState>(DEFAULT_WEATHER);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [quickNavOpen, setQuickNavOpen] = useState(false);
  const [navHistory, setNavHistory] = useState<{ page: MainPageId; options?: NavigateOptions }[]>(
    []
  );
  const currentRouteRef = useRef<{ page: MainPageId; options?: NavigateOptions }>({
    page: initialRoute.page,
    options: {
      skySection: initialRoute.skySection,
      skyTargetArticleId: initialRoute.skyTargetArticleId,
      universeScale: initialRoute.universeScale,
      universeObjectId: initialRoute.universeObjectId,
      universeView: initialRoute.universeView,
      observingSection: initialRoute.observingSection,
      encyclopediaArticleId: initialRoute.encyclopediaArticleId,
      encyclopediaHubMode: initialRoute.encyclopediaHubMode,
      encyclopediaCategory: initialRoute.encyclopediaCategory,
      program: initialRoute.program,
      username: initialRoute.username,
      anchor: initialRoute.anchor,
      magazineView: initialRoute.magazineView,
      magazineSlug: initialRoute.magazineSlug,
      magazineCategorySlug: initialRoute.magazineCategorySlug,
      magazineEventSlug: initialRoute.magazineEventSlug,
    },
  });
  const skipNextHistoryPushRef = useRef(false);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => {
    const handleToggleEvent = () => {
      toggleTheme();
    };
    window.addEventListener('orion-toggle-theme', handleToggleEvent);
    return () => window.removeEventListener('orion-toggle-theme', handleToggleEvent);
  }, [toggleTheme]);

  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickNavOpen((prev) => !prev);
        return;
      }
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          target?.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        setQuickNavOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  useEffect(() => {
    const upsertMeta = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    const upsertCanonical = (href: string) => {
      let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'canonical';
        document.head.appendChild(link);
      }
      link.href = href;
    };

    const existingJsonLd = document.getElementById('orion-dynamic-jsonld');
    const currentUrl = `${window.location.origin}${window.location.pathname}${window.location.hash || ''}`;
    const defaultOgImage = `${window.location.origin}${import.meta.env.BASE_URL}og-orion.jpg`;
    const isAdminRoute =
      (currentPage === 'magazin' && magazineView === 'admin') || currentPage === 'orion-universe';
    upsertMeta('name', 'robots', isAdminRoute ? 'noindex, nofollow' : 'index, follow');

    if (currentPage === 'magazin' && activeMagArticle) {
      const seoTitle = activeMagArticle.seo.seoTitle || activeMagArticle.title;
      const seoDesc = activeMagArticle.seo.metaDescription || activeMagArticle.intro;
      const seoImg = activeMagArticle.seo.ogImage || activeMagArticle.heroImage || defaultOgImage;
      const canonical = activeMagArticle.seo.canonicalUrl || currentUrl;

      document.title = seoTitle;
      upsertMeta('name', 'description', seoDesc);
      upsertMeta('property', 'og:title', seoTitle);
      upsertMeta('property', 'og:description', seoDesc);
      upsertMeta('property', 'og:url', canonical);
      upsertMeta('property', 'og:image', seoImg);
      upsertMeta('property', 'og:image:alt', seoTitle);
      upsertMeta('property', 'og:type', 'article');
      upsertMeta('name', 'twitter:title', seoTitle);
      upsertMeta('name', 'twitter:description', seoDesc);
      upsertMeta('name', 'twitter:image', seoImg);
      upsertCanonical(canonical);

      const script = existingJsonLd || document.createElement('script');
      script.id = 'orion-dynamic-jsonld';
      script.setAttribute('type', 'application/ld+json');
      script.textContent = buildArticleJsonLd(activeMagArticle, activeMagCategory);
      if (!existingJsonLd) document.head.appendChild(script);
    } else {
      const seoMeta = getPageSeoMetadata({
        currentPage,
        skySection,
        observingSection,
        encyclopediaHubMode,
        encyclopediaCategory,
        encyclopediaArticleId,
        universeView,
        profileUsername,
        magazineView,
        magazineCategoryTitle: activeMagCategory?.title,
        magazineCategorySlug,
        magazineEventTitle: magazineEventSlug,
      });

      document.title = seoMeta.title;
      upsertMeta('name', 'description', seoMeta.description);
      upsertMeta('property', 'og:title', seoMeta.title);
      upsertMeta('property', 'og:description', seoMeta.description);
      upsertMeta('property', 'og:url', currentUrl);
      upsertMeta('property', 'og:image', defaultOgImage);
      upsertMeta('property', 'og:image:alt', 'Observatórium Orion – Arnutovce pod nočnou oblohou Spiša');
      upsertMeta('property', 'og:type', 'website');
      upsertMeta('name', 'twitter:title', seoMeta.title);
      upsertMeta('name', 'twitter:description', seoMeta.description);
      upsertMeta('name', 'twitter:image', defaultOgImage);
      upsertCanonical(currentUrl);
      if (existingJsonLd) existingJsonLd.remove();
    }
  }, [
    currentPage,
    skySection,
    observingSection,
    encyclopediaHubMode,
    encyclopediaCategory,
    encyclopediaArticleId,
    universeView,
    profileUsername,
    magazineView,
    magazineCategorySlug,
    magazineEventSlug,
    activeMagArticle,
    activeMagCategory,
  ]);

  const fetchLiveWeather = useCallback(async (forceRefresh = false) => {
    let snapshot: WeatherState | undefined;
    setWeather((prev) => {
      snapshot = prev;
      return { ...prev, loading: true };
    });

    const nextWeather = await fetchOpenMeteoWeather({
      forceRefresh,
      previousState: snapshot,
    });
    setWeather(nextWeather);
  }, []);

  useEffect(() => {
    void fetchLiveWeather(false);
    const intervalId = window.setInterval(() => {
      void fetchLiveWeather(true);
    }, WEATHER_AUTO_REFRESH_MS);
    return () => window.clearInterval(intervalId);
  }, [fetchLiveWeather]);

  useEffect(() => {
    const onLocationChange = () => {
      const route = parseAppLocation();
      setCurrentPage(route.page);
      setSkySection(route.skySection || 'prehlad');
      setSkyTargetArticleId(route.skyTargetArticleId);
      setUniverseScale(route.universeScale);
      setUniverseObjectId(route.universeObjectId);
      setUniverseView(route.universeView || 'atlas');
      setObservingSection(route.observingSection || 'prehlad');
      setEncyclopediaArticleId(route.encyclopediaArticleId);
      setEncyclopediaHubMode(route.encyclopediaHubMode);
      setEncyclopediaCategory(route.encyclopediaCategory);
      setSelectedProgram(route.program);
      setProfileUsername(route.username);
      setActiveAnchor(route.anchor);
      setMagazineView(route.magazineView);
      setMagazineSlug(route.magazineSlug);
      setMagazineCategorySlug(route.magazineCategorySlug);
      setMagazineEventSlug(route.magazineEventSlug);
    };
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);

  useEffect(() => {
    if (!activeAnchor) return;
    let attempts = 0;
    const tryScroll = () => {
      const targetEl = document.getElementById(activeAnchor);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveAnchor(undefined);
        return;
      }
      attempts += 1;
      if (attempts < 10) {
        timer = window.setTimeout(tryScroll, 120);
      }
    };
    let timer = window.setTimeout(tryScroll, 160);
    return () => window.clearTimeout(timer);
  }, [activeAnchor, currentPage]);

  const handleNavigate = useCallback(
    (rawPage: MainPageId, options?: NavigateOptions) => {
      const page = ((rawPage as string) === 'rezervacie' ? 'kontakt' : rawPage) as MainPageId;
      const nextHash = buildAppHash(page, options);
      const prevHash = buildAppHash(currentRouteRef.current.page, currentRouteRef.current.options);

      if (!skipNextHistoryPushRef.current && prevHash !== nextHash) {
        const snapshot = currentRouteRef.current;
        setNavHistory((prev) => [...prev.slice(-24), snapshot]);
      }
      skipNextHistoryPushRef.current = false;
      currentRouteRef.current = { page, options };

      setCurrentPage(page);

      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }

      if (page === 'magazin') {
        setMagazineView(options?.magazineView || 'home');
        setMagazineSlug(options?.magazineSlug);
        setMagazineCategorySlug(options?.magazineCategorySlug);
        setMagazineEventSlug(options?.magazineEventSlug);
      }

      if (page === 'aktualne-na-oblohe') {
        setSkySection(options?.skySection || 'prehlad');
        setSkyTargetArticleId(options?.skyTargetArticleId);
      } else {
        setSkySection('prehlad');
        setSkyTargetArticleId(undefined);
      }

      if (page === 'pozorovanie-astrofotografia') {
        setObservingSection(options?.observingSection || 'prehlad');
      } else {
        setObservingSection('prehlad');
      }

      if (page === 'encyklopedia') {
        setEncyclopediaArticleId(options?.encyclopediaArticleId);
        setEncyclopediaHubMode(options?.encyclopediaHubMode);
        setEncyclopediaCategory(options?.encyclopediaCategory);
      } else {
        setEncyclopediaArticleId(undefined);
        setEncyclopediaHubMode(undefined);
        setEncyclopediaCategory(undefined);
      }

      if (page === 'orion-universe') {
        setUniverseScale(options?.universeScale);
        setUniverseObjectId(options?.universeObjectId);
        setUniverseView(options?.universeView || 'atlas');
      } else {
        setUniverseScale(undefined);
        setUniverseObjectId(undefined);
        setUniverseView('atlas');
      }

      if (page === 'profil') {
        setProfileUsername(options?.username);
      } else {
        setProfileUsername(undefined);
      }

      if (page === 'kontakt') {
        setSelectedProgram(options?.program);
      } else {
        setSelectedProgram(undefined);
      }

      setActiveAnchor(options?.anchor);

      if (options?.scrollToTop !== false && !options?.skyTargetArticleId && !options?.anchor) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  const handleSelectSkySubSection = useCallback((section: SkySubSection) => {
    setSkySection(section);
    setSkyTargetArticleId(undefined);
    const nextHash = buildAppHash('aktualne-na-oblohe', { skySection: section });
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleSelectObservingSubSection = useCallback((section: ObservingSubSection) => {
    setObservingSection(section);
    const nextHash = buildAppHash('pozorovanie-astrofotografia', { observingSection: section });
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
  }, []);

  const handleSyncEncyclopediaRoute = useCallback(
    (opts: {
      encyclopediaArticleId?: string;
      encyclopediaHubMode?: 'catalog' | 'atlas' | 'science';
      encyclopediaCategory?: string;
    }) => {
      setEncyclopediaArticleId(opts.encyclopediaArticleId);
      setEncyclopediaHubMode(opts.encyclopediaHubMode);
      setEncyclopediaCategory(opts.encyclopediaCategory);
      const nextHash = buildAppHash('encyklopedia', opts);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    },
    []
  );

  const handleSyncUniverseRoute = useCallback(
    (opts: {
      universeScale?: string;
      universeObjectId?: string;
      universeView?: 'atlas' | 'library';
    }) => {
      setUniverseScale(opts.universeScale);
      setUniverseObjectId(opts.universeObjectId);
      setUniverseView(opts.universeView || 'atlas');
      const nextHash = buildAppHash('orion-universe', opts);
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
    },
    []
  );

  const breadcrumbs = useMemo(
    () =>
      buildBreadcrumbs({
        currentPage,
        skySection,
        observingSection,
        encyclopediaHubMode,
        encyclopediaCategory,
        encyclopediaArticleId,
        universeView,
        profileUsername,
        magazineView,
        magazineCategoryTitle: activeMagCategory?.title,
        magazineCategorySlug,
        magazineArticleTitle: activeMagArticle?.title,
        magazineEventTitle: magazineEventSlug,
      }),
    [
      currentPage,
      skySection,
      observingSection,
      encyclopediaHubMode,
      encyclopediaCategory,
      encyclopediaArticleId,
      universeView,
      profileUsername,
      magazineView,
      activeMagCategory?.title,
      magazineCategorySlug,
      activeMagArticle?.title,
      magazineEventSlug,
    ]
  );

  const handleGoBack = useCallback(() => {
    if (navHistory.length > 0) {
      const previous = navHistory[navHistory.length - 1];
      setNavHistory((prev) => prev.slice(0, -1));
      skipNextHistoryPushRef.current = true;
      handleNavigate(previous.page, previous.options);
      return;
    }
    const parentCrumb =
      breadcrumbs.length >= 3 ? breadcrumbs[breadcrumbs.length - 2] : undefined;
    if (parentCrumb?.page) {
      handleNavigate(parentCrumb.page, parentCrumb.options);
      return;
    }
    handleNavigate('domov');
  }, [navHistory, breadcrumbs, handleNavigate]);

  return (
    <AuthProvider>
      <MotionConfig reducedMotion="user">
      <motion.div
        key={theme}
        initial={{ opacity: 0.75 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35, ease: OPTIC_EASE }}
        className="min-h-screen flex flex-col bg-surface text-on-surface font-body-md relative transition-colors duration-300"
      >
        <SkipToContentLink />
        <ScrollProgressBar />
        <StarfieldBackdrop />

        <Header
          currentPage={currentPage}
          skySection={skySection}
          observingSection={observingSection}
          encyclopediaHubMode={encyclopediaHubMode}
          magazineView={magazineView}
          onNavigate={handleNavigate}
          weather={weather}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenQuickNav={() => setQuickNavOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="relative z-10 w-full pt-16 bg-transparent flex-1 focus:outline-none"
        >
          <div
            role="note"
            className="relative z-30 w-full bg-surface-container/90 backdrop-blur-md border-b border-outline-variant/40 text-on-surface-variant text-xs print:hidden"
          >
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-1.5 flex items-center justify-center gap-2 text-center">
              <span className="material-symbols-outlined text-[15px] text-primary shrink-0" aria-hidden="true">
                construction
              </span>
              <span>
                <strong className="text-on-surface font-semibold">Projekt Observatórium Orion je ešte vo vývoji.</strong> Web, funkcie a pozorovacie programy priebežne rozširujeme a testujeme.
              </span>
            </div>
          </div>

          <AnimatePresence>
            {currentPage !== 'domov' && (
              <BreadcrumbContextBar
                breadcrumbs={breadcrumbs}
                canGoBackInHistory={navHistory.length > 0}
                onGoBack={handleGoBack}
                onNavigate={handleNavigate}
                onOpenQuickNav={() => setQuickNavOpen(true)}
              />
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: OPTIC_EASE }}
              className="w-full"
            >
              <RouteErrorBoundary routeKey={currentPage}>
                <Suspense fallback={<PageLoader />}>
                  {currentPage === 'domov' && (
                    <DomovPage
                      onNavigate={handleNavigate}
                      weather={weather}
                      onRefreshWeather={() => void fetchLiveWeather(true)}
                    />
                  )}
                  {currentPage === 'aktualne-na-oblohe' && (
                    <AktualneNaOblohePage
                      onNavigate={handleNavigate}
                      activeSubSection={skySection}
                      onSelectSubSection={handleSelectSkySubSection}
                      targetArticleId={skyTargetArticleId}
                      weather={weather}
                      onRefreshWeather={() => void fetchLiveWeather(true)}
                    />
                  )}
                  {currentPage === 'pozorovanie-astrofotografia' && (
                    <PozorovanieAstrofotografiaPage
                      onNavigate={handleNavigate}
                      weather={weather}
                      onRefreshWeather={() => void fetchLiveWeather(true)}
                      activeSubSection={observingSection}
                      onSelectSubSection={handleSelectObservingSubSection}
                    />
                  )}
                  {currentPage === 'o-nas' && <ONasPage onNavigate={handleNavigate} />}
                  {currentPage === 'encyklopedia' && (
                    <EncyklopediaPage
                      onNavigate={handleNavigate}
                      weather={weather}
                      initialArticleId={encyclopediaArticleId}
                      initialHubMode={encyclopediaHubMode}
                      initialCategory={encyclopediaCategory}
                      onSyncRoute={handleSyncEncyclopediaRoute}
                    />
                  )}
                  {currentPage === 'orion-universe' && (
                    <section
                      aria-label="Orion Universe – verejne deaktivované"
                      className="min-h-[65vh] w-full flex items-center justify-center px-margin py-space-xl"
                    >
                      <div className="max-w-xl w-full rounded-3xl bg-surface-container-low border border-outline-variant/50 p-8 text-center flex flex-col items-center gap-4 shadow-2xl">
                        <div className="w-16 h-16 rounded-2xl bg-surface-container border border-primary/40 flex items-center justify-center">
                          <span className="material-symbols-outlined text-3xl text-primary" aria-hidden="true">
                            admin_panel_settings
                          </span>
                        </div>
                        <span className="text-[11px] font-mono uppercase tracking-[0.18em] text-primary">
                          Verejne deaktivované · Iba v administrácii
                        </span>
                        <h1 className="font-display-md text-2xl sm:text-3xl text-on-surface">
                          Orion Universe je dostupný iba v administrácii
                        </h1>
                        <p className="text-sm text-on-surface-variant leading-relaxed">
                          Sekcia Orion Universe (3D vesmírny atlas aj Knižnica 3D modelov) bola na verejnom webe deaktivovaná a presunutá výlučne do zabezpečenej administrácie observatória.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => handleNavigate('magazin', { magazineView: 'admin' })}
                            className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer inline-flex items-center gap-2"
                          >
                            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                              lock_open
                            </span>
                            <span>Otvoriť administráciu</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleNavigate('domov')}
                            className="px-5 py-2.5 rounded-xl bg-surface-container border border-outline-variant/50 text-sm text-on-surface hover:border-primary/50 transition-colors cursor-pointer"
                          >
                            Späť na Domov
                          </button>
                        </div>
                      </div>
                    </section>
                  )}
                  {currentPage === 'magazin' && (
                    <MagazinPage
                      onNavigate={handleNavigate}
                      initialView={magazineView || 'home'}
                      initialArticleSlug={magazineSlug}
                      initialCategorySlug={magazineCategorySlug}
                      initialEventSlug={magazineEventSlug}
                      onActiveArticleChange={(art, cat) => {
                        setActiveMagArticle(art);
                        setActiveMagCategory(cat);
                      }}
                    />
                  )}
                  {currentPage === 'pravidla' && <PravidlaPage onNavigate={handleNavigate} />}
                  {currentPage === 'kontakt' && (
                    <KontaktPage initialProgram={selectedProgram} onNavigate={handleNavigate} />
                  )}
                  {currentPage === 'profil' && (
                    <ProfilePage username={profileUsername} onNavigate={handleNavigate} />
                  )}
                  {(currentPage === 'ochrana-osobnych-udajov' ||
                    currentPage === 'podmienky-pouzivania' ||
                    currentPage === 'zasady-cookies' ||
                    currentPage === 'pravidla-zrusenia-rezervacie' ||
                    currentPage === 'pristupnost' ||
                    currentPage === 'identifikacia-prevadzkovatela') && (
                    <LegalPage pageId={currentPage} onNavigate={handleNavigate} />
                  )}
                </Suspense>
              </RouteErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </main>

        <SectionFlowBar
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onOpenQuickNav={() => setQuickNavOpen(true)}
        />
        <Footer onNavigate={handleNavigate} />
        <BackToTopButton />
        <QuickNavModal
          isOpen={quickNavOpen}
          onClose={() => setQuickNavOpen(false)}
          onNavigate={handleNavigate}
          onToggleTheme={toggleTheme}
        />
        <CookieConsentBanner currentPage={currentPage} onNavigate={handleNavigate} />
      </motion.div>
      </MotionConfig>
    </AuthProvider>
  );
}

export default App;
