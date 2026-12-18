import { useEffect, useMemo, useRef, useState } from 'react';
import { CONSTELLATIONS_88 } from '../../data/constellations88';
import { ENCYCLOPEDIA_ARTICLES, ENCYCLOPEDIA_CATEGORIES } from '../../data/encyclopediaDatabase';
import { Constellation88, EncyclopediaArticle, Lang, SkySeason } from '../../types/encyclopedia';
import { SmartImage } from '../SmartImage';

interface AstronomicalAtlasViewProps {
  lang: Lang;
  onSelectArticle: (id: string) => void;
  initialConstellationId?: string;
}

type AtlasTab = 'sky-map' | 'constellations-88' | 'distance-scale';

const CONSTELLATION_PAGE_SIZE = 24;
const INITIAL_TIER_LIMIT = 12;

function getConstellationArticleId(c: Constellation88): string {
  return c.id === 'ori' ? 'orion-constellation' : `constellation-${c.id}`;
}

const ATLAS_LANDMARK_IDS = new Set([
  'sun',
  'jupiter',
  'saturn',
  'mars',
  'venus',
  'sirius',
  'betelgeuse',
  'vega',
  'polaris',
  'm31-andromeda',
  'm42-orion',
  'pleiades-m45',
  'm13-hercules',
]);

const SEASON_LABELS: Record<SkySeason, { sk: string; en: string }> = {
  Zima: { sk: 'Zima', en: 'Winter' },
  Jar: { sk: 'Jar', en: 'Spring' },
  Leto: { sk: 'Leto', en: 'Summer' },
  'Jeseň': { sk: 'Jeseň', en: 'Autumn' },
  'Cirkumpolárne': { sk: 'Cirkumpolárne', en: 'Circumpolar' },
  'Južná obloha': { sk: 'Južná obloha', en: 'Southern Sky' },
};

const COPY = {
  sk: {
    kicker: 'Astronomický atlas Observatória Orion',
    title: 'Nebeská sféra, súradnice J2000 a všetkých 88 súhvezdí IAU',
    desc: 'Interaktívny prehľad objektov podľa rovníkových súradníc (RA / Dec), oficiálneho katalógu 88 súhvezdí Medzinárodnej astronomickej únie a škály kozmických vzdialeností.',
    tabs: {
      skyMap: 'Mapa oblohy (RA / Dec)',
      constellations: 'Katalóg 88 súhvezdí',
      distance: 'Škála vzdialeností',
    },
    mapHint: 'Kliknite na zlatý bod objektu alebo tyrkysový uzol súhvezdia pre zobrazenie parametrov.',
    eclipticLegend: 'Ekliptika (23,44°)',
    equatorLegend: 'Nebeský rovník (0°)',
    objectLegend: 'Encyklopedický objekt',
    constLegend: 'Súhvezdie IAU',
    openArticle: 'Otvoriť detail objektu',
    inspectorEmpty: 'Vyberte ľubovoľný objekt na ekvatoriálnej projekcii pre inšpekciu J2000 súradníc.',
    searchConstPlaceholder: 'Hľadať súhvezdie (napr. Orión, Labuť, Cas, Vega, M31)…',
    allSeasons: 'Všetky sezóny',
    allHemispheres: 'Všetky pologule',
    hemiN: 'Severná (N)',
    hemiEQ: 'Rovníková (EQ)',
    hemiS: 'Južná (S)',
    countLabel: 'Zobrazených súhvezdí',
    areaUnit: 'deg²',
    brightestLabel: 'Najjasnejšia hviezda',
    notableLabel: 'Významné objekty',
    openLinked: 'Článok súhvezdia',
    noConstMatch: 'Žiadne súhvezdie nezodpovedá zadanému filtru.',
    resetFilter: 'Obnoviť všetkých 88 súhvezdí',
    tiers: [
      {
        title: '1. Slnečná sústava a blízke telesá (< 0,01 ly)',
        sub: 'Slnko, planéty, mesiace, trpasličie planéty, kométy a asteroidy v dosahu AU.',
      },
      {
        title: '2. Hviezdne susedstvo a Mliečna dráha (1 – 100 000 ly)',
        sub: 'Blízke hviezdy, otvorené a guľové hviezdokopy, emisné hmloviny a jadro našej Galaxie.',
      },
      {
        title: '3. Extragalaktický vesmír (> 100 000 ly)',
        sub: 'Susedné galaxie Miestnej skupiny a štruktúry hlbokého vesmíru.',
      },
      {
        title: '4. Kozmologické horizonty, javy a prístroje',
        sub: 'Veľký tresk, fyzikálne zákony, meteorické roje a prístroje na pozorovanie celého spektra.',
      },
    ],
  },
  en: {
    kicker: 'Orion Observatory Astronomical Atlas',
    title: 'Celestial Sphere, J2000 Coordinates & All 88 IAU Constellations',
    desc: 'Interactive survey of celestial targets by Equatorial Coordinates (RA / Dec), the official 88-constellation IAU catalog, and cosmic distance tiers.',
    tabs: {
      skyMap: 'Sky Projection (RA / Dec)',
      constellations: '88 Constellations Catalog',
      distance: 'Distance Scale',
    },
    mapHint: 'Click any gold object marker or silver constellation node to inspect J2000 coordinates.',
    eclipticLegend: 'Ecliptic (23.44°)',
    equatorLegend: 'Celestial Equator (0°)',
    objectLegend: 'Encyclopedia Object',
    constLegend: 'IAU Constellation',
    openArticle: 'Open Object Page',
    inspectorEmpty: 'Select any marker on the equatorial projection to inspect J2000 telemetry.',
    searchConstPlaceholder: 'Search constellation (e.g. Orion, Cygnus, Cas, Vega, M31)…',
    allSeasons: 'All seasons',
    allHemispheres: 'All hemispheres',
    hemiN: 'Northern (N)',
    hemiEQ: 'Equatorial (EQ)',
    hemiS: 'Southern (S)',
    countLabel: 'Displayed constellations',
    areaUnit: 'sq.deg',
    brightestLabel: 'Brightest star',
    notableLabel: 'Notable objects',
    openLinked: 'Open Article',
    noConstMatch: 'No constellations match your filter criteria.',
    resetFilter: 'Show all 88 constellations',
    tiers: [
      {
        title: '1. Solar System & Neighborhood (< 0.01 ly)',
        sub: 'The Sun, planets, moons, dwarf planets, comets, and main-belt asteroids.',
      },
      {
        title: '2. Stellar Neighborhood & Milky Way (1 – 100,000 ly)',
        sub: 'Bright stars, open & globular clusters, nebulae, and the Galactic Center.',
      },
      {
        title: '3. Extragalactic Space (> 100,000 ly)',
        sub: 'Local Group spiral galaxies and deep-field extragalactic targets.',
      },
      {
        title: '4. Cosmology, Phenomena & Instrumentation',
        sub: 'Cosmic microwave horizon, relativity, meteor showers, and telescopes.',
      },
    ],
  },
};

export function AstronomicalAtlasView({
  lang,
  onSelectArticle,
  initialConstellationId,
}: AstronomicalAtlasViewProps) {
  const t = COPY[lang];
  const [activeTab, setActiveTab] = useState<AtlasTab>(
    initialConstellationId ? 'constellations-88' : 'sky-map'
  );
  const [selectedArticleMap, setSelectedArticleMap] = useState<EncyclopediaArticle | null>(
    ENCYCLOPEDIA_ARTICLES[0] ?? null
  );
  const [selectedConstellationMap, setSelectedConstellationMap] =
    useState<Constellation88 | null>(
      initialConstellationId
        ? CONSTELLATIONS_88.find((c) => c.id === initialConstellationId) ?? null
        : null
    );
  const [hoveredMapTarget, setHoveredMapTarget] = useState<
    | { kind: 'article'; item: EncyclopediaArticle }
    | { kind: 'constellation'; item: Constellation88 }
    | null
  >(null);
  const [mapFilter, setMapFilter] = useState<'all' | 'bresser'>('all');
  const [seasonFilter, setSeasonFilter] = useState<SkySeason | 'all'>('all');
  const [hemisphereFilter, setHemisphereFilter] = useState<'all' | 'N' | 'S' | 'EQ'>('all');
  const [constQuery, setConstQuery] = useState('');
  const [constPage, setConstPage] = useState(1);
  const [tierLimits, setTierLimits] = useState<number[]>([
    INITIAL_TIER_LIMIT,
    INITIAL_TIER_LIMIT,
    INITIAL_TIER_LIMIT,
    INITIAL_TIER_LIMIT,
  ]);
  const skyCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const categoryMap = useMemo(
    () => new Map(ENCYCLOPEDIA_CATEGORIES.map((c) => [c.id, c])),
    []
  );

  const filteredConstellations = useMemo(() => {
    const q = constQuery.trim().toLowerCase();
    return CONSTELLATIONS_88.filter((c) => {
      const matchSeason = seasonFilter === 'all' || c.season === seasonFilter;
      const matchHemi = hemisphereFilter === 'all' || c.hemisphere === hemisphereFilter;
      const matchSearch =
        !q ||
        c.skName.toLowerCase().includes(q) ||
        c.enName.toLowerCase().includes(q) ||
        c.latinName.toLowerCase().includes(q) ||
        c.iauCode.toLowerCase().includes(q) ||
        c.brightestStar.toLowerCase().includes(q) ||
        c.notableObjects.some((o) => o.toLowerCase().includes(q));
      return matchSeason && matchHemi && matchSearch;
    });
  }, [constQuery, seasonFilter, hemisphereFilter]);

  useEffect(() => {
    setConstPage(1);
  }, [constQuery, seasonFilter, hemisphereFilter]);

  const totalConstPages = Math.max(
    1,
    Math.ceil(filteredConstellations.length / CONSTELLATION_PAGE_SIZE)
  );
  const safeConstPage = Math.min(constPage, totalConstPages);
  const constPageStart = (safeConstPage - 1) * CONSTELLATION_PAGE_SIZE;
  const paginatedConstellations = useMemo(
    () =>
      filteredConstellations.slice(
        constPageStart,
        constPageStart + CONSTELLATION_PAGE_SIZE
      ),
    [filteredConstellations, constPageStart]
  );

  // Helper to convert RA (0-24) and Dec (-90..+90) to 900x380 projection
  const toCanvasX = (ra: number) => 60 + ((24 - ra) / 24) * 800;
  const toCanvasY = (dec: number) => 30 + ((90 - dec) / 180) * 310;

  const mapArticles = useMemo(
    () =>
      mapFilter === 'bresser'
        ? ENCYCLOPEDIA_ARTICLES.filter((a) => a.visibleInBresser130)
        : ENCYCLOPEDIA_ARTICLES,
    [mapFilter]
  );

  const mapArticlePoints = useMemo(
    () =>
      mapArticles.map((art) => ({
        art,
        x: toCanvasX(art.raHours),
        y: toCanvasY(art.decDeg),
      })),
    [mapArticles]
  );

  const mapConstellationPoints = useMemo(
    () =>
      CONSTELLATIONS_88.map((c) => ({
        c,
        x: toCanvasX(c.raHours),
        y: toCanvasY(c.decDeg),
      })),
    []
  );

  useEffect(() => {
    if (activeTab !== 'sky-map') return;
    const canvas = skyCanvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = 900;
    const height = 380;
    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.fillStyle = '#060a14';
    ctx.fillRect(0, 0, width, height);

    // Declination lines
    ctx.font = '11px monospace';
    ctx.textAlign = 'left';
    for (const dec of [-60, -30, 0, 30, 60]) {
      const y = toCanvasY(dec);
      ctx.save();
      ctx.strokeStyle = dec === 0 ? 'rgba(255, 209, 101, 0.55)' : 'rgba(36, 42, 57, 0.85)';
      if (dec === 0) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(860, y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#9b8f79';
      ctx.fillText(dec > 0 ? `+${dec}°` : `${dec}°`, 14, y + 4);
    }

    // RA hour lines
    for (const ra of [24, 21, 18, 15, 12, 9, 6, 3, 0]) {
      const x = toCanvasX(ra);
      ctx.strokeStyle = 'rgba(36, 42, 57, 0.85)';
      ctx.beginPath();
      ctx.moveTo(x, 30);
      ctx.lineTo(x, 340);
      ctx.stroke();

      ctx.fillStyle = '#9b8f79';
      ctx.fillText(`${ra}h`, x - 10, 362);
    }

    // Ecliptic path
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 207, 150, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    for (let idx = 0; idx <= 64; idx++) {
      const ra = 24 - idx * (24 / 64);
      const dec = 23.44 * Math.sin((ra / 24) * 2 * Math.PI);
      const px = toCanvasX(ra);
      const py = toCanvasY(dec);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // 88 Constellations diamond nodes
    for (const pt of mapConstellationPoints) {
      const isSelected = selectedConstellationMap?.id === pt.c.id;
      const isHovered =
        hoveredMapTarget?.kind === 'constellation' && hoveredMapTarget.item.id === pt.c.id;
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = isSelected || isHovered ? '#ffcf96' : 'rgba(141, 153, 174, 0.45)';
      const size = isSelected || isHovered ? 7 : 5.5;
      ctx.fillRect(-size / 2, -size / 2, size, size);
      ctx.restore();

      if (isSelected || isHovered) {
        ctx.font = '600 11px sans-serif';
        ctx.fillStyle = '#ffcf96';
        ctx.textAlign = pt.x > 740 ? 'right' : 'left';
        ctx.fillText(
          `${pt.c.iauCode} · ${lang === 'sk' ? pt.c.skName : pt.c.enName}`,
          pt.x > 740 ? pt.x - 8 : pt.x + 8,
          pt.y + 3
        );
      }
    }

    // Encyclopedia objects
    for (const pt of mapArticlePoints) {
      const isSel = selectedArticleMap?.id === pt.art.id;
      const isHov = hoveredMapTarget?.kind === 'article' && hoveredMapTarget.item.id === pt.art.id;
      const isLandmark = ATLAS_LANDMARK_IDS.has(pt.art.id);

      if (isSel || isHov) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255, 209, 101, 0.8)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isSel || isHov ? 6 : isLandmark ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = isSel || isHov ? '#ffd165' : isLandmark ? '#eab308' : 'rgba(234, 179, 8, 0.65)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#080e1c';
      ctx.stroke();

      if (isSel || isHov || isLandmark) {
        ctx.font = isSel || isHov ? '700 11.5px sans-serif' : '500 9.5px sans-serif';
        ctx.fillStyle = isSel || isHov ? '#f8fafc' : '#d3c5ac';
        ctx.textAlign = pt.x > 760 ? 'right' : 'left';
        ctx.fillText(pt.art.name[lang], pt.x > 760 ? pt.x - 9 : pt.x + 9, pt.y - 6);
      }
    }

    ctx.restore();
  }, [
    activeTab,
    hoveredMapTarget,
    lang,
    mapArticlePoints,
    mapConstellationPoints,
    selectedArticleMap,
    selectedConstellationMap,
  ]);

  const hitTestSkyMap = (clientX: number, clientY: number) => {
    const canvas = skyCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const lx = ((clientX - rect.left) / rect.width) * 900;
    const ly = ((clientY - rect.top) / rect.height) * 380;

    let bestDistSq = 13 * 13;
    let match:
      | { kind: 'article'; item: EncyclopediaArticle }
      | { kind: 'constellation'; item: Constellation88 }
      | null = null;

    for (const pt of mapArticlePoints) {
      const dx = pt.x - lx;
      const dy = pt.y - ly;
      const dSq = dx * dx + dy * dy;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        match = { kind: 'article', item: pt.art };
      }
    }

    for (const pt of mapConstellationPoints) {
      const dx = pt.x - lx;
      const dy = pt.y - ly;
      const dSq = dx * dx + dy * dy;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        match = { kind: 'constellation', item: pt.c };
      }
    }

    return match;
  };

  // Distance tiers
  const tierGroups = useMemo(() => {
    const solar = ENCYCLOPEDIA_ARTICLES.filter(
      (a) => a.category === 'slnecna-sustava' || a.category === 'trpaslicie-planety' || a.category === 'kozmicke-telesa'
    ).sort((a, b) => a.distanceLySort - b.distanceLySort);

    const milkyWay = ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        ['hviezdy', 'suhvezdia', 'hmloviny', 'hviezdokopy', 'cierne-diery', 'exoplanety'].includes(
          a.category
        ) || a.id === 'milky-way'
    ).sort((a, b) => a.distanceLySort - b.distanceLySort);

    const extraGalactic = ENCYCLOPEDIA_ARTICLES.filter(
      (a) => a.category === 'galaxie' && a.id !== 'milky-way'
    ).sort((a, b) => a.distanceLySort - b.distanceLySort);

    const phenomenaAndScience = ENCYCLOPEDIA_ARTICLES.filter((a) =>
      ['kozmologia', 'astrofyzika', 'astronomicke-javy', 'kozmonautika', 'astronomicke-pristroje'].includes(
        a.category
      )
    );

    return [solar, milkyWay, extraGalactic, phenomenaAndScience];
  }, []);

  return (
    <div className="max-w-7xl w-full mx-auto px-margin py-space-lg flex flex-col gap-space-lg">
      {/* Header & Atlas Sub-navigation */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-md">
        <div className="flex flex-col gap-1 max-w-3xl">
          <span className="font-label-sm text-label-sm text-primary uppercase">{t.kicker}</span>
          <h2 className="font-headline-lg text-headline-lg text-on-surface">{t.title}</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">{t.desc}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('sky-map')}
            className={`px-4 py-2.5 rounded-lg font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
              activeTab === 'sky-map'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-lg">public</span>
            <span>{t.tabs.skyMap}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('constellations-88')}
            className={`px-4 py-2.5 rounded-lg font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
              activeTab === 'constellations-88'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-lg">polyline</span>
            <span>{t.tabs.constellations}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('distance-scale')}
            className={`px-4 py-2.5 rounded-lg font-label-md text-label-md transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-2 ${
              activeTab === 'distance-scale'
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-lg">straighten</span>
            <span>{t.tabs.distance}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: RA / Dec Sky Projection */}
      {activeTab === 'sky-map' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          <div className="lg:col-span-8 bg-surface-container-lowest rounded-xl p-4 sm:p-5 border border-outline-variant/20 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-body-md text-body-md text-on-surface-variant">
                {t.mapHint}
              </span>
              <div className="flex flex-wrap items-center gap-3 font-label-sm text-label-sm text-on-surface-variant">
                <div className="inline-flex rounded-lg bg-surface-container p-0.5 border border-outline-variant/20">
                  <button
                    type="button"
                    onClick={() => setMapFilter('all')}
                    className={`px-2.5 py-1 rounded-md text-xs uppercase transition-colors cursor-pointer ${
                      mapFilter === 'all'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {lang === 'sk' ? `Všetky (${ENCYCLOPEDIA_ARTICLES.length})` : `All (${ENCYCLOPEDIA_ARTICLES.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapFilter('bresser')}
                    className={`px-2.5 py-1 rounded-md text-xs uppercase transition-colors cursor-pointer ${
                      mapFilter === 'bresser'
                        ? 'bg-primary text-on-primary'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    Bresser 130/650
                  </button>
                </div>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary inline-block" />
                  {t.objectLegend}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rotate-45 bg-secondary inline-block" />
                  {t.constLegend}
                </span>
              </div>
            </div>

            <canvas
              ref={skyCanvasRef}
              width={900}
              height={380}
              onMouseMove={(e) => setHoveredMapTarget(hitTestSkyMap(e.clientX, e.clientY))}
              onMouseLeave={() => setHoveredMapTarget(null)}
              onClick={(e) => {
                const match = hitTestSkyMap(e.clientX, e.clientY);
                if (!match) return;
                if (match.kind === 'article') {
                  setSelectedArticleMap(match.item);
                  setSelectedConstellationMap(null);
                } else {
                  setSelectedConstellationMap(match.item);
                  setSelectedArticleMap(null);
                }
              }}
              className={`w-full h-auto rounded-lg bg-[#060a14] aspect-[900/380] select-none ${
                hoveredMapTarget ? 'cursor-pointer' : 'cursor-crosshair'
              }`}
              aria-label={t.tabs.skyMap}
            />
          </div>

          {/* Right Inspector Panel */}
          <div className="lg:col-span-4 bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col justify-between gap-4">
            {selectedArticleMap ? (
              <>
                <div className="flex flex-col gap-3">
                  <div className="relative h-44 rounded-lg overflow-hidden bg-surface-container-lowest">
                    <SmartImage
                      src={selectedArticleMap.image}
                      alt={selectedArticleMap.name[lang]}
                      fallbackTitle={selectedArticleMap.name[lang]}
                      isNeutralPlaceholder={selectedArticleMap.imageAttribution?.status === 'neutral_placeholder'}
                      placeholderLabel={
                        lang === 'sk'
                          ? 'Neutrálny placeholder'
                          : 'Neutral placeholder'
                      }
                      className={
                        selectedArticleMap.image.startsWith('/images/illustrations/')
                          ? 'w-full h-full object-contain bg-[#070b15]'
                          : selectedArticleMap.category === 'suhvezdia' && selectedArticleMap.image
                            ? 'w-full h-full object-contain bg-surface-container-lowest'
                            : 'w-full h-full object-cover'
                      }
                    />
                    {(selectedArticleMap.imageAttribution?.status === 'scientific_visualization' ||
                      selectedArticleMap.imageAttribution?.status === 'artistic_representation') && (
                      <span
                        className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[11px] font-label-sm uppercase tracking-wider backdrop-blur-sm border pointer-events-none ${
                          selectedArticleMap.imageAttribution.status === 'artistic_representation'
                            ? 'bg-[#0b101d]/90 text-amber-200 border-amber-400/35'
                            : 'bg-[#0b101d]/90 text-sky-200 border-sky-400/35'
                        }`}
                      >
                        {selectedArticleMap.imageAttribution.status === 'artistic_representation'
                          ? lang === 'sk'
                            ? 'Umelecká predstava'
                            : 'Artist’s Impression'
                          : lang === 'sk'
                            ? 'Vedecká ilustrácia'
                            : 'Scientific Illustration'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between font-label-sm text-label-sm">
                    <span className="text-primary uppercase">
                      {categoryMap.get(selectedArticleMap.category)?.title[lang]}
                    </span>
                    <span className="font-mono text-on-surface-variant tabular-nums">
                      {selectedArticleMap.scientificDesignation}
                    </span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    {selectedArticleMap.name[lang]}
                  </h3>
                  <p className="font-body-md text-body-md text-on-surface-variant line-clamp-3">
                    {selectedArticleMap.summary[lang]}
                  </p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant/15 font-mono text-xs tabular-nums">
                    <div>
                      <span className="text-on-surface-variant block">RA (J2000)</span>
                      <span className="text-primary">{selectedArticleMap.raFormatted}</span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">Dec (J2000)</span>
                      <span className="text-primary">{selectedArticleMap.decFormatted}</span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">
                        {lang === 'sk' ? 'Vzdialenosť' : 'Distance'}
                      </span>
                      <span className="text-on-surface">{selectedArticleMap.distanceLabel[lang]}</span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">
                        {lang === 'sk' ? 'Magnitúda' : 'Magnitude'}
                      </span>
                      <span className="text-on-surface">
                        {selectedArticleMap.apparentMag !== undefined
                          ? `${selectedArticleMap.apparentMag} mag`
                          : '—'}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectArticle(selectedArticleMap.id)}
                  className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md px-5 py-3 rounded-lg transition-colors cursor-pointer"
                >
                  <span>{t.openArticle}</span>
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </button>
              </>
            ) : selectedConstellationMap ? (
              <div className="flex flex-col justify-between h-full gap-4">
                <div className="flex flex-col gap-3">
                  <span className="font-label-sm text-label-sm text-primary uppercase font-mono">
                    IAU · {selectedConstellationMap.iauCode} · {selectedConstellationMap.latinName}
                  </span>
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    {lang === 'sk' ? selectedConstellationMap.skName : selectedConstellationMap.enName}
                  </h3>
                  <div className="grid grid-cols-2 gap-3 bg-surface-container-low rounded-lg p-4 font-mono text-xs tabular-nums">
                    <div>
                      <span className="text-on-surface-variant block">RA / Dec</span>
                      <span className="text-primary">
                        {selectedConstellationMap.raHours.toFixed(1)}h /{' '}
                        {selectedConstellationMap.decDeg > 0
                          ? `+${selectedConstellationMap.decDeg}°`
                          : `${selectedConstellationMap.decDeg}°`}
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">
                        {lang === 'sk' ? 'Rozloha' : 'Area'}
                      </span>
                      <span className="text-on-surface">
                        {selectedConstellationMap.areaSqDeg} {t.areaUnit}
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">{t.brightestLabel}</span>
                      <span className="text-on-surface">
                        {selectedConstellationMap.brightestStar} ({selectedConstellationMap.brightestMag})
                      </span>
                    </div>
                    <div>
                      <span className="text-on-surface-variant block">
                        {lang === 'sk' ? 'Sezóna' : 'Season'}
                      </span>
                      <span className="text-on-surface">
                        {SEASON_LABELS[selectedConstellationMap.season][lang]}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase block mb-1">
                      {t.notableLabel}
                    </span>
                    <p className="font-body-md text-body-md text-on-surface">
                      {selectedConstellationMap.notableObjects.join(' · ')}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onSelectArticle(getConstellationArticleId(selectedConstellationMap))
                    }
                    className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary-container font-title-md text-title-md px-5 py-3 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{t.openLinked}</span>
                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                  </button>
                  {selectedConstellationMap.linkedArticleId &&
                    selectedConstellationMap.linkedArticleId !==
                      getConstellationArticleId(selectedConstellationMap) && (
                      <button
                        type="button"
                        onClick={() => onSelectArticle(selectedConstellationMap.linkedArticleId!)}
                        className="w-full inline-flex items-center justify-center gap-2 bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-md text-label-md px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <span>{t.openArticle}</span>
                        <span className="material-symbols-outlined text-base">open_in_new</span>
                      </button>
                    )}
                  <button
                    type="button"
                    onClick={() => setActiveTab('constellations-88')}
                    className="w-full inline-flex items-center justify-center gap-2 bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-title-md text-title-md px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{t.tabs.constellations}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-center h-full py-12 gap-3 text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl text-primary/70">explore</span>
                <p className="font-body-md text-body-md">{t.inspectorEmpty}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: All 88 IAU Constellations Explorer */}
      {activeTab === 'constellations-88' && (
        <div className="flex flex-col gap-space-md">
          <div className="bg-surface-container rounded-xl p-4 sm:p-5 border border-outline-variant/15 flex flex-col gap-4">
            <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant">
                  search
                </span>
                <input
                  type="text"
                  value={constQuery}
                  onChange={(e) => setConstQuery(e.target.value)}
                  placeholder={t.searchConstPlaceholder}
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 font-body-md text-body-md pl-11 pr-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>

              <div className="flex items-center gap-2 font-label-md text-label-md text-on-surface-variant tabular-nums shrink-0 px-2">
                <span>
                  {t.countLabel}: <strong className="text-primary">{filteredConstellations.length}</strong> / 88
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'Zima', 'Jar', 'Leto', 'Jeseň', 'Cirkumpolárne', 'Južná obloha'] as const).map(
                (season) => (
                  <button
                    key={season}
                    type="button"
                    onClick={() => setSeasonFilter(season)}
                    className={`px-3.5 py-1.5 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      seasonFilter === season
                        ? 'bg-primary text-on-primary'
                        : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {season === 'all' ? t.allSeasons : SEASON_LABELS[season][lang]}
                  </button>
                )
              )}

              <span className="text-outline mx-1">|</span>

              {(
                [
                  { id: 'all', label: t.allHemispheres },
                  { id: 'N', label: t.hemiN },
                  { id: 'EQ', label: t.hemiEQ },
                  { id: 'S', label: t.hemiS },
                ] as const
              ).map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setHemisphereFilter(h.id)}
                  className={`px-3.5 py-1.5 rounded-lg font-label-sm text-label-sm uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    hemisphereFilter === h.id
                      ? 'bg-secondary text-on-secondary'
                      : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {filteredConstellations.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {paginatedConstellations.map((c) => {
                  const isHighlighted = initialConstellationId === c.id;
                  const constellationArticleId = getConstellationArticleId(c);
                  return (
                    <div
                      key={c.id}
                      className={`bg-surface-container rounded-xl p-5 border flex flex-col justify-between gap-3 transition-colors ${
                        isHighlighted
                          ? 'border-primary/70 bg-surface-container-high/70'
                          : 'border-outline-variant/15'
                      }`}
                    >
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2 font-label-sm text-label-sm">
                          <span className="font-mono text-primary uppercase">
                            {c.iauCode} · {c.hemisphere}
                          </span>
                          <span className="text-on-surface-variant">
                            {SEASON_LABELS[c.season][lang]}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-headline-sm text-headline-sm text-on-surface">
                            {lang === 'sk' ? c.skName : c.enName}
                          </h3>
                          <span className="font-body-md text-body-md text-on-surface-variant italic">
                            {c.latinName}
                          </span>
                        </div>

                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant/15 font-mono text-xs tabular-nums">
                          <div>
                            <span className="text-on-surface-variant block">RA</span>
                            <span className="text-on-surface">{c.raHours.toFixed(1)}h</span>
                          </div>
                          <div>
                            <span className="text-on-surface-variant block">Dec</span>
                            <span className="text-on-surface">
                              {c.decDeg > 0 ? `+${c.decDeg}°` : `${c.decDeg}°`}
                            </span>
                          </div>
                          <div>
                            <span className="text-on-surface-variant block">
                              {lang === 'sk' ? 'Plocha' : 'Area'}
                            </span>
                            <span className="text-on-surface">
                              {c.areaSqDeg} {t.areaUnit}
                            </span>
                          </div>
                        </div>

                        <div className="text-xs text-on-surface-variant pt-1">
                          <span className="text-on-surface font-medium">{c.brightestStar}</span>{' '}
                          <span className="font-mono tabular-nums">({c.brightestMag} mag)</span> ·{' '}
                          {c.notableObjects.join(', ')}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectArticle(constellationArticleId)}
                        className="mt-1 inline-flex items-center justify-between w-full px-3.5 py-2 rounded-lg bg-surface-container-high hover:bg-primary hover:text-on-primary text-primary font-label-md text-label-md transition-colors cursor-pointer"
                      >
                        <span>{t.openLinked}</span>
                        <span className="material-symbols-outlined text-base">arrow_forward</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              {totalConstPages > 1 && (
                <nav
                  aria-label={lang === 'sk' ? 'Stránkovanie súhvezdí' : 'Constellations pagination'}
                  className="flex flex-wrap items-center justify-between gap-3 pt-2"
                >
                  <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                    {lang === 'sk' ? 'Strana' : 'Page'}{' '}
                    <strong className="text-on-surface">{safeConstPage}</strong>{' '}
                    {lang === 'sk' ? 'z' : 'of'}{' '}
                    <strong className="text-on-surface">{totalConstPages}</strong>
                  </span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setConstPage((p) => Math.max(1, p - 1))}
                      disabled={safeConstPage <= 1}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:pointer-events-none font-label-sm text-label-sm cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-base">chevron_left</span>
                      <span>{lang === 'sk' ? 'Predošlá' : 'Prev'}</span>
                    </button>
                    {Array.from({ length: totalConstPages }, (_, idx) => idx + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setConstPage(p)}
                        aria-current={p === safeConstPage ? 'page' : undefined}
                        className={`min-w-[34px] px-2.5 py-1.5 rounded-lg font-mono text-xs tabular-nums cursor-pointer ${
                          p === safeConstPage
                            ? 'bg-primary text-on-primary font-bold'
                            : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setConstPage((p) => Math.min(totalConstPages, p + 1))}
                      disabled={safeConstPage >= totalConstPages}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container text-on-surface hover:bg-surface-container-high disabled:opacity-40 disabled:pointer-events-none font-label-sm text-label-sm cursor-pointer"
                    >
                      <span>{lang === 'sk' ? 'Ďalšia' : 'Next'}</span>
                      <span className="material-symbols-outlined text-base">chevron_right</span>
                    </button>
                  </div>
                </nav>
              )}
            </>
          ) : (
            <div className="bg-surface-container rounded-xl p-10 text-center flex flex-col items-center gap-3">
              <p className="font-body-lg text-body-lg text-on-surface-variant">{t.noConstMatch}</p>
              <button
                type="button"
                onClick={() => {
                  setConstQuery('');
                  setSeasonFilter('all');
                  setHemisphereFilter('all');
                }}
                className="px-5 py-2.5 rounded-lg bg-primary text-on-primary font-title-md text-title-md cursor-pointer"
              >
                {t.resetFilter}
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Cosmic Distance Scale */}
      {activeTab === 'distance-scale' && (
        <div className="flex flex-col gap-space-lg">
          {tierGroups.map((group, idx) => {
            const limit = tierLimits[idx] ?? INITIAL_TIER_LIMIT;
            const visibleItems = group.slice(0, limit);
            const hasMore = visibleItems.length < group.length;
            return (
              <div
                key={idx}
                className="bg-surface-container rounded-xl p-6 border border-outline-variant/15 flex flex-col gap-4"
              >
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <h3 className="font-headline-md text-headline-md text-on-surface">
                      {t.tiers[idx].title}
                    </h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {t.tiers[idx].sub}
                    </p>
                  </div>
                  <span className="font-mono text-xs text-on-surface-variant tabular-nums shrink-0">
                    {visibleItems.length} / {group.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {visibleItems.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectArticle(item.id)}
                      className="group text-left bg-surface-container-low hover:bg-surface-container-high rounded-lg p-3.5 border border-outline-variant/10 hover:border-primary/40 transition-colors flex items-center gap-3.5 cursor-pointer"
                    >
                      <div className="w-14 h-14 rounded-md overflow-hidden shrink-0 bg-surface-container-lowest">
                        <SmartImage
                          src={item.image}
                          alt={item.name[lang]}
                          fallbackTitle={item.name[lang]}
                          isNeutralPlaceholder={item.imageAttribution?.status === 'neutral_placeholder'}
                          className={
                            item.image.startsWith('/images/illustrations/')
                              ? 'w-full h-full object-contain bg-[#070b15]'
                              : item.category === 'suhvezdia' && item.image
                                ? 'w-full h-full object-contain bg-surface-container-lowest'
                                : 'w-full h-full object-cover'
                          }
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-title-md text-title-md text-on-surface group-hover:text-primary transition-colors block truncate">
                          {item.name[lang]}
                        </span>
                        <span className="font-mono text-xs text-primary block truncate tabular-nums">
                          {item.distanceLabel[lang]}
                        </span>
                        <span className="font-label-sm text-label-sm text-on-surface-variant block truncate">
                          {item.objectType[lang]}
                          {(item.imageAttribution?.status === 'scientific_visualization' ||
                            item.imageAttribution?.status === 'artistic_representation') && (
                            <>
                              {' · '}
                              {item.imageAttribution.status === 'artistic_representation'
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
                    </button>
                  ))}
                </div>

                {group.length > INITIAL_TIER_LIMIT && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {hasMore && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setTierLimits((prev) =>
                              prev.map((v, i) => (i === idx ? Math.min(group.length, v + 24) : v))
                            )
                          }
                          className="px-4 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest text-primary font-label-md text-label-md transition-colors cursor-pointer"
                        >
                          {lang === 'sk'
                            ? `Zobraziť ďalšie (+${Math.min(24, group.length - visibleItems.length)})`
                            : `Show more (+${Math.min(24, group.length - visibleItems.length)})`}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setTierLimits((prev) =>
                              prev.map((v, i) => (i === idx ? group.length : v))
                            )
                          }
                          className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors cursor-pointer"
                        >
                          {lang === 'sk'
                            ? `Zobraziť všetky (${group.length})`
                            : `Show all (${group.length})`}
                        </button>
                      </>
                    )}
                    {limit > INITIAL_TIER_LIMIT && (
                      <button
                        type="button"
                        onClick={() =>
                          setTierLimits((prev) =>
                            prev.map((v, i) => (i === idx ? INITIAL_TIER_LIMIT : v))
                          )
                        }
                        className="px-4 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors cursor-pointer"
                      >
                        {lang === 'sk' ? 'Zbaliť na 12' : 'Collapse to 12'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
