import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { OPTIC_EASE } from '../components/MotionPrimitives';
import {
  AstrophotoGallerySection,
  AstrophotoGuideSection,
} from '../components/observing/AstrophotoGalleryAndGuide';
import {
  AstroLogbookSection,
  ObservationPlannerSection,
  PersonalCatalogSection,
} from '../components/observing/ObservingJournalAndCatalog';
import {
  LightPollutionMapSection,
  ObservingConditionsSection,
  ObservingSitesMapSection,
} from '../components/observing/ObservingMapsAndConditions';
import { WeatherState, IMAGES } from '../data/observatoryData';
import { OrionParallaxHero } from '../components/OrionParallaxHero';
import { OrionParallaxSection } from '../components/OrionParallaxSection';
import { OrionObservationReports } from '../components/observing/OrionObservationReports';
import { OrionAstrophotographyPlanner } from '../components/sky/OrionAstrophotographyPlanner';
import { OrionAstroImageAnalyzer } from '../components/ai/OrionAstroImageAnalyzer';
import { OBSERVING_SITES } from '../data/observingData';
import { NavigateFn, ObservingSubSection } from '../types/navigation';
import { ObservingSite } from '../types/observing';

interface PozorovanieAstrofotografiaPageProps {
  onNavigate: NavigateFn;
  weather: WeatherState;
  onRefreshWeather: () => void;
  activeSubSection?: ObservingSubSection;
  onSelectSubSection?: (section: ObservingSubSection) => void;
}

const SECTION_NAV: {
  id: ObservingSubSection;
  number: string;
  label: string;
  shortDesc: string;
  icon: string;
}[] = [
  {
    id: 'prehlad',
    number: '01',
    label: 'Prehľad',
    shortDesc: 'Rýchly rozcestník pozorovania',
    icon: 'dashboard',
  },
  {
    id: 'dennik',
    number: '02',
    label: 'Denník',
    shortDesc: 'Záznamy pozorovaní a poznámky',
    icon: 'edit_note',
  },
  {
    id: 'galeria-astro',
    number: '03',
    label: 'Galéria astrofoto',
    shortDesc: 'Snímky, filtre a EXIF metadáta',
    icon: 'photo_camera',
  },
  {
    id: 'svetelne-znecistenie',
    number: '04',
    label: 'Svetelné znečistenie',
    shortDesc: 'Mapa oblohy v Arnutovciach',
    icon: 'tonality',
  },
  {
    id: 'podmienky',
    number: '05',
    label: 'Podmienky',
    shortDesc: 'Počasie, rosný bod a fáza Mesiaca',
    icon: 'cloud_sync',
  },
  {
    id: 'planovac',
    number: '06',
    label: 'Plánovač',
    shortDesc: 'Výber dátumu, miesta a cieľa',
    icon: 'event_upcoming',
  },
  {
    id: 'sprievodca',
    number: '07',
    label: 'Sprievodca',
    shortDesc: 'Príprava, snímanie a kalkulačka',
    icon: 'auto_fix_high',
  },
  {
    id: 'katalog',
    number: '08',
    label: 'Katalóg cieľov',
    shortDesc: 'Pozorované a plánované objekty',
    icon: 'checklist',
  },
  {
    id: 'lokality',
    number: '09',
    label: 'Lokality Arnutovce',
    shortDesc: 'Vyšný kraj, Dolný kraj, Lúka pred domom',
    icon: 'location_on',
  },
];

export function PozorovanieAstrofotografiaPage({
  onNavigate,
  weather,
  onRefreshWeather,
  activeSubSection = 'prehlad',
  onSelectSubSection,
}: PozorovanieAstrofotografiaPageProps) {
  const [focusedSection, setFocusedSection] =
    useState<ObservingSubSection>(activeSubSection);
  const [showAllAtOnce, setShowAllAtOnce] = useState(false);
  const [plannerSitePrefill, setPlannerSitePrefill] = useState<string | undefined>(
    undefined
  );
  const [logCount, setLogCount] = useState<number>(4);

  useEffect(() => {
    setFocusedSection(activeSubSection);
  }, [activeSubSection]);

  const jumpToSection = (sectionId: ObservingSubSection) => {
    setFocusedSection(sectionId);
    onSelectSubSection?.(sectionId);
    window.setTimeout(() => {
      const anchor = document.getElementById('observing-content-anchor');
      if (anchor && sectionId !== 'prehlad') {
        anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 60);
  };

  const handleSelectSiteForPlanner = (site: ObservingSite) => {
    setPlannerSitePrefill(site.name);
    setShowAllAtOnce(false);
    jumpToSection('planovac');
  };

  const showSection = (id: ObservingSubSection) =>
    showAllAtOnce || focusedSection === id;

  const activeNav = SECTION_NAV.find((s) => s.id === focusedSection) ?? SECTION_NAV[0];

  return (
    <div className="flex flex-col w-full bg-surface">
      {/* Compact Header with Parallax & Background Zoom */}
      <OrionParallaxHero
        title={
          focusedSection === 'prehlad' || showAllAtOnce
            ? 'Pozorovanie a astrofotografia'
            : `${activeNav.number} · ${activeNav.label}`
        }
        subtitle="OBSERVATÓRIUM ORION · ARNUTOVCE"
        description="Vyberte si nástroj zo záložiek nižšie – vždy vidíte len jednu prehľadnú časť bez dlhého hľadania."
        bgImage={IMAGES.milkyWayVista}
        bgAlt="Centrálna časť Mliečnej cesty zachytená teleskopom VISTA (ESO)"
        photoCaption="Jadro Mliečnej cesty · ESO / VISTA"
        heightClass="min-h-[420px] sm:min-h-[480px]"
        badgeText={`${OBSERVING_SITES.length} pozorovacie lokality`}
        badgeIcon="visibility"
      >
        <div className="flex flex-wrap items-center justify-center gap-3 pt-space-sm">
          {focusedSection !== 'prehlad' && !showAllAtOnce && (
            <motion.button
              type="button"
              whileTap={{ scale: 0.97 }}
              onClick={() => jumpToSection('prehlad')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#0D1323]/90 hover:bg-[#18243A] text-[#FFFFFF] font-title-md text-xs cursor-pointer border border-[#18243A] backdrop-blur-md whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base">grid_view</span>
              <span>Späť na prehľad</span>
            </motion.button>
          )}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setShowAllAtOnce((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-xs cursor-pointer shadow-lg whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-sm">
              {showAllAtOnce ? 'tab' : 'view_agenda'}
            </span>
            <span>{showAllAtOnce ? 'Prepnúť na záložky' : 'Zobraziť všetko naraz'}</span>
          </motion.button>
        </div>
      </OrionParallaxHero>

      {/* Clean Sticky Tab Bar */}
      <nav
        aria-label="Nástroje sekcie Pozorovanie"
        className="md:sticky md:top-16 z-30 bg-surface-container-low/95 backdrop-blur-xl border-b border-outline-variant/25"
      >
        <div className="max-w-7xl mx-auto px-margin py-2 flex items-center gap-1.5 overflow-x-auto">
          {SECTION_NAV.map((sec) => {
            const isActive = !showAllAtOnce && focusedSection === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  if (showAllAtOnce) setShowAllAtOnce(false);
                  jumpToSection(sec.id);
                }}
                className={`relative px-3 py-2 min-h-[38px] rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-on-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high/60'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="observing-active-tab"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-lg bg-primary pointer-events-none"
                  />
                )}
                <span className="relative z-10">
                  {sec.number}. {sec.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Focused Active Module */}
      <div
        id="observing-content-anchor"
        className="scroll-mt-32 max-w-7xl w-full mx-auto px-margin py-10 flex flex-col gap-16"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={showAllAtOnce ? 'all' : focusedSection}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: OPTIC_EASE }}
            className="flex flex-col gap-16"
          >
            {!showAllAtOnce && focusedSection === 'prehlad' && (
              <div className="flex flex-col gap-8">
                {/* Compact Status Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/20">
                    <span className="telemetry-label text-on-surface-variant block">
                      {weather.isStale ? 'Počasie (Zastarané)' : 'Počasie (Open-Meteo)'}
                    </span>
                    <span className="text-2xl font-semibold text-primary telemetry-value block mt-1">
                      {weather.isFallback
                        ? 'Meranie nedostupné'
                        : `${weather.clouds} oblačnosti · ${weather.temperature}`}
                    </span>
                  </div>
                  <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/20">
                    <span className="telemetry-label text-on-surface-variant block">
                      Záznamy v denníku
                    </span>
                    <span className="text-2xl font-semibold text-electric telemetry-value block mt-1">
                      {logCount} záznamov
                    </span>
                  </div>
                  <div className="bg-surface-container rounded-xl p-5 border border-outline-variant/20">
                    <span className="telemetry-label text-on-surface-variant block">
                      Miesta v Arnutovciach
                    </span>
                    <span className="text-base font-semibold text-on-surface block mt-1.5">
                      Lúka pred domom · Vyšný · Dolný kraj
                    </span>
                  </div>
                </div>

                {/* 8 Direct Tool Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {SECTION_NAV.slice(1).map((item, idx) => (
                    <motion.button
                      key={item.id}
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, delay: idx * 0.025, ease: OPTIC_EASE }}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => jumpToSection(item.id)}
                      className="text-left p-5 rounded-xl bg-surface-container hover:bg-surface-container-high border border-outline-variant/20 hover:border-electric/45 transition-colors flex items-start gap-3 cursor-pointer group"
                    >
                      <span className="material-symbols-outlined text-electric group-hover:text-primary text-2xl mt-0.5 shrink-0 transition-colors">
                        {item.icon}
                      </span>
                      <div className="min-w-0 flex flex-col gap-1">
                        <span className="telemetry-label text-primary">{item.number}</span>
                        <span className="font-title-md text-title-md text-on-surface">
                          {item.label}
                        </span>
                        <span className="text-xs text-on-surface-variant leading-relaxed">
                          {item.shortDesc}
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {showSection('dennik') && (
              <>
                <AstroLogbookSection onLogCountChange={setLogCount} />
                <OrionObservationReports />
              </>
            )}
            {showSection('galeria-astro') && (
              <AstrophotoGallerySection onNavigate={onNavigate} />
            )}
            {showSection('svetelne-znecistenie') && (
              <LightPollutionMapSection onSelectSiteForPlanner={handleSelectSiteForPlanner} />
            )}
            {showSection('podmienky') && (
              <ObservingConditionsSection
                weather={weather}
                onRefreshWeather={onRefreshWeather}
              />
            )}
            {showSection('planovac') && (
              <ObservationPlannerSection
                preselectedSiteName={plannerSitePrefill}
                onNavigate={onNavigate}
              />
            )}
            {showSection('sprievodca') && (
              <>
                <AstrophotoGuideSection />
                <OrionAstrophotographyPlanner weather={weather} />
                <OrionAstroImageAnalyzer />
              </>
            )}
            {showSection('katalog') && <PersonalCatalogSection onNavigate={onNavigate} />}
            {showSection('lokality') && (
              <ObservingSitesMapSection onSelectSiteForPlanner={handleSelectSiteForPlanner} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Night Sky & Milky Way Parallax Observing Callout */}
      <OrionParallaxSection
        bgImage={IMAGES.milkyWayEso}
        bgAlt="Mliečna cesta na tmavej nočnej oblohe (ESO)"
        photoCaption="Mliečna cesta · Európske južné observatórium (ESO)"
        speed={0.22}
        overlayClassName="bg-gradient-to-b from-[#060913]/82 via-[#060913]/62 to-[#060913]/86"
        className="py-14 border-t border-outline-variant/20"
      >
        <div className="max-w-7xl mx-auto px-margin flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#E6AC49] uppercase">
              SPIŠSKÁ TMAVÁ OBLOHA · BORTLE 4
            </span>
            <h2 className="font-headline-md text-headline-md text-[#FFFFFF] astro-heading-shadow">
              Pripravení vyraziť pod skutočnú nočnú oblohu?
            </h2>
            <p className="font-body-md text-body-md text-[#CBD5E1]">
              Skontrolujte živú mapu oblohy, oblačnosť nad Arnutovcami a dohodnite si spoločné večerné pozorovanie pri ďalekohľade.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('aktualne-na-oblohe')}
              className="px-5 py-3 rounded-lg bg-primary text-on-primary hover:bg-primary-container font-title-md text-sm transition-colors cursor-pointer shadow-lg whitespace-nowrap"
            >
              Obloha dnes večer
            </button>
            <button
              type="button"
              onClick={() => onNavigate('kontakt')}
              className="px-5 py-3 rounded-lg bg-[#0D1323]/90 border border-[#49E6DA]/40 text-[#FFFFFF] hover:border-[#49E6DA] font-title-md text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              Kontaktovať pozorovateľňu
            </button>
          </div>
        </div>
      </OrionParallaxSection>
    </div>
  );
}
