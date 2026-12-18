import { ENCYCLOPEDIA_ARTICLES, ENCYCLOPEDIA_CATEGORIES } from '../../data/encyclopediaDatabase';
import { EncyclopediaArticle, Lang } from '../../types/encyclopedia';
import { NavigateFn } from '../../types/navigation';
import { SmartImage } from '../SmartImage';

interface EncyclopediaArticleViewProps {
  article: EncyclopediaArticle;
  lang: Lang;
  onToggleLang: (next: Lang) => void;
  onSelectArticle: (id: string) => void;
  onBackToDatabase: () => void;
  onOpenAtlas?: (constellationId?: string) => void;
  onNavigate: NavigateFn;
  breadcrumbs: EncyclopediaArticle[];
}

const COPY = {
  sk: {
    backToDb: 'Späť do encyklopédie',
    designation: 'Odborné označenie',
    distance: 'Vzdialenosť',
    diameter: 'Priemer',
    magnitude: 'Zdanlivá magnitúda',
    coordinates: 'Rektascenzia / Deklinácia',
    constellation: 'Súhvezdie',
    temp: 'Povrchová teplota',
    sections: [
      { id: 'sec-1', label: '1. Úvod' },
      { id: 'sec-2', label: '2. Zhrnutie' },
      { id: 'sec-3', label: '3. Charakteristika' },
      { id: 'sec-4', label: '4. Parametre' },
      { id: 'sec-5', label: '5. Vznik a vývoj' },
      { id: 'sec-6', label: '6. Pozorovateľnosť' },
      { id: 'sec-7', label: '7. Objavy a misie' },
      { id: 'sec-8', label: '8. Prepojené objekty' },
      { id: 'sec-9', label: '9. Vizualizácia' },
      { id: 'sec-10', label: '10. Zdroje' },
    ],
    summaryTitle: 'Stručné zhrnutie',
    summaryKicker: '02 · Rýchly prehľad objektu',
    scienceTitle: 'Podrobná vedecká charakteristika',
    scienceKicker: '03 · Štruktúra a vlastnosti',
    overviewSub: 'Všeobecný vedecký profil',
    geologySub: 'Geológia a vnútorná štruktúra',
    atmosphereSub: 'Atmosféra a fyzikálne prostredie',
    moonsSub: 'Mesiace a prstencové systémy',
    curiositiesSub: 'Kľúčové zaujímavosti',
    paramsTitle: 'Fyzikálne a astronomické parametre',
    paramsKicker: '04 · Namerané hodnoty a porovnania',
    scaleChartTitle: 'Porovnanie mierky a teploty so Zemou',
    earthRef: 'Zem (12 742 km)',
    originTitle: 'Vznik a kozmický vývoj',
    originKicker: '05 · Evolučná história',
    observingTitle: 'Pozorovateľnosť zo Zeme a zo Spiša',
    observingKicker: '06 · Praktická astronómia',
    bresserBoxTitle: 'Arnutovce · Bresser Spica 130/650 EQ3',
    nakedEyeYes: 'Viditeľné voľným okom',
    nakedEyeNo: 'Vyžaduje optiku',
    bresserYes: 'Pozorovateľné v Bresser 130/650',
    bresserNo: 'Mimo dosah amatérskeho ďalekohľadu',
    bookObs: 'Kontaktovať pozorovateľňu Arnutovce',
    historyTitle: 'História objavovania a výskumné misie',
    historyKicker: '07 · Míľniky výskumu',
    missionsSub: 'Kľúčové kozmické misie a observatóriá',
    relatedTitle: 'Prepojené astronomické objekty',
    relatedKicker: '08 · Sémantická sieť encyklopédie',
    openObject: 'Otvoriť objekt',
    openInAtlas: 'Zobraziť v Astronomickom atlase',
    showOnSkyMap: 'Zobraziť na mape oblohy',
    visualTitle: 'Fotografie a poloha na nebeskej sfére',
    visualKicker: '09 · Astronomické zobrazenie a súradnice',
    raDecMapTitle: 'Ekvatoriálna projekcia polohy objektu (J2000.0)',
    refsTitle: 'Odborné zdroje a vedecké referencie',
    refsKicker: '10 · Overiteľná literatúra a katalógy',
    openSource: 'Overiť v zdroji',
  },
  en: {
    backToDb: 'Back to Encyclopedia',
    designation: 'Scientific Designation',
    distance: 'Distance',
    diameter: 'Diameter',
    magnitude: 'Apparent Magnitude',
    coordinates: 'RA / Dec (J2000)',
    constellation: 'Constellation',
    temp: 'Effective Temp',
    sections: [
      { id: 'sec-1', label: '1. Intro' },
      { id: 'sec-2', label: '2. Summary' },
      { id: 'sec-3', label: '3. Science' },
      { id: 'sec-4', label: '4. Parameters' },
      { id: 'sec-5', label: '5. Origin' },
      { id: 'sec-6', label: '6. Observing' },
      { id: 'sec-7', label: '7. History' },
      { id: 'sec-8', label: '8. Linked' },
      { id: 'sec-9', label: '9. Visuals' },
      { id: 'sec-10', label: '10. Sources' },
    ],
    summaryTitle: 'Executive Summary',
    summaryKicker: '02 · Object Snapshot',
    scienceTitle: 'Detailed Scientific Characteristics',
    scienceKicker: '03 · Structure & Physical Profile',
    overviewSub: 'General Scientific Profile',
    geologySub: 'Geology & Internal Structure',
    atmosphereSub: 'Atmosphere & Circumstellar Medium',
    moonsSub: 'Moons & Ring Systems',
    curiositiesSub: 'Notable Scientific Highlights',
    paramsTitle: 'Physical & Astronomical Parameters',
    paramsKicker: '04 · Measured Metrics & Scales',
    scaleChartTitle: 'Scale & Temperature Comparison vs. Earth',
    earthRef: 'Earth (12,742 km)',
    originTitle: 'Origin & Cosmic Evolution',
    originKicker: '05 · Evolutionary Timeline',
    observingTitle: 'Observability from Earth & Arnutovce',
    observingKicker: '06 · Practical Observational Guide',
    bresserBoxTitle: 'Arnutovce · Bresser Spica 130/650 EQ3',
    nakedEyeYes: 'Naked-eye visible',
    nakedEyeNo: 'Optical instrument required',
    bresserYes: 'Observable with Bresser 130/650',
    bresserNo: 'Beyond amateur aperture range',
    bookObs: 'Contact Arnutovce Observatory',
    historyTitle: 'Discovery History & Research Missions',
    historyKicker: '07 · Observational & Exploration Milestones',
    missionsSub: 'Spacecraft Missions & Ground Observatories',
    relatedTitle: 'Linked & Related Objects',
    relatedKicker: '08 · Interconnected Object Graph',
    openObject: 'Inspect object',
    openInAtlas: 'Locate in Astronomical Atlas',
    showOnSkyMap: 'Show on Sky Map',
    visualTitle: 'Photography & Celestial Sphere Coordinates',
    visualKicker: '09 · Visual Plates & J2000 Mapping',
    raDecMapTitle: 'Equatorial Celestial Coordinate Diagram (J2000.0)',
    refsTitle: 'Verifiable Sources & Scientific Literature',
    refsKicker: '10 · Authoritative Catalogs & Agencies',
    openSource: 'Verify record',
  },
};

export function EncyclopediaArticleView({
  article,
  lang,
  onToggleLang,
  onSelectArticle,
  onBackToDatabase,
  onOpenAtlas,
  onNavigate,
  breadcrumbs,
}: EncyclopediaArticleViewProps) {
  const t = COPY[lang];
  const categoryObj = ENCYCLOPEDIA_CATEGORIES.find((c) => c.id === article.category);
  const relatedArticles = article.relatedIds
    .map((id) => ENCYCLOPEDIA_ARTICLES.find((item) => item.id === id))
    .filter((item): item is EncyclopediaArticle => Boolean(item));

  // SVG plot coordinates for Section 9 celestial coordinate locator
  // X maps RA 24h -> 0h across 60..580; Y maps Dec +90 -> -90 across 20..220
  const mapX = 60 + ((24 - article.raHours) / 24) * 520;
  const mapY = 20 + ((90 - article.decDeg) / 180) * 200;

  // Logarithmic diameter ratio for Section 4 visual comparison (if diameterKm exists)
  const earthDiameter = 12742;
  const sunDiameter = 1392700;
  const hasDiameter = typeof article.diameterKm === 'number' && article.diameterKm > 0;
  const objDiameter = article.diameterKm ?? 0;
  const refMax = Math.max(objDiameter, earthDiameter, 100);
  const logPct = (val: number) => {
    if (val <= 0) return 0;
    const minL = Math.log10(10);
    const maxL = Math.log10(Math.max(refMax, sunDiameter));
    const curL = Math.log10(Math.max(val, 10));
    return Math.min(100, Math.max(6, ((curL - minL) / (maxL - minL)) * 100));
  };

  return (
    <div className="flex flex-col w-full bg-surface">
      {/* Top Navigation, Breadcrumbs & Language Bar */}
      <div className="sticky top-16 z-30 bg-surface-container-lowest/95 backdrop-blur-xl border-b border-outline-variant/20">
        <div className="max-w-7xl mx-auto px-margin py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBackToDatabase}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="material-symbols-outlined text-base text-primary">arrow_back</span>
              <span>{t.backToDb}</span>
            </button>

            {breadcrumbs.length > 0 && (
              <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-on-surface-variant font-label-sm text-label-sm">
                <span className="text-outline">/</span>
                {breadcrumbs.map((crumb, idx) => {
                  const isCurrent = crumb.id === article.id && idx === breadcrumbs.length - 1;
                  return (
                    <span key={`${crumb.id}-${idx}`} className="inline-flex items-center gap-1.5">
                      {isCurrent ? (
                        <span className="text-primary font-semibold truncate max-w-[160px]">
                          {crumb.name[lang]}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectArticle(crumb.id)}
                          className="hover:text-on-surface transition-colors cursor-pointer truncate max-w-[140px]"
                        >
                          {crumb.name[lang]}
                        </button>
                      )}
                      {idx < breadcrumbs.length - 1 && <span className="text-outline">/</span>}
                    </span>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Bilingual SK | EN Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Language switch"
              className="inline-flex rounded-lg bg-surface-container p-1 border border-outline-variant/20"
            >
              <button
                type="button"
                onClick={() => onToggleLang('sk')}
                className={`px-3 py-1 rounded-md font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'sk'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                SK · Slovenčina
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`px-3 py-1 rounded-md font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  lang === 'en'
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                EN · English
              </button>
            </div>
          </div>
        </div>

        {/* 10-Section Quick-Jump Anchor Strip */}
        <div className="max-w-7xl mx-auto px-margin pb-2.5 flex items-center gap-2 overflow-x-auto">
          {t.sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                document.getElementById(sec.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="font-label-sm text-label-sm text-on-surface-variant hover:text-primary px-2.5 py-1 rounded-md hover:bg-surface-container-high/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {sec.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: Úvodná fotografia a názov */}
      <section id="sec-1" className="relative w-full overflow-hidden bg-surface-container-lowest border-b border-outline-variant/15">
        <div className="max-w-7xl mx-auto px-margin py-space-lg lg:py-space-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter items-center">
          <div className="lg:col-span-7 flex flex-col gap-space-md">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-label-sm text-label-sm uppercase">
              <span className="text-primary">{categoryObj?.title[lang] ?? article.category}</span>
              {article.subcategoryName && (
                <>
                  <span className="text-outline">/</span>
                  <span className="text-secondary font-medium">{article.subcategoryName[lang]}</span>
                </>
              )}
              <span className="text-outline">/</span>
              <span className="text-on-surface-variant">{article.objectType[lang]}</span>
              <span className="text-outline">/</span>
              <span className="text-tertiary font-mono tabular-nums">{article.scientificDesignation}</span>
            </div>

            <h1 className="font-display-lg text-display-lg text-on-surface">
              {article.name[lang]}
            </h1>

            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
              {article.summary[lang]}
            </p>

            {/* Primary Telemetry Readout Grid (zero-pill numeric cells) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-space-sm">
              <div className="bg-surface-container/80 rounded-lg p-3.5 border border-outline-variant/15">
                <span className="block font-label-sm text-label-sm text-on-surface-variant uppercase">
                  {t.distance}
                </span>
                <span className="block font-title-md text-title-md text-on-surface tabular-nums mt-1">
                  {article.distanceLabel[lang]}
                </span>
              </div>

              <div className="bg-surface-container/80 rounded-lg p-3.5 border border-outline-variant/15">
                <span className="block font-label-sm text-label-sm text-on-surface-variant uppercase">
                  {t.coordinates}
                </span>
                <span className="block font-title-md text-title-md text-primary font-mono tabular-nums mt-1">
                  {article.raFormatted} · {article.decFormatted}
                </span>
              </div>

              <div className="bg-surface-container/80 rounded-lg p-3.5 border border-outline-variant/15">
                <span className="block font-label-sm text-label-sm text-on-surface-variant uppercase">
                  {article.diameterKm ? t.diameter : t.temp}
                </span>
                <span className="block font-title-md text-title-md text-on-surface tabular-nums mt-1">
                  {article.diameterKm
                    ? `${article.diameterKm.toLocaleString(lang === 'sk' ? 'sk-SK' : 'en-US')} km`
                    : article.surfaceTempK
                    ? `${article.surfaceTempK.toLocaleString()} K`
                    : '—'}
                </span>
              </div>

              <div className="bg-surface-container/80 rounded-lg p-3.5 border border-outline-variant/15">
                <span className="block font-label-sm text-label-sm text-on-surface-variant uppercase">
                  {article.apparentMag !== undefined ? t.magnitude : t.constellation}
                </span>
                <span className="block font-title-md text-title-md text-on-surface tabular-nums mt-1">
                  {article.apparentMag !== undefined
                    ? `${article.apparentMag > 0 ? '+' : ''}${article.apparentMag.toFixed(1)} mag`
                    : article.constellationName?.[lang] ?? '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="rounded-xl overflow-hidden bg-surface-container border border-outline-variant/20 shadow-2xl">
              <div className="relative h-72 sm:h-80 w-full overflow-hidden bg-surface-container-lowest">
                <SmartImage
                  src={article.image}
                  alt={article.name[lang]}
                  fallbackTitle={article.name[lang]}
                  isNeutralPlaceholder={article.imageAttribution?.status === 'neutral_placeholder'}
                  placeholderLabel={
                    lang === 'sk'
                      ? 'Neutrálny zástupný symbol'
                      : 'Neutral placeholder'
                  }
                  className={
                    article.image.startsWith('/images/illustrations/')
                      ? 'w-full h-full object-contain bg-[#070b15]'
                      : article.category === 'suhvezdia' && article.image
                        ? 'w-full h-full object-contain bg-surface-container-lowest'
                        : 'w-full h-full object-cover'
                  }
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/92 via-transparent to-transparent pointer-events-none" />
                {(article.imageAttribution?.status === 'scientific_visualization' ||
                  article.imageAttribution?.status === 'artistic_representation') && (
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-label-sm uppercase tracking-wider backdrop-blur-sm border pointer-events-none ${
                      article.imageAttribution.status === 'artistic_representation'
                        ? 'bg-[#0b101d]/90 text-amber-200 border-amber-400/40'
                        : 'bg-[#0b101d]/90 text-sky-200 border-sky-400/40'
                    }`}
                  >
                    {article.imageAttribution.status === 'artistic_representation'
                      ? lang === 'sk'
                        ? 'Umelecká predstava'
                        : 'Artist’s Impression'
                      : lang === 'sk'
                        ? 'Vedecká ilustrácia'
                        : 'Scientific Illustration'}
                  </span>
                )}
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 font-label-sm text-label-sm text-[#FFFFFF] pointer-events-none">
                  <span className="font-mono tabular-nums">{article.scientificDesignation}</span>
                  {article.constellationName && (
                    <span className="text-[#F59E0B]">{article.constellationName[lang]}</span>
                  )}
                </div>
              </div>
              <figcaption className="px-4 py-3 font-body-md text-body-md text-on-surface-variant bg-surface-container flex flex-col gap-1.5">
                <span>{article.imageCaption[lang]}</span>
                {article.imageAttribution &&
                  (article.imageAttribution.status === 'neutral_placeholder' ? (
                    <span className="text-xs text-on-surface-variant/80 pt-1.5 border-t border-outline-variant/15">
                      {lang === 'sk'
                        ? 'Stav média: Neutrálny zástupný prvok — overený záber pre objekt zatiaľ chýba.'
                        : 'Media status: Neutral placeholder — verified object image not yet assigned.'}
                    </span>
                  ) : (
                    <div className="text-xs text-on-surface-variant/85 pt-1.5 border-t border-outline-variant/15 flex flex-col gap-1.5">
                      {article.imageAttribution.epistemicDistinction && (
                        <div className="rounded-md bg-surface-container-lowest/70 border border-outline-variant/20 p-2.5 flex flex-col gap-1 text-xs leading-snug">
                          <div>
                            <span className="font-semibold text-emerald-300">
                              {lang === 'sk' ? 'Potvrdené poznatky:' : 'Confirmed science:'}{' '}
                            </span>
                            <span className="text-on-surface-variant">
                              {article.imageAttribution.epistemicDistinction.confirmed[lang]}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-amber-200">
                              {lang === 'sk' ? 'Hypotézy a neistoty:' : 'Hypotheses & open questions:'}{' '}
                            </span>
                            <span className="text-on-surface-variant">
                              {article.imageAttribution.epistemicDistinction.hypothesis[lang]}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-sky-200">
                              {lang === 'sk' ? 'Charakter zobrazenia:' : 'Representation note:'}{' '}
                            </span>
                            <span className="text-on-surface-variant">
                              {article.imageAttribution.epistemicDistinction.visualizationNote[lang]}
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>
                          {lang === 'sk' ? 'Zdroj:' : 'Source:'}{' '}
                          <a
                            href={article.imageAttribution.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            {article.imageAttribution.sourceName}
                          </a>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lang === 'sk' ? 'Autor:' : 'Credit:'} {article.imageAttribution.author}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lang === 'sk' ? 'Licencia:' : 'License:'} {article.imageAttribution.license}
                        </span>
                      </div>
                      {(article.imageAttribution.status === 'scientific_visualization' ||
                        article.imageAttribution.status === 'artistic_representation') && (
                        <div className="mt-1.5 p-2 rounded bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs font-medium">
                          {lang === 'sk'
                            ? 'Vedecká ilustrácia – AI-generované vizuálne znázornenie astronomického objektu. Nejde o skutočnú fotografiu.'
                            : 'Scientific Illustration – AI-generated visual representation of an astronomical object. Not a real photograph.'}
                        </div>
                      )}
                      <details className="text-on-surface-variant/75">
                        <summary className="cursor-pointer hover:text-on-surface select-none">
                          {lang === 'sk' ? 'Pôvodný popis zo zdroja' : 'Original source description'}
                        </summary>
                        <p className="mt-1 leading-snug">{article.imageAttribution.originalDescription}</p>
                      </details>
                    </div>
                  ))}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Main 10-Section Scientific Article Body */}
      <div className="max-w-7xl w-full mx-auto px-margin py-space-xl flex flex-col gap-space-xl">
        {/* SECTION 2: Stručné zhrnutie */}
        <section id="sec-2" className="scroll-mt-36 bg-surface-container rounded-xl p-6 lg:p-8 border border-outline-variant/15">
          <div className="flex flex-col gap-space-sm">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.summaryKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {t.summaryTitle}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface leading-relaxed max-w-4xl">
              {article.summary[lang]}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 border-t border-outline-variant/15 font-label-md text-label-md text-on-surface-variant">
              <span>
                {t.designation}: <strong className="text-on-surface font-mono">{article.scientificDesignation}</strong>
              </span>
              {article.constellationName && (
                <span>
                  {t.constellation}: <strong className="text-on-surface">{article.constellationName[lang]}</strong>
                </span>
              )}
              <span>
                {article.nakedEyeVisible ? t.nakedEyeYes : t.nakedEyeNo} ·{' '}
                {article.visibleInBresser130 ? t.bresserYes : t.bresserNo}
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 3: Podrobná vedecká charakteristika */}
        <section id="sec-3" className="scroll-mt-36 flex flex-col gap-space-md">
          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.scienceKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {t.scienceTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
            <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">science</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">{t.overviewSub}</h3>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {article.scientificOverview[lang]}
              </p>
            </div>

            <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">layers</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">{t.geologySub}</h3>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {article.geologyOrStructure[lang]}
              </p>
            </div>

            <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">air</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">{t.atmosphereSub}</h3>
              </div>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {article.atmosphereOrMedium[lang]}
              </p>
            </div>

            {article.moonsAndRings ? (
              <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary">
                  <span className="material-symbols-outlined">orbit</span>
                  <h3 className="font-title-lg text-title-lg text-on-surface">{t.moonsSub}</h3>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {article.moonsAndRings[lang]}
                </p>
              </div>
            ) : (
              <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary">
                  <span className="material-symbols-outlined">auto_awesome</span>
                  <h3 className="font-title-lg text-title-lg text-on-surface">{t.curiositiesSub}</h3>
                </div>
                <ul className="flex flex-col gap-2">
                  {article.curiosities.map((item, idx) => (
                    <li
                      key={idx}
                      className="font-body-md text-body-md text-on-surface-variant flex items-start gap-2"
                    >
                      <span className="text-primary font-mono text-xs mt-1">0{idx + 1}</span>
                      <span>{item[lang]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {article.moonsAndRings && article.curiosities.length > 0 && (
            <div className="bg-surface-container-low rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">auto_awesome</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">{t.curiositiesSub}</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {article.curiosities.map((item, idx) => (
                  <div key={idx} className="bg-surface-container rounded-lg p-4 border border-outline-variant/10">
                    <span className="font-label-sm text-label-sm text-primary font-mono">
                      0{idx + 1}
                    </span>
                    <p className="font-body-md text-body-md text-on-surface-variant mt-1">
                      {item[lang]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* SECTION 4: Fyzikálne a astronomické parametre */}
        <section id="sec-4" className="scroll-mt-36 flex flex-col gap-space-md">
          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.paramsKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {t.paramsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-8 bg-surface-container rounded-xl border border-outline-variant/15 overflow-hidden">
              <div className="divide-y divide-outline-variant/15">
                {article.parameters.map((param, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 px-5 py-3.5 items-center gap-2 hover:bg-surface-container-high/40 transition-colors"
                  >
                    <span className="sm:col-span-6 font-body-md text-body-md text-on-surface-variant">
                      {param.label[lang]}
                    </span>
                    <span className="sm:col-span-6 font-title-md text-title-md text-on-surface sm:text-right font-mono tabular-nums">
                      {param.value[lang]}
                      {param.unit ? ` ${param.unit}` : ''}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4 bg-surface-container-low rounded-xl p-6 border border-outline-variant/15 flex flex-col justify-between gap-4">
              <div>
                <span className="font-label-sm text-label-sm text-primary uppercase">
                  {t.scaleChartTitle}
                </span>
                <p className="font-body-md text-body-md text-on-surface-variant mt-2">
                  {article.visualChartNote[lang]}
                </p>
              </div>

              {hasDiameter && (
                <div className="flex flex-col gap-3 pt-2">
                  <div>
                    <div className="flex justify-between font-label-sm text-label-sm mb-1">
                      <span className="text-primary">{article.name[lang]}</span>
                      <span className="font-mono tabular-nums text-on-surface">
                        {objDiameter.toLocaleString()} km
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className="h-full bg-primary rounded-full"
                        style={{ width: `${logPct(objDiameter)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-label-sm text-label-sm mb-1">
                      <span className="text-on-surface-variant">{t.earthRef}</span>
                      <span className="font-mono tabular-nums text-on-surface-variant">
                        12,742 km
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className="h-full bg-secondary rounded-full"
                        style={{ width: `${logPct(earthDiameter)}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-label-sm text-label-sm mb-1">
                      <span className="text-on-surface-variant">
                        {lang === 'sk' ? 'Slnko (1 392 700 km)' : 'Sun (1,392,700 km)'}
                      </span>
                      <span className="font-mono tabular-nums text-on-surface-variant">
                        1,392,700 km
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-container-highest overflow-hidden">
                      <div
                        className="h-full bg-tertiary rounded-full"
                        style={{ width: `${logPct(sunDiameter)}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {article.surfaceTempK !== undefined && (
                <div className="pt-3 border-t border-outline-variant/15 flex items-center justify-between">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    {t.temp}
                  </span>
                  <span className="font-headline-sm text-headline-sm text-tertiary font-mono tabular-nums">
                    {article.surfaceTempK.toLocaleString()} K
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 5: Vznik a vývoj + Rozšírené odborné kapitoly */}
        <section id="sec-5" className="scroll-mt-36 flex flex-col gap-space-md">
          <div className="bg-surface-container rounded-xl p-6 lg:p-8 border border-outline-variant/15">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.originKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mt-1 mb-3">
              {t.originTitle}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed max-w-4xl">
              {article.originAndEvolution[lang]}
            </p>
          </div>

          {article.extendedSections && article.extendedSections.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
              {article.extendedSections.map((extSec) => (
                <article
                  key={extSec.id}
                  className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-2.5"
                >
                  <div className="flex items-center gap-2 text-primary">
                    <span className="material-symbols-outlined text-lg" aria-hidden="true">
                      menu_book
                    </span>
                    <h3 className="font-title-lg text-title-lg text-on-surface">
                      {extSec.title[lang]}
                    </h3>
                  </div>
                  <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                    {extSec.content[lang]}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* SECTION 6: Pozorovateľnosť zo Zeme */}
        <section id="sec-6" className="scroll-mt-36 flex flex-col gap-space-md">
          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.observingKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {t.observingTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-7 bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-4">
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                {article.observabilityFromEarth[lang]}
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-outline-variant/15 font-label-md text-label-md">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-lg">
                    {article.nakedEyeVisible ? 'visibility' : 'visibility_off'}
                  </span>
                  <span className="text-on-surface">
                    {article.nakedEyeVisible ? t.nakedEyeYes : t.nakedEyeNo}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-lg">
                    {article.visibleInBresser130 ? 'check_circle' : 'blur_on'}
                  </span>
                  <span className="text-on-surface">
                    {article.visibleInBresser130 ? t.bresserYes : t.bresserNo}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-6 border border-primary/25 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-primary mb-2">
                  <span className="material-symbols-outlined">telescope</span>
                  <span className="font-label-sm text-label-sm uppercase">
                    {t.bresserBoxTitle}
                  </span>
                </div>
                <p className="font-body-md text-body-md text-on-surface leading-relaxed">
                  {article.arnutovceTelescopeNote[lang]}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('kontakt')}
                className="inline-flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md px-5 py-3 rounded-lg transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-lg">mail</span>
                <span>{t.bookObs}</span>
              </button>
            </div>
          </div>
        </section>

        {/* SECTION 7: História objavovania a misie */}
        <section id="sec-7" className="scroll-mt-36 flex flex-col gap-space-md">
          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.historyKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {t.historyTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-7 flex flex-col gap-3">
              {article.discoveryHistory.map((ev, idx) => (
                <div
                  key={idx}
                  className="bg-surface-container rounded-xl p-5 border border-outline-variant/15 flex flex-col sm:flex-row gap-3 sm:gap-5"
                >
                  <span className="font-headline-sm text-headline-sm text-primary font-mono tabular-nums shrink-0 sm:w-28">
                    {ev.year}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-title-md text-title-md text-on-surface">
                      {ev.title[lang]}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {ev.detail[lang]}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-5 bg-surface-container-low rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">satellite_alt</span>
                <h3 className="font-title-lg text-title-lg text-on-surface">{t.missionsSub}</h3>
              </div>
              <ul className="flex flex-col gap-2.5">
                {article.missions.map((mission, idx) => (
                  <li
                    key={idx}
                    className="bg-surface-container rounded-lg p-3.5 font-body-md text-body-md text-on-surface-variant border border-outline-variant/10"
                  >
                    {mission[lang]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* SECTION 8: Súvisiace a prepojené objekty */}
        <section id="sec-8" className="scroll-mt-36 flex flex-col gap-space-md">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <span className="font-label-sm text-label-sm text-primary uppercase">
                {t.relatedKicker}
              </span>
              <h2 className="font-headline-lg text-headline-lg text-on-surface">
                {t.relatedTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  onNavigate('aktualne-na-oblohe', { skyTargetArticleId: article.id })
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-lg" aria-hidden="true">
                  public
                </span>
                <span>{t.showOnSkyMap}</span>
              </button>

              {onOpenAtlas && (
                <button
                  type="button"
                  onClick={() => onOpenAtlas(article.constellationId)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-lg" aria-hidden="true">
                    explore
                  </span>
                  <span>{t.openInAtlas}</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {relatedArticles.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectArticle(rel.id)}
                className="group text-left bg-surface-container rounded-xl overflow-hidden border border-outline-variant/15 hover:border-primary/40 hover:bg-surface-container-high transition-all flex items-center gap-4 p-3.5 cursor-pointer"
              >
                <div className="w-20 h-20 rounded-lg overflow-hidden shrink-0 bg-surface-container-lowest">
                  <SmartImage
                    src={rel.image}
                    alt={rel.name[lang]}
                    fallbackTitle={rel.name[lang]}
                    isNeutralPlaceholder={rel.imageAttribution?.status === 'neutral_placeholder'}
                    className={
                      rel.image.startsWith('/images/illustrations/')
                        ? 'w-full h-full object-contain bg-[#070b15]'
                        : rel.category === 'suhvezdia' && rel.image
                          ? 'w-full h-full object-contain bg-surface-container-lowest'
                          : 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-300'
                    }
                  />
                </div>
                <div className="flex flex-col gap-1 min-w-0 flex-1">
                  <span className="font-label-sm text-label-sm text-primary uppercase truncate">
                    {rel.objectType[lang]}
                  </span>
                  <span className="font-title-md text-title-md text-on-surface group-hover:text-primary transition-colors truncate">
                    {rel.name[lang]}
                  </span>
                  <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums truncate">
                    {rel.distanceLabel[lang]}
                    {(rel.imageAttribution?.status === 'scientific_visualization' ||
                      rel.imageAttribution?.status === 'artistic_representation') && (
                      <>
                        {' · '}
                        {rel.imageAttribution.status === 'artistic_representation'
                          ? lang === 'sk'
                            ? 'Umelecká predstava'
                            : 'Artist’s Impression'
                          : lang === 'sk'
                            ? 'Vedecká ilustrácia'
                            : 'Scientific Illustration'}
                      </>
                    )}
                  </span>
                </div>
                <span className="material-symbols-outlined text-primary group-hover:translate-x-1 transition-transform shrink-0">
                  arrow_forward
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* SECTION 9: Fotografie a vizualizácie */}
        <section id="sec-9" className="scroll-mt-36 flex flex-col gap-space-md">
          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.visualKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {t.visualTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-5 rounded-xl overflow-hidden bg-surface-container border border-outline-variant/15 flex flex-col">
              <div className="relative h-64 w-full overflow-hidden bg-surface-container-lowest">
                <SmartImage
                  src={article.image}
                  alt={article.name[lang]}
                  fallbackTitle={article.name[lang]}
                  isNeutralPlaceholder={article.imageAttribution?.status === 'neutral_placeholder'}
                  placeholderLabel={
                    lang === 'sk'
                      ? 'Neutrálny zástupný symbol'
                      : 'Neutral placeholder'
                  }
                  className={
                    article.image.startsWith('/images/illustrations/')
                      ? 'w-full h-full object-contain bg-[#070b15]'
                      : article.category === 'suhvezdia' && article.image
                        ? 'w-full h-full object-contain bg-surface-container-lowest'
                        : 'w-full h-full object-cover'
                  }
                />
                {(article.imageAttribution?.status === 'scientific_visualization' ||
                  article.imageAttribution?.status === 'artistic_representation') && (
                  <span
                    className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-md text-xs font-label-sm uppercase tracking-wider backdrop-blur-sm border pointer-events-none ${
                      article.imageAttribution.status === 'artistic_representation'
                        ? 'bg-[#0b101d]/90 text-amber-200 border-amber-400/40'
                        : 'bg-[#0b101d]/90 text-sky-200 border-sky-400/40'
                    }`}
                  >
                    {article.imageAttribution.status === 'artistic_representation'
                      ? lang === 'sk'
                        ? 'Umelecká predstava'
                        : 'Artist’s Impression'
                      : lang === 'sk'
                        ? 'Vedecká ilustrácia'
                        : 'Scientific Illustration'}
                  </span>
                )}
              </div>
              <div className="p-4 flex flex-col gap-1.5">
                <span className="font-label-sm text-label-sm text-primary uppercase font-mono">
                  {article.scientificDesignation}
                </span>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {article.imageCaption[lang]}
                </p>
                {article.imageAttribution &&
                  (article.imageAttribution.status === 'neutral_placeholder' ? (
                    <span className="text-xs text-on-surface-variant/80 pt-1.5 border-t border-outline-variant/15">
                      {lang === 'sk'
                        ? 'Stav média: Neutrálny zástupný prvok (bez neovereného obrázka).'
                        : 'Media status: Neutral placeholder (no unverified image).'}
                    </span>
                  ) : (
                    <div className="text-xs text-on-surface-variant/85 pt-1.5 border-t border-outline-variant/15 flex flex-col gap-1.5">
                      {article.imageAttribution.epistemicDistinction && (
                        <div className="rounded-md bg-surface-container-lowest/70 border border-outline-variant/20 p-2.5 flex flex-col gap-1 text-xs leading-snug">
                          <div>
                            <span className="font-semibold text-emerald-300">
                              {lang === 'sk' ? 'Potvrdené poznatky:' : 'Confirmed science:'}{' '}
                            </span>
                            <span className="text-on-surface-variant">
                              {article.imageAttribution.epistemicDistinction.confirmed[lang]}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-amber-200">
                              {lang === 'sk' ? 'Hypotézy a neistoty:' : 'Hypotheses & open questions:'}{' '}
                            </span>
                            <span className="text-on-surface-variant">
                              {article.imageAttribution.epistemicDistinction.hypothesis[lang]}
                            </span>
                          </div>
                          <div>
                            <span className="font-semibold text-sky-200">
                              {lang === 'sk' ? 'Charakter zobrazenia:' : 'Representation note:'}{' '}
                            </span>
                            <span className="text-on-surface-variant">
                              {article.imageAttribution.epistemicDistinction.visualizationNote[lang]}
                            </span>
                          </div>
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>
                          {lang === 'sk' ? 'Zdroj:' : 'Source:'}{' '}
                          <a
                            href={article.imageAttribution.sourcePageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline"
                          >
                            {article.imageAttribution.sourceName}
                          </a>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lang === 'sk' ? 'Autor:' : 'Credit:'} {article.imageAttribution.author}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {lang === 'sk' ? 'Licencia:' : 'License:'} {article.imageAttribution.license}
                        </span>
                      </div>
                      {(article.imageAttribution.status === 'scientific_visualization' ||
                        article.imageAttribution.status === 'artistic_representation') && (
                        <div className="mt-1.5 p-2 rounded bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs font-medium">
                          {lang === 'sk'
                            ? 'Vedecká ilustrácia – AI-generované vizuálne znázornenie astronomického objektu. Nejde o skutočnú fotografiu.'
                            : 'Scientific Illustration – AI-generated visual representation of an astronomical object. Not a real photograph.'}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-label-sm text-label-sm text-primary uppercase">
                  {t.raDecMapTitle}
                </span>
                <span className="font-mono text-xs text-on-surface-variant tabular-nums">
                  RA {article.raFormatted} · Dec {article.decFormatted}
                </span>
              </div>

              <svg
                viewBox="0 0 640 250"
                className="w-full h-auto rounded-lg bg-[#070b15]"
                role="img"
                aria-label={`${t.raDecMapTitle}: ${article.name[lang]}`}
              >
                {/* Grid lines */}
                {[-60, -30, 0, 30, 60].map((dec) => {
                  const y = 20 + ((90 - dec) / 180) * 200;
                  return (
                    <g key={dec}>
                      <line
                        x1="60"
                        y1={y}
                        x2="580"
                        y2={y}
                        stroke={dec === 0 ? '#ffd165' : '#2f3444'}
                        strokeOpacity={dec === 0 ? 0.5 : 0.7}
                        strokeDasharray={dec === 0 ? '4 4' : undefined}
                      />
                      <text x="14" y={y + 4} fill="#9b8f79" fontSize="10" fontFamily="monospace">
                        {dec > 0 ? `+${dec}°` : `${dec}°`}
                      </text>
                    </g>
                  );
                })}
                {[24, 18, 12, 6, 0].map((ra) => {
                  const x = 60 + ((24 - ra) / 24) * 520;
                  return (
                    <g key={ra}>
                      <line x1={x} y1="20" x2={x} y2="220" stroke="#2f3444" strokeOpacity="0.6" />
                      <text x={x - 10} y="238" fill="#9b8f79" fontSize="10" fontFamily="monospace">
                        {ra}h
                      </text>
                    </g>
                  );
                })}
                {/* Ecliptic curve */}
                <path
                  d={Array.from({ length: 49 }, (_, i) => {
                    const ra = 24 - i * 0.5;
                    const dec = 23.44 * Math.sin((ra / 24) * 2 * Math.PI);
                    const px = 60 + ((24 - ra) / 24) * 520;
                    const py = 20 + ((90 - dec) / 180) * 200;
                    return `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`;
                  }).join(' ')}
                  fill="none"
                  stroke="#ffcf96"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                {/* Crosshair target */}
                <line x1={mapX} y1="20" x2={mapX} y2="220" stroke="#ffd165" strokeOpacity="0.3" />
                <line x1="60" y1={mapY} x2="580" y2={mapY} stroke="#ffd165" strokeOpacity="0.3" />
                <circle cx={mapX} cy={mapY} r="14" fill="none" stroke="#ffd165" strokeOpacity="0.5" />
                <circle cx={mapX} cy={mapY} r="5" fill="#ffd165" />
                <text
                  x={mapX > 420 ? mapX - 18 : mapX + 18}
                  y={mapY - 8}
                  textAnchor={mapX > 420 ? 'end' : 'start'}
                  fill="#f8fafc"
                  fontSize="12"
                  fontWeight="600"
                >
                  {article.name[lang]}
                </text>
              </svg>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="font-body-md text-body-md text-on-surface-variant flex-1 min-w-[220px]">
                  {article.visualChartNote[lang]}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('aktualne-na-oblohe', { skyTargetArticleId: article.id })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary/15 border border-primary/40 text-primary hover:bg-primary hover:text-on-primary font-label-md text-label-md transition-colors cursor-pointer shrink-0"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    public
                  </span>
                  <span>{t.showOnSkyMap}</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 10: Odborné zdroje a literatúra */}
        <section id="sec-10" className="scroll-mt-36 bg-surface-container rounded-xl p-6 lg:p-8 border border-outline-variant/15 flex flex-col gap-space-md">
          <div className="flex flex-col gap-1">
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {t.refsKicker}
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              {t.refsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {article.references.map((ref, idx) => (
              <a
                key={idx}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-surface-container-low hover:bg-surface-container-high rounded-xl p-4 border border-outline-variant/15 hover:border-primary/40 transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label-sm text-label-sm text-primary uppercase font-mono">
                      {ref.source}
                    </span>
                    {ref.identifier && (
                      <span className="font-mono text-xs text-on-surface-variant truncate">
                        {ref.identifier}
                      </span>
                    )}
                  </div>
                  <h3 className="font-title-md text-title-md text-on-surface group-hover:text-primary transition-colors">
                    {ref.title[lang]}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary uppercase">
                  <span>{t.openSource}</span>
                  <span className="material-symbols-outlined text-sm">open_in_new</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
