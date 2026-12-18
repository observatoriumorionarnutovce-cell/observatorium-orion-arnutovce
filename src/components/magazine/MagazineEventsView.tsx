import { useMemo, useState } from 'react';
import {
  AstronomicalEventType,
  MagazineArticle,
  MagazineEvent,
} from '../../types/magazine';
import { NavigateFn } from '../../types/navigation';
import { formatDateSk } from '../../utils/magazineLogic';
import { SmartImage } from '../SmartImage';

interface MagazineEventsOverviewProps {
  events: MagazineEvent[];
  articles: MagazineArticle[];
  onSelectEvent: (slug: string) => void;
  onSelectArticle: (slug: string) => void;
  onBackHome: () => void;
  onNavigate: NavigateFn;
}

const EVENT_TYPE_OPTIONS: (AstronomicalEventType | 'all')[] = [
  'all',
  'Fáza Mesiaca',
  'Meteorický roj',
  'Opozícia planéty',
  'Zatmenie',
  'Vesmírna misia',
  'Konjunkcia planét',
  'Pozorovací úkaz',
];

export function MagazineEventsOverview({
  events,
  onSelectEvent,
  onBackHome,
  onNavigate,
}: MagazineEventsOverviewProps) {
  const [typeFilter, setTypeFilter] = useState<AstronomicalEventType | 'all'>('all');

  const filteredEvents = useMemo(() => {
    if (typeFilter === 'all') return events;
    return events.filter((e) => e.eventType === typeFilter);
  }, [events, typeFilter]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-primary transition-colors mb-3 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Späť na Astronomický magazín</span>
          </button>
          <span className="block text-xs font-mono uppercase tracking-[0.16em] text-celestial-gold">
            Automatizované efemeridy &amp; overené úkazy
          </span>
          <h1 className="font-display-md text-3xl sm:text-4xl text-on-surface mt-1">
            Astronomické dianie a kalendár
          </h1>
          <p className="text-sm sm:text-base text-on-surface-variant max-w-3xl mt-2">
            Prehľad nadchádzajúcich úkazov na nočnej oblohe nad Arnutovcami, automaticky vypočítaných fáz Mesiaca a kľúčových vedeckých misií.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('aktualne-na-oblohe', { skySection: 'astronomicky-kalendar' })}
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-container-high border border-outline-variant/50 text-xs sm:text-sm font-medium text-on-surface hover:border-primary/60 transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">
            nights_stay
          </span>
          <span>Otvoriť modul Obloha dnes</span>
        </button>
      </div>

      {/* Event Type Filter */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {EVENT_TYPE_OPTIONS.map((opt) => {
          const active = opt === typeFilter;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => setTypeFilter(opt)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'bg-surface-container-low border border-outline-variant/40 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {opt === 'all' ? 'Všetky udalosti' : opt}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEvents.map((ev) => (
          <button
            key={ev.id}
            type="button"
            onClick={() => onSelectEvent(ev.slug)}
            className="group text-left rounded-2xl overflow-hidden bg-surface-container-low/95 border border-outline-variant/45 hover:border-primary/60 flex flex-col transition-colors cursor-pointer shadow-lg"
          >
            <div className="aspect-[16/9] w-full bg-black overflow-hidden">
              <SmartImage
                src={ev.heroImage}
                alt={ev.heroAlt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-5 flex flex-col gap-2.5 flex-1">
              <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                <span className="text-celestial-gold uppercase tracking-wider">
                  {ev.eventType}
                </span>
                <span className="text-on-surface-variant">{ev.dateDisplay}</span>
              </div>
              <h2 className="font-headline-sm text-lg text-on-surface group-hover:text-primary transition-colors">
                {ev.title}
              </h2>
              <p className="text-sm text-on-surface-variant line-clamp-3 leading-relaxed">
                {ev.summary}
              </p>
              <div className="mt-auto pt-3 border-t border-outline-variant/25 flex items-center justify-between text-xs text-electric">
                <span className="truncate">{ev.visibilityWindow}</span>
                <span className="shrink-0 font-medium">Detail udalosti →</span>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

interface MagazineEventDetailProps {
  event: MagazineEvent;
  articles: MagazineArticle[];
  onBackEvents: () => void;
  onSelectArticle: (slug: string) => void;
  onNavigate: NavigateFn;
}

export function MagazineEventDetail({
  event,
  articles,
  onBackEvents,
  onSelectArticle,
  onNavigate,
}: MagazineEventDetailProps) {
  const linkedArticles = useMemo(() => {
    const slugs = new Set(event.linkedArticleSlugs);
    return articles.filter(
      (a) => a.status === 'Publikované' && !a.archived && slugs.has(a.slug)
    );
  }, [articles, event.linkedArticleSlugs]);

  return (
    <article className="w-full bg-transparent min-h-screen">
      <div className="relative w-full min-h-[360px] overflow-hidden border-b border-outline-variant/35 bg-[#060913]">
        <div className="absolute inset-0">
          <SmartImage
            src={event.heroImage}
            alt={event.heroAlt}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-[#060913]/80 to-[#060913]/45" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-12 flex flex-col justify-end min-h-[360px]">
          <button
            type="button"
            onClick={onBackEvents}
            className="w-fit inline-flex items-center gap-1.5 text-xs text-slate-200 hover:text-primary transition-colors mb-4 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Späť na kalendár udalostí</span>
          </button>

          <span className="text-xs font-mono uppercase tracking-[0.16em] text-celestial-gold">
            {event.eventType} · {event.dateDisplay}
          </span>
          <h1 className="font-display-md text-3xl sm:text-4xl text-white mt-2">
            {event.title}
          </h1>
          <p className="text-base text-slate-200 max-w-3xl mt-3 leading-relaxed">
            {event.summary}
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl bg-surface-container-low border border-outline-variant/45 p-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-celestial-gold">
              Dátum a okno pozorovania
            </span>
            <p className="text-sm font-semibold text-on-surface mt-1">{event.dateDisplay}</p>
            <p className="text-xs text-on-surface-variant mt-0.5">{event.visibilityWindow}</p>
          </div>
          <div className="rounded-xl bg-surface-container-low border border-outline-variant/45 p-4">
            <span className="text-[11px] font-mono uppercase tracking-wider text-celestial-gold">
              Pozorovacie miesto
            </span>
            <p className="text-sm font-semibold text-on-surface mt-1">{event.locationNote}</p>
            {event.isAutoGeneratedFromEphemeris && (
              <p className="text-xs text-electric mt-0.5">
                Vypočítané efemeridovým modulom
              </p>
            )}
          </div>
          <div className="rounded-xl bg-surface-container-low border border-outline-variant/45 p-4 flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-celestial-gold">
                Interaktívna obloha
              </span>
              <p className="text-xs text-on-surface-variant mt-1">
                Overte aktuálnu polohu a podmienky počasia nad Spišom.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate('aktualne-na-oblohe', {
                  skySection: 'prehlad',
                  skyTargetArticleId: event.skyTargetArticleId,
                })
              }
              className="mt-3 w-fit text-xs font-semibold text-primary hover:underline cursor-pointer"
            >
              Otvoriť v sekcii Obloha dnes →
            </button>
          </div>
        </div>

        <section className="rounded-2xl bg-surface-container-low/95 border border-outline-variant/45 p-6 flex flex-col gap-4">
          <h2 className="font-headline-sm text-xl text-on-surface">
            Ako úkaz sledovať a čo sa odohráva
          </h2>
          <p className="text-base text-on-surface-variant leading-relaxed">
            {event.detailedGuide}
          </p>
          <div className="rounded-xl bg-surface-container/80 border-l-4 border-primary p-4 mt-2">
            <div className="text-xs font-mono uppercase tracking-wider text-primary mb-1">
              Odporúčanie pre techniku Observatória Orion (Bresser Spica 130/650)
            </div>
            <p className="text-sm text-on-surface leading-relaxed">
              {event.observatoryEquipmentTip}
            </p>
          </div>
        </section>

        {linkedArticles.length > 0 && (
          <section>
            <h2 className="font-headline-sm text-xl text-on-surface mb-4">
              Prepojené články v magazíne
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {linkedArticles.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => onSelectArticle(art.slug)}
                  className="group text-left rounded-2xl overflow-hidden bg-surface-container-low border border-outline-variant/45 hover:border-primary/60 flex flex-col transition-colors cursor-pointer"
                >
                  <div className="aspect-[16/9] w-full bg-black overflow-hidden">
                    <SmartImage
                      src={art.heroImage}
                      alt={art.heroAlt}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-4 flex flex-col gap-1.5">
                    <span className="text-[11px] font-mono text-on-surface-variant">
                      {formatDateSk(art.publishedAt)}
                    </span>
                    <h3 className="font-headline-sm text-base text-on-surface group-hover:text-primary transition-colors">
                      {art.title}
                    </h3>
                    <p className="text-xs text-on-surface-variant line-clamp-2">{art.intro}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
