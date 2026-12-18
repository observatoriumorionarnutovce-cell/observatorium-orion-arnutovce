import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CALENDAR_EVENTS,
  IMAGES,
  PROGRAMS_LIST,
  WeatherState,
} from '../data/observatoryData';
import {
  INITIAL_MAGAZINE_ARTICLES,
  MAGAZINE_CATEGORIES,
} from '../data/magazineData';
import { MagazineArticle } from '../types/magazine';
import { NavigateFn } from '../types/navigation';
import { SmartImage } from '../components/SmartImage';
import { AstronomicalObjectOfTheDayCard } from '../components/sky/AstronomicalObjectOfTheDayCard';
import {
  OPTIC_EASE,
  Reveal,
  StaggerGrid,
  StaggerItem,
} from '../components/MotionPrimitives';
import { OrionParallaxHero } from '../components/OrionParallaxHero';
import { OrionParallaxSection } from '../components/OrionParallaxSection';
import { computeAstronomicalSnapshot } from '../utils/astronomy';
import { fetchPublicMagazineArticles } from '../utils/magazineApiClient';
import {
  formatDateSk,
  getArticleReadingTime,
  getPublicArticles,
} from '../utils/magazineLogic';

interface DomovPageProps {
  onNavigate: NavigateFn;
  weather: WeatherState;
  onRefreshWeather: () => void;
}

const FEATURED_CELESTIAL_HIGHLIGHTS = [
  {
    id: 'moon-luna',
    tag: 'SLNEČNÁ SÚSTAVA · MESIAC (LUNA)',
    title: 'Mesiac',
    description:
      'Náš prirodzený satelit. Spoznajte fázy, krátery a morské oblasti pozorovateľné aj malým teleskopom.',
    image: IMAGES.moonWaxingGibbous,
    alt: 'Mesiac - krátery a morské oblasti',
    accent: 'text-[#F59E0B]',
  },
  {
    id: 'pleiades-m45',
    tag: 'OTVORENÁ HVIEZDOKOPA · M45 · 444 LY',
    title: 'Plejády',
    description:
      'Ikonická otvorená hviezdokopa v súhvezdí Býka, známa aj ako Sedem sestier.',
    image: IMAGES.pleiadesWiki,
    alt: 'Plejády M45 otvorená hviezdokopa',
    accent: 'text-[#38BDF8]',
  },
  {
    id: 'saturn',
    tag: 'PLANÉTA · 9,58 AU',
    title: 'Saturn',
    description:
      'Plynný obor s výraznými prstencami, ktoré spoľahlivo rozlíšite aj cez 130 mm reflektor.',
    image: IMAGES.saturnWiki,
    alt: 'Saturn a jeho prstence',
    accent: 'text-[#F59E0B]',
  },
] as const;

export function DomovPage({
  onNavigate,
  weather,
  onRefreshWeather,
}: DomovPageProps) {
  const astroSnapshot = useMemo(() => computeAstronomicalSnapshot(new Date()), []);

  const [latestArticles, setLatestArticles] = useState<MagazineArticle[]>(() =>
    getPublicArticles(INITIAL_MAGAZINE_ARTICLES)
      .slice()
      .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
      .slice(0, 3)
  );

  useEffect(() => {
    let active = true;
    void fetchPublicMagazineArticles().then((res) => {
      if (!active || !res || !res.articles.length) return;
      const published = getPublicArticles(res.articles)
        .slice()
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
        .slice(0, 3);
      if (published.length > 0) {
        setLatestArticles(published);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const categoryTitleMap = useMemo(
    () => new Map(MAGAZINE_CATEGORIES.map((c) => [c.id, c.title])),
    []
  );

  return (
    <div className="flex flex-col w-full">
      {/* 1. Atmospheric Hero Section */}
      <OrionParallaxHero
        title="Orion – keď sa pohľad na oblohu mení na objavovanie."
        subtitle="ARNUTOVCE · SPIŠ · SLOVENSKÝ RAJ"
        description="Malý dvor na Spiši. Jeden ďalekohľad Bresser Spica 130/650 EQ3. A obloha, ktorá nikdy neprestane prekvapovať."
        bgImage={IMAGES.heroOrionM42}
        bgAlt="Veľká hmlovina v Orióne M42 zachytená Hubblovým vesmírnym teleskopom"
        photoCaption="M42 · Veľká hmlovina v Orióne · ESA/Hubble & NASA"
        heightClass="min-h-[540px] lg:min-h-[calc(100svh-4rem)]"
        align="left"
        badgeText="48.99° N · 20.53° E · BORTLE 4"
        badgeIcon="explore"
      >
        <div className="flex flex-wrap items-center gap-3 pt-space-sm">
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.16, ease: OPTIC_EASE }}
            onClick={() => onNavigate('aktualne-na-oblohe')}
            className="group inline-flex items-center gap-space-sm bg-primary text-on-primary hover:bg-primary-container hover:text-on-primary-container font-title-md text-title-md px-5 py-3 rounded-lg transition-colors shadow-lg cursor-pointer whitespace-nowrap"
          >
            <span>Obloha dnes</span>
            <span
              className="material-symbols-outlined text-[20px] group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.16, ease: OPTIC_EASE }}
            onClick={() =>
              onNavigate('aktualne-na-oblohe', { skySection: 'mapa-oblohy' })
            }
            className="inline-flex items-center gap-space-sm bg-[#0D1323]/90 backdrop-blur-md border border-[#49E6DA]/40 text-[#FFFFFF] hover:border-[#38BDF8] hover:text-[#38BDF8] font-title-md text-title-md px-5 py-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span
              className="material-symbols-outlined text-[#38BDF8] text-[19px]"
              aria-hidden="true"
            >
              planet
            </span>
            <span>Virtuálne planetárium</span>
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.97 }}
            transition={{ duration: 0.16, ease: OPTIC_EASE }}
            onClick={() => onNavigate('encyklopedia')}
            className="inline-flex items-center gap-space-sm bg-[#0D1323]/88 backdrop-blur-md border border-[#D4AF37]/40 text-[#FFFFFF] hover:border-[#E6AC49] hover:text-[#F59E0B] font-title-md text-title-md px-5 py-3 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span
              className="material-symbols-outlined text-[#F59E0B] text-[19px]"
              aria-hidden="true"
            >
              menu_book
            </span>
            <span>Encyklopédia</span>
          </motion.button>
        </div>
      </OrionParallaxHero>

      {/* 2. Unified Live Weather + Tonight's Astronomical Window */}
      <Reveal
        y={16}
        delay={0.05}
        className="relative z-20 w-full max-w-7xl mx-auto px-margin -mt-10"
      >
        <section aria-labelledby="home-conditions-heading">
          <div className="bg-surface-container/95 backdrop-blur-xl rounded-xl p-6 lg:p-8 shadow-xl border border-outline-variant/25 flex flex-col gap-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md pb-5 border-b border-outline-variant/15">
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`material-symbols-outlined text-[18px] ${
                      weather.isFallback
                        ? 'text-error'
                        : weather.isStale
                        ? 'text-tertiary'
                        : 'text-electric'
                    }`}
                  >
                    {weather.isFallback
                      ? 'cloud_off'
                      : weather.isStale
                      ? 'schedule'
                      : 'cloud_queue'}
                  </span>
                  <span
                    className={`font-mono text-xs tracking-wider uppercase ${
                      weather.isFallback
                        ? 'text-error'
                        : weather.isStale
                        ? 'text-tertiary'
                        : 'text-electric'
                    }`}
                  >
                    {weather.isFallback
                      ? 'MERANIE NEDOSTUPNÉ (OFFLINE) · ARNUTOVCE'
                      : weather.isStale
                      ? `ZASTARANÉ DÁTA · OPEN-METEO · ${weather.lastUpdated ?? '—'}`
                      : `LIVE POČASIE & EFEMERIDA · ARNUTOVCE · ${weather.lastUpdated ?? ''}`}
                  </span>
                </div>
                <h2
                  id="home-conditions-heading"
                  className="font-headline-sm text-headline-sm text-on-surface"
                >
                  Dnešná noc a pozorovacie podmienky
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onNavigate('aktualne-na-oblohe', {
                      skySection: 'pozorovacie-podmienky',
                    })
                  }
                  className="flex items-center gap-3 bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/30 hover:border-primary/45 px-4 py-2.5 rounded-lg transition-colors cursor-pointer text-left"
                >
                  <div className="flex flex-col">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                      ORION SKY MONITOR
                    </span>
                    <span
                      className={`font-title-md text-title-md ${
                        weather.isFallback
                          ? 'text-error'
                          : weather.isStale
                          ? 'text-tertiary'
                          : weather.isGood
                          ? 'text-primary'
                          : 'text-error'
                      }`}
                    >
                      {weather.statusLabel}
                    </span>
                  </div>
                  <span
                    className="material-symbols-outlined text-electric text-[18px]"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onRefreshWeather}
                  disabled={weather.loading}
                  title="Obnoviť meranie počasia"
                  aria-label="Obnoviť meranie počasia"
                  className="w-11 h-11 rounded-lg bg-surface-container-low hover:bg-surface-container-high border border-outline-variant/25 text-on-surface-variant hover:text-electric flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span
                    aria-hidden="true"
                    className={`material-symbols-outlined ${
                      weather.loading ? 'animate-spin' : ''
                    }`}
                  >
                    refresh
                  </span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">
                  Teplota
                </span>
                <span className="font-mono text-lg font-medium text-on-surface tabular-nums">
                  {weather.temperature}
                </span>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">
                  Oblačnosť
                </span>
                <span className="font-mono text-lg font-medium text-primary tabular-nums">
                  {weather.clouds}
                </span>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">
                  Vietor / Tlak
                </span>
                <span className="font-mono text-sm font-medium text-on-surface tabular-nums pt-0.5">
                  {weather.wind} · {weather.pressure}
                </span>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">
                  Viditeľnosť
                </span>
                <span className="font-mono text-lg font-medium text-electric tabular-nums">
                  {weather.visibility}
                </span>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">
                  Fáza Mesiaca
                </span>
                <span className="text-sm font-semibold text-primary truncate">
                  {astroSnapshot.moonPhase.phaseNameSk}
                </span>
                <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
                  {astroSnapshot.moonPhase.illuminationPct} %
                </span>
              </div>
              <div className="bg-surface-container-low rounded-lg p-3.5 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">
                  Astronomická noc
                </span>
                <span className="text-sm font-semibold text-electric tabular-nums truncate">
                  {astroSnapshot.sunEvents.astronomicalNightFormatted}
                </span>
                <span className="text-[11px] font-mono text-on-surface-variant tabular-nums">
                  Západ {astroSnapshot.sunEvents.sunsetFormatted}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <span className="text-on-surface-variant">
                Najbližší úkaz: <strong className="text-on-surface">{CALENDAR_EVENTS[0]?.date}</strong>{' '}
                — {CALENDAR_EVENTS[0]?.title}
              </span>
              <button
                type="button"
                onClick={() =>
                  onNavigate('aktualne-na-oblohe', {
                    skySection: 'astronomicky-kalendar',
                  })
                }
                className="font-label-sm text-primary hover:underline uppercase cursor-pointer inline-flex items-center gap-1"
              >
                <span>Otvoriť astronomický kalendár</span>
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 3. Astronomical Object of the Day */}
      <Reveal className="w-full max-w-7xl mx-auto px-margin pt-14 pb-2">
        <AstronomicalObjectOfTheDayCard onNavigate={onNavigate} />
      </Reveal>

      {/* 4. Virtual Planetarium CTA + Curated Celestial Objects */}
      <Reveal className="w-full max-w-7xl mx-auto px-margin pt-12 pb-8">
        <div className="rounded-2xl bg-[#0D1323] border border-outline-variant/40 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-xl">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#38BDF8] uppercase">
              STELLARIUM WEB ENGINE · OBLOHA DNES
            </span>
            <h2 className="font-headline-md text-headline-md text-[#FFFFFF]">
              Virtuálne planetárium priamo v prehliadači
            </h2>
            <p className="text-sm text-[#cbd5e1] leading-relaxed">
              Preskúmajte hviezdy, planéty a súhvezdia nad Arnutovcami v reálnom čase, plynulo
              posúvajte čas a kliknutím na objekt otvorte podrobnú vedeckú kartu z Encyklopédie.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() =>
                onNavigate('aktualne-na-oblohe', { skySection: 'mapa-oblohy' })
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#F59E0B] hover:bg-[#fbbf24] text-[#060913] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                planet
              </span>
              <span>Spustiť planetárium</span>
            </button>
          </div>
        </div>
      </Reveal>

      {/* 4. Curated Non-Repeating Encyklopedia Objects */}
      <Reveal className="w-full max-w-7xl mx-auto px-margin pt-10 pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pb-8">
          <div className="flex flex-col gap-space-xs">
            <span className="font-mono text-xs tracking-wider text-electric uppercase">
              VESMÍRNA ENCYKLOPÉDIA · 2 000 OBJEKTOV
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Vybrané objekty našej oblohy
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('encyklopedia')}
            className="group inline-flex items-center gap-space-xs font-label-md text-label-md text-primary hover:text-primary-fixed transition-colors uppercase cursor-pointer self-start md:self-auto"
          >
            <span>Celý katalóg</span>
            <span
              className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {FEATURED_CELESTIAL_HIGHLIGHTS.map((item) => (
            <motion.button
              key={item.id}
              type="button"
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.18, ease: OPTIC_EASE }}
              onClick={() =>
                onNavigate('encyklopedia', { encyclopediaArticleId: item.id })
              }
              className="group relative rounded-xl overflow-hidden bg-surface-container border border-outline-variant/25 hover:border-electric/50 min-h-[320px] flex items-end shadow-md text-left cursor-pointer transition-colors"
            >
              <SmartImage
                src={item.image}
                alt={item.alt}
                fallbackTitle={item.title}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/95 via-[#060913]/60 to-transparent" />
              <div className="relative z-10 p-6 flex flex-col gap-1.5">
                <span
                  className={`font-mono text-[11px] tracking-wider uppercase ${item.accent}`}
                >
                  {item.tag}
                </span>
                <h3 className="font-headline-sm text-headline-sm text-[#FFFFFF] group-hover:text-[#F59E0B] transition-colors">
                  {item.title}
                </h3>
                <p className="font-body-md text-sm text-[#CBD5E1] line-clamp-2">
                  {item.description}
                </p>
              </div>
            </motion.button>
          ))}
        </div>
      </Reveal>

      {/* 5. Latest Published Magazine Articles */}
      <Reveal className="w-full max-w-7xl mx-auto px-margin pb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md pb-8">
          <div className="flex flex-col gap-space-xs">
            <span className="font-mono text-xs tracking-wider text-primary uppercase">
              ASTRONOMICKÝ MAGAZÍN
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Najnovšie články a objavy
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('magazin', { magazineView: 'home' })}
            className="group inline-flex items-center gap-1.5 font-label-md text-label-md text-primary hover:underline uppercase cursor-pointer self-start md:self-auto"
          >
            <span>Všetky články magazínu</span>
            <span
              className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
          {latestArticles.map((art) => (
            <article
              key={art.id}
              onClick={() =>
                onNavigate('magazin', {
                  magazineView: 'article',
                  magazineSlug: art.slug,
                })
              }
              className="group bg-surface-container border border-outline-variant/30 hover:border-primary/50 rounded-xl overflow-hidden flex flex-col justify-between shadow-md cursor-pointer transition-colors"
            >
              <div className="relative h-48 overflow-hidden bg-surface-container-low">
                <SmartImage
                  src={art.heroImage}
                  alt={art.title}
                  fallbackTitle={art.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/85 via-transparent to-transparent" />
                <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#060913]/85 text-[10px] font-mono text-[#F59E0B] uppercase">
                  {categoryTitleMap.get(art.categoryId) || art.categoryId}
                </span>
              </div>
              <div className="p-5 flex flex-col gap-3 flex-1 justify-between">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
                    <span>{formatDateSk(art.publishedAt)}</span>
                    <span>{getArticleReadingTime(art)} min čítania</span>
                  </div>
                  <h3 className="font-title-lg text-lg text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                    {art.title}
                  </h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-2">
                    {art.intro}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary pt-2 border-t border-outline-variant/20">
                  <span>Čítať článok</span>
                  <span
                    className="material-symbols-outlined text-[15px] group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </Reveal>

      {/* 6. Preserved Observing Programs (direct booking route to Kontakt) */}
      <OrionParallaxSection
        bgImage={IMAGES.jwstPillars}
        bgAlt="Stĺpy stvorenia v Orlej hmlovine M16 zachytené teleskopom Jamesa Webba"
        photoCaption="M16 · Stĺpy stvorenia · NASA, ESA, CSA, STScI (JWST)"
        speed={0.24}
        overlayClassName="bg-gradient-to-b from-[#060913]/82 via-[#060913]/62 to-[#060913]/86"
        className="border-y border-outline-variant/25 py-20"
      >
        <div className="max-w-7xl mx-auto px-margin">
          <Reveal className="flex flex-col gap-space-xs pb-12 max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#38BDF8] uppercase">
              POZOROVACIE PROGRAMY · ARNUTOVCE
            </span>
            <h2 className="font-headline-lg text-headline-lg text-[#FFFFFF] astro-heading-shadow">
              Zdvihnite zrak. My pripravíme ďalekohľad.
            </h2>
          </Reveal>

          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            {PROGRAMS_LIST.map((prog) => (
              <StaggerItem key={prog.id}>
                <motion.div
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.18, ease: OPTIC_EASE }}
                  className="h-full bg-surface-container/92 backdrop-blur-md border border-outline-variant/25 hover:border-primary/50 rounded-xl p-8 flex flex-col justify-between gap-space-lg shadow-lg hover:bg-surface-container-high transition-colors"
                >
                  <div className="flex flex-col gap-space-md">
                    <span className="font-mono text-xs tracking-wider text-primary uppercase">
                      {prog.code}
                    </span>
                    <h3 className="font-headline-md text-headline-md text-on-surface">
                      {prog.title}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {prog.shortDesc}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-outline-variant/20">
                    <span className="text-xs font-mono text-on-surface-variant">
                      {prog.schedule}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate('kontakt', { program: prog.id })
                      }
                      className="group inline-flex items-center gap-1.5 font-title-md text-sm text-primary hover:text-primary-fixed transition-colors cursor-pointer"
                    >
                      <span>Rezervovať</span>
                      <span
                        className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform"
                        aria-hidden="true"
                      >
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </OrionParallaxSection>

      {/* 7. Story & Telescope Summary Strip */}
      <Reveal className="w-full max-w-7xl mx-auto px-margin py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-center">
          <div className="lg:col-span-6 relative rounded-xl overflow-hidden bg-surface-container border border-outline-variant/20 aspect-[4/3] shadow-lg group">
            <SmartImage
              src={IMAGES.backyardDusk}
              alt="Ďalekohľad Bresser Spica 130/650 EQ3 na dvore v Arnutovciach za súmraku"
              fallbackTitle="Bresser Spica 130/650 EQ3"
              className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
            />
          </div>
          <div className="lg:col-span-6 flex flex-col gap-space-md">
            <span className="font-mono text-xs tracking-wider text-electric uppercase">
              O PROJEKTE &amp; TECHNIKA
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Veľké meno. Úprimne malá výbava.
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              Celú našu výbavu tvorí jediný prenosný reflektor{' '}
              <strong className="text-on-surface font-semibold">
                Bresser Spica 130/650 EQ3
              </strong>{' '}
              na dvore v Arnutovciach. Spoznajte náš príbeh, optickú kalkulačku
              okulárov a možnosti osobného pozorovania.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-space-sm">
              <button
                type="button"
                onClick={() => onNavigate('o-nas')}
                className="group inline-flex items-center gap-2 bg-primary text-on-primary hover:bg-primary-container font-title-md text-sm px-5 py-3 rounded-lg transition-colors cursor-pointer"
              >
                <span>O nás &amp; Technika</span>
                <span
                  className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kontakt')}
                className="inline-flex items-center gap-2 bg-surface-container-high border border-outline-variant/30 hover:border-primary/50 text-on-surface font-title-md text-sm px-5 py-3 rounded-lg transition-colors cursor-pointer"
              >
                <span>Kontaktovať observatórium</span>
              </button>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
