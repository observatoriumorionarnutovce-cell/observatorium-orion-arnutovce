import { useMemo, useState } from 'react';
import {
  ENCYCLOPEDIA_ARTICLES,
  ENCYCLOPEDIA_CATEGORIES,
} from '../../data/encyclopediaDatabase';
import { EncyclopediaCategoryId } from '../../types/encyclopedia';
import {
  analyzeArticleQuality,
  auditEncyclopediaDatabase,
  EncyclopediaArticleQualityReport,
} from '../../utils/encyclopediaQuality';

interface EncyclopediaQualityAdminSectionProps {
  onOpenEncyclopediaObject?: (articleId: string) => void;
}

type QualityFilter =
  | 'all'
  | 'incomplete'
  | 'verified'
  | 'scientific_visualization'
  | 'artistic_representation';

const PAGE_SIZE = 25;

export function EncyclopediaQualityAdminSection({
  onOpenEncyclopediaObject,
}: EncyclopediaQualityAdminSectionProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<QualityFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<EncyclopediaCategoryId | 'all'>('all');
  const [page, setPage] = useState(1);

  const categoryNameMap = useMemo(
    () => new Map(ENCYCLOPEDIA_CATEGORIES.map((c) => [c.id, c.title.sk])),
    []
  );

  // Dynamically computed strictly from live encyclopedia articles
  const audit = useMemo(() => auditEncyclopediaDatabase(ENCYCLOPEDIA_ARTICLES, 'sk'), []);

  const allReports = useMemo<EncyclopediaArticleQualityReport[]>(
    () => ENCYCLOPEDIA_ARTICLES.map((art) => analyzeArticleQuality(art, 'sk')),
    []
  );

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allReports.filter((r) => {
      if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
      if (filterMode === 'incomplete' && r.isFullyProcessed) return false;
      if (filterMode === 'verified' && r.imageStatus !== 'verified') return false;
      if (
        filterMode === 'scientific_visualization' &&
        r.imageStatus !== 'scientific_visualization'
      ) {
        return false;
      }
      if (
        filterMode === 'artistic_representation' &&
        r.imageStatus !== 'artistic_representation'
      ) {
        return false;
      }
      if (q) {
        const hay = `${r.nameSk} ${r.nameEn} ${r.scientificDesignation} ${r.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allReports, categoryFilter, filterMode, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const paginatedReports = useMemo(
    () => filteredReports.slice(pageStart, pageStart + PAGE_SIZE),
    [filteredReports, pageStart]
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.16em] text-celestial-gold">
              Automatizovaná kontrola kvality a rozsahu · Encyklopédia Observatória Orion
            </span>
            <h2 className="font-headline-sm text-2xl text-on-surface mt-1">
              Prehľad spracovania encyklopédie a obrazového archívu
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-3xl">
              Všetky ukazovatele sú dynamicky vypočítané zo živej databázy. Počítač viet hodnotí výlučne hlavné vedecké texty (bez nadpisov, odrážok, tabuliek parametrov, popisov obrázkov a zoznamov zdrojov) a kontroluje nulovú duplicitu viet.
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-emerald-950/45 border border-emerald-500/40 text-emerald-200 text-xs font-mono shrink-0">
            Dokončenosť: <strong className="text-lg ml-1">{audit.completionPercent.toFixed(1)} %</strong>
          </div>
        </div>
      </div>

      {/* Primary Metrics Grid (all dynamically calculated) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
          <span className="text-xs font-mono text-on-surface-variant">Celkový počet položiek</span>
          <span className="font-display-md text-3xl text-on-surface tabular-nums">
            {audit.totalCount.toLocaleString('sk-SK')}
          </span>
          <span className="text-[11px] text-celestial-gold mt-1">
            {ENCYCLOPEDIA_CATEGORIES.length} hlavných kategórií
          </span>
        </div>

        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
          <span className="text-xs font-mono text-on-surface-variant">Položky s ≥ 30 vetami</span>
          <span className="font-display-md text-3xl text-emerald-400 tabular-nums">
            {audit.meeting30Count.toLocaleString('sk-SK')}
          </span>
          <span className="text-[11px] text-on-surface-variant mt-1">
            Min {audit.minSentencesFound} · Priemer {audit.avgSentencesFound} viet
          </span>
        </div>

        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
          <span className="text-xs font-mono text-on-surface-variant">Položky s &lt; 30 vetami</span>
          <span
            className={`font-display-md text-3xl tabular-nums ${
              audit.under30Count === 0 ? 'text-emerald-400' : 'text-amber-400'
            }`}
          >
            {audit.under30Count.toLocaleString('sk-SK')}
          </span>
          <span className="text-[11px] text-on-surface-variant mt-1">
            Duplicitné vety: {audit.totalDuplicateSentences}
          </span>
        </div>

        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
          <span className="text-xs font-mono text-on-surface-variant">Úplne spracované</span>
          <span className="font-display-md text-3xl text-primary tabular-nums">
            {audit.fullyProcessedCount.toLocaleString('sk-SK')}
          </span>
          <span className="text-[11px] text-on-surface-variant mt-1">
            ≥ 30 unikátnych viet + obrázok
          </span>
        </div>

        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
          <span className="text-xs font-mono text-on-surface-variant">Zostávajúce položky</span>
          <span
            className={`font-display-md text-3xl tabular-nums ${
              audit.remainingCount === 0 ? 'text-emerald-400' : 'text-error'
            }`}
          >
            {audit.remainingCount.toLocaleString('sk-SK')}
          </span>
          <span className="text-[11px] text-on-surface-variant mt-1">
            Placeholdery: {audit.withPlaceholderCount}
          </span>
        </div>

        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-1">
          <span className="text-xs font-mono text-on-surface-variant">Percento dokončenia</span>
          <span className="font-display-md text-3xl text-emerald-400 tabular-nums">
            {audit.completionPercent.toFixed(1)} %
          </span>
          <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden mt-2">
            <div
              className="h-full bg-emerald-400 rounded-full"
              style={{ width: `${Math.min(100, audit.completionPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Media Verification Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-surface-container border border-outline-variant/30 p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-on-surface-variant block">Skutočné fotografie</span>
            <strong className="font-mono text-xl text-on-surface tabular-nums">
              {audit.withRealPhotoCount.toLocaleString('sk-SK')}
            </strong>
          </div>
          <span className="material-symbols-outlined text-emerald-400 text-2xl" aria-hidden="true">
            photo_camera
          </span>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline-variant/30 p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-on-surface-variant block">Vedecké ilustrácie</span>
            <strong className="font-mono text-xl text-sky-300 tabular-nums">
              {audit.withScientificIllustrationCount.toLocaleString('sk-SK')}
            </strong>
          </div>
          <span className="material-symbols-outlined text-sky-300 text-2xl" aria-hidden="true">
            science
          </span>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline-variant/30 p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-on-surface-variant block">Umelecké reprezentácie</span>
            <strong className="font-mono text-xl text-amber-300 tabular-nums">
              {audit.withArtisticRepresentationCount.toLocaleString('sk-SK')}
            </strong>
          </div>
          <span className="material-symbols-outlined text-amber-300 text-2xl" aria-hidden="true">
            palette
          </span>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline-variant/30 p-4 flex items-center justify-between">
          <div>
            <span className="text-xs text-on-surface-variant block">Neutrálne placeholdery</span>
            <strong className="font-mono text-xl text-emerald-400 tabular-nums">
              {audit.withPlaceholderCount}
            </strong>
          </div>
          <span className="material-symbols-outlined text-emerald-400 text-2xl" aria-hidden="true">
            verified
          </span>
        </div>
      </div>

      {/* Category Breakdown Table */}
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 overflow-hidden">
        <div className="p-5 border-b border-outline-variant/25 flex items-center justify-between">
          <h3 className="font-headline-sm text-lg text-on-surface">
            Stav spracovania podľa kategórií ({audit.categoryBreakdown.length})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-outline-variant/25 bg-surface-container text-on-surface-variant font-mono text-xs uppercase">
                <th className="py-3 px-4">Kategória</th>
                <th className="py-3 px-4 text-right">Celkom</th>
                <th className="py-3 px-4 text-right">≥ 30 viet</th>
                <th className="py-3 px-4 text-right">&lt; 30 viet</th>
                <th className="py-3 px-4 text-right">S obrázkom</th>
                <th className="py-3 px-4 text-right">Plnosť (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15">
              {audit.categoryBreakdown.map((cat) => (
                <tr key={cat.categoryId} className="hover:bg-surface-container/60 transition-colors">
                  <td className="py-2.5 px-4 font-medium text-on-surface">
                    {categoryNameMap.get(cat.categoryId) ?? cat.categoryId}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-on-surface">
                    {cat.totalCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-400">
                    {cat.meeting30Count}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-on-surface-variant">
                    {cat.under30Count}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-on-surface">
                    {cat.withImageCount}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-primary font-semibold">
                    {cat.completionPercent.toFixed(1)} %
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Live Item Inspector */}
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 overflow-hidden">
        <div className="p-5 border-b border-outline-variant/25 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-headline-sm text-lg text-on-surface">
              Kontrola jednotlivých objektov ({filteredReports.length.toLocaleString('sk-SK')})
            </h3>
            <span className="text-xs font-mono text-on-surface-variant">
              Rozsah viet v databáze: {audit.minSentencesFound} – {audit.maxSentencesFound} viet
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Hľadať objekt podľa názvu, označenia alebo ID…"
              aria-label="Hľadať objekt v kvalitatívnom prehľade"
              className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface"
            />

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as EncyclopediaCategoryId | 'all');
                setPage(1);
              }}
              aria-label="Filtrovať podľa kategórie encyklopédie"
              className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface"
            >
              <option value="all">Všetkých {ENCYCLOPEDIA_CATEGORIES.length} kategórií</option>
              {ENCYCLOPEDIA_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title.sk}
                </option>
              ))}
            </select>

            <select
              value={filterMode}
              onChange={(e) => {
                setFilterMode(e.target.value as QualityFilter);
                setPage(1);
              }}
              aria-label="Filtrovať podľa stavu spracovania"
              className="px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs sm:text-sm text-on-surface"
            >
              <option value="all">Všetky položky ({allReports.length})</option>
              <option value="incomplete">Nedokončené / pod 30 viet ({audit.remainingCount})</option>
              <option value="verified">Skutočná fotografia ({audit.withRealPhotoCount})</option>
              <option value="scientific_visualization">
                Vedecká ilustrácia ({audit.withScientificIllustrationCount})
              </option>
              <option value="artistic_representation">
                Umelecká reprezentácia ({audit.withArtisticRepresentationCount})
              </option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-outline-variant/25 bg-surface-container text-on-surface-variant font-mono text-xs uppercase">
                <th className="py-3 px-4">Objekt</th>
                <th className="py-3 px-4">Kategória</th>
                <th className="py-3 px-4 text-right">Vety (unikátne)</th>
                <th className="py-3 px-4">Typ média</th>
                <th className="py-3 px-4 text-right">Akcia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/15">
              {paginatedReports.map((item) => (
                <tr key={item.id} className="hover:bg-surface-container/60 transition-colors">
                  <td className="py-2.5 px-4">
                    <span className="font-semibold text-on-surface block">{item.nameSk}</span>
                    <span className="font-mono text-[11px] text-on-surface-variant">
                      {item.scientificDesignation} · {item.id}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-on-surface-variant">
                    {categoryNameMap.get(item.category) ?? item.category}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                    <span className={item.meetsMinSentences ? 'text-emerald-400 font-semibold' : 'text-error font-semibold'}>
                      {item.uniqueSentenceCount} viet
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-xs">
                    {item.imageStatus === 'verified' && (
                      <span className="text-emerald-300">Skutočná fotografia</span>
                    )}
                    {item.imageStatus === 'scientific_visualization' && (
                      <span className="text-sky-300">Vedecká ilustrácia</span>
                    )}
                    {item.imageStatus === 'artistic_representation' && (
                      <span className="text-amber-300">Umelecká reprezentácia</span>
                    )}
                    {item.imageStatus === 'neutral_placeholder' && (
                      <span className="text-error">Bez obrázka (placeholder)</span>
                    )}
                  </td>
                  <td className="py-2.5 px-4 text-right">
                    {onOpenEncyclopediaObject && (
                      <button
                        type="button"
                        onClick={() => onOpenEncyclopediaObject(item.id)}
                        className="px-2.5 py-1 rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-xs font-medium text-primary transition-colors cursor-pointer"
                      >
                        Otvoriť detail
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-5 py-3.5 border-t border-outline-variant/25 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-on-surface-variant">
          <span>
            Strana {safePage} / {totalPages} · Zobrazených {paginatedReports.length} z {filteredReports.length}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface disabled:opacity-40 cursor-pointer"
            >
              Predchádzajúca
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-surface-container text-on-surface disabled:opacity-40 cursor-pointer"
            >
              Ďalšia
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
