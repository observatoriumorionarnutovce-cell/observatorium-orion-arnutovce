import { useEffect, useMemo, useRef, useState } from 'react';
import { CONSTELLATIONS_88 } from '../../data/constellations88';
import {
  ENCYCLOPEDIA_ARTICLES,
  ENCYCLOPEDIA_CATEGORIES,
  SCOPE_TARGETS_393,
  VERIFIABLE_SOURCES,
} from '../../data/encyclopediaDatabase';
import { EncyclopediaArticle, Lang } from '../../types/encyclopedia';
import { auditEncyclopediaDatabase } from '../../utils/encyclopediaQuality';

interface ScientificDataViewProps {
  lang: Lang;
  onSelectArticle: (id: string) => void;
}

type SortField = 'name' | 'distance' | 'diameter' | 'magnitude' | 'temperature';

const TABLE_PAGE_SIZE = 25;

const COPY = {
  sk: {
    kicker: 'Vedecké údaje, porovnania a koncepcia databázy',
    title: 'Fyzikálne parametre, porovnávacie grafy a rozsah encyklopédie',
    desc: 'Interaktívne vedecké porovnania naprieč Slnečnou sústavou a hlbokým vesmírom spolu s prehľadom cieľovej architektúry 393 strán a overiteľnými zdrojmi.',
    chart1Title: 'Porovnanie priemerov telies Slnečnej sústavy (logaritmická škála)',
    chart1Sub: 'Kliknutím na ľubovoľné teleso otvoríte jeho kompletnú stránku.',
    chart2Title: 'Vzdialenosť vs. zdanlivá magnitúda v Arnutovciach',
    chart2Sub: 'Zlatá čiara označuje hranicu voľného oka (+6,0 mag) a tyrkysová limit Bresser Spica 130/650 (+13,1 mag).',
    nakedLimit: 'Hranica voľného oka (+6,0 mag)',
    bresserLimit: 'Bresser 130/650 limit (+13,1 mag)',
    tableTitle: 'Porovnávacia tabuľka astronomických objektov',
    filterAll: 'Všetky objekty',
    filterBresser: 'Bresser Spica 130/650',
    filterNaked: 'Voľným okom',
    colObject: 'Objekt',
    colCategory: 'Kategória',
    colDistance: 'Vzdialenosť',
    colDiameter: 'Priemer (km)',
    colMag: 'Magnitúda',
    colTemp: 'Teplota (K)',
    scopeKicker: 'Architektúra obsahu encyklopédie',
    scopeTitle: 'Cieľový rozsah encyklopédie Observatória Orion (393 strán)',
    scopeNote:
      'Ide o koncepčný cieľový rozsah vedomostnej databázy (nie počet už napísaných strán). Stĺpec Aktuálne zobrazuje počet spracovaných detailných profilov v tejto databáze; pri súhvezdiach je už v Atlase dostupný kompletný katalóg 88 IAU záznamov.',
    scopeColArea: 'Oblasť',
    scopeColLive: 'Aktuálne v databáze',
    scopeColTarget: 'Orientačný počet strán',
    scopeTotal: 'Spolu',
    sourcesTitle: 'Vedecká dôveryhodnosť a overiteľné zdroje',
    sourcesSub: 'Encyklopédia vychádza výlučne z údajov medzinárodných vesmírnych agentúr a odborných katalógov.',
    openSource: 'Navštíviť databázu',
  },
  en: {
    kicker: 'Scientific Data, Comparisons & Database Roadmap',
    title: 'Physical Parameters, Comparison Charts & Encyclopedia Scope',
    desc: 'Cross-object astronomical comparisons paired with the 393-page encyclopedia target architecture and verifiable scientific agencies.',
    chart1Title: 'Solar System Body Diameter Comparison (Logarithmic Scale)',
    chart1Sub: 'Click any bar to inspect the object profile.',
    chart2Title: 'Cosmic Distance vs. Apparent Magnitude',
    chart2Sub: 'Dashed lines mark the naked-eye threshold (+6.0 mag) and Bresser Spica 130/650 limit (+13.1 mag).',
    nakedLimit: 'Naked-eye threshold (+6.0 mag)',
    bresserLimit: 'Bresser 130/650 limit (+13.1 mag)',
    tableTitle: 'Sortable Astronomical Comparison Table',
    filterAll: 'All objects',
    filterBresser: 'Bresser Spica 130/650',
    filterNaked: 'Naked-eye visible',
    colObject: 'Object',
    colCategory: 'Category',
    colDistance: 'Distance',
    colDiameter: 'Diameter (km)',
    colMag: 'Magnitude',
    colTemp: 'Temp (K)',
    scopeKicker: 'Knowledge Base Architecture',
    scopeTitle: 'Target Encyclopedia Scope (393 Planned Pages)',
    scopeNote:
      'These numbers represent the target architectural scope of the Orion Observatory encyclopedia rather than static legacy articles. Constellations already include all 88 IAU records in the Atlas.',
    scopeColArea: 'Domain',
    scopeColLive: 'Live Profiles',
    scopeColTarget: 'Target Pages',
    scopeTotal: 'Total',
    sourcesTitle: 'Scientific Credibility & Verifiable Sources',
    sourcesSub: 'Catalog coordinates, physical parameters, and mission records align with authoritative agencies.',
    openSource: 'Visit archive',
  },
};

const DIAMETER_COMPARE_IDS = [
  'sun',
  'jupiter',
  'saturn',
  'earth',
  'mars',
  'titan',
  'europa',
  'pluto',
  'eris',
  'makemake',
  'ceres',
];

export function ScientificDataView({ lang, onSelectArticle }: ScientificDataViewProps) {
  const t = COPY[lang];
  const [sortField, setSortField] = useState<SortField>('distance');
  const [sortAsc, setSortAsc] = useState(true);
  const [tableFilter, setTableFilter] = useState<'all' | 'bresser' | 'naked'>('all');
  const [tablePage, setTablePage] = useState(1);
  const [hoveredScatter, setHoveredScatter] = useState<EncyclopediaArticle | null>(null);
  const scatterCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const categoryMap = useMemo(
    () => new Map(ENCYCLOPEDIA_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  const diameterBodies = useMemo(
    () =>
      DIAMETER_COMPARE_IDS.map((id) => ENCYCLOPEDIA_ARTICLES.find((a) => a.id === id)).filter(
        (a): a is EncyclopediaArticle => Boolean(a && a.diameterKm)
      ),
    []
  );

  const scatterBodies = useMemo(
    () =>
      ENCYCLOPEDIA_ARTICLES.filter(
        (a) => typeof a.apparentMag === 'number' && a.distanceLySort > 0
      ),
    []
  );

  // Scatter plot coordinates helpers
  const minLogDist = Math.log10(0.00001);
  const maxLogDist = Math.log10(3000000);
  const scatterX = (distLy: number) => {
    const l = Math.log10(Math.max(0.00001, Math.min(3000000, distLy)));
    return 56 + ((l - minLogDist) / (maxLogDist - minLogDist)) * 510;
  };
  const scatterY = (mag: number) => {
    const clamped = Math.max(-27, Math.min(20, mag));
    return 24 + ((clamped + 27) / 47) * 200;
  };

  const scatterPoints = useMemo(
    () =>
      scatterBodies.map((b) => ({
        article: b,
        cx: scatterX(b.distanceLySort),
        cy: scatterY(b.apparentMag!),
      })),
    [scatterBodies]
  );

  useEffect(() => {
    const canvas = scatterCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 600;
    const height = 260;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#070b15';
    ctx.fillRect(0, 0, width, height);

    // X-axis grid & distance labels
    ctx.font = '9.5px monospace';
    ctx.textAlign = 'center';
    for (const tick of [
      { val: 0.0001, label: 'AU' },
      { val: 10, label: '10 ly' },
      { val: 1000, label: '1k ly' },
      { val: 100000, label: '100k ly' },
    ]) {
      const tx = scatterX(tick.val);
      ctx.strokeStyle = '#242a39';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx, 24);
      ctx.lineTo(tx, 230);
      ctx.stroke();

      ctx.fillStyle = '#9b8f79';
      ctx.fillText(tick.label, tx, 247);
    }

    // Y-axis ticks
    ctx.textAlign = 'right';
    for (const m of [-20, -10, 0, 6, 15]) {
      const ty = scatterY(m);
      ctx.strokeStyle = '#9b8f79';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(50, ty);
      ctx.lineTo(56, ty);
      ctx.stroke();

      ctx.fillStyle = '#9b8f79';
      ctx.fillText(m > 0 ? `+${m}` : String(m), 46, ty + 3);
    }

    // Reference dashed lines
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 209, 101, 0.45)';
    ctx.beginPath();
    ctx.moveTo(56, scatterY(6));
    ctx.lineTo(575, scatterY(6));
    ctx.stroke();

    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(191, 198, 223, 0.4)';
    ctx.beginPath();
    ctx.moveTo(56, scatterY(13.1));
    ctx.lineTo(575, scatterY(13.1));
    ctx.stroke();
    ctx.restore();

    ctx.font = '9.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd165';
    ctx.fillText(t.nakedLimit, 62, scatterY(6) - 5);
    ctx.fillStyle = '#bfc6df';
    ctx.fillText(t.bresserLimit, 62, scatterY(13.1) - 5);

    // Data points
    for (const pt of scatterPoints) {
      if (hoveredScatter?.id === pt.article.id) continue;
      ctx.beginPath();
      ctx.arc(pt.cx, pt.cy, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = pt.article.nakedEyeVisible ? '#ffd165' : '#94a3b8';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#080e1c';
      ctx.stroke();
    }

    // Hovered highlight
    if (hoveredScatter) {
      const hov = scatterPoints.find((p) => p.article.id === hoveredScatter.id);
      if (hov) {
        ctx.beginPath();
        ctx.arc(hov.cx, hov.cy, 6.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd165';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#080e1c';
        ctx.stroke();

        ctx.font = '600 11px sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.textAlign = hov.cx > 430 ? 'right' : 'left';
        ctx.fillText(
          `${hov.article.name[lang]} (${hov.article.apparentMag} mag)`,
          hov.cx > 430 ? hov.cx - 9 : hov.cx + 9,
          hov.cy - 6
        );
      }
    }

    ctx.restore();
  }, [hoveredScatter, lang, scatterPoints, t.bresserLimit, t.nakedLimit]);

  const findNearestScatter = (clientX: number, clientY: number) => {
    const canvas = scatterCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const lx = ((clientX - rect.left) / rect.width) * 600;
    const ly = ((clientY - rect.top) / rect.height) * 260;

    let best: EncyclopediaArticle | null = null;
    let bestDistSq = 12 * 12;
    for (const pt of scatterPoints) {
      const dx = pt.cx - lx;
      const dy = pt.cy - ly;
      const dSq = dx * dx + dy * dy;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        best = pt.article;
      }
    }
    return best;
  };

  const sortedRows = useMemo(() => {
    const filtered = ENCYCLOPEDIA_ARTICLES.filter((a) => {
      if (tableFilter === 'bresser') return a.visibleInBresser130;
      if (tableFilter === 'naked') return a.nakedEyeVisible;
      return true;
    });

    return [...filtered].sort((a, b) => {
      let diff = 0;
      if (sortField === 'name') {
        diff = a.name[lang].localeCompare(b.name[lang], lang === 'sk' ? 'sk' : 'en');
      } else if (sortField === 'distance') {
        diff = a.distanceLySort - b.distanceLySort;
      } else if (sortField === 'diameter') {
        diff = (b.diameterKm ?? -1) - (a.diameterKm ?? -1);
      } else if (sortField === 'magnitude') {
        diff = (a.apparentMag ?? 99) - (b.apparentMag ?? 99);
      } else if (sortField === 'temperature') {
        diff = (b.surfaceTempK ?? -1) - (a.surfaceTempK ?? -1);
      }
      return sortAsc ? diff : -diff;
    });
  }, [lang, sortAsc, sortField, tableFilter]);

  const totalTablePages = Math.max(1, Math.ceil(sortedRows.length / TABLE_PAGE_SIZE));
  const safeTablePage = Math.min(tablePage, totalTablePages);
  const tableStart = (safeTablePage - 1) * TABLE_PAGE_SIZE;
  const paginatedRows = useMemo(
    () => sortedRows.slice(tableStart, tableStart + TABLE_PAGE_SIZE),
    [sortedRows, tableStart]
  );

  useEffect(() => {
    setTablePage(1);
  }, [tableFilter, sortField, sortAsc]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const totalTargetPages = SCOPE_TARGETS_393.reduce((acc, r) => acc + r.targetPages, 0);
  const qualityAudit = useMemo(() => auditEncyclopediaDatabase(ENCYCLOPEDIA_ARTICLES, lang), [lang]);

  return (
    <div className="max-w-7xl w-full mx-auto px-margin py-space-lg flex flex-col gap-space-xl">
      {/* Header */}
      <div className="flex flex-col gap-1 max-w-3xl">
        <span className="font-label-sm text-label-sm text-primary uppercase">{t.kicker}</span>
        <h2 className="font-headline-lg text-headline-lg text-on-surface">{t.title}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant">{t.desc}</p>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter">
        {/* Chart 1: Diameter Comparison */}
        <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-4">
          <div>
            <h3 className="font-title-lg text-title-lg text-on-surface">{t.chart1Title}</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">{t.chart1Sub}</p>
          </div>

          <div className="flex flex-col gap-2.5">
            {diameterBodies.map((body) => {
              const d = body.diameterKm ?? 1;
              const pct = Math.max(
                8,
                ((Math.log10(d) - Math.log10(500)) /
                  (Math.log10(1392700) - Math.log10(500))) *
                  100
              );
              return (
                <button
                  key={body.id}
                  type="button"
                  onClick={() => onSelectArticle(body.id)}
                  className="group text-left flex flex-col gap-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-on-surface group-hover:text-primary transition-colors">
                      {body.name[lang]}
                    </span>
                    <span className="font-mono tabular-nums text-on-surface-variant">
                      {d.toLocaleString()} km
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-surface-container-lowest overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary/80 group-hover:bg-primary transition-colors"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Chart 2: Distance vs Magnitude Scatter Plot */}
        <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col justify-between gap-3">
          <div>
            <h3 className="font-title-lg text-title-lg text-on-surface">{t.chart2Title}</h3>
            <p className="font-body-md text-body-md text-on-surface-variant">{t.chart2Sub}</p>
          </div>

          <canvas
            ref={scatterCanvasRef}
            width={600}
            height={260}
            onMouseMove={(e) => setHoveredScatter(findNearestScatter(e.clientX, e.clientY))}
            onMouseLeave={() => setHoveredScatter(null)}
            onClick={(e) => {
              const target = findNearestScatter(e.clientX, e.clientY);
              if (target) onSelectArticle(target.id);
            }}
            className={`w-full h-auto rounded-lg bg-[#070b15] aspect-[600/260] ${
              hoveredScatter ? 'cursor-pointer' : 'cursor-crosshair'
            }`}
            aria-label={t.chart2Title}
          />

          <div className="min-h-[24px] font-mono text-xs text-on-surface-variant tabular-nums flex items-center justify-between">
            {hoveredScatter ? (
              <>
                <span className="text-primary font-semibold">{hoveredScatter.name[lang]}</span>
                <span>
                  {hoveredScatter.distanceLabel[lang]} · {hoveredScatter.apparentMag} mag
                </span>
              </>
            ) : (
              <span>
                {lang === 'sk'
                  ? 'Prejdite kurzorom po bode alebo kliknite pre otvorenie profilu.'
                  : 'Hover or click any point to inspect the astronomical object.'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Sortable Comparison Table */}
      <div className="bg-surface-container rounded-xl border border-outline-variant/15 overflow-hidden">
        <div className="p-5 border-b border-outline-variant/15 flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-headline-md text-headline-md text-on-surface">{t.tableTitle}</h3>
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: t.filterAll },
                { id: 'bresser', label: t.filterBresser },
                { id: 'naked', label: t.filterNaked },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTableFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  tableFilter === f.id
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/20 bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm uppercase">
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
                  >
                    <span>{t.colObject}</span>
                    {sortField === 'name' && (
                      <span className="text-primary">{sortAsc ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
                <th className="py-3 px-4">{t.colCategory}</th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => handleSort('distance')}
                    className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
                  >
                    <span>{t.colDistance}</span>
                    {sortField === 'distance' && (
                      <span className="text-primary">{sortAsc ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('diameter')}
                    className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
                  >
                    <span>{t.colDiameter}</span>
                    {sortField === 'diameter' && (
                      <span className="text-primary">{sortAsc ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('magnitude')}
                    className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
                  >
                    <span>{t.colMag}</span>
                    {sortField === 'magnitude' && (
                      <span className="text-primary">{sortAsc ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('temperature')}
                    className="inline-flex items-center gap-1 hover:text-primary cursor-pointer"
                  >
                    <span>{t.colTemp}</span>
                    {sortField === 'temperature' && (
                      <span className="text-primary">{sortAsc ? '↑' : '↓'}</span>
                    )}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-body-md text-body-md">
              {paginatedRows.map((row) => {
                const cat = categoryMap.get(row.category);
                return (
                  <tr
                    key={row.id}
                    onClick={() => onSelectArticle(row.id)}
                    className="hover:bg-surface-container-high/50 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <span className="font-semibold text-on-surface hover:text-primary block">
                        {row.name[lang]}
                      </span>
                      <span className="font-mono text-xs text-on-surface-variant">
                        {row.scientificDesignation}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-on-surface-variant">
                      {cat?.title[lang] ?? row.category}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-on-surface">
                      {row.distanceLabel[lang]}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-on-surface">
                      {row.diameterKm ? row.diameterKm.toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-primary">
                      {row.apparentMag !== undefined
                        ? `${row.apparentMag > 0 ? '+' : ''}${row.apparentMag.toFixed(1)}`
                        : '—'}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-on-surface-variant">
                      {row.surfaceTempK !== undefined ? row.surfaceTempK.toLocaleString() : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Controls */}
        <div className="px-5 py-3.5 border-t border-outline-variant/15 bg-surface-container-low/60 flex flex-wrap items-center justify-between gap-3">
          <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
            {lang === 'sk' ? 'Zobrazených' : 'Showing'}{' '}
            <strong className="text-primary">
              {sortedRows.length > 0 ? tableStart + 1 : 0}–
              {Math.min(tableStart + TABLE_PAGE_SIZE, sortedRows.length)}
            </strong>{' '}
            {lang === 'sk' ? 'z' : 'of'} {sortedRows.length}
          </span>

          {totalTablePages > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setTablePage((p) => Math.max(1, p - 1))}
                disabled={safeTablePage <= 1}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:pointer-events-none font-label-sm text-label-sm cursor-pointer transition-colors"
              >
                <span className="material-symbols-outlined text-base">chevron_left</span>
                <span>{lang === 'sk' ? 'Predošlá' : 'Prev'}</span>
              </button>

              {Array.from({ length: totalTablePages }, (_, idx) => idx + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === totalTablePages ||
                    Math.abs(p - safeTablePage) <= 2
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
                      key={`te-${idx}`}
                      className="px-1.5 text-on-surface-variant font-mono text-xs"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTablePage(item)}
                      aria-current={item === safeTablePage ? 'page' : undefined}
                      className={`min-w-[32px] px-2 py-1.5 rounded-lg font-mono text-xs tabular-nums transition-colors cursor-pointer ${
                        item === safeTablePage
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
                onClick={() => setTablePage((p) => Math.min(totalTablePages, p + 1))}
                disabled={safeTablePage >= totalTablePages}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:pointer-events-none font-label-sm text-label-sm cursor-pointer transition-colors"
              >
                <span>{lang === 'sk' ? 'Ďalšia' : 'Next'}</span>
                <span className="material-symbols-outlined text-base">chevron_right</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Dynamic Encyclopedia Quality & Depth Audit */}
      <div className="bg-surface-container rounded-xl p-6 lg:p-8 border border-outline-variant/15 flex flex-col gap-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <span className="font-label-sm text-label-sm text-primary uppercase">
              {lang === 'sk'
                ? 'Dynamický audit hĺbky obsahu a obrazových dát'
                : 'Dynamic Content Depth & Visual Archive Audit'}
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface mt-1">
              {lang === 'sk'
                ? 'Aktuálny prehľad spracovania encyklopédie'
                : 'Live Encyclopedia Processing Overview'}
            </h3>
          </div>
          <span className="px-3.5 py-1.5 rounded-lg bg-emerald-950/45 border border-emerald-500/40 text-emerald-300 font-mono text-sm tabular-nums self-start md:self-auto">
            {qualityAudit.completionPercent.toFixed(1)} %{' '}
            {lang === 'sk' ? 'dokončené' : 'complete'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-surface-container-low rounded-lg p-3.5 border border-outline-variant/15">
            <span className="block font-label-sm text-label-sm text-on-surface-variant">
              {lang === 'sk' ? 'Celkový počet položiek' : 'Total entries'}
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface font-mono tabular-nums">
              {qualityAudit.totalCount.toLocaleString(lang === 'sk' ? 'sk-SK' : 'en-US')}
            </span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-3.5 border border-outline-variant/15">
            <span className="block font-label-sm text-label-sm text-on-surface-variant">
              {lang === 'sk' ? 'Položky ≥ 30 viet' : 'Entries ≥ 30 sentences'}
            </span>
            <span className="font-headline-sm text-headline-sm text-emerald-400 font-mono tabular-nums">
              {qualityAudit.meeting30Count.toLocaleString(lang === 'sk' ? 'sk-SK' : 'en-US')}
            </span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-3.5 border border-outline-variant/15">
            <span className="block font-label-sm text-label-sm text-on-surface-variant">
              {lang === 'sk' ? 'Položky < 30 viet' : 'Entries < 30 sentences'}
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface font-mono tabular-nums">
              {qualityAudit.under30Count}
            </span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-3.5 border border-outline-variant/15">
            <span className="block font-label-sm text-label-sm text-on-surface-variant">
              {lang === 'sk' ? 'Úplne spracované' : 'Fully processed'}
            </span>
            <span className="font-headline-sm text-headline-sm text-primary font-mono tabular-nums">
              {qualityAudit.fullyProcessedCount.toLocaleString(lang === 'sk' ? 'sk-SK' : 'en-US')}
            </span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-3.5 border border-outline-variant/15">
            <span className="block font-label-sm text-label-sm text-on-surface-variant">
              {lang === 'sk' ? 'Zostávajúce položky' : 'Remaining entries'}
            </span>
            <span className="font-headline-sm text-headline-sm text-emerald-400 font-mono tabular-nums">
              {qualityAudit.remainingCount}
            </span>
          </div>
          <div className="bg-surface-container-low rounded-lg p-3.5 border border-outline-variant/15">
            <span className="block font-label-sm text-label-sm text-on-surface-variant">
              {lang === 'sk' ? 'Priemer viet / položka' : 'Avg sentences / entry'}
            </span>
            <span className="font-headline-sm text-headline-sm text-on-surface font-mono tabular-nums">
              {qualityAudit.avgSentencesFound}
            </span>
          </div>
        </div>
      </div>

      {/* 393-Page Target Scope Matrix */}
      <div className="bg-surface-container rounded-xl p-6 lg:p-8 border border-outline-variant/15 flex flex-col gap-space-md">
        <div className="flex flex-col gap-1 max-w-3xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">
            {t.scopeKicker}
          </span>
          <h3 className="font-headline-md text-headline-md text-on-surface">{t.scopeTitle}</h3>
          <p className="font-body-md text-body-md text-on-surface-variant">{t.scopeNote}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant/20 font-label-sm text-label-sm uppercase text-on-surface-variant">
                <th className="py-3 pr-4">{t.scopeColArea}</th>
                <th className="py-3 px-4 text-right">{t.scopeColLive}</th>
                <th className="py-3 pl-4 text-right">{t.scopeColTarget}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/10 font-body-md text-body-md">
              {SCOPE_TARGETS_393.map((row, idx) => {
                const liveCount = row.categories.includes('suhvezdia')
                  ? `${CONSTELLATIONS_88.length} IAU`
                  : ENCYCLOPEDIA_ARTICLES.filter((a) => row.categories.includes(a.category)).length;
                return (
                  <tr key={idx}>
                    <td className="py-3 pr-4 text-on-surface font-medium">{row.area[lang]}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-on-surface-variant">
                      {liveCount}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono tabular-nums text-primary font-semibold">
                      {row.targetPages}
                    </td>
                  </tr>
                );
              })}
              <tr className="border-t-2 border-primary/40 bg-surface-container-low font-semibold">
                <td className="py-3.5 pr-4 text-on-surface">{t.scopeTotal}</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-on-surface">
                  {ENCYCLOPEDIA_ARTICLES.length}{' '}
                  <span className="text-xs text-on-surface-variant font-normal">
                    ({lang === 'sk' ? `vrátane ${CONSTELLATIONS_88.length} IAU` : `incl. ${CONSTELLATIONS_88.length} IAU`})
                  </span>
                </td>
                <td className="py-3.5 pl-4 text-right font-mono tabular-nums text-primary text-lg">
                  {totalTargetPages}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Verifiable Scientific Sources Directory */}
      <div className="flex flex-col gap-space-md">
        <div>
          <h3 className="font-headline-md text-headline-md text-on-surface">{t.sourcesTitle}</h3>
          <p className="font-body-md text-body-md text-on-surface-variant">{t.sourcesSub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {VERIFIABLE_SOURCES.map((src) => (
            <a
              key={src.code}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-surface-container rounded-xl p-5 border border-outline-variant/15 hover:border-primary/40 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-xs font-bold text-primary uppercase">
                  {src.code}
                </span>
                <h4 className="font-title-md text-title-md text-on-surface group-hover:text-primary transition-colors">
                  {src.name[lang]}
                </h4>
                <p className="font-body-md text-body-md text-on-surface-variant text-xs leading-relaxed">
                  {src.desc[lang]}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 font-label-sm text-label-sm text-primary uppercase">
                <span>{t.openSource}</span>
                <span className="material-symbols-outlined text-sm">open_in_new</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
