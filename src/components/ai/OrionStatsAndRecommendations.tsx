import { useMemo } from 'react';
import { loadJournalEntries, loadCatalogStatus } from '../../utils/journalCatalog';
import { ENCYCLOPEDIA_ARTICLES } from '../../data/encyclopediaDatabase';
import { EncyclopediaArticle } from '../../types/encyclopedia';

interface OrionStatsAndRecommendationsProps {
  onOpenArticle: (article: EncyclopediaArticle) => void;
  id?: string;
}

export function OrionStatsAndRecommendations({ onOpenArticle, id = 'stats-and-recommendations' }: OrionStatsAndRecommendationsProps) {
  const journalEntries = useMemo(() => loadJournalEntries(), []);
  const catalogMap = useMemo(() => loadCatalogStatus(), []);

  const observedCount = Object.keys(catalogMap).filter((k) => catalogMap[k]?.isObserved).length;
  const totalJournalSessions = journalEntries.length;

  const topRecommendations = useMemo(() => {
    // Recommend unobserved or popular objects from the 1,006 catalog
    return ENCYCLOPEDIA_ARTICLES.filter((art) => !catalogMap[art.id]?.isObserved && (art.category === 'slnecna-sustava' || art.category === 'galaxie' || art.category === 'hmloviny')).slice(0, 3);
  }, [catalogMap]);

  return (
    <section id={id} className="w-full py-12 bg-surface-container rounded-2xl p-6 lg:p-8 shadow-xl border border-outline-variant/20 flex flex-col gap-space-lg">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-space-xs max-w-2xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            Štatistiky, míľniky a odporúčania
          </span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">
            Vaša pozorovateľská cesta v Arnutovciach
          </h2>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Metriky odvodené zo skutočných záznamov vo vašom denníku a katalógu, doplnené o personalizované odporúčania ďalších cieľov.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-1 shadow-md">
          <span className="font-label-sm text-label-sm text-primary uppercase">Pozorované objekty</span>
          <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums mt-1">{observedCount} / {ENCYCLOPEDIA_ARTICLES.length}</span>
          <span className="text-xs text-on-surface-variant">Zaznamenané v osobnom katalógu</span>
        </div>

        <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-1 shadow-md">
          <span className="font-label-sm text-label-sm text-tertiary uppercase">Záznamy v denníku</span>
          <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums mt-1">{totalJournalSessions}</span>
          <span className="text-xs text-on-surface-variant">Uložené pozorovacie relácie</span>
        </div>

        <div className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col gap-1 shadow-md">
          <span className="font-label-sm text-label-sm text-secondary uppercase">Stupeň pokroku</span>
          <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums mt-1">{((observedCount / ENCYCLOPEDIA_ARTICLES.length) * 100).toFixed(1)} %</span>
          <span className="text-xs text-on-surface-variant">Z {ENCYCLOPEDIA_ARTICLES.length.toLocaleString('sk-SK')} publikovaných objektov</span>
        </div>
      </div>

      {/* Personal Recommendations */}
      <div className="flex flex-col gap-4 mt-4">
        <h3 className="font-title-md text-title-md text-on-surface">Personalizované odporúčania na ďalšiu noc</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topRecommendations.map((art) => (
            <div key={art.id} className="bg-surface-container-low rounded-xl p-5 border border-outline-variant/20 flex flex-col justify-between gap-4 shadow-md">
              <div className="flex flex-col gap-2">
                <span className="font-label-sm text-label-sm text-primary uppercase">{art.category}</span>
                <h4 className="font-title-lg text-title-lg text-on-surface">{art.name.sk}</h4>
                <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">{art.summary.sk}</p>
              </div>

              <button
                type="button"
                onClick={() => onOpenArticle(art)}
                className="bg-primary/20 text-primary border border-primary/40 hover:bg-primary/30 font-title-sm text-title-sm py-2 px-4 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Detail v encyklopédii</span>
                <span className="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
