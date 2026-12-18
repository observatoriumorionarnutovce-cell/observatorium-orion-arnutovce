import { useEffect, useState } from 'react';
import { MagazineMultimediaBlock } from '../../types/magazine';
import { NavigateFn } from '../../types/navigation';
import { SmartImage } from '../SmartImage';
import { OrionSolarSystem3D } from '../sky/OrionSolarSystem3D';

interface MagazineMultimediaProps {
  blocks: MagazineMultimediaBlock[];
  onNavigate: NavigateFn;
}

export function MagazineMultimedia({ blocks, onNavigate }: MagazineMultimediaProps) {
  const [lightboxImg, setLightboxImg] = useState<{
    url: string;
    alt: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    if (!lightboxImg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxImg(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxImg]);

  if (!blocks || blocks.length === 0) return null;

  return (
    <div className="flex flex-col gap-6 my-8">
      {blocks.map((block) => {
        if (block.kind === 'infographic') {
          return (
            <section
              key={block.id}
              aria-label={block.title}
              className="rounded-2xl bg-surface-container-low/95 border border-outline-variant/45 p-5 sm:p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-celestial-gold">
                    Vedecká infografika
                  </span>
                  <h3 className="font-headline-sm text-lg sm:text-xl text-on-surface mt-1">
                    {block.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-1">{block.subtitle}</p>
                </div>
                <span className="material-symbols-outlined text-primary text-2xl shrink-0" aria-hidden="true">
                  analytics
                </span>
              </div>

              {block.metrics && block.metrics.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {block.metrics.map((m, idx) => (
                    <div
                      key={`${block.id}-m-${idx}`}
                      className="rounded-xl bg-surface-container/80 border border-outline-variant/35 p-4 flex flex-col gap-1"
                    >
                      <span className="text-[11px] font-mono uppercase tracking-wider text-on-surface-variant">
                        {m.label}
                      </span>
                      <span className="font-headline-sm text-lg text-primary tabular-nums">
                        {m.value}
                      </span>
                      {m.note && (
                        <span className="text-xs text-on-surface-variant/90 leading-relaxed">
                          {m.note}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {block.caption && (
                <p className="text-xs text-on-surface-variant/80 mt-4 pt-3 border-t border-outline-variant/25">
                  {block.caption}
                </p>
              )}
            </section>
          );
        }

        if (block.kind === 'chart' && block.chartSeries && block.chartSeries.length > 0) {
          const maxVal = Math.max(...block.chartSeries.map((d) => Math.abs(d.value)), 1);
          return (
            <section
              key={block.id}
              aria-label={block.title}
              className="rounded-2xl bg-surface-container-low/95 border border-outline-variant/45 p-5 sm:p-6 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3 mb-5">
                <div>
                  <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-electric">
                    Porovnávací graf dát
                  </span>
                  <h3 className="font-headline-sm text-lg sm:text-xl text-on-surface mt-1">
                    {block.title}
                  </h3>
                  <p className="text-sm text-on-surface-variant mt-1">{block.subtitle}</p>
                </div>
                <span className="material-symbols-outlined text-electric text-2xl shrink-0" aria-hidden="true">
                  bar_chart
                </span>
              </div>

              <div className="flex flex-col gap-3.5">
                {block.chartSeries.map((item, idx) => {
                  const pct = Math.max(8, Math.round((Math.abs(item.value) / maxVal) * 100));
                  return (
                    <div key={`${block.id}-c-${idx}`} className="flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                        <span className="text-on-surface font-medium">{item.label}</span>
                        <span className="font-mono text-primary tabular-nums shrink-0">
                          {item.value.toLocaleString('sk-SK')} {item.unit}
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-surface-container-lowest border border-outline-variant/30 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: item.colorHex || '#E6AC49',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {block.caption && (
                <p className="text-xs text-on-surface-variant/80 mt-4 pt-3 border-t border-outline-variant/25">
                  {block.caption}
                </p>
              )}
            </section>
          );
        }

        if (
          block.kind === 'comparison' &&
          block.comparisonRows &&
          block.comparisonRows.length > 0
        ) {
          const leftHead = block.comparisonRows[0].leftLabel;
          const rightHead = block.comparisonRows[0].rightLabel;
          return (
            <section
              key={block.id}
              aria-label={block.title}
              className="rounded-2xl bg-surface-container-low/95 border border-outline-variant/45 p-5 sm:p-6 shadow-xl overflow-x-auto"
            >
              <div className="mb-4">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-celestial-gold">
                  Odborné porovnanie
                </span>
                <h3 className="font-headline-sm text-lg sm:text-xl text-on-surface mt-1">
                  {block.title}
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">{block.subtitle}</p>
              </div>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-outline-variant/45 text-xs font-mono uppercase tracking-wider text-on-surface-variant">
                    <th className="py-2.5 pr-4">Parameter</th>
                    <th className="py-2.5 pr-4 text-primary">{leftHead}</th>
                    <th className="py-2.5 text-electric">{rightHead}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/25">
                  {block.comparisonRows.map((row, idx) => (
                    <tr key={`${block.id}-r-${idx}`}>
                      <td className="py-3 pr-4 font-medium text-on-surface">{row.parameter}</td>
                      <td className="py-3 pr-4 text-on-surface-variant tabular-nums">{row.leftValue}</td>
                      <td className="py-3 text-on-surface-variant tabular-nums">{row.rightValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          );
        }

        if (block.kind === 'gallery' && block.galleryImages && block.galleryImages.length > 0) {
          return (
            <section
              key={block.id}
              aria-label={block.title}
              className="rounded-2xl bg-surface-container-low/95 border border-outline-variant/45 p-5 sm:p-6 shadow-xl"
            >
              <div className="mb-4">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-primary">
                  Astronomická fotogaléria
                </span>
                <h3 className="font-headline-sm text-lg sm:text-xl text-on-surface mt-1">
                  {block.title}
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">{block.subtitle}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {block.galleryImages.map((img, idx) => (
                  <button
                    key={`${block.id}-g-${idx}`}
                    type="button"
                    onClick={() => setLightboxImg(img)}
                    className="group text-left rounded-xl overflow-hidden bg-surface-container border border-outline-variant/40 hover:border-primary/60 transition-colors cursor-pointer"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-black">
                      <SmartImage
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3 text-xs text-on-surface-variant leading-relaxed">
                      {img.caption}
                    </div>
                  </button>
                ))}
              </div>
            </section>
          );
        }

        if (block.kind === 'sky-map-link') {
          return (
            <section
              key={block.id}
              aria-label={block.title}
              className="rounded-2xl bg-gradient-to-r from-[#0b1635] via-[#111b3d] to-[#080e24] border border-primary/40 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl"
            >
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-celestial-gold inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    public
                  </span>
                  Interaktívna mapa oblohy
                </span>
                <h3 className="font-headline-sm text-lg text-white">{block.title}</h3>
                <p className="text-sm text-slate-300 max-w-2xl">{block.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onNavigate('aktualne-na-oblohe', {
                    skySection: 'prehlad',
                    skyTargetArticleId: block.targetObjectId,
                  })
                }
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-on-primary font-semibold text-sm hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer"
              >
                <span>{block.targetObjectLabel || 'Otvoriť mapu oblohy'}</span>
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            </section>
          );
        }

        if (block.kind === 'solar-system-3d') {
          return (
            <section
              key={block.id}
              aria-label={block.title}
              className="rounded-2xl bg-surface-container-low/95 border border-outline-variant/45 p-5 sm:p-6 shadow-xl"
            >
              <div className="mb-4">
                <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-celestial-gold">
                  Interaktívny 3D model Slnečnej sústavy
                </span>
                <h3 className="font-headline-sm text-lg sm:text-xl text-on-surface mt-1">
                  {block.title}
                </h3>
                <p className="text-sm text-on-surface-variant mt-1">{block.subtitle}</p>
              </div>
              <OrionSolarSystem3D id={`mag-${block.id}`} />
            </section>
          );
        }

        return null;
      })}

      {lightboxImg && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxImg.alt}
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full rounded-2xl bg-surface-container-lowest border border-outline-variant/60 overflow-hidden shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-outline-variant/30">
              <span className="text-sm font-medium text-on-surface truncate">
                {lightboxImg.alt}
              </span>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                aria-label="Zavrieť náhľad snímky"
                className="w-8 h-8 rounded-lg bg-surface-container hover:bg-surface-container-high flex items-center justify-center text-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="bg-black max-h-[72vh] flex items-center justify-center overflow-hidden">
              <SmartImage
                src={lightboxImg.url}
                alt={lightboxImg.alt}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>
            <div className="px-4 py-3 text-xs sm:text-sm text-on-surface-variant">
              {lightboxImg.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
