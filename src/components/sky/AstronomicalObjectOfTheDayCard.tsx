import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { SmartImage } from '../SmartImage';
import { NavigateFn } from '../../types/navigation';
import { OPTIC_EASE } from '../MotionPrimitives';
import {
  AstronomicalObjectOfTheDay,
  getAstronomicalObjectOfTheDay,
} from '../../utils/astronomicalObjectOfTheDay';

interface AstronomicalObjectOfTheDayCardProps {
  onNavigate: NavigateFn;
  id?: string;
  initialDate?: Date;
  compact?: boolean;
}

export function AstronomicalObjectOfTheDayCard({
  onNavigate,
  id = 'objekt-dna',
  initialDate,
  compact = false,
}: AstronomicalObjectOfTheDayCardProps) {
  const [dayOffset, setDayOffset] = useState(0);

  const targetDate = useMemo(() => {
    const base = initialDate ? new Date(initialDate) : new Date();
    if (dayOffset !== 0) {
      base.setDate(base.getDate() + dayOffset);
    }
    return base;
  }, [initialDate, dayOffset]);

  const objectOfTheDay: AstronomicalObjectOfTheDay = useMemo(() => {
    return getAstronomicalObjectOfTheDay(targetDate);
  }, [targetDate]);

  const art = objectOfTheDay.article;

  const handlePrevDay = () => setDayOffset((prev) => prev - 1);
  const handleNextDay = () => setDayOffset((prev) => prev + 1);
  const handleResetToday = () => setDayOffset(0);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={`w-full rounded-2xl bg-surface-container dark:bg-[#0D1323] border border-outline-variant/35 shadow-2xl overflow-hidden transition-all duration-300 ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8 lg:p-10'
      }`}
    >
      {/* Top Header & Date Stepper */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant/25">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/35 text-[11px] font-mono uppercase tracking-wider font-semibold"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                auto_awesome
              </span>
              <span>Astronomický objekt dňa</span>
            </span>
            <span className="text-xs font-mono text-on-surface-variant hidden md:inline">
              · {objectOfTheDay.seasonLabelSk}
            </span>
          </div>
          <h2
            id={`${id}-heading`}
            className="font-headline-md text-headline-md text-on-surface flex items-center gap-2"
          >
            <span>{objectOfTheDay.isToday ? 'Dnešný cieľ na nočnej oblohe' : 'Objekt dňa pre vybraný dátum'}</span>
          </h2>
          <span className="text-xs font-medium text-electric capitalize">
            {objectOfTheDay.dateFormattedSk}
          </span>
        </div>

        {/* Date Stepper Controls */}
        <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
          <button
            type="button"
            onClick={handlePrevDay}
            aria-label="Predchádzajúci deň"
            title="Predchádzajúci deň"
            className="h-9 px-3 rounded-lg bg-surface-container-low dark:bg-[#060913] hover:bg-surface-container-high border border-outline-variant/40 text-on-surface text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              chevron_left
            </span>
            <span className="hidden sm:inline">Včera</span>
          </button>

          {!objectOfTheDay.isToday && (
            <button
              type="button"
              onClick={handleResetToday}
              className="h-9 px-3 rounded-lg bg-primary/20 text-primary border border-primary/45 hover:bg-primary/30 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                today
              </span>
              <span>Dnes</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleNextDay}
            aria-label="Nasledujúci deň"
            title="Nasledujúci deň"
            className="h-9 px-3 rounded-lg bg-surface-container-low dark:bg-[#060913] hover:bg-surface-container-high border border-outline-variant/40 text-on-surface text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">Zajtra</span>
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </div>
      </div>

      {/* Main Grid: Visual Media (Left) + Astronomical Specs & Guidance (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left Column: High-Res Media & Badges */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="group relative rounded-xl overflow-hidden bg-surface-container-low dark:bg-[#060913] border border-outline-variant/35 aspect-[4/3] shadow-lg">
            <SmartImage
              src={art.image}
              alt={art.name.sk}
              fallbackTitle={art.name.sk}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/90 via-transparent to-transparent pointer-events-none" />

            {/* Badges on Image */}
            <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#060913]/85 backdrop-blur-md text-[11px] font-mono text-[#F59E0B] border border-white/10">
                {art.scientificDesignation || art.name.en}
              </span>
              {art.apparentMag && (
                <span className="px-2 py-0.5 rounded-md bg-[#060913]/85 text-[11px] font-mono text-[#38BDF8]">
                  {objectOfTheDay.apparentMagFormatted}
                </span>
              )}
            </div>

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-slate-300 font-mono">
              <span className="truncate max-w-[200px]">{art.constellationName?.sk || 'Súhvezdie'}</span>
              <span className="text-amber-400 font-semibold">{objectOfTheDay.compassSk}</span>
            </div>
          </div>

          {/* Institutional Credit */}
          <div className="text-[11px] font-mono text-on-surface-variant flex items-center justify-between px-1">
            <span className="truncate">Zdroj: {art.imageAttribution?.sourceName || 'Archív NASA / ESA / ESO'}</span>
            <span className="shrink-0 text-slate-400">{art.imageAttribution?.license || 'Public domain'}</span>
          </div>
        </div>

        {/* Right Column: Telescopic Guidance & Deep-Sky Facts */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono text-[#F59E0B] uppercase">
                <span>{objectOfTheDay.recommendationRatingSk}</span>
                <span>·</span>
                <span>{objectOfTheDay.visibilityWindowSk}</span>
              </div>
              <h3 className="font-headline-lg text-2xl sm:text-3xl text-on-surface font-semibold pt-1">
                {art.name.sk}
              </h3>
              <p className="text-sm text-on-surface-variant leading-relaxed pt-2">
                {objectOfTheDay.scientificHighlightSk}
              </p>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div className="bg-surface-container-low dark:bg-[#060913] border border-outline-variant/25 rounded-xl p-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">Súhvezdie</span>
                <span className="font-semibold text-sm text-on-surface truncate">
                  {objectOfTheDay.constellationSk}
                </span>
              </div>
              <div className="bg-surface-container-low dark:bg-[#060913] border border-outline-variant/25 rounded-xl p-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">Jasnosť</span>
                <span className="font-semibold text-sm text-primary truncate">
                  {objectOfTheDay.apparentMagFormatted}
                </span>
              </div>
              <div className="bg-surface-container-low dark:bg-[#060913] border border-outline-variant/25 rounded-xl p-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">Vzdialenosť</span>
                <span className="font-semibold text-sm text-on-surface truncate">
                  {objectOfTheDay.distanceFormatted}
                </span>
              </div>
              <div className="bg-surface-container-low dark:bg-[#060913] border border-outline-variant/25 rounded-xl p-3 flex flex-col gap-0.5">
                <span className="text-[10px] font-mono uppercase text-on-surface-variant">Výška v Arnutovciach</span>
                <span className="font-semibold text-sm text-electric truncate">
                  {objectOfTheDay.altitudeDeg}° ({objectOfTheDay.compassSk})
                </span>
              </div>
            </div>

            {/* Bresser Spica 130/650 EQ3 Eyepiece Tip */}
            <div className="rounded-xl bg-[#060913]/60 border border-[#F59E0B]/35 p-4 flex items-start gap-3.5">
              <span className="material-symbols-outlined text-2xl text-[#F59E0B] shrink-0 mt-0.5" aria-hidden="true">
                visibility
              </span>
              <div className="flex flex-col gap-1 text-xs sm:text-sm">
                <strong className="text-on-surface font-semibold flex items-center gap-2">
                  <span>Odporúčaný okulár (Bresser Spica 130/650 EQ3)</span>
                </strong>
                <p className="text-on-surface-variant leading-relaxed">
                  {objectOfTheDay.eyepieceTipSk}
                </p>
                <p className="text-[11px] font-mono text-slate-400 pt-1 border-t border-outline-variant/20">
                  {objectOfTheDay.telescopeNoteSk}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons: Planetarium & Encyclopedia */}
          <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-outline-variant/25">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: OPTIC_EASE }}
              onClick={() =>
                onNavigate('aktualne-na-oblohe', {
                  skySection: 'mapa-oblohy',
                  skyTargetArticleId: art.id,
                })
              }
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#F59E0B] hover:bg-[#fbbf24] text-[#060913] font-semibold text-sm transition-colors cursor-pointer shadow-md whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                planet
              </span>
              <span>Spustiť v planetáriu (Stellarium)</span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.15, ease: OPTIC_EASE }}
              onClick={() =>
                onNavigate('encyklopedia', {
                  encyclopediaArticleId: art.id,
                })
              }
              className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-surface-container-high dark:bg-[#151F35] hover:bg-surface-container-highest border border-outline-variant/45 text-on-surface font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-[#38BDF8]" aria-hidden="true">
                menu_book
              </span>
              <span>Vedecká karta v encyklopédii</span>
            </motion.button>

            <button
              type="button"
              onClick={() =>
                onNavigate('pozorovanie-astrofotografia', {
                  observingSection: 'planovac',
                })
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-electric hover:underline cursor-pointer ml-auto"
            >
              <span>Plánovať noc</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
