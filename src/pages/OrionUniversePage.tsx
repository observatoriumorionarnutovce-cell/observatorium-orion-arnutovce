import { useEffect, useMemo, useRef, useState } from 'react';
import { NavigateFn } from '../types/navigation';
import {
  DEFAULT_UNIVERSE_LAYERS,
  UNIVERSE_ATTRIBUTION_SOURCES,
  UNIVERSE_SCALE_TIERS,
  UNIVERSE_TIER_MAP,
  UniverseLayerVisibility,
  UniverseNode3D,
  UniverseScaleTierId,
  buildNodesForTier,
  formatOpenSpaceIsoTime,
  formatUtcForDisplay,
  getEncyclopediaArticleById,
  inferBestTierForArticle,
  searchUniverseCatalog,
} from '../utils/orionUniverseData';
import {
  OrionOpenSpaceController,
  mapObjectToOpenSpaceNode,
} from '../utils/openSpaceClient';
import {
  AssignedLibraryModelEntry,
  CameraNavigationMode,
  OrionUniverseCanvas,
} from '../components/universe/OrionUniverseCanvas';
import { OrionUniverseObjectPanel } from '../components/universe/OrionUniverseObjectPanel';
import { OpenSpaceConnectionDrawer } from '../components/universe/OpenSpaceConnectionDrawer';
import { OrionModelCatalogDrawer } from '../components/universe/OrionModelCatalogDrawer';
import { OrionAdminAuditDrawer } from '../components/universe/OrionAdminAuditDrawer';
import { OrionMeasurementAndCompareModal } from '../components/universe/OrionMeasurementAndCompareModal';
import { OrionModelLibrarySection } from '../components/universe/OrionModelLibrarySection';
import {
  AstronomicalModelSpec,
  ScientificModelLoadProgress,
  getPhase7ModelStats,
  getScientificModelSpec,
} from '../utils/orionUniverseRealModels';
import {
  GRAPHICS_QUALITY_PRESETS,
  GraphicsManualOverrides,
  GraphicsQualitySelection,
  LodLevelOverride,
  QUALITY_TIER_ORDER,
  UniversePerformanceTelemetry,
  resolveEffectiveGraphicsConfig,
} from '../utils/orionUniverseQuality';
import {
  StoredModel3DRecord,
  ensureModelLibrarySeeded,
  getAssignedModelsBufferMap,
} from '../utils/orionModelLibrary';

interface OrionUniversePageProps {
  onNavigate: NavigateFn;
  embeddedInAdmin?: boolean;
  initialScaleTier?: UniverseScaleTierId;
  initialObjectId?: string;
  initialView?: 'atlas' | 'library';
  onSyncRoute?: (opts: {
    universeScale?: UniverseScaleTierId;
    universeObjectId?: string;
    universeView?: 'atlas' | 'library';
  }) => void;
}

type UniverseMode = 'web-atlas' | 'openspace';

const ATLAS_TIME_SPEEDS = [
  { label: 'Pauza', daysPerSec: 0 },
  { label: '1×', daysPerSec: 1 / 86400 },
  { label: '1 hod/s', daysPerSec: 1 / 24 },
  { label: '1 deň/s', daysPerSec: 1 },
  { label: '30 dní/s', daysPerSec: 30 },
];

export function OrionUniversePage({
  onNavigate,
  embeddedInAdmin = false,
  initialScaleTier,
  initialObjectId,
  initialView = 'atlas',
  onSyncRoute,
}: OrionUniversePageProps) {
  const resolvedInitialTier: UniverseScaleTierId = useMemo(() => {
    if (initialScaleTier && UNIVERSE_TIER_MAP[initialScaleTier]) return initialScaleTier;
    if (initialObjectId) {
      const sciSpec = getScientificModelSpec(initialObjectId);
      if (sciSpec) return sciSpec.tierId;
      const art = getEncyclopediaArticleById(initialObjectId);
      if (art) return inferBestTierForArticle(art);
    }
    return 'slnecna-sustava';
  }, [initialScaleTier, initialObjectId]);

  const [viewMode, setViewMode] = useState<'atlas' | 'library'>(initialView);
  const [mode, setMode] = useState<UniverseMode>('web-atlas');
  const [tierId, setTierId] = useState<UniverseScaleTierId>(resolvedInitialTier);
  const [selectedObjectId, setSelectedObjectId] = useState<string>(
    initialObjectId || UNIVERSE_TIER_MAP[resolvedInitialTier].anchorArticleId
  );
  const [layers, setLayers] = useState<UniverseLayerVisibility>(DEFAULT_UNIVERSE_LAYERS);

  const [simTimeMs, setSimTimeMs] = useState<number>(() => Date.now());
  const [timeSpeedDaysPerSec, setTimeSpeedDaysPerSec] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [cameraDistance, setCameraDistance] = useState<number>(0);
  const [cameraRequestNonce, setCameraRequestNonce] = useState<number>(0);
  const [flyTargetPos, setFlyTargetPos] = useState<[number, number, number] | undefined>(undefined);
  const [zoomDeltaSignal, setZoomDeltaSignal] = useState<{ seq: number; factor: number }>({
    seq: 0,
    factor: 1,
  });

  // Search bar state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  // Panels, HUD mode & graphics/attribution modals
  const [leftDrawerOpen, setLeftDrawerOpen] = useState(true);
  const [rightDrawerOpen, setRightDrawerOpen] = useState(true);
  const [hudHidden, setHudHidden] = useState(false);
  const [creditsModalOpen, setCreditsModalOpen] = useState(false);
  const [graphicsModalOpen, setGraphicsModalOpen] = useState(false);
  const [modelCatalogOpen, setModelCatalogOpen] = useState(false);
  const [auditDrawerOpen, setAuditDrawerOpen] = useState(false);
  const [modelLoadStates, setModelLoadStates] = useState<
    Record<string, ScientificModelLoadProgress>
  >({});
  const [heavyModelRequest, setHeavyModelRequest] = useState<{ modelId: string; seq: number }>({
    modelId: '',
    seq: 0,
  });
  const phase7Stats = useMemo(() => getPhase7ModelStats(), []);

  // Phase 7B: Scale mode, LOD override, Distance Measurement & Size Comparison, Model Library
  const [scaleMode, setScaleMode] = useState<'visual' | 'scientific_relative'>('visual');
  const [lodOverride, setLodOverride] = useState<LodLevelOverride>('auto');
  const [measureModal, setMeasureModal] = useState<{
    open: boolean;
    tab: 'distance' | 'size';
  }>({ open: false, tab: 'distance' });
  const [measurementPair, setMeasurementPair] = useState<[string, string] | null>(null);
  const [libraryRecords, setLibraryRecords] = useState<StoredModel3DRecord[]>([]);
  const [assignedLibraryModels, setAssignedLibraryModels] = useState<
    Record<string, AssignedLibraryModelEntry>
  >({});

  // Graphics Quality, 9 Manual Overrides & Camera Navigation
  const [qualitySelection, setQualitySelection] = useState<GraphicsQualitySelection>('auto');
  const [manualOverrides, setManualOverrides] = useState<GraphicsManualOverrides>({});
  const [advancedGraphicsOpen, setAdvancedGraphicsOpen] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraNavigationMode>('orbit');
  const [followSelected, setFollowSelected] = useState<boolean>(false);
  const [perfTelemetry, setPerfTelemetry] = useState<UniversePerformanceTelemetry | null>(null);

  const effectivePreviewConfig = useMemo(
    () =>
      resolveEffectiveGraphicsConfig(
        perfTelemetry?.effectiveQualityId ?? 'stredna',
        manualOverrides,
        Boolean(perfTelemetry?.isSoftwareGl)
      ),
    [perfTelemetry?.effectiveQualityId, perfTelemetry?.isSoftwareGl, manualOverrides]
  );

  useEffect(() => {
    setViewMode(initialView);
  }, [initialView]);

  const refreshModelLibrary = () => {
    void ensureModelLibrarySeeded()
      .then(async (recs) => {
        setLibraryRecords(recs);
        const map = await getAssignedModelsBufferMap();
        setAssignedLibraryModels(map);
      })
      .catch(() => undefined);
  };

  useEffect(() => {
    refreshModelLibrary();
  }, []);

  // OpenSpace Controller (strictly manual connection, never auto-connects)
  const osController = useMemo(() => new OrionOpenSpaceController(), []);
  const [osTick, setOsTick] = useState(0);

  useEffect(() => {
    const unsub = osController.subscribe(() => setOsTick((t) => t + 1));
    return () => {
      unsub();
      osController.disconnect();
    };
  }, [osController]);

  const osStatus = osController.getStatus();
  const osTelemetry = osController.telemetry;
  const osErrorSk = osController.errorSk;
  void osTick;

  // Simulation time progression (updates planetary coordinates cleanly when playing)
  useEffect(() => {
    if (!isPlaying || timeSpeedDaysPerSec === 0) return;
    const id = window.setInterval(() => {
      setSimTimeMs((prev) => prev + timeSpeedDaysPerSec * 86_400_000 * 0.65);
    }, 650);
    return () => window.clearInterval(id);
  }, [isPlaying, timeSpeedDaysPerSec]);

  // Close search dropdown on outside click
  useEffect(() => {
    if (!searchOpen) return;
    const onDown = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, [searchOpen]);

  // Compute active tier nodes (stabilized day bucket unless in Solar System play mode)
  const simQuantizedMs =
    tierId === 'slnecna-sustava' ? simTimeMs : Math.floor(simTimeMs / 86_400_000) * 86_400_000;

  const tierNodes = useMemo(
    () => buildNodesForTier(tierId, simQuantizedMs, selectedObjectId),
    [tierId, simQuantizedMs, selectedObjectId]
  );

  const selectedNode: UniverseNode3D | undefined = useMemo(
    () => tierNodes.find((n) => n.id === selectedObjectId) || tierNodes[0],
    [tierNodes, selectedObjectId]
  );

  const selectedArticle = useMemo(
    () => getEncyclopediaArticleById(selectedNode?.articleId || selectedObjectId),
    [selectedNode?.articleId, selectedObjectId]
  );

  const searchResults = useMemo(() => searchUniverseCatalog(searchQuery, 14), [searchQuery]);
  const activeTier = UNIVERSE_TIER_MAP[tierId];

  const selectTier = (nextTierId: UniverseScaleTierId, objectOverrideId?: string) => {
    const nextAnchor = objectOverrideId || UNIVERSE_TIER_MAP[nextTierId].anchorArticleId;
    setTierId(nextTierId);
    setSelectedObjectId(nextAnchor);
    setFlyTargetPos(undefined);
    setCameraRequestNonce((n) => n + 1);
    onSyncRoute?.({ universeScale: nextTierId, universeObjectId: nextAnchor });
  };

  const focusArticleInAtlas = (articleId: string) => {
    const art = getEncyclopediaArticleById(articleId);
    if (!art) return;
    const bestTier = inferBestTierForArticle(art);
    setTierId(bestTier);
    setSelectedObjectId(art.id);
    setMode('web-atlas');
    setSearchOpen(false);
    setRightDrawerOpen(true);

    const targetNodes = buildNodesForTier(bestTier, simQuantizedMs, art.id);
    const matched = targetNodes.find((n) => n.id === art.id);
    setFlyTargetPos(matched ? matched.position : undefined);
    setCameraRequestNonce((n) => n + 1);
    onSyncRoute?.({ universeScale: bestTier, universeObjectId: art.id });
  };

  const handleSelect3DNode = (node: UniverseNode3D) => {
    setSelectedObjectId(node.id);
    setRightDrawerOpen(true);
    setFlyTargetPos(node.position);
    setCameraRequestNonce((n) => n + 1);
    onSyncRoute?.({ universeScale: tierId, universeObjectId: node.id });
  };

  const focusScientificModel = (spec: AstronomicalModelSpec) => {
    setTierId(spec.tierId);
    setSelectedObjectId(spec.id);
    setMode('web-atlas');
    setModelCatalogOpen(false);
    setSearchOpen(false);
    setRightDrawerOpen(true);

    const targetNodes = buildNodesForTier(spec.tierId, simQuantizedMs, spec.id);
    const matched = targetNodes.find((n) => n.id === spec.id);
    setFlyTargetPos(matched ? matched.position : undefined);
    setCameraRequestNonce((n) => n + 1);
    onSyncRoute?.({ universeScale: spec.tierId, universeObjectId: spec.id });
  };

  const handleReturnToEarth = () => {
    selectTier('zem', 'earth');
    setMode('web-atlas');
  };

  const matchedOpenSpaceNode = useMemo(() => {
    if (osStatus !== 'connected' || !osTelemetry || !selectedArticle) return undefined;
    return mapObjectToOpenSpaceNode(
      selectedArticle.id,
      selectedArticle.name.sk,
      osTelemetry.sceneNodes
    );
  }, [osStatus, osTelemetry, selectedArticle]);

  const handleReturnToSelected = () => {
    if (!selectedNode) return;
    setFlyTargetPos(selectedNode.position);
    setCameraRequestNonce((n) => n + 1);
  };

  const openLibrarySection = (targetObjId?: string) => {
    setViewMode('library');
    onSyncRoute?.({
      universeView: 'library',
      universeObjectId: targetObjId || selectedObjectId,
    });
  };

  const selectedLibraryRecord = useMemo(() => {
    if (!selectedNode) return undefined;
    return libraryRecords.find((r) => r.assignedObjectIds.includes(selectedNode.id));
  }, [libraryRecords, selectedNode]);

  if (viewMode === 'library') {
    return (
      <OrionModelLibrarySection
        initialObjectId={selectedObjectId}
        onBackToAtlas={(focusObjId) => {
          setViewMode('atlas');
          if (focusObjId) {
            if (getEncyclopediaArticleById(focusObjId)) {
              focusArticleInAtlas(focusObjId);
            } else {
              onSyncRoute?.({
                universeView: 'atlas',
                universeScale: tierId,
                universeObjectId: focusObjId,
              });
            }
          } else {
            onSyncRoute?.({
              universeView: 'atlas',
              universeScale: tierId,
              universeObjectId: selectedObjectId,
            });
          }
        }}
        onLibraryChanged={refreshModelLibrary}
      />
    );
  }

  return (
    <section
      aria-label="Orion Universe – 3D vesmírny atlas"
      className="w-full flex flex-col bg-[#060913] text-[#F4F6FC] border-t border-[#18243A]"
    >
      {/* Top Toolbar: Title, Search across 2 000 objects, Mode Switcher, Graphics & HUD Toggle */}
      {!hudHidden && (
        <div className="w-full bg-[#090e1b] border-b border-[#18243A] px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 z-30">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setLeftDrawerOpen((v) => !v)}
            title="Prepínač mierok a vrstiev"
            aria-label="Prepnúť ľavý panel mierok a vrstiev"
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              leftDrawerOpen
                ? 'bg-[#F59E0B]/15 border-[#F59E0B]/60 text-[#F59E0B]'
                : 'bg-[#0D1323] border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC]'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              layers
            </span>
          </button>

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-headline-sm text-base sm:text-lg text-[#F4F6FC] tracking-tight truncate">
                ORION UNIVERSE
              </h1>
              <span className="hidden md:inline text-[10px] font-mono uppercase tracking-wider text-[#49E6DA]">
                3D vesmírny atlas
              </span>
              {embeddedInAdmin && (
                <span className="hidden sm:inline px-2 py-0.5 rounded bg-[#F59E0B]/15 border border-[#F59E0B]/50 text-[10px] font-mono uppercase tracking-wider text-[#FCD34D]">
                  Admin režim
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Unified Search Input across 2 000 Encyclopedia Objects */}
        <div ref={searchBoxRef} className="relative flex-1 min-w-[220px] max-w-md order-3 lg:order-2">
          <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-[#060913] border border-[#18243A] focus-within:border-[#F59E0B]">
            <span className="material-symbols-outlined text-[18px] text-[#8995AA]" aria-hidden="true">
              search
            </span>
            <input
              type="text"
              inputMode="search"
              value={searchQuery}
              onFocus={() => setSearchOpen(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchOpen(true);
              }}
              placeholder="Hľadať v 2 000 objektoch (M31, NGC 7000, Sírius, Mars…)"
              aria-label="Vyhľadať vesmírny objekt v 3D atlase"
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm text-[#F4F6FC] placeholder:text-[#8995AA]/75 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Vymazať hľadanie"
                className="text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] px-1 cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {searchOpen && (
            <div className="absolute left-0 right-0 top-full mt-1.5 rounded-xl bg-[#0D1323] border border-[#18243A] shadow-2xl max-h-80 overflow-y-auto z-50 p-1.5 flex flex-col gap-1">
              <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider text-[#8995AA] flex items-center justify-between">
                <span>
                  {searchQuery.trim()
                    ? `Výsledky (${searchResults.length})`
                    : 'Odporúčané orientačné body naprieč mierkami'}
                </span>
                <span>Kliknutím preletíte</span>
              </div>
              {searchResults.length === 0 ? (
                <div className="px-3 py-4 text-xs text-[#8995AA]">
                  Pre výraz „{searchQuery}“ sa v katalógu nenašiel žiadny objekt.
                </div>
              ) : (
                searchResults.map((hit) => (
                  <button
                    key={hit.article.id}
                    type="button"
                    onClick={() => focusArticleInAtlas(hit.article.id)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-[#131b31] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-[#F4F6FC] truncate">
                        {hit.article.name.sk}
                      </div>
                      <div className="text-[11px] font-mono text-[#8995AA] truncate">
                        {hit.article.scientificDesignation} · {hit.article.distanceLabel.sk}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-[#49E6DA] shrink-0">
                      {hit.recommendedTierLabel}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Mode Switcher & Credits */}
        <div className="flex items-center gap-2 order-2 lg:order-3 shrink-0">
          <div
            role="tablist"
            aria-label="Režim Orion Universe"
            className="inline-flex rounded-lg bg-[#060913] border border-[#18243A] p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'web-atlas'}
              onClick={() => setMode('web-atlas')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                mode === 'web-atlas'
                  ? 'bg-[#F59E0B] text-[#060913]'
                  : 'text-[#8995AA] hover:text-[#F4F6FC]'
              }`}
            >
              Webový atlas
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'openspace'}
              onClick={() => setMode('openspace')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'openspace'
                  ? 'bg-[#49E6DA] text-[#060913]'
                  : 'text-[#8995AA] hover:text-[#F4F6FC]'
              }`}
            >
              <span>Pripojený OpenSpace</span>
              {osStatus === 'connected' && (
                <span className="text-[10px] font-mono font-bold">[Aktívne]</span>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setModelCatalogOpen(true)}
            title="Katalóg skutočných 3D modelov a vedeckých rekonštrukcií"
            aria-label="Otvoriť katalóg 3D modelov (20 objektov)"
            className="h-9 px-2.5 rounded-lg bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/50 text-xs font-mono text-[#6EE7B7] hover:text-[#ECFDF5] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              deployed_code
            </span>
            <span>Modely 3D ({phase7Stats.totalShowcaseObjects})</span>
          </button>

          <button
            type="button"
            onClick={() => openLibrarySection(selectedNode?.id)}
            title="Samostatná Knižnica 3D modelov (glTF/GLB generátor, import a správa)"
            aria-label="Otvoriť samostatnú Knižnicu 3D modelov"
            className="h-9 px-2.5 rounded-lg bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 border border-[#F59E0B]/55 text-xs font-mono text-[#FCD34D] hover:text-[#FEF3C7] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              view_in_ar
            </span>
            <span>Knižnica 3D</span>
          </button>

          <button
            type="button"
            onClick={() => setMeasureModal({ open: true, tab: 'distance' })}
            title="Meranie skutočnej fyzikálnej vzdialenosti a času letu svetla"
            aria-label="Otvoriť nástroj merania vzdialenosti"
            className="h-9 px-2.5 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#CBD5E1] hover:text-[#F4F6FC] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px] text-[#49E6DA]" aria-hidden="true">
              straighten
            </span>
            <span className="hidden xl:inline">Meranie</span>
          </button>

          <button
            type="button"
            onClick={() => setMeasureModal({ open: true, tab: 'size' })}
            title="Porovnanie skutočných veľkostí a hmotností objektov"
            aria-label="Otvoriť porovnanie veľkostí objektov"
            className="h-9 px-2.5 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#CBD5E1] hover:text-[#F4F6FC] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px] text-[#F59E0B]" aria-hidden="true">
              compare
            </span>
            <span className="hidden xl:inline">Porovnať</span>
          </button>

          <button
            type="button"
            onClick={() => setGraphicsModalOpen(true)}
            title="Grafika a výkon 3D simulátora"
            aria-label="Otvoriť nastavenia grafiky a výkonu"
            className="h-9 px-2.5 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#CBD5E1] hover:text-[#F4F6FC] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#49E6DA]" aria-hidden="true">
              tune
            </span>
            <span className="hidden sm:inline">
              {perfTelemetry
                ? `${GRAPHICS_QUALITY_PRESETS[perfTelemetry.effectiveQualityId].labelSk} · ${perfTelemetry.fps} FPS`
                : 'Grafika'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setHudHidden(true)}
            title="Skryť používateľské rozhranie"
            aria-label="Skryť rozhranie pre čistý 3D pohľad"
            className="h-9 px-2.5 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] inline-flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              visibility_off
            </span>
            <span className="hidden xl:inline">Skryť HUD</span>
          </button>

          <button
            type="button"
            onClick={() => setAuditDrawerOpen(true)}
            title="Administrátorský diagnostický panel – automatický astronomický audit"
            aria-label="Otvoriť diagnostický audit astronomickej presnosti"
            className="h-9 px-2.5 rounded-lg bg-[#49E6DA]/12 hover:bg-[#49E6DA]/22 border border-[#49E6DA]/50 text-xs font-mono text-[#49E6DA] hover:text-[#F4F6FC] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              fact_check
            </span>
            <span className="hidden md:inline">Audit dát</span>
          </button>

          <button
            type="button"
            onClick={() => setCreditsModalOpen(true)}
            title="Zdroje dát a OpenSpace MIT licencia"
            aria-label="Zobraziť zdroje vedeckých dát a licencie"
            className="h-9 px-2.5 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              verified_user
            </span>
            <span className="hidden md:inline">Licencie</span>
          </button>

          <button
            type="button"
            onClick={() => setRightDrawerOpen((v) => !v)}
            title="Detail vybraného objektu"
            aria-label="Prepnúť pravý panel informácií o objekte"
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              rightDrawerOpen
                ? 'bg-[#F59E0B]/15 border-[#F59E0B]/60 text-[#F59E0B]'
                : 'bg-[#0D1323] border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC]'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              info
            </span>
          </button>
        </div>
      </div>
      )}

      {/* Main 3-Column Interactive Spatial Viewport */}
      <div
        className={`relative flex-1 flex flex-col lg:flex-row overflow-hidden ${
          embeddedInAdmin ? 'lg:h-[740px] lg:min-h-[600px]' : 'lg:h-[calc(100svh-12.5rem)] lg:min-h-[580px]'
        }`}
      >
        {/* Left Navigation Panel: 10 Cosmological Scales + Layer Toggles */}
        {!hudHidden && leftDrawerOpen && mode === 'web-atlas' && (
          <aside
            aria-label="Vesmírne mierky a vrstvy"
            className="w-full lg:w-72 shrink-0 bg-[#0D1323] border-b lg:border-b-0 lg:border-r border-[#18243A] overflow-y-auto p-3.5 flex flex-col gap-4 max-h-[340px] lg:max-h-none"
          >
            <div className="flex flex-col gap-1.5">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#F59E0B] px-1">
                10 vesmírnych mierok
              </div>
              <div className="flex flex-col gap-1">
                {UNIVERSE_SCALE_TIERS.map((tier) => {
                  const active = tier.id === tierId;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => selectTier(tier.id)}
                      className={`w-full text-left px-3 py-2 rounded-xl border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-[#F59E0B] text-[#060913] border-[#F59E0B] font-semibold'
                          : 'bg-[#090e1b] text-[#F4F6FC] border-[#18243A] hover:border-[#F59E0B]/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs truncate">
                          {tier.order}. {tier.nameSk}
                        </div>
                        <div
                          className={`text-[10px] font-mono truncate ${
                            active ? 'text-[#060913]/80' : 'text-[#8995AA]'
                          }`}
                        >
                          {tier.scaleExtentSk}
                        </div>
                      </div>
                      {tier.visualizationKind === 'schematic_illustration' && (
                        <span
                          title="Schématická vedecká vizualizácia"
                          className={`text-[9px] font-mono uppercase shrink-0 ${
                            active ? 'text-[#060913]' : 'text-[#E6D49A]'
                          }`}
                        >
                          Model
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layer Visibility Controls */}
            <div className="flex flex-col gap-2 pt-3 border-t border-[#18243A]">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#8995AA] px-1">
                Vrstvy 3D priestoru
              </div>
              {(
                [
                  { key: 'orbits', label: 'Obežné dráhy & pásma' },
                  { key: 'labels', label: 'Popisy objektov' },
                  { key: 'grid', label: 'Súradnicová mriežka' },
                  { key: 'deepSkyObjects', label: 'Katalóg encyklopédie' },
                  { key: 'schematicStructures', label: 'Schématické modely štruktúr' },
                ] as { key: keyof UniverseLayerVisibility; label: string }[]
              ).map((item) => (
                <label
                  key={item.key}
                  className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] border border-[#18243A] flex items-center justify-between gap-2 text-xs text-[#CBD5E1] cursor-pointer hover:border-[#49E6DA]/40"
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={layers[item.key]}
                    onChange={(e) =>
                      setLayers((prev) => ({ ...prev, [item.key]: e.target.checked }))
                    }
                    className="accent-[#F59E0B] w-4 h-4 cursor-pointer"
                  />
                </label>
              ))}
            </div>

            {/* Current Tier Scientific Notice */}
            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A] text-[11px] text-[#8995AA] leading-relaxed">
              <div className="font-mono text-[10px] uppercase text-[#49E6DA] mb-1">
                {activeTier.originLabelSk}
              </div>
              {activeTier.visualizationNoticeSk}
            </div>
          </aside>
        )}

        {/* Center Viewport: Web 3D Engine OR OpenSpace Cockpit */}
        <div className="relative flex-1 min-w-0 min-h-[420px] lg:min-h-0 flex flex-col">
          {mode === 'web-atlas' ? (
            <>
              <div className="flex-1 relative min-h-[420px]">
                <OrionUniverseCanvas
                  tierId={tierId}
                  nodes={tierNodes}
                  simTimeMs={simQuantizedMs}
                  selectedNodeId={selectedNode?.id}
                  layers={hudHidden ? { ...layers, labels: false } : layers}
                  qualitySelection={qualitySelection}
                  manualOverrides={manualOverrides}
                  cameraMode={cameraMode}
                  followSelected={followSelected}
                  cameraRequestNonce={cameraRequestNonce}
                  cameraTargetPosition={flyTargetPos}
                  zoomDeltaSignal={zoomDeltaSignal}
                  scaleMode={scaleMode}
                  lodOverride={lodOverride}
                  measurementPair={measurementPair}
                  assignedLibraryModels={assignedLibraryModels}
                  onSelectNode={handleSelect3DNode}
                  onCameraTelemetry={setCameraDistance}
                  onPerformanceTelemetry={setPerfTelemetry}
                  onModelLoadProgress={(prog) =>
                    setModelLoadStates((prev) => ({ ...prev, [prog.modelId]: prog }))
                  }
                  heavyModelRequest={heavyModelRequest}
                />

                {/* Restore HUD button when HUD is hidden */}
                {hudHidden && (
                  <button
                    type="button"
                    onClick={() => setHudHidden(false)}
                    className="absolute top-3 right-3 z-30 px-3 py-1.5 rounded-lg bg-[#090e1b]/90 border border-[#F59E0B]/60 text-xs font-mono text-[#F4F6FC] hover:border-[#F59E0B] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[15px] text-[#F59E0B]" aria-hidden="true">
                      visibility
                    </span>
                    <span>Zobraziť rozhranie</span>
                  </button>
                )}

                {/* Minimal Top-Left Unboxed Telemetry Title Overlay */}
                {!hudHidden && (
                  <div className="pointer-events-none absolute top-3 left-3 z-20 max-w-sm">
                    <div className="px-3 py-2 rounded-lg bg-[#060913]/85 border border-[#18243A]">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#49E6DA]">
                        Mierka {activeTier.order}/10 · {activeTier.scaleExtentSk}
                      </div>
                      <div className="text-sm font-semibold text-[#F4F6FC] mt-0.5">
                        {activeTier.nameSk}
                      </div>
                      <div className="text-[10px] font-mono text-[#8995AA] mt-0.5">
                        {tierId === 'zem' || tierId === 'mesiac'
                          ? 'Vizuálny 3D polomer upravený · reálne dáta v detaile'
                          : 'Komprimovaná navigačná mierka 3D · vedecké AU/ly v detaile'}
                      </div>
                      {cameraMode === 'free-flight' && (
                        <div className="text-[10px] font-mono text-[#E6D49A] mt-0.5">
                          Voľný pohyb: W/A/S/D · Q/E · Shift rýchlo
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Control Bar: Camera Modes, Return to Selected, Return to Earth, Time Simulation */}
              {!hudHidden && (
                <div className="bg-[#090e1b] border-t border-[#18243A] px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2.5 text-xs">
                  {/* Camera Quick Controls */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleReturnToEarth}
                      className="h-8 px-3 rounded-lg bg-[#F59E0B] hover:bg-[#c78f32] text-[#060913] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        public
                      </span>
                      <span>Návrat na Zem</span>
                    </button>

                    {selectedNode && (
                      <>
                        <button
                          type="button"
                          onClick={handleReturnToSelected}
                          className="h-8 px-2.5 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-[#49E6DA] cursor-pointer whitespace-nowrap"
                        >
                          Na vybraný objekt
                        </button>
                        <button
                          type="button"
                          onClick={() => setFollowSelected((v) => !v)}
                          aria-pressed={followSelected}
                          title="Kamera sa bude pohybovať spolu s vybraným telesom"
                          className={`h-8 px-2.5 rounded-lg border cursor-pointer whitespace-nowrap transition-colors ${
                            followSelected
                              ? 'bg-[#49E6DA]/15 border-[#49E6DA] text-[#49E6DA] font-semibold'
                              : 'bg-[#0D1323] hover:bg-[#131b31] border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC]'
                          }`}
                        >
                          Sledovať objekt
                        </button>
                      </>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setFlyTargetPos(undefined);
                        setCameraRequestNonce((n) => n + 1);
                      }}
                      className="h-8 px-2.5 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-[#CBD5E1] cursor-pointer whitespace-nowrap"
                    >
                      Reset pohľadu
                    </button>

                    <div className="inline-flex rounded-lg bg-[#060913] border border-[#18243A] p-0.5">
                      <button
                        type="button"
                        onClick={() => setCameraMode('orbit')}
                        className={`px-2 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                          cameraMode === 'orbit'
                            ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                            : 'text-[#8995AA] hover:text-[#F4F6FC]'
                        }`}
                      >
                        Orbit
                      </button>
                      <button
                        type="button"
                        onClick={() => setCameraMode('free-flight')}
                        className={`px-2 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                          cameraMode === 'free-flight'
                            ? 'bg-[#49E6DA] text-[#060913] font-semibold'
                            : 'text-[#8995AA] hover:text-[#F4F6FC]'
                        }`}
                      >
                        Voľný let
                      </button>
                    </div>

                    <div className="inline-flex rounded-lg border border-[#18243A] overflow-hidden">
                      <button
                        type="button"
                        aria-label="Priblížiť kameru"
                        onClick={() =>
                          setZoomDeltaSignal((prev) => ({ seq: prev.seq + 1, factor: 0.72 }))
                        }
                        className="h-8 w-8 bg-[#0D1323] hover:bg-[#131b31] text-[#F4F6FC] flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        aria-label="Oddialiť kameru"
                        onClick={() =>
                          setZoomDeltaSignal((prev) => ({ seq: prev.seq + 1, factor: 1.38 }))
                        }
                        className="h-8 w-8 bg-[#0D1323] hover:bg-[#131b31] border-l border-[#18243A] text-[#F4F6FC] flex items-center justify-center cursor-pointer"
                      >
                        −
                      </button>
                    </div>

                    <select
                      aria-label="Mierka veľkostí telies v 3D scéne"
                      value={scaleMode}
                      onChange={(e) =>
                        setScaleMode(e.target.value as 'visual' | 'scientific_relative')
                      }
                      className="h-8 px-2 rounded-lg bg-[#0D1323] border border-[#18243A] text-[11px] font-mono text-[#CBD5E1] cursor-pointer"
                    >
                      <option value="visual">Mierka: Vizuálna (čitateľná)</option>
                      <option value="scientific_relative">Mierka: Fyzikálno-relatívna</option>
                    </select>

                    <select
                      aria-label="Úroveň detailu geometrie (LOD)"
                      value={lodOverride}
                      onChange={(e) => setLodOverride(e.target.value as LodLevelOverride)}
                      className="h-8 px-2 rounded-lg bg-[#0D1323] border border-[#18243A] text-[11px] font-mono text-[#CBD5E1] cursor-pointer"
                    >
                      <option value="auto">LOD: Auto</option>
                      <option value="high">LOD: Vysoké</option>
                      <option value="medium">LOD: Stredné</option>
                      <option value="low">LOD: Nízke</option>
                    </select>
                  </div>

                  {/* Simulation Time Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((p) => !p)}
                      className="h-8 px-2.5 rounded-lg bg-[#0D1323] border border-[#18243A] hover:border-[#F59E0B] text-[#F4F6FC] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                      <span>{isPlaying ? 'Pozastaviť' : 'Spustiť'}</span>
                    </button>

                    <div className="hidden sm:inline-flex items-center rounded-lg bg-[#060913] border border-[#18243A] p-0.5">
                      {ATLAS_TIME_SPEEDS.filter((s) => s.daysPerSec > 0).map((sp) => (
                        <button
                          key={sp.label}
                          type="button"
                          onClick={() => {
                            setTimeSpeedDaysPerSec(sp.daysPerSec);
                            setIsPlaying(true);
                          }}
                          className={`px-2 py-1 rounded text-[11px] font-mono cursor-pointer transition-colors ${
                            timeSpeedDaysPerSec === sp.daysPerSec && isPlaying
                              ? 'bg-[#49E6DA] text-[#060913] font-semibold'
                              : 'text-[#8995AA] hover:text-[#F4F6FC]'
                          }`}
                        >
                          {sp.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setSimTimeMs(Date.now())}
                      className="h-8 px-2.5 rounded-lg bg-[#0D1323] border border-[#18243A] hover:border-[#49E6DA] text-[11px] font-mono text-[#49E6DA] cursor-pointer"
                    >
                      Teraz
                    </button>

                    <span className="font-mono text-[11px] text-[#CBD5E1] tabular-nums">
                      {formatUtcForDisplay(simTimeMs)}
                    </span>
                    {isPlaying && timeSpeedDaysPerSec > 1 / 86400 && (
                      <span
                        title="Animácia obežných dráh je zrýchlená oproti reálnemu času"
                        className="hidden md:inline font-mono text-[10px] text-[#E6D49A]"
                      >
                        · Zrýchlený čas
                      </span>
                    )}
                    {cameraDistance > 0 && (
                      <span className="hidden xl:inline font-mono text-[11px] text-[#8995AA] tabular-nums">
                        · r={cameraDistance.toFixed(1)} u
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <OpenSpaceConnectionDrawer
              controller={osController}
              status={osStatus}
              errorSk={osErrorSk}
              telemetry={osTelemetry}
            />
          )}
        </div>

        {/* Right Object Inspector Panel */}
        {!hudHidden && rightDrawerOpen && (
          <aside
            aria-label="Detail vybraného vesmírneho objektu"
            className="w-full lg:w-88 shrink-0 bg-[#0D1323] border-t lg:border-t-0 lg:border-l border-[#18243A] max-h-[460px] lg:max-h-none overflow-hidden"
          >
            <OrionUniverseObjectPanel
              selectedNode={selectedNode}
              article={selectedArticle}
              onNavigate={onNavigate}
              onSelectRelatedArticle={focusArticleInAtlas}
              openSpaceConnected={osStatus === 'connected'}
              openSpaceMatchedNode={matchedOpenSpaceNode}
              onFlyToInOpenSpace={(nodeId) => {
                setMode('openspace');
                void osController.flyToNode(nodeId, 3);
                if (osTelemetry?.capabilities.hasTime) {
                  void osController.setTimeIso(formatOpenSpaceIsoTime(simTimeMs));
                }
              }}
              modelLoadProgress={selectedNode ? modelLoadStates[selectedNode.id] : undefined}
              onRequestLoadHeavyModel={(modelId) =>
                setHeavyModelRequest((prev) => ({ modelId, seq: prev.seq + 1 }))
              }
              assignedLibraryModelInfo={
                selectedLibraryRecord
                  ? {
                      recordId: selectedLibraryRecord.id,
                      name: selectedLibraryRecord.name,
                      status: selectedLibraryRecord.status,
                      triangleCount: selectedLibraryRecord.triangleCount,
                      vertexCount: selectedLibraryRecord.vertexCount,
                    }
                  : undefined
              }
              scaleMode={scaleMode}
              onOpenInModelLibrary={(objId) => openLibrarySection(objId)}
            />
          </aside>
        )}
      </div>

      {/* Phase 7B: Distance Measurement & Size Comparison Interactive Modal */}
      <OrionMeasurementAndCompareModal
        open={measureModal.open}
        initialTab={measureModal.tab}
        nodes={tierNodes}
        selectedNodeId={selectedNode?.id}
        activeMeasurementPair={measurementPair}
        onApplyMeasurementLine={(pair) => setMeasurementPair(pair)}
        onClose={() => setMeasureModal((m) => ({ ...m, open: false }))}
      />

      {/* Phase 7 Scientific 3D Model Catalog Drawer */}
      <OrionModelCatalogDrawer
        open={modelCatalogOpen}
        activeObjectId={selectedNode?.id}
        onClose={() => setModelCatalogOpen(false)}
        onSelectModel={focusScientificModel}
      />

      {/* Phase 6 & 7B Admin Diagnostic & Automated Astronomical Audit Panel */}
      <OrionAdminAuditDrawer
        open={auditDrawerOpen}
        simTimeMs={simQuantizedMs}
        libraryRecords={libraryRecords}
        onClose={() => setAuditDrawerOpen(false)}
        onSelectTier={(nextTier) => selectTier(nextTier)}
        onFocusObjectId={(objId, targetTier) => {
          const sci = getScientificModelSpec(objId);
          if (sci) {
            focusScientificModel(sci);
            return;
          }
          if (getEncyclopediaArticleById(objId)) {
            focusArticleInAtlas(objId);
            return;
          }
          if (targetTier) {
            selectTier(targetTier, objId);
          }
        }}
      />

      {/* Graphics Quality & Live Performance Telemetry Modal */}
      {graphicsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Grafika a výkon 3D simulátora"
          className="fixed inset-0 z-[80] bg-[#060913]/85 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setGraphicsModalOpen(false);
          }}
        >
          <div className="w-full max-w-xl rounded-2xl bg-[#0D1323] border border-[#18243A] shadow-2xl p-5 sm:p-6 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#18243A] pb-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#49E6DA]">
                  Grafika a výkon WebGL 3D
                </div>
                <h2 className="font-headline-sm text-lg text-[#F4F6FC] mt-0.5">
                  Optimalizácia kvality zobrazenia
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setGraphicsModalOpen(false)}
                aria-label="Zavrieť nastavenia grafiky"
                className="px-2.5 py-1 rounded-lg border border-[#18243A] text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] cursor-pointer"
              >
                Zavrieť
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#F59E0B]">
                Režim kvality (Automatika alebo manuálne 5 úrovní)
              </div>
              <button
                type="button"
                onClick={() => setQualitySelection('auto')}
                className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                  qualitySelection === 'auto'
                    ? 'bg-[#49E6DA]/15 border-[#49E6DA] text-[#F4F6FC]'
                    : 'bg-[#090e1b] border-[#18243A] text-[#CBD5E1] hover:border-[#49E6DA]/50'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Automaticky (Adaptívny strážca FPS)</span>
                  <span className="font-mono text-[#49E6DA]">
                    {perfTelemetry
                      ? `Aktívne: ${GRAPHICS_QUALITY_PRESETS[perfTelemetry.effectiveQualityId].labelSk}`
                      : 'Podľa GPU'}
                  </span>
                </div>
                <p className="text-[11px] text-[#8995AA] mt-1">
                  Detekuje GPU zariadenia a pri poklese snímkovej frekvencie dynamicky prispôsobí rozlíšenie textúr, počet častíc a post-processing.
                </p>
              </button>

              <div className="grid grid-cols-1 gap-1.5">
                {QUALITY_TIER_ORDER.map((qId) => {
                  const cfg = GRAPHICS_QUALITY_PRESETS[qId];
                  const active = qualitySelection === qId;
                  return (
                    <button
                      key={qId}
                      type="button"
                      onClick={() => setQualitySelection(qId)}
                      className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F59E0B] border-[#F59E0B] text-[#060913]'
                          : 'bg-[#090e1b] border-[#18243A] text-[#F4F6FC] hover:border-[#F59E0B]/50'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{cfg.labelSk}</span>
                        <span className={`font-mono text-[10px] ${active ? 'text-[#060913]/85' : 'text-[#8995AA]'}`}>
                          {cfg.textureResolution}px · DPR {cfg.pixelRatioCap} · {cfg.sphereSegments} seg
                        </span>
                      </div>
                      <div className={`text-[11px] mt-0.5 ${active ? 'text-[#060913]/80' : 'text-[#8995AA]'}`}>
                        {cfg.shortDescSk}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Granular 9-Parameter Manual Overrides */}
            <div className="rounded-xl bg-[#090e1b] border border-[#18243A] p-3 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setAdvancedGraphicsOpen((v) => !v)}
                  className="text-left text-xs font-mono uppercase tracking-wider text-[#49E6DA] hover:text-[#F59E0B] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {advancedGraphicsOpen ? 'expand_less' : 'expand_more'}
                  </span>
                  <span>Jemné manuálne nastavenia (13 parametrov)</span>
                </button>
                {Object.keys(manualOverrides).length > 0 && (
                  <button
                    type="button"
                    onClick={() => setManualOverrides({})}
                    className="text-[11px] font-mono text-[#F59E0B] hover:underline cursor-pointer"
                  >
                    Obnoviť predvolené
                  </button>
                )}
              </div>

              {advancedGraphicsOpen && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-[#18243A] text-xs">
                  <label className="flex flex-col gap-1">
                    <span className="text-[#CBD5E1] font-mono text-[11px]">
                      1. Rozlíšenie textúr ({effectivePreviewConfig.textureResolution} px)
                    </span>
                    <select
                      value={effectivePreviewConfig.textureResolution}
                      onChange={(e) =>
                        setManualOverrides((prev) => ({
                          ...prev,
                          textureResolution: Number(e.target.value) as 128 | 256 | 512 | 1024,
                        }))
                      }
                      className="h-8 px-2 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC] font-mono"
                    >
                      <option value={128}>128 px (Úsporné)</option>
                      <option value={256}>256 px (Stredné)</option>
                      <option value={512}>512 px (Vysoké)</option>
                      <option value={1024}>1024 px (Ultra)</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[#CBD5E1] font-mono text-[11px]">
                      2. Detail geometrie ({Math.round((manualOverrides.geometryDetailScale ?? 1) * 100)} %)
                    </span>
                    <input
                      type="range"
                      min={0.5}
                      max={1.35}
                      step={0.15}
                      value={manualOverrides.geometryDetailScale ?? 1}
                      onChange={(e) =>
                        setManualOverrides((prev) => ({
                          ...prev,
                          geometryDetailScale: Number(e.target.value),
                        }))
                      }
                      className="accent-[#F59E0B] cursor-pointer"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[#CBD5E1] font-mono text-[11px]">
                      8. Rozlíšenie renderovania (DPR {effectivePreviewConfig.pixelRatioCap.toFixed(2)})
                    </span>
                    <input
                      type="range"
                      min={0.75}
                      max={2.0}
                      step={0.25}
                      value={manualOverrides.pixelRatioCap ?? effectivePreviewConfig.pixelRatioCap}
                      onChange={(e) =>
                        setManualOverrides((prev) => ({
                          ...prev,
                          pixelRatioCap: Number(e.target.value),
                        }))
                      }
                      className="accent-[#49E6DA] cursor-pointer"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[#CBD5E1] font-mono text-[11px]">
                      9. Hustota častíc ({Math.round((manualOverrides.particleBudgetScale ?? 1) * 100)} %)
                    </span>
                    <input
                      type="range"
                      min={0.25}
                      max={1.5}
                      step={0.25}
                      value={manualOverrides.particleBudgetScale ?? 1}
                      onChange={(e) =>
                        setManualOverrides((prev) => ({
                          ...prev,
                          particleBudgetScale: Number(e.target.value),
                        }))
                      }
                      className="accent-[#F59E0B] cursor-pointer"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className="text-[#CBD5E1] font-mono text-[11px]">
                      10. Rozlíšenie tieňov ({effectivePreviewConfig.shadowMapSize} px)
                    </span>
                    <select
                      value={effectivePreviewConfig.shadowMapSize}
                      onChange={(e) =>
                        setManualOverrides((prev) => ({
                          ...prev,
                          shadowMapSize: Number(e.target.value) as 512 | 1024 | 2048,
                        }))
                      }
                      className="h-8 px-2 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC] font-mono"
                    >
                      <option value={512}>512 px (Úsporné)</option>
                      <option value={1024}>1024 px (Vyvážené)</option>
                      <option value={2048}>2048 px (Ultra ostré)</option>
                    </select>
                  </label>

                  {(
                    [
                      { key: 'enableShadows', label: '3. Tiene prstencov a zatmenia' },
                      { key: 'enableAtmosphericShaders', label: '4. Atmosféra & scattering' },
                      { key: 'enableVolumetrics', label: '5. Volumetrické efekty & koróna' },
                      { key: 'enableBloom', label: '6. Post-processing Bloom' },
                      { key: 'enableAntialias', label: '7. Vyhladzovanie hrán (AA)' },
                      { key: 'enableChromaticAberration', label: '11. Chromatická aberácia' },
                      { key: 'enableLensFlare', label: '12. Optický lens flare' },
                      { key: 'enableFxaa', label: '13. Post-process FXAA' },
                    ] as {
                      key:
                        | 'enableShadows'
                        | 'enableAtmosphericShaders'
                        | 'enableVolumetrics'
                        | 'enableBloom'
                        | 'enableAntialias'
                        | 'enableChromaticAberration'
                        | 'enableLensFlare'
                        | 'enableFxaa';
                      label: string;
                    }[]
                  ).map((toggle) => (
                    <label
                      key={toggle.key}
                      className="px-2.5 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="text-[#CBD5E1] text-[11px]">{toggle.label}</span>
                      <input
                        type="checkbox"
                        checked={Boolean(effectivePreviewConfig[toggle.key])}
                        onChange={(e) =>
                          setManualOverrides((prev) => ({
                            ...prev,
                            [toggle.key]: e.target.checked,
                          }))
                        }
                        className="accent-[#F59E0B] w-4 h-4 cursor-pointer"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>

            {perfTelemetry && (
              <div className="p-3.5 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#49E6DA]">
                    Živá telemetria grafického enginu
                  </div>
                  <div className="text-[10px] font-mono text-[#8995AA]">
                    {perfTelemetry.ktx2Supported ? 'KTX2 GPU komprimácia ✓' : 'Procedurálny WebGL režim'}
                    {perfTelemetry.originRebased ? ' · Origin Rebasing ✓' : ''}
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                  <div>
                    <div className="text-[#8995AA] text-[10px]">Snímková frekv.</div>
                    <div className="text-[#F4F6FC] font-semibold tabular-nums">
                      {perfTelemetry.fps} FPS ({perfTelemetry.frameTimeMs} ms)
                    </div>
                  </div>
                  <div>
                    <div className="text-[#8995AA] text-[10px]">Draw calls</div>
                    <div className="text-[#F4F6FC] tabular-nums">{perfTelemetry.drawCalls}</div>
                  </div>
                  <div>
                    <div className="text-[#8995AA] text-[10px]">Trojuholníky</div>
                    <div className="text-[#F4F6FC] tabular-nums">
                      {perfTelemetry.triangles.toLocaleString('sk-SK')}
                    </div>
                  </div>
                  <div>
                    <div className="text-[#8995AA] text-[10px]">Geometrie / Textúry</div>
                    <div className="text-[#F4F6FC] tabular-nums">
                      {perfTelemetry.activeGeometries} / {perfTelemetry.activeTextures}
                    </div>
                  </div>
                </div>
                {perfTelemetry.adaptiveNoticeSk && (
                  <div className="text-[11px] text-[#E6D49A] pt-1 border-t border-[#18243A]">
                    {perfTelemetry.adaptiveNoticeSk}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Data Sources & License Modal */}
      {creditsModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zdroje vedeckých dát a licencie Orion Universe"
          className="fixed inset-0 z-[80] bg-[#060913]/85 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setCreditsModalOpen(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl bg-[#0D1323] border border-[#18243A] shadow-2xl p-5 sm:p-6 flex flex-col gap-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#18243A] pb-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#F59E0B]">
                  Transparentnosť dát a licencií
                </div>
                <h2 className="font-headline-sm text-lg text-[#F4F6FC] mt-0.5">
                  Vedecké zdroje & OpenSpace MIT licencia
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCreditsModalOpen(false)}
                aria-label="Zavrieť okno zdrojov"
                className="px-2.5 py-1 rounded-lg border border-[#18243A] text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] cursor-pointer"
              >
                Zavrieť
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              {UNIVERSE_ATTRIBUTION_SOURCES.map((src) => (
                <div
                  key={src.id}
                  className="p-3.5 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#F4F6FC]">{src.name}</span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-[#49E6DA] hover:underline shrink-0"
                    >
                      Oficiálny zdroj ↗
                    </a>
                  </div>
                  <p className="text-xs text-[#CBD5E1]">{src.roleSk}</p>
                  <div className="text-[11px] font-mono text-[#8995AA]">{src.licenseOrTerms}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
