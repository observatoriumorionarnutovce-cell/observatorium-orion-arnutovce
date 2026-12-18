import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OPTIC_EASE } from '../components/MotionPrimitives';
import { SmartImage } from '../components/SmartImage';
import {
  ENCYCLOPEDIA_ARTICLES,
  ENCYCLOPEDIA_CATEGORIES,
  resolveEncyclopediaArticleId,
} from '../data/encyclopediaDatabase';
import { WeatherState, IMAGES } from '../data/observatoryData';
import { EncyclopediaArticle, EncyclopediaCategoryId, Lang } from '../types/encyclopedia';
import { NavigateFn } from '../types/navigation';
import { normalizeTextForSearch } from '../utils/orionAiKnowledge';
import { OrionParallaxHero } from '../components/OrionParallaxHero';
import { OrionParallaxSection } from '../components/OrionParallaxSection';

const AstronomicalAtlasView = lazy(() =>
  import('../components/encyclopedia/AstronomicalAtlasView').then((m) => ({
    default: m.AstronomicalAtlasView,
  }))
);
const EncyclopediaArticleView = lazy(() =>
  import('../components/encyclopedia/EncyclopediaArticleView').then((m) => ({
    default: m.EncyclopediaArticleView,
  }))
);
const ScientificDataView = lazy(() =>
  import('../components/encyclopedia/ScientificDataView').then((m) => ({
    default: m.ScientificDataView,
  }))
);

const CATALOG_PAGE_SIZE = 24;

function EncyclopediaViewLoader({ lang }: { lang: Lang }) {
  return (
    <div className="max-w-7xl w-full mx-auto px-margin py-space-xl">
      <div className="bg-surface-container/70 border border-outline-variant/20 rounded-xl p-12 flex flex-col items-center justify-center gap-3 text-center">
        <span className="w-7 h-7 rounded-full border-2 border-primary/30 border-t-primary animate-spin" />
        <span className="font-label-md text-label-md text-on-surface-variant">
          {lang === 'sk' ? 'Načítavam modul encyklopédie…' : 'Loading encyclopedia module…'}
        </span>
      </div>
    </div>
  );
}

interface EncyklopediaPageProps {
  onNavigate: NavigateFn;
  weather: WeatherState;
  initialArticleId?: string;
  initialHubMode?: 'catalog' | 'atlas' | 'science';
  initialCategory?: string;
  onSyncRoute?: (opts: {
    encyclopediaArticleId?: string;
    encyclopediaHubMode?: 'catalog' | 'atlas' | 'science';
    encyclopediaCategory?: string;
  }) => void;
}

type HubMode = 'catalog' | 'atlas' | 'science';

const COPY = {
  sk: {
    kicker: 'Encyklopédia Observatória Orion',
    kickerMeta: '14 kategórií · 54 podkategórií · 2 000 objektov · 88 súhvezdí IAU',
    title: 'Digitálna astronomická vedomostná databáza',
    subtitle:
      'Vedecky podložená databáza vesmírnych objektov, fyzikálnych zákonov a výskumu vesmíru. Prepojené stránky objektov, súradnicový atlas, vedecké tabuľky a pozorovateľnosť z Arnutoviec.',
    ctaSkyTonight: 'Aktuálne na oblohe',
    ctaOpenAtlas: 'Otvoriť Astronomický atlas',
    weatherHeader: 'Pozorovacie podmienky · Arnutovce',
    weatherClear: 'Jasno',
    weatherCurrent: 'Aktuálny stav',
    weatherClouds: 'Oblačnosť',
    weatherTemp: 'Teplota',
    weatherBest: 'Dnes najlepšie viditeľné:',
    weatherTargets: 'Mars, Jupiter, M42 Orión',
    weatherDetail: 'Detail',
    tabs: {
      catalog: 'Katalóg a objekty (2 000 objektov · 14 kategórií)',
      atlas: 'Astronomický atlas (RA/Dec · 88 súhvezdí)',
      science: 'Vedecké údaje a rozsah (393 strán)',
    },
    searchPlaceholder:
      'Inteligentné vyhľadávanie (názov, M31, NGC, Mars, typ objektu, súhvezdie, teleskop)…',
    allCategories: 'Všetkých 14 kategórií',
    allSubcategories: 'Všetky podkategórie',
    subcategoriesTitle: 'Rozbaľovacie podkategórie',
    subcategoriesOf: 'Odborné podkategórie',
    subcategoriesCountWord: 'objektov',
    filterBySubcat: 'Filtrovať podľa podkategórie',
    expandSubcats: 'Zobraziť podkategórie',
    collapseSubcats: 'Skryť podkategórie',
    onlyTop100: 'Top 100 klenotov (overené fotky)',
    onlyBresser: 'Viditeľné v Bresser 130/650',
    onlyNaked: 'Viditeľné voľným okom',
    clearFilters: 'Zrušiť filter',
    showingCount: 'Zobrazených objektov',
    categoriesTitle: '14 hlavných kategórií encyklopédie',
    targetPagesWord: 'cieľových strán',
    liveProfilesWord: 'profilov',
    const88BannerTitle: 'Kompletný zoznam všetkých 88 súhvezdí IAU',
    const88BannerDesc:
      'Okrem detailného profilu Orióna nájdete všetkých 88 oficiálnych súhvezdí s koordinátmi RA/Dec, rozlohou a najjasnejšími hviezdami v Astronomickom atlase.',
    const88BannerBtn: 'Prejsť na katalóg 88 súhvezdí',
    objectsTitle: 'Astronomické objekty a odborné články',
    openObjectPage: 'Otvoriť stránku objektu',
    emptyTitle: 'Nenašli sa žiadne objekty',
    emptyDesc: 'Skúste zmeniť hľadaný výraz alebo zrušiť filter pozorovateľnosti.',
    resetBtn: 'Zobraziť všetky objekty',
    pagePrev: 'Predchádzajúca',
    pageNext: 'Ďalšia',
    pageWord: 'Strana',
    pageOf: 'z',
    calloutKicker: 'Pozorovanie naživo',
    calloutTitle: 'Chcete vidieť tieto objekty naším ďalekohľadom v Arnutovciach?',
    calloutDesc:
      'Pozrite si aktuálnu mapu oblohy nad Spišom, fázu Mesiaca a dohodnite si návštevu u nás v Arnutovciach pri našom teleskope Bresser Spica 130/650 EQ3.',
    calloutBtn: 'Prejsť na Aktuálne na oblohe',
    bookBtn: 'Kontaktovať nás',
  },
  en: {
    kicker: 'Orion Observatory Encyclopedia',
    kickerMeta: '14 Categories · 54 Subcategories · 2,000 Objects · 88 IAU Constellations',
    title: 'Digital Astronomical Knowledge Database',
    subtitle:
      'Evidence-based database of celestial objects, physical laws, and space exploration. Dedicated linked object pages, RA/Dec sky atlas, scientific tables, and Spiš observing notes.',
    ctaSkyTonight: 'Sky Tonight',
    ctaOpenAtlas: 'Open Astronomical Atlas',
    weatherHeader: 'Observing Conditions · Arnutovce',
    weatherClear: 'Clear',
    weatherCurrent: 'Live Status',
    weatherClouds: 'Cloud Cover',
    weatherTemp: 'Temperature',
    weatherBest: 'Best targets tonight:',
    weatherTargets: 'Mars, Jupiter, M42 Orion',
    weatherDetail: 'Details',
    tabs: {
      catalog: 'Catalog & Objects (2,000 Objects · 14 Categories)',
      atlas: 'Astronomical Atlas (RA/Dec · 88 Constellations)',
      science: 'Scientific Data & Scope (393 Pages)',
    },
    searchPlaceholder:
      'Smart search (name, M31, NGC, Mars, object type, constellation, mission)…',
    allCategories: 'All 14 Categories',
    allSubcategories: 'All Subcategories',
    subcategoriesTitle: 'Collapsible Subcategories',
    subcategoriesOf: 'Domain Subcategories',
    subcategoriesCountWord: 'objects',
    filterBySubcat: 'Filter by subcategory',
    expandSubcats: 'Show subcategories',
    collapseSubcats: 'Hide subcategories',
    onlyTop100: 'Top 100 Gems (Verified Photos)',
    onlyBresser: 'Observable in Bresser 130/650',
    onlyNaked: 'Naked-eye visible',
    clearFilters: 'Clear filters',
    showingCount: 'Displayed objects',
    categoriesTitle: '14 Main Encyclopedia Categories',
    targetPagesWord: 'target pages',
    liveProfilesWord: 'profiles',
    const88BannerTitle: 'Complete Catalog of All 88 IAU Constellations',
    const88BannerDesc:
      'Alongside the full Orion profile, explore all 88 official IAU constellations with J2000 coordinates, area, brightest stars, and notable deep-sky objects.',
    const88BannerBtn: 'Open 88 Constellations in Atlas',
    objectsTitle: 'Astronomical Objects & Scientific Entries',
    openObjectPage: 'Open Object Page',
    emptyTitle: 'No matching astronomical objects',
    emptyDesc: 'Try adjusting your search query or resetting category and instrument filters.',
    resetBtn: 'Show all objects',
    pagePrev: 'Previous',
    pageNext: 'Next',
    pageWord: 'Page',
    pageOf: 'of',
    calloutKicker: 'Live Observation',
    calloutTitle: 'Observe these cosmic targets through our telescope in Arnutovce',
    calloutDesc:
      'Check live cloud cover over Spiš, lunar phase, and get in touch with us to arrange a visit with our Bresser Spica 130/650 EQ3.',
    calloutBtn: 'Go to Sky Tonight',
    bookBtn: 'Contact Us',
  },
};

export function EncyklopediaPage({
  onNavigate,
  weather,
  initialArticleId,
  initialHubMode,
  initialCategory,
  onSyncRoute,
}: EncyklopediaPageProps) {
  const resolvedInitialArticleId = initialArticleId
    ? resolveEncyclopediaArticleId(initialArticleId)
    : null;

  const [lang, setLang] = useState<Lang>('sk');
  const [hubMode, setHubMode] = useState<HubMode>(initialHubMode ?? 'catalog');
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(
    resolvedInitialArticleId
  );
  const [breadcrumbIds, setBreadcrumbIds] = useState<string[]>(
    resolvedInitialArticleId ? [resolvedInitialArticleId] : []
  );

  const [activeCategory, setActiveCategory] = useState<EncyclopediaCategoryId | 'all'>(
    (initialCategory as EncyclopediaCategoryId | 'all') || 'all'
  );
  const [activeSubcategory, setActiveSubcategory] = useState<string | 'all'>('all');
  const [subcategoriesOpen, setSubcategoriesOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBresser130, setOnlyBresser130] = useState(false);
  const [onlyNakedEye, setOnlyNakedEye] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [atlasConstellationId, setAtlasConstellationId] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (initialArticleId) {
      const resolvedId = resolveEncyclopediaArticleId(initialArticleId);
      setSelectedArticleId(resolvedId);
      setBreadcrumbIds((prev) => (prev.includes(resolvedId) ? prev : [...prev.slice(-4), resolvedId]));
    } else {
      setSelectedArticleId(null);
    }
  }, [initialArticleId]);

  useEffect(() => {
    if (initialArticleId) return;
    if (initialHubMode) {
      setHubMode(initialHubMode);
      setSelectedArticleId(null);
    } else {
      setHubMode('catalog');
    }
  }, [initialHubMode, initialArticleId]);

  useEffect(() => {
    if (initialArticleId) return;
    if (initialCategory) {
      setActiveCategory(initialCategory as EncyclopediaCategoryId | 'all');
      setActiveSubcategory('all');
      setSubcategoriesOpen(true);
      setHubMode('catalog');
      setSelectedArticleId(null);
    } else {
      setActiveCategory('all');
      setActiveSubcategory('all');
    }
  }, [initialCategory, initialArticleId]);

  const t = COPY[lang];

  const openArticle = (rawId: string) => {
    const id = resolveEncyclopediaArticleId(rawId);
    setSelectedArticleId(id);
    setBreadcrumbIds((prev) => {
      const existingIdx = prev.indexOf(id);
      if (existingIdx !== -1) {
        return prev.slice(0, existingIdx + 1);
      }
      return [...prev.slice(-4), id];
    });
    onSyncRoute?.({ encyclopediaArticleId: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openAtlasAtConstellation = (constellationId?: string) => {
    setSelectedArticleId(null);
    setAtlasConstellationId(constellationId);
    setHubMode('atlas');
    onSyncRoute?.({ encyclopediaHubMode: 'atlas' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectHubMode = (nextMode: HubMode) => {
    setHubMode(nextMode);
    if (nextMode !== 'atlas') setAtlasConstellationId(undefined);
    onSyncRoute?.({
      encyclopediaHubMode: nextMode,
      encyclopediaCategory:
        nextMode === 'catalog' && activeCategory !== 'all' ? activeCategory : undefined,
    });
  };

  const selectCategory = (nextCat: EncyclopediaCategoryId | 'all') => {
    setActiveCategory(nextCat);
    setActiveSubcategory('all');
    if (nextCat !== 'all') {
      setSubcategoriesOpen(true);
    }
    onSyncRoute?.({
      encyclopediaHubMode: 'catalog',
      encyclopediaCategory: nextCat !== 'all' ? nextCat : undefined,
    });
  };

  const selectedArticle = useMemo(
    () => ENCYCLOPEDIA_ARTICLES.find((a) => a.id === selectedArticleId) ?? null,
    [selectedArticleId]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<EncyclopediaCategoryId, number>();
    for (const art of ENCYCLOPEDIA_ARTICLES) {
      counts.set(art.category, (counts.get(art.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const subcategoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const art of ENCYCLOPEDIA_ARTICLES) {
      if (art.subcategoryId) {
        counts.set(art.subcategoryId, (counts.get(art.subcategoryId) ?? 0) + 1);
      }
    }
    return counts;
  }, []);

  const categoryMap = useMemo(() => {
    return new Map(ENCYCLOPEDIA_CATEGORIES.map((c) => [c.id, c]));
  }, []);

  const breadcrumbs = useMemo(
    () =>
      breadcrumbIds
        .map((id) => ENCYCLOPEDIA_ARTICLES.find((a) => a.id === id))
        .filter((a): a is EncyclopediaArticle => Boolean(a)),
    [breadcrumbIds]
  );

  const normalizedQuery = normalizeTextForSearch(searchQuery);

  const filteredArticles = useMemo(() => {
    return ENCYCLOPEDIA_ARTICLES.filter((art) => {
      const matchCat = activeCategory === 'all' || art.category === activeCategory;
      const matchSubcat =
        activeSubcategory === 'all' || art.subcategoryId === activeSubcategory;
      const matchBresser = !onlyBresser130 || art.visibleInBresser130;
      const matchNaked = !onlyNakedEye || art.nakedEyeVisible;
      const matchSearch =
        !normalizedQuery ||
        normalizeTextForSearch(art.name.sk).includes(normalizedQuery) ||
        normalizeTextForSearch(art.name.en).includes(normalizedQuery) ||
        normalizeTextForSearch(art.scientificDesignation).includes(normalizedQuery) ||
        normalizeTextForSearch(art.objectType.sk).includes(normalizedQuery) ||
        normalizeTextForSearch(art.objectType.en).includes(normalizedQuery) ||
        normalizeTextForSearch(art.summary[lang]).includes(normalizedQuery) ||
        normalizeTextForSearch(art.constellationName?.[lang] || '').includes(normalizedQuery) ||
        normalizeTextForSearch(art.subcategoryName?.[lang] || '').includes(normalizedQuery) ||
        normalizeTextForSearch(art.keywords).includes(normalizedQuery);
      return matchCat && matchSubcat && matchBresser && matchNaked && matchSearch;
    });
  }, [activeCategory, activeSubcategory, lang, normalizedQuery, onlyBresser130, onlyNakedEye]);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / CATALOG_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * CATALOG_PAGE_SIZE;
  const paginatedArticles = useMemo(
    () => filteredArticles.slice(pageStart, pageStart + CATALOG_PAGE_SIZE),
    [filteredArticles, pageStart]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeSubcategory, normalizedQuery, onlyBresser130, onlyNakedEye]);

  const goToPage = (page: number) => {
    const next = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(next);
    const sectionEl = document.getElementById('objekty');
    if (sectionEl) {
      sectionEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isFiltered =
    activeCategory !== 'all' ||
    activeSubcategory !== 'all' ||
    normalizedQuery.length > 0 ||
    onlyBresser130 ||
    onlyNakedEye;

  const resetFilters = () => {
    selectCategory('all');
    setActiveSubcategory('all');
    setSearchQuery('');
    setOnlyBresser130(false);
    setOnlyNakedEye(false);
  };

  if (selectedArticle) {
    return (
      <Suspense fallback={<EncyclopediaViewLoader lang={lang} />}>
        <EncyclopediaArticleView
          article={selectedArticle}
          lang={lang}
          onToggleLang={setLang}
          onSelectArticle={openArticle}
          onBackToDatabase={() => {
            setSelectedArticleId(null);
            onSyncRoute?.({
              encyclopediaHubMode: hubMode,
              encyclopediaCategory:
                hubMode === 'catalog' && activeCategory !== 'all' ? activeCategory : undefined,
            });
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenAtlas={openAtlasAtConstellation}
          onNavigate={onNavigate}
          breadcrumbs={breadcrumbs}
        />
      </Suspense>
    );
  }

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section with Parallax Scrolling & Background Zoom */}
      <OrionParallaxHero
        title={t.title}
        subtitle={t.kicker}
        description={t.subtitle}
        bgImage={IMAGES.jwstDeepField}
        bgAlt="Hlboké vesmírne pole zachytené teleskopom Jamesa Webba"
        photoCaption="Webb’s First Deep Field · NASA, ESA, CSA, STScI"
        heightClass="min-h-[500px] sm:min-h-[560px]"
        badgeText={t.kickerMeta}
        badgeIcon="menu_book"
      >
        <div className="flex flex-col items-center gap-4">
          {/* SK | EN Language Switch */}
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex rounded-lg bg-[#0D1323]/90 p-1 border border-[#1E293B] backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setLang('sk')}
              className={`px-3 py-1 rounded-md font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                lang === 'sk'
                  ? 'bg-primary text-on-primary font-bold'
                  : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              SK
            </button>
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`px-3 py-1 rounded-md font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                lang === 'en'
                  ? 'bg-primary text-on-primary font-bold'
                  : 'text-[#CBD5E1] hover:text-[#FFFFFF]'
              }`}
            >
              EN
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-space-sm">
            <button
              type="button"
              onClick={() => onNavigate('aktualne-na-oblohe')}
              className="inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-title-md text-title-md px-6 py-3 rounded-lg transition-colors shadow-lg cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined">visibility</span>
              <span>{t.ctaSkyTonight}</span>
            </button>
            <button
              type="button"
              onClick={() => openAtlasAtConstellation(undefined)}
              className="inline-flex items-center gap-space-sm bg-[#0D1323]/90 backdrop-blur-md text-[#FFFFFF] hover:bg-[#18243A] font-title-md text-title-md px-6 py-3 rounded-lg transition-colors cursor-pointer border border-[#49E6DA]/40 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[#E6AC49]">explore</span>
              <span>{t.ctaOpenAtlas}</span>
            </button>
          </div>
        </div>
      </OrionParallaxHero>

      {/* Weather & Conditions Status Card */}
      <section className="max-w-7xl w-full mx-auto px-margin -mt-8 relative z-20 mb-6">
        <div className="bg-surface-container/92 backdrop-blur-xl rounded-xl p-6 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-6 border border-outline-variant/20">
          <div className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.weatherHeader}
            </span>
            <span className="font-title-md text-title-md text-on-surface">
              {weather.isFallback
                ? (lang === 'sk' ? 'Údaje nedostupné (offline)' : 'Data unavailable (offline)')
                : weather.isStale
                ? (lang === 'sk' ? `Zastarané · ${weather.lastUpdated ?? '—'}` : `Stale · ${weather.lastUpdated ?? '—'}`)
                : `${weather.isGood ? t.weatherClear : t.weatherCurrent}${weather.lastUpdated ? ` · ${weather.lastUpdated}` : ''}`}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-6 text-xs font-mono">
              <div>Bortle: <strong className="text-primary">4.2</strong></div>
              <div>Oblačnosť: <strong className="text-electric">{weather.clouds}</strong></div>
              <div>Teplota: <strong className="text-on-surface">{weather.temperature}</strong></div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('aktualne-na-oblohe')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-primary font-title-md text-xs cursor-pointer transition-colors"
            >
              <span>{t.weatherDetail}</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* Hub Mode Tabs & Smart Search */}
      <section className="max-w-7xl w-full mx-auto px-margin relative z-10">
        <div className="bg-surface-container/95 backdrop-blur-xl rounded-xl p-4 sm:p-6 shadow-xl flex flex-col gap-space-md border border-outline-variant/20">
          {/* 3 Workspace Mode Buttons */}
          <div className="flex flex-wrap items-center gap-2 pb-3 border-b border-outline-variant/15">
            {(
              [
                { id: 'catalog', icon: 'menu_book', label: t.tabs.catalog },
                { id: 'atlas', icon: 'explore', label: t.tabs.atlas },
                { id: 'science', icon: 'analytics', label: t.tabs.science },
              ] as const
            ).map((m) => {
              const active = hubMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => selectHubMode(m.id)}
                  className={`relative inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-title-md text-title-md transition-colors cursor-pointer sm:whitespace-nowrap text-left max-w-full ${
                    active
                      ? 'text-on-primary shadow-md'
                      : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="enc-hub-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      className="absolute inset-0 rounded-lg bg-primary pointer-events-none"
                    />
                  )}
                  <span className="material-symbols-outlined text-lg relative z-10 shrink-0">{m.icon}</span>
                  <span className="relative z-10">{m.label}</span>
                </button>
              );
            })}
          </div>

          {hubMode === 'catalog' && (
            <>
              <div className="flex flex-col md:flex-row gap-space-md items-stretch md:items-center justify-between">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">
                    search
                  </span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    aria-label={t.searchPlaceholder}
                    className="w-full bg-surface-container-lowest/90 text-on-surface placeholder:text-on-surface-variant/70 font-body-md text-body-md pl-12 pr-4 py-3.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40 transition-colors"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setOnlyBresser130(!onlyBresser130)}
                    className={`px-3.5 py-2.5 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      onlyBresser130
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {t.onlyBresser}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlyNakedEye(!onlyNakedEye)}
                    className={`px-3.5 py-2.5 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      onlyNakedEye
                        ? 'bg-secondary text-on-secondary'
                        : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {t.onlyNaked}
                  </button>
                  {isFiltered && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 px-3.5 py-2.5 rounded-lg bg-surface-container-highest text-on-surface font-label-sm text-label-sm uppercase cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                      <span>{t.clearFilters}</span>
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* HUB CONTENT WITH SMOOTH MODE TRANSITION */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={hubMode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18, ease: OPTIC_EASE }}
          className="w-full"
        >
          {/* HUB MODE 1: Catalog & 14 Main Categories */}
          {hubMode === 'catalog' && (
            <section className="max-w-7xl w-full mx-auto px-margin py-space-xl flex flex-col gap-space-xl">
          {/* 14 Main Categories Grid */}
          <div className="flex flex-col gap-space-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-headline-lg text-headline-lg text-on-surface">
                {t.categoriesTitle}
              </h2>
              <button
                type="button"
                onClick={() => selectCategory('all')}
                className={`px-4 py-2 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeCategory === 'all'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {t.allCategories}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
              {ENCYCLOPEDIA_CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                const liveCount = categoryCounts.get(cat.id) ?? 0;
                const subcatsCount = cat.subcategories?.length ?? 0;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => selectCategory(isActive ? 'all' : cat.id)}
                    className={`group text-left rounded-xl p-3.5 border transition-all flex flex-col justify-between gap-2 cursor-pointer ${
                      isActive
                        ? 'bg-primary text-on-primary border-primary shadow-lg ring-2 ring-primary/30'
                        : 'bg-surface-container border-outline-variant/15 hover:border-primary/40 hover:bg-surface-container-high'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`material-symbols-outlined text-xl ${
                          isActive ? 'text-on-primary' : 'text-primary'
                        }`}
                      >
                        {cat.icon}
                      </span>
                      <span
                        className={`font-mono text-xs tabular-nums font-semibold ${
                          isActive ? 'text-on-primary/90' : 'text-primary'
                        }`}
                      >
                        {liveCount}
                      </span>
                    </div>
                    <div>
                      <span
                        className={`font-title-md text-title-md text-sm block leading-snug ${
                          isActive ? 'text-on-primary font-bold' : 'text-on-surface'
                        }`}
                      >
                        {cat.title[lang]}
                      </span>
                      <span
                        className={`text-xs block mt-0.5 line-clamp-1 ${
                          isActive ? 'text-on-primary/85' : 'text-on-surface-variant'
                        }`}
                      >
                        {subcatsCount} {lang === 'sk' ? 'podkategórií' : 'subcategories'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collapsible Subcategories Strip for Active Category */}
          {activeCategory !== 'all' && (() => {
            const currentCat = categoryMap.get(activeCategory);
            if (!currentCat) return null;
            const subcats = currentCat.subcategories ?? [];

            return (
              <div className="bg-surface-container/85 border border-outline-variant/20 rounded-2xl p-5 md:p-6 shadow-sm flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant/15">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-2xl">{currentCat.icon}</span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-title-lg text-title-lg text-on-surface">
                          {currentCat.title[lang]} — {t.subcategoriesOf}
                        </h3>
                        <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary font-mono text-xs font-semibold tabular-nums">
                          {categoryCounts.get(activeCategory) ?? 0} {t.subcategoriesCountWord}
                        </span>
                      </div>
                      <p className="font-body-sm text-body-sm text-on-surface-variant mt-0.5">
                        {currentCat.contentSummary[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSubcategoriesOpen((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-label-sm text-label-sm cursor-pointer transition-colors"
                    >
                      <span className="material-symbols-outlined text-base">
                        {subcategoriesOpen ? 'expand_less' : 'expand_more'}
                      </span>
                      <span>{subcategoriesOpen ? t.collapseSubcats : t.expandSubcats}</span>
                    </button>
                  </div>
                </div>

                {subcategoriesOpen && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveSubcategory('all')}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-label-md text-label-md transition-all cursor-pointer ${
                        activeSubcategory === 'all'
                          ? 'bg-primary text-on-primary shadow-sm font-semibold ring-2 ring-primary/30'
                          : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
                      }`}
                    >
                      <span>{t.allSubcategories}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-xs font-mono tabular-nums ${
                          activeSubcategory === 'all'
                            ? 'bg-on-primary/25 text-on-primary font-bold'
                            : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                      >
                        {categoryCounts.get(activeCategory) ?? 0}
                      </span>
                    </button>

                    {subcats.map((subcat) => {
                      const isSubActive = activeSubcategory === subcat.id;
                      const subCount = subcategoryCounts.get(subcat.id) ?? 0;

                      return (
                        <button
                          key={subcat.id}
                          type="button"
                          onClick={() => setActiveSubcategory(isSubActive ? 'all' : subcat.id)}
                          title={subcat.description?.[lang]}
                          className={`group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl font-label-md text-label-md transition-all cursor-pointer ${
                            isSubActive
                              ? 'bg-secondary text-on-secondary shadow-sm font-semibold ring-2 ring-secondary/30'
                              : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-container-highest'
                          }`}
                        >
                          <span>{subcat.title[lang]}</span>
                          <span
                            className={`px-1.5 py-0.5 rounded-full text-xs font-mono tabular-nums ${
                              isSubActive
                                ? 'bg-on-secondary/25 text-on-secondary font-bold'
                                : 'bg-surface-container-highest text-on-surface-variant group-hover:text-on-surface'
                            }`}
                          >
                            {subCount}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Highlight banner for all 88 constellations when viewing Constellations or All */}
          {activeCategory === 'suhvezdia' && (
            <div className="bg-surface-container-low rounded-xl p-6 border border-primary/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex flex-col gap-1 max-w-2xl">
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  {t.const88BannerTitle}
                </h3>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {t.const88BannerDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openAtlasAtConstellation(undefined)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined">polyline</span>
                <span>{t.const88BannerBtn}</span>
              </button>
            </div>
          )}

          {/* Filtered Astronomical Objects Grid */}
          <div className="flex flex-col gap-space-md" id="objekty">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-headline-lg text-headline-lg text-on-surface">
                  {t.objectsTitle}
                </h2>
                {activeSubcategory !== 'all' && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/15 text-secondary border border-secondary/30 text-xs font-medium">
                    <span>{lang === 'sk' ? 'Podkategória:' : 'Subcategory:'}</span>
                    <strong className="font-semibold">
                      {categoryMap
                        .get(activeCategory as EncyclopediaCategoryId)
                        ?.subcategories.find((s) => s.id === activeSubcategory)?.title[lang]}
                    </strong>
                    <button
                      type="button"
                      onClick={() => setActiveSubcategory('all')}
                      className="hover:text-white cursor-pointer ml-1 text-secondary"
                      title={lang === 'sk' ? 'Zrušiť filter podkategórie' : 'Clear subcategory filter'}
                    >
                      ✕
                    </button>
                  </span>
                )}
              </div>
              <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
                {filteredArticles.length > 0 ? (
                  <>
                    {t.showingCount}:{' '}
                    <strong className="text-primary">
                      {pageStart + 1}–{Math.min(pageStart + CATALOG_PAGE_SIZE, filteredArticles.length)}
                    </strong>{' '}
                    {lang === 'sk' ? 'z' : 'of'} {filteredArticles.length}
                    {filteredArticles.length !== ENCYCLOPEDIA_ARTICLES.length
                      ? ` (${lang === 'sk' ? 'celkovo' : 'total'} ${ENCYCLOPEDIA_ARTICLES.length})`
                      : ''}
                  </>
                ) : (
                  <>
                    {t.showingCount}: <strong className="text-primary">0</strong> /{' '}
                    {ENCYCLOPEDIA_ARTICLES.length}
                  </>
                )}
              </span>
            </div>

            {filteredArticles.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
                  {paginatedArticles.map((art) => {
                    const cat = categoryMap.get(art.category);
                    return (
                      <motion.button
                        key={art.id}
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        transition={{ duration: 0.18, ease: OPTIC_EASE }}
                        onClick={() => openArticle(art.id)}
                        className="group text-left bg-surface-container/90 rounded-xl overflow-hidden border border-outline-variant/15 hover:border-primary/45 shadow-md hover:shadow-xl hover:bg-surface-container-high/90 transition-colors duration-300 flex flex-col cursor-pointer"
                      >
                        <div className="relative h-48 w-full overflow-hidden bg-surface-container-lowest">
                          <SmartImage
                            src={art.image}
                            alt={art.name[lang]}
                            fallbackTitle={art.name[lang]}
                            isNeutralPlaceholder={art.imageAttribution?.status === 'neutral_placeholder'}
                            placeholderLabel={
                              lang === 'sk'
                                ? 'Neutrálny placeholder'
                                : 'Neutral placeholder'
                            }
                            className={
                              art.image.startsWith('/images/illustrations/')
                                ? 'w-full h-full object-contain bg-[#070b15] group-hover:scale-105 transition-transform duration-500'
                                : art.category === 'suhvezdia' && art.image
                                  ? 'w-full h-full object-contain bg-surface-container-lowest group-hover:scale-105 transition-transform duration-500'
                                  : 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                            }
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/20 to-transparent pointer-events-none" />
                          {(art.imageAttribution?.status === 'scientific_visualization' ||
                            art.imageAttribution?.status === 'artistic_representation') && (
                            <span
                              className={`absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md text-[11px] font-label-sm uppercase tracking-wider backdrop-blur-sm border pointer-events-none ${
                                art.imageAttribution.status === 'artistic_representation'
                                  ? 'bg-[#060913]/90 text-amber-200 border-amber-400/35'
                                  : 'bg-[#060913]/90 text-sky-200 border-sky-400/35'
                              }`}
                            >
                              {art.imageAttribution.status === 'artistic_representation'
                                ? lang === 'sk'
                                  ? 'Umelecká predstava'
                                  : 'Artist’s Impression'
                                : lang === 'sk'
                                  ? 'Vedecká ilustrácia'
                                  : 'Scientific Illustration'}
                            </span>
                          )}
                          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 font-label-sm text-label-sm">
                            <div className="flex items-center gap-1.5 truncate">
                              <span className="text-primary uppercase truncate font-medium">
                                {cat?.title[lang]}
                              </span>
                              {art.subcategoryName && (
                                <span className="text-starlight-white/70 text-xs truncate font-mono">
                                  · {art.subcategoryName[lang]}
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-starlight-white tabular-nums truncate max-w-[48%] text-right">
                              {art.scientificDesignation}
                            </span>
                          </div>
                        </div>

                        <div className="p-6 flex flex-col gap-3 flex-1 justify-between w-full">
                          <div className="flex flex-col gap-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase truncate">
                                {art.objectType[lang]}
                              </span>
                              {art.subcategoryName && (
                                <span className="px-2 py-0.5 rounded bg-surface-container-highest text-secondary text-[11px] font-mono tabular-nums shrink-0">
                                  {art.subcategoryName[lang]}
                                </span>
                              )}
                            </div>
                            <h3 className="font-headline-md text-headline-md text-on-surface group-hover:text-primary transition-colors">
                              {art.name[lang]}
                            </h3>
                            <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">
                              {art.summary[lang]}
                            </p>
                          </div>

                          <div className="flex flex-col gap-2 pt-3 border-t border-outline-variant/15">
                            <div className="flex items-center justify-between text-xs font-mono text-on-surface-variant tabular-nums">
                              <span>{art.distanceLabel[lang]}</span>
                              <span>
                                RA {art.raFormatted} · {art.decFormatted}
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-primary font-label-md text-label-md">
                              <span>{t.openObjectPage}</span>
                              <span className="material-symbols-outlined text-lg group-hover:translate-x-1 transition-transform">
                                arrow_forward
                              </span>
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>

                {totalPages > 1 && (
                  <nav
                    aria-label={lang === 'sk' ? 'Stránkovanie katalógu' : 'Catalog pagination'}
                    className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-outline-variant/15"
                  >
                    <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                      {t.pageWord} <strong className="text-on-surface">{safePage}</strong> {t.pageOf}{' '}
                      <strong className="text-on-surface">{totalPages}</strong>
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => goToPage(safePage - 1)}
                        disabled={safePage <= 1}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:pointer-events-none font-label-sm text-label-sm cursor-pointer transition-colors"
                      >
                        <span className="material-symbols-outlined text-base">chevron_left</span>
                        <span>{t.pagePrev}</span>
                      </button>

                      {Array.from({ length: totalPages }, (_, idx) => idx + 1)
                        .filter(
                          (p) =>
                            p === 1 ||
                            p === totalPages ||
                            Math.abs(p - safePage) <= 2
                        )
                        .reduce<(number | 'ellipsis')[]>((acc, p, idx, arr) => {
                          if (idx > 0 && p - arr[idx - 1] > 1) {
                            acc.push('ellipsis');
                          }
                          acc.push(p);
                          return acc;
                        }, [])
                        .map((item, idx) =>
                          item === 'ellipsis' ? (
                            <span
                              key={`e-${idx}`}
                              className="px-2 text-on-surface-variant font-mono text-xs"
                            >
                              …
                            </span>
                          ) : (
                            <button
                              key={item}
                              type="button"
                              onClick={() => goToPage(item)}
                              aria-current={item === safePage ? 'page' : undefined}
                              className={`min-w-[36px] px-2.5 py-2 rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                                item === safePage
                                  ? 'bg-primary text-on-primary font-bold'
                                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                              }`}
                            >
                              {item}
                            </button>
                          )
                        )}

                      <button
                        type="button"
                        onClick={() => goToPage(safePage + 1)}
                        disabled={safePage >= totalPages}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:pointer-events-none font-label-sm text-label-sm cursor-pointer transition-colors"
                      >
                        <span>{t.pageNext}</span>
                        <span className="material-symbols-outlined text-base">chevron_right</span>
                      </button>
                    </div>
                  </nav>
                )}
              </>
            ) : (
              <div className="flex flex-col items-center justify-center text-center py-space-xl gap-space-md bg-surface-container/50 rounded-xl">
                <span className="material-symbols-outlined text-5xl text-primary/70">
                  travel_explore
                </span>
                <div className="flex flex-col gap-space-xs">
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    {t.emptyTitle}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
                    {t.emptyDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                >
                  {t.resetBtn}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

          {/* HUB MODE 2: Astronomical Atlas */}
          {hubMode === 'atlas' && (
            <div className="py-space-lg">
              <Suspense fallback={<EncyclopediaViewLoader lang={lang} />}>
                <AstronomicalAtlasView
                  lang={lang}
                  onSelectArticle={openArticle}
                  initialConstellationId={atlasConstellationId}
                />
              </Suspense>
            </div>
          )}

          {/* HUB MODE 3: Scientific Data & 393-Page Scope */}
          {hubMode === 'science' && (
            <div className="py-space-lg">
              <Suspense fallback={<EncyclopediaViewLoader lang={lang} />}>
                <ScientificDataView lang={lang} onSelectArticle={openArticle} />
              </Suspense>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom Editorial Callout with Cosmic Carina Nebula Parallax Backdrop */}
      <OrionParallaxSection
        bgImage={IMAGES.jwstCarina}
        bgAlt="Vesmírne útesy v hmlovine Carina zachytené teleskopom Jamesa Webba"
        photoCaption="Hmlovina Carina (NGC 3324) · NASA, ESA, CSA (JWST)"
        speed={0.2}
        overlayClassName="bg-gradient-to-b from-[#060913]/82 via-[#060913]/65 to-[#060913]/86"
        className="py-16 border-t border-outline-variant/20"
      >
        <div className="max-w-7xl w-full mx-auto px-margin">
          <div className="bg-surface-container/92 backdrop-blur-xl rounded-xl p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-space-lg shadow-xl border border-outline-variant/25">
            <div className="flex flex-col gap-space-xs max-w-2xl">
              <span className="font-label-sm text-label-sm text-primary uppercase">
                {t.calloutKicker}
              </span>
              <h2 className="font-headline-md text-headline-md text-on-surface">
                {t.calloutTitle}
              </h2>
              <p className="font-body-md text-body-md text-on-surface-variant">{t.calloutDesc}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('aktualne-na-oblohe')}
                className="inline-flex items-center gap-2 bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-title-md text-title-md px-6 py-3.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.calloutBtn}</span>
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('pozorovanie-astrofotografia')}
                className="inline-flex items-center gap-2 bg-surface-container-high text-electric border border-electric/30 hover:bg-surface-container-highest font-title-md text-title-md px-5 py-3.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {lang === 'sk' ? 'Pozorovanie a astrofoto' : 'Observing & Astrophotography'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kontakt')}
                className="inline-flex items-center gap-2 bg-surface-container-high text-on-surface hover:bg-surface-container-highest font-title-md text-title-md px-5 py-3.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{t.bookBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </OrionParallaxSection>
    </div>
  );
}
