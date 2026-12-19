import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { ENCYCLOPEDIA_ARTICLES } from '../../data/encyclopediaDatabase';
import {
  MODEL_LIBRARY_CATEGORIES,
  ModelGeneratorParams,
  ModelLibraryCategory,
  ModelQualityClassification,
  exportGroupToGltfJson,
  buildCategoryGroupForExport,
} from '../../utils/orionModelGenerator';
import {
  LibraryModelStatus,
  StoredModel3DRecord,
  assignModelToObjectId,
  createOrRegenerateGeneratedModel,
  deleteLibraryModel,
  duplicateLibraryModel,
  ensureModelLibrarySeeded,
  getLibraryBinary,
  importGlbFileIntoLibrary,
} from '../../utils/orionModelLibrary';
import {
  OrionModelPreviewViewport,
  PreviewViewportStats,
} from './OrionModelPreviewViewport';

interface OrionModelLibrarySectionProps {
  initialObjectId?: string;
  onBackToAtlas: (focusObjectId?: string) => void;
  onLibraryChanged?: () => void;
}

const DEFAULT_GENERATOR_PARAMS: ModelGeneratorParams = {
  name: 'Nový astronomický 3D model',
  category: 'Planéty',
  subtype: 'kamenná planéta',
  primaryColor: '#38bdf8',
  secondaryColor: '#1e3a8a',
  accentColor: '#34d399',
  detailLevel: 'medium',
  scaleFactor: 1.0,
  roughness: 0.6,
  metalness: 0.1,
  emissiveStrength: 0.25,
  oblateness: 0.02,
  axialTiltDeg: 23.4,
  hasRings: false,
  ringColor: '#cbd5e1',
  seed: 42,
};

function statusBadgeStyle(status: LibraryModelStatus): string {
  switch (status) {
    case 'Pripravený':
    case 'Načítaný':
      return 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]';
    case 'Chybný':
      return 'bg-[#EF4444]/15 border-[#EF4444]/50 text-[#FCA5A5]';
    case 'Chýbajúce textúry':
    case 'Vyžaduje aktualizáciu':
      return 'bg-[#F59E0B]/15 border-[#F59E0B]/50 text-[#FCD34D]';
    case 'Načítava sa':
      return 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#7DD3FC]';
    case 'Nepriradený':
    default:
      return 'bg-[#1E293B] border-[#334155] text-[#CBD5E1]';
  }
}

function qualityBadgeLabel(tier: ModelQualityClassification): { code: string; label: string; cls: string } {
  if (tier === 'A') {
    return {
      code: 'A',
      label: 'Skutočný 3D model',
      cls: 'bg-[#10B981]/15 border-[#10B981]/50 text-[#6EE7B7]',
    };
  }
  if (tier === 'C') {
    return {
      code: 'C',
      label: '2D foto referencia',
      cls: 'bg-[#38BDF8]/15 border-[#38BDF8]/50 text-[#7DD3FC]',
    };
  }
  return {
    code: 'B',
    label: 'Vedecká 3D rekonštrukcia',
    cls: 'bg-[#F59E0B]/15 border-[#F59E0B]/50 text-[#FCD34D]',
  };
}

function bytesToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function triggerDataUriDownload(filename: string, dataUri: string) {
  const a = document.createElement('a');
  a.href = dataUri;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export function OrionModelLibrarySection({
  initialObjectId,
  onBackToAtlas,
  onLibraryChanged,
}: OrionModelLibrarySectionProps) {
  const [records, setRecords] = useState<StoredModel3DRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string>('');
  const [activeBuffer, setActiveBuffer] = useState<ArrayBuffer | null>(null);
  const [viewportStats, setViewportStats] = useState<PreviewViewportStats | null>(null);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<ModelLibraryCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<LibraryModelStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Preview viewport controls
  const [wireframe, setWireframe] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [warmLight, setWarmLight] = useState(false);
  const [previewQuality, setPreviewQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [cameraResetNonce, setCameraResetNonce] = useState(0);

  // Studio Modal (Create / Edit / Regenerate)
  const [studioOpen, setStudioOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<StoredModel3DRecord | undefined>(undefined);
  const [studioName, setStudioName] = useState('');
  const [studioCategory, setStudioCategory] = useState<ModelLibraryCategory>('Planéty');
  const [studioDescription, setStudioDescription] = useState('');
  const [studioSource, setStudioSource] = useState('Observatórium Orion – vedecká 3D geometria');
  const [studioQualityTier, setStudioQualityTier] = useState<ModelQualityClassification>('B');
  const [studioAssignId, setStudioAssignId] = useState(initialObjectId || '');
  const [studioVersionNote, setStudioVersionNote] = useState('');
  const [studioParams, setStudioParams] = useState<ModelGeneratorParams>(DEFAULT_GENERATOR_PARAMS);
  const [studioBusy, setStudioBusy] = useState(false);

  // Object Assignment Picker inside inspector
  const [assignSearch, setAssignSearch] = useState('');
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadRecords = async (preferredId?: string) => {
    setLoading(true);
    try {
      const list = await ensureModelLibrarySeeded();
      setRecords(list);
      const targetId =
        preferredId ||
        (initialObjectId
          ? list.find((r) => r.assignedObjectIds.includes(initialObjectId))?.id
          : undefined) ||
        list[0]?.id ||
        '';
      if (targetId) setSelectedId(targetId);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRecords();
  }, []);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) || records[0],
    [records, selectedId]
  );

  useEffect(() => {
    if (!selectedRecord) {
      setActiveBuffer(null);
      return;
    }
    let cancelled = false;
    void getLibraryBinary(selectedRecord.id).then((buf) => {
      if (!cancelled) setActiveBuffer(buf);
    });
    return () => {
      cancelled = true;
    };
  }, [selectedRecord?.id, selectedRecord?.version]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of MODEL_LIBRARY_CATEGORIES) counts[cat] = 0;
    for (const rec of records) {
      counts[rec.category] = (counts[rec.category] || 0) + 1;
    }
    return counts;
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (categoryFilter !== 'all' && rec.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && rec.status !== statusFilter) return false;
      if (!q) return true;
      return (
        rec.name.toLowerCase().includes(q) ||
        rec.category.toLowerCase().includes(q) ||
        rec.astronomicalSource.toLowerCase().includes(q) ||
        rec.assignedObjectIds.some((id) => id.toLowerCase().includes(q)) ||
        rec.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [records, categoryFilter, statusFilter, searchQuery]);

  const matchingCatalogObjects = useMemo(() => {
    const q = assignSearch.trim().toLowerCase();
    if (!q) return ENCYCLOPEDIA_ARTICLES.slice(0, 12);
    return ENCYCLOPEDIA_ARTICLES.filter(
      (a) =>
        a.id.toLowerCase().includes(q) ||
        a.name.sk.toLowerCase().includes(q) ||
        a.scientificDesignation.toLowerCase().includes(q)
    ).slice(0, 15);
  }, [assignSearch]);

  const openCreateStudio = (presetObjectId?: string) => {
    const linkedArt = presetObjectId
      ? ENCYCLOPEDIA_ARTICLES.find((a) => a.id === presetObjectId)
      : undefined;
    setEditingRecord(undefined);
    setStudioName(linkedArt ? `${linkedArt.name.sk} (3D model)` : 'Nový astronomický model');
    setStudioCategory('Planéty');
    setStudioDescription(
      linkedArt
        ? `Vlastný vedecký 3D model pre objekt ${linkedArt.name.sk} (${linkedArt.scientificDesignation}).`
        : 'Vlastný viackomponentový 3D model pre Orion Universe.'
    );
    setStudioSource('Observatórium Orion Štúdio / NASA-ESA katalógové parametre');
    setStudioQualityTier('B');
    setStudioAssignId(presetObjectId || '');
    setStudioVersionNote('Prvé vygenerovanie modelu');
    setStudioParams({
      ...DEFAULT_GENERATOR_PARAMS,
      name: linkedArt ? linkedArt.name.sk : 'Nový model',
      seed: Math.floor(Math.random() * 9000) + 100,
    });
    setStudioOpen(true);
  };

  const openEditStudio = (rec: StoredModel3DRecord) => {
    setEditingRecord(rec);
    setStudioName(rec.name);
    setStudioCategory(rec.category);
    setStudioDescription(rec.description);
    setStudioSource(rec.astronomicalSource);
    setStudioQualityTier(rec.qualityTier);
    setStudioAssignId(rec.assignedObjectIds[0] || '');
    setStudioVersionNote(`Úprava parametrov v${rec.version + 1}`);
    setStudioParams(
      rec.generatorParams || {
        ...DEFAULT_GENERATOR_PARAMS,
        name: rec.name,
        category: rec.category,
      }
    );
    setStudioOpen(true);
  };

  const handleSaveGenerated = async () => {
    setStudioBusy(true);
    try {
      const targetIds = studioAssignId ? [studioAssignId] : [];
      const { record } = await createOrRegenerateGeneratedModel({
        existingRecord: editingRecord,
        name: studioName,
        category: studioCategory,
        description: studioDescription,
        astronomicalSource: studioSource,
        qualityTier: studioQualityTier,
        assignedObjectIds: targetIds,
        params: {
          ...studioParams,
          name: studioName,
          category: studioCategory,
        },
        versionNote: studioVersionNote,
      });

      if (studioAssignId) {
        await assignModelToObjectId(record.id, studioAssignId, true);
      }

      setStudioOpen(false);
      setActionMessage(`Model „${record.name}“ uložený (v${record.version}, ${record.triangleCount} trojuholníkov).`);
      await loadRecords(record.id);
      onLibraryChanged?.();
    } finally {
      setStudioBusy(false);
    }
  };

  const handleAssignToggle = async (modelId: string, objectId: string, assign: boolean) => {
    const nextList = await assignModelToObjectId(modelId, objectId, assign);
    setRecords(nextList);
    setActionMessage(
      assign
        ? `Model bol priradený objektu „${objectId}“ a aktivovaný v 3D atlase.`
        : `Priradenie k objektu „${objectId}“ bolo odstránené.`
    );
    onLibraryChanged?.();
  };

  const handleDuplicate = async (rec: StoredModel3DRecord) => {
    const copy = await duplicateLibraryModel(rec.id);
    if (copy) {
      await loadRecords(copy.id);
      setActionMessage(`Vytvorená kópia „${copy.name}“.`);
      onLibraryChanged?.();
    }
  };

  const handleDelete = async (id: string) => {
    await deleteLibraryModel(id);
    setConfirmDeleteId(null);
    setActionMessage('Model bol odstránený z knižnice.');
    await loadRecords();
    onLibraryChanged?.();
  };

  const handleImportGlb = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const res = await importGlbFileIntoLibrary({
      fileName: file.name,
      buffer,
      category: categoryFilter === 'all' ? 'Ostatné astronomické objekty' : categoryFilter,
      assignedObjectIds: initialObjectId ? [initialObjectId] : [],
    });
    if (!res.ok || !res.record) {
      setActionMessage(`Chyba importu: ${res.error}`);
      return;
    }
    setActionMessage(`Importovaný GLB model „${res.record.name}“ (${res.record.triangleCount} trojuholníkov).`);
    await loadRecords(res.record.id);
    onLibraryChanged?.();
  };

  const handleExportGlb = async (rec: StoredModel3DRecord) => {
    const bin = await getLibraryBinary(rec.id);
    if (!bin) return;
    const safeName = rec.name.replace(/[^a-z0-9_-]+/gi, '_').toLowerCase();
    triggerDataUriDownload(`${safeName}.glb`, `data:model/gltf-binary;base64,${bytesToBase64(bin)}`);
  };

  const handleExportGltf = async (rec: StoredModel3DRecord) => {
    const params = rec.generatorParams || {
      ...DEFAULT_GENERATOR_PARAMS,
      name: rec.name,
      category: rec.category,
    };
    const { group, disposables } = buildCategoryGroupForExport(params);
    try {
      const json = await exportGroupToGltfJson(group);
      const safeName = rec.name.replace(/[^a-z0-9_-]+/gi, '_').toLowerCase();
      triggerDataUriDownload(
        `${safeName}.gltf`,
        `data:model/gltf+json;charset=utf-8,${encodeURIComponent(JSON.stringify(json, null, 2))}`
      );
    } finally {
      disposables.forEach((d) => d.dispose());
    }
  };

  const handleExportMetadataJson = (rec: StoredModel3DRecord) => {
    const safeName = rec.name.replace(/[^a-z0-9_-]+/gi, '_').toLowerCase();
    triggerDataUriDownload(
      `${safeName}-metadata.json`,
      `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(rec, null, 2))}`
    );
  };

  return (
    <section
      aria-label="Knižnica 3D modelov – samostatná sekcia"
      className="w-full min-h-[calc(100svh-8rem)] bg-[#060913] text-[#F4F6FC] border-t border-[#18243A] flex flex-col"
    >
      {/* Top Toolbar */}
      <div className="bg-[#090e1b] border-b border-[#18243A] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onBackToAtlas(selectedRecord?.assignedObjectIds[0])}
            className="h-9 px-3 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#49E6DA] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Návrat do 3D atlasu</span>
          </button>

          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#F59E0B]">
              Fáza 7 · Samostatná knižnica a generátor glTF 2.0
            </div>
            <h1 className="font-headline-sm text-base sm:text-lg text-[#F4F6FC]">
              Knižnica 3D modelov ({records.length})
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Hľadať model, tag alebo objekt…"
            aria-label="Vyhľadať model v Knižnici 3D modelov"
            className="h-9 px-3 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] placeholder:text-[#8995AA] focus:outline-none focus:border-[#F59E0B] w-52 sm:w-64"
          />

          <input
            ref={fileInputRef}
            type="file"
            accept=".glb"
            className="hidden"
            onChange={handleImportGlb}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="h-9 px-3 rounded-lg bg-[#0D1323] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#CBD5E1] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[16px] text-[#49E6DA]" aria-hidden="true">
              upload_file
            </span>
            <span>Importovať .GLB</span>
          </button>

          <button
            type="button"
            onClick={() => openCreateStudio(initialObjectId)}
            className="h-9 px-3.5 rounded-lg bg-[#F59E0B] hover:bg-[#d98a07] text-[#060913] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
              add_box
            </span>
            <span>Vytvoriť / Generovať 3D model</span>
          </button>
        </div>
      </div>

      {actionMessage && (
        <div className="bg-[#0D1323] border-b border-[#49E6DA]/40 px-4 sm:px-6 py-2 flex items-center justify-between text-xs font-mono text-[#6EE7B7]">
          <span>{actionMessage}</span>
          <button
            type="button"
            onClick={() => setActionMessage(null)}
            className="text-[#8995AA] hover:text-[#F4F6FC] cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* 13 Astronomical Categories + Status Filter Strip */}
      <div className="bg-[#090e1b]/60 border-b border-[#18243A] px-4 sm:px-6 py-2.5 flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryFilter('all')}
            className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono cursor-pointer transition-colors ${
              categoryFilter === 'all'
                ? 'bg-[#F59E0B] border-[#F59E0B] text-[#060913] font-semibold'
                : 'bg-[#0D1323] border-[#18243A] text-[#CBD5E1] hover:border-[#F59E0B]/50'
            }`}
          >
            Všetky ({records.length})
          </button>
          {MODEL_LIBRARY_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#49E6DA] border-[#49E6DA] text-[#060913] font-semibold'
                    : 'bg-[#0D1323] border-[#18243A] text-[#94A3B8] hover:text-[#F4F6FC] hover:border-[#49E6DA]/40'
                }`}
              >
                {cat} ({categoryCounts[cat] || 0})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="text-[#8995AA]">Stav:</span>
          {(['all', 'Pripravený', 'Nepriradený', 'Chybný', 'Chýbajúce textúry'] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2 py-0.5 rounded border cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#1e293b] border-[#F59E0B] text-[#F4F6FC]'
                    : 'bg-[#060913] border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC]'
                }`}
              >
                {st === 'all' ? 'Všetky stavy' : st}
              </button>
            )
          )}
        </div>
      </div>

      {/* Main Content: Gallery List + Independent 3D Viewport & Inspector */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[540px]">
        {/* Left Model Catalog */}
        <div className="lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-[#18243A] p-4 overflow-y-auto max-h-[420px] lg:max-h-[calc(100svh-16rem)] flex flex-col gap-2.5">
          {loading ? (
            <div className="p-6 text-center text-xs font-mono text-[#8995AA]">
              Generujem a načítavam binárne 3D modely glTF 2.0…
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="p-6 rounded-xl bg-[#0D1323] border border-[#18243A] text-center flex flex-col items-center gap-2">
              <div className="text-xs text-[#CBD5E1]">
                Pre zvolené filtre sa nenašiel žiadny model.
              </div>
              <button
                type="button"
                onClick={() => openCreateStudio()}
                className="px-3 py-1.5 rounded-lg bg-[#F59E0B] text-[#060913] text-xs font-semibold cursor-pointer"
              >
                Vytvoriť model pre túto kategóriu
              </button>
            </div>
          ) : (
            filteredRecords.map((rec) => {
              const isSelected = rec.id === selectedRecord?.id;
              const qMeta = qualityBadgeLabel(rec.qualityTier);
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => setSelectedId(rec.id)}
                  className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                    isSelected
                      ? 'bg-[#131b31] border-[#F59E0B]'
                      : 'bg-[#0D1323] border-[#18243A] hover:border-[#49E6DA]/50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[#F4F6FC] truncate">
                        {rec.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#49E6DA]">
                        {rec.category} · v{rec.version} · {rec.format.toUpperCase()}
                      </div>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[10px] font-mono shrink-0 ${statusBadgeStyle(
                        rec.status
                      )}`}
                    >
                      {rec.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#8995AA]">
                    <span className={`px-1.5 py-0.5 rounded border ${qMeta.cls}`}>
                      {qMeta.code}: {qMeta.label}
                    </span>
                    <span className="tabular-nums">
                      {rec.triangleCount.toLocaleString('sk-SK')} tri ·{' '}
                      {(rec.byteLength / 1024).toFixed(1)} KB
                    </span>
                  </div>

                  {rec.assignedObjectIds.length > 0 && (
                    <div className="text-[10px] font-mono text-[#CBD5E1] truncate">
                      Priradené: {rec.assignedObjectIds.join(', ')}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Right Independent 3D Viewport + Inspector */}
        <div className="lg:col-span-7 xl:col-span-8 p-4 sm:p-5 flex flex-col gap-4 overflow-y-auto">
          {selectedRecord ? (
            <>
              {/* Independent 3D Viewport */}
              <div className="rounded-2xl border border-[#18243A] overflow-hidden bg-[#050811] flex flex-col">
                <div className="h-[320px] sm:h-[380px] relative">
                  <OrionModelPreviewViewport
                    glbBuffer={activeBuffer}
                    modelKey={`${selectedRecord.id}-v${selectedRecord.version}`}
                    quality={previewQuality}
                    autoRotate={autoRotate}
                    wireframe={wireframe}
                    showGrid={showGrid}
                    warmLight={warmLight}
                    resetNonce={cameraResetNonce}
                    onStats={setViewportStats}
                  />

                  <div className="pointer-events-none absolute top-3 left-3 px-2.5 py-1.5 rounded-lg bg-[#060913]/85 border border-[#18243A] text-[10px] font-mono text-[#CBD5E1]">
                    {selectedRecord.name} · v{selectedRecord.version} · GLB{' '}
                    {(selectedRecord.byteLength / 1024).toFixed(1)} KB
                  </div>
                </div>

                {/* Viewport Toolbar */}
                <div className="px-3 py-2 bg-[#090e1b] border-t border-[#18243A] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAutoRotate((v) => !v)}
                      className={`px-2 py-1 rounded border cursor-pointer ${
                        autoRotate
                          ? 'bg-[#49E6DA]/15 border-[#49E6DA] text-[#49E6DA]'
                          : 'bg-[#0D1323] border-[#18243A] text-[#8995AA]'
                      }`}
                    >
                      Auto-rotácia
                    </button>
                    <button
                      type="button"
                      onClick={() => setWireframe((v) => !v)}
                      className={`px-2 py-1 rounded border cursor-pointer ${
                        wireframe
                          ? 'bg-[#F59E0B]/15 border-[#F59E0B] text-[#F59E0B]'
                          : 'bg-[#0D1323] border-[#18243A] text-[#8995AA]'
                      }`}
                    >
                      Drôtový režim
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGrid((v) => !v)}
                      className={`px-2 py-1 rounded border cursor-pointer ${
                        showGrid
                          ? 'bg-[#49E6DA]/15 border-[#49E6DA] text-[#49E6DA]'
                          : 'bg-[#0D1323] border-[#18243A] text-[#8995AA]'
                      }`}
                    >
                      Mriežka & osi
                    </button>
                    <button
                      type="button"
                      onClick={() => setWarmLight((v) => !v)}
                      className={`px-2 py-1 rounded border cursor-pointer ${
                        warmLight
                          ? 'bg-[#F59E0B]/15 border-[#F59E0B] text-[#F59E0B]'
                          : 'bg-[#0D1323] border-[#18243A] text-[#8995AA]'
                      }`}
                    >
                      {warmLight ? 'Teplé svetlo' : 'neutrálne svetlo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setCameraResetNonce((n) => n + 1)}
                      className="px-2 py-1 rounded border bg-[#0D1323] border-[#18243A] text-[#CBD5E1] hover:text-[#F4F6FC] cursor-pointer"
                    >
                      Reset kamery
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[#8995AA]">Kvalita náhľadu:</span>
                    {(['low', 'medium', 'high'] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => setPreviewQuality(q)}
                        className={`px-2 py-0.5 rounded border cursor-pointer ${
                          previewQuality === q
                            ? 'bg-[#F59E0B] border-[#F59E0B] text-[#060913] font-semibold'
                            : 'bg-[#0D1323] border-[#18243A] text-[#8995AA]'
                        }`}
                      >
                        {q === 'low' ? 'Nízka' : q === 'medium' ? 'Stredná' : 'Vysoká'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Technical Diagnostics & Actions Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0D1323] border border-[#18243A] flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-[#F4F6FC]">
                        {selectedRecord.name}
                      </h2>
                      <div className="text-xs text-[#94A3B8] mt-1 leading-relaxed">
                        {selectedRecord.description}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono bg-[#060913] p-2.5 rounded-lg border border-[#18243A]">
                    <div>
                      <div className="text-[#8995AA] text-[10px]">Trojuholníky</div>
                      <div className="text-[#F4F6FC] tabular-nums">
                        {(viewportStats?.triangles ?? selectedRecord.triangleCount).toLocaleString('sk-SK')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#8995AA] text-[10px]">Vrcholy</div>
                      <div className="text-[#F4F6FC] tabular-nums">
                        {(viewportStats?.vertices ?? selectedRecord.vertexCount).toLocaleString('sk-SK')}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#8995AA] text-[10px]">Meshe / Textúry</div>
                      <div className="text-[#F4F6FC] tabular-nums">
                        {selectedRecord.meshCount} / {selectedRecord.textureCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[#8995AA] text-[10px]">VRAM (odhad)</div>
                      <div className="text-[#F4F6FC] tabular-nums">
                        {(selectedRecord.estimatedVramBytes / 1024).toFixed(0)} KB
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono text-[#8995AA]">
                    Zdroj: <span className="text-[#CBD5E1]">{selectedRecord.astronomicalSource}</span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditStudio(selectedRecord)}
                      className="px-3 py-1.5 rounded-lg bg-[#F59E0B] hover:bg-[#d98a07] text-[#060913] text-xs font-semibold cursor-pointer"
                    >
                      Upraviť / Pre-generovať
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExportGlb(selectedRecord)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] hover:bg-[#131b31] border border-[#49E6DA]/50 text-xs font-mono text-[#49E6DA] cursor-pointer"
                    >
                      Export .GLB
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleExportGltf(selectedRecord)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#CBD5E1] cursor-pointer"
                    >
                      Export .GLTF
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportMetadataJson(selectedRecord)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#CBD5E1] cursor-pointer"
                    >
                      JSON metadáta
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDuplicate(selectedRecord)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] hover:bg-[#131b31] border border-[#18243A] text-xs font-mono text-[#CBD5E1] cursor-pointer"
                    >
                      Duplikovať
                    </button>
                    {confirmDeleteId === selectedRecord.id ? (
                      <button
                        type="button"
                        onClick={() => void handleDelete(selectedRecord.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-semibold cursor-pointer"
                      >
                        Potvrdiť zmazanie
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(selectedRecord.id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#090e1b] hover:bg-[#EF4444]/15 border border-[#EF4444]/40 text-xs font-mono text-[#FCA5A5] cursor-pointer"
                      >
                        Odstrániť
                      </button>
                    )}
                  </div>
                </div>

                {/* Object Assignment + Version History */}
                <div className="p-4 rounded-xl bg-[#0D1323] border border-[#18243A] flex flex-col gap-3">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#49E6DA]">
                    Priradenie k objektu v Orion Universe (2 000 objektov)
                  </div>

                  {selectedRecord.assignedObjectIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedRecord.assignedObjectIds.map((oid) => (
                        <div
                          key={oid}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10B981]/15 border border-[#10B981]/50 text-xs font-mono text-[#6EE7B7]"
                        >
                          <span>{oid}</span>
                          <button
                            type="button"
                            onClick={() => onBackToAtlas(oid)}
                            className="underline text-[#49E6DA] cursor-pointer"
                          >
                            Atlas
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleAssignToggle(selectedRecord.id, oid, false)}
                            aria-label={`Odobrať priradenie ${oid}`}
                            className="text-[#FCA5A5] cursor-pointer ml-1"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <input
                    type="text"
                    value={assignSearch}
                    onChange={(e) => setAssignSearch(e.target.value)}
                    placeholder="Hľadať objekt na priradenie (M31, Mars, Cas A…)"
                    className="h-8 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-xs text-[#F4F6FC] placeholder:text-[#8995AA] focus:outline-none focus:border-[#49E6DA]"
                  />

                  <div className="max-h-32 overflow-y-auto flex flex-col gap-1 pr-1">
                    {matchingCatalogObjects.map((art) => {
                      const alreadyAssigned = selectedRecord.assignedObjectIds.includes(art.id);
                      return (
                        <div
                          key={art.id}
                          className="px-2.5 py-1.5 rounded-lg bg-[#060913] border border-[#18243A] flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="truncate text-[#CBD5E1]">
                            <strong className="text-[#F4F6FC]">{art.name.sk}</strong>{' '}
                            <span className="text-[10px] font-mono text-[#8995AA]">({art.id})</span>
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              void handleAssignToggle(selectedRecord.id, art.id, !alreadyAssigned)
                            }
                            className={`px-2 py-0.5 rounded text-[11px] font-mono cursor-pointer shrink-0 ${
                              alreadyAssigned
                                ? 'bg-[#EF4444]/15 border border-[#EF4444]/50 text-[#FCA5A5]'
                                : 'bg-[#49E6DA]/15 border border-[#49E6DA]/50 text-[#49E6DA]'
                            }`}
                          >
                            {alreadyAssigned ? 'Odpojiť' : 'Priradiť'}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Version History */}
                  <div className="pt-2 border-t border-[#18243A]">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA] mb-1.5">
                      História verzií ({selectedRecord.versions.length})
                    </div>
                    <div className="max-h-24 overflow-y-auto flex flex-col gap-1 text-[11px] font-mono">
                      {selectedRecord.versions.map((v) => (
                        <div
                          key={v.version}
                          className="flex items-center justify-between text-[#94A3B8]"
                        >
                          <span>
                            v{v.version} · {v.note}
                          </span>
                          <span className="tabular-nums text-[#64748B]">
                            {(v.byteLength / 1024).toFixed(1)} KB
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </div>

      {/* Create / Edit / Regenerate Studio Modal */}
      {studioOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Štúdio generovania 3D astronomických modelov"
          className="fixed inset-0 z-[90] bg-[#060913]/88 flex items-center justify-center p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setStudioOpen(false);
          }}
        >
          <div className="w-full max-w-2xl rounded-2xl bg-[#0D1323] border border-[#18243A] shadow-2xl p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#18243A] pb-3">
              <div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#F59E0B]">
                  Generátor reálnych glTF 2.0 (.glb) modelov
                </div>
                <h2 className="font-headline-sm text-lg text-[#F4F6FC]">
                  {editingRecord ? `Upraviť model: ${editingRecord.name}` : 'Vytvoriť nový 3D model'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setStudioOpen(false)}
                className="px-2.5 py-1 rounded-lg border border-[#18243A] text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] cursor-pointer"
              >
                Zavrieť
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[11px]">Názov modelu</span>
                <input
                  type="text"
                  value={studioName}
                  onChange={(e) => setStudioName(e.target.value)}
                  className="h-9 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[11px]">Astronomická kategória (13)</span>
                <select
                  value={studioCategory}
                  onChange={(e) => setStudioCategory(e.target.value as ModelLibraryCategory)}
                  className="h-9 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC]"
                >
                  {MODEL_LIBRARY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[11px]">Trieda kvality modelu</span>
                <select
                  value={studioQualityTier}
                  onChange={(e) =>
                    setStudioQualityTier(e.target.value as ModelQualityClassification)
                  }
                  className="h-9 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC]"
                >
                  <option value="A">A – Skutočný 3D model</option>
                  <option value="B">B – Vedecká 3D rekonštrukcia</option>
                  <option value="C">C – 2D fotografia referencia</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[11px]">
                  Priradiť objektu (voliteľné ID, napr. mars, m31)
                </span>
                <input
                  type="text"
                  value={studioAssignId}
                  onChange={(e) => setStudioAssignId(e.target.value)}
                  placeholder="napr. earth, m104-sombrero"
                  className="h-9 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC] font-mono"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span className="text-[#8995AA] font-mono text-[11px]">Popis a vedecký pôvod</span>
                <input
                  type="text"
                  value={studioDescription}
                  onChange={(e) => setStudioDescription(e.target.value)}
                  className="h-9 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[11px]">Zdroj dát</span>
                <input
                  type="text"
                  value={studioSource}
                  onChange={(e) => setStudioSource(e.target.value)}
                  className="h-9 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[11px]">Detail geometrie</span>
                <select
                  value={studioParams.detailLevel}
                  onChange={(e) =>
                    setStudioParams((p) => ({
                      ...p,
                      detailLevel: e.target.value as 'low' | 'medium' | 'high',
                    }))
                  }
                  className="h-9 px-2.5 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC]"
                >
                  <option value="low">Nízky (rýchly render)</option>
                  <option value="medium">Stredný (vyvážený)</option>
                  <option value="high">Vysoký (detailný GLB)</option>
                </select>
              </label>
            </div>

            {/* Color & Physical Sliders */}
            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[10px]">Primárna farba</span>
                <input
                  type="color"
                  value={studioParams.primaryColor}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, primaryColor: e.target.value }))
                  }
                  className="h-8 w-full rounded bg-transparent cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[10px]">Sekundárna farba</span>
                <input
                  type="color"
                  value={studioParams.secondaryColor}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, secondaryColor: e.target.value }))
                  }
                  className="h-8 w-full rounded bg-transparent cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[10px]">Akcent / Emisia</span>
                <input
                  type="color"
                  value={studioParams.accentColor}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, accentColor: e.target.value }))
                  }
                  className="h-8 w-full rounded bg-transparent cursor-pointer"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[10px]">Seed ({studioParams.seed})</span>
                <input
                  type="number"
                  value={studioParams.seed}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, seed: Number(e.target.value) || 1 }))
                  }
                  className="h-8 px-2 rounded bg-[#060913] border border-[#18243A] text-[#F4F6FC] font-mono"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[10px]">
                  Drsnosť ({studioParams.roughness.toFixed(2)})
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.05}
                  value={studioParams.roughness}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, roughness: Number(e.target.value) }))
                  }
                  className="accent-[#F59E0B]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[10px]">
                  Emisivita ({studioParams.emissiveStrength.toFixed(2)})
                </span>
                <input
                  type="range"
                  min={0}
                  max={1.5}
                  step={0.05}
                  value={studioParams.emissiveStrength}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, emissiveStrength: Number(e.target.value) }))
                  }
                  className="accent-[#49E6DA]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[#8995AA] font-mono text-[10px]">
                  Sploštenie ({studioParams.oblateness.toFixed(2)})
                </span>
                <input
                  type="range"
                  min={0}
                  max={0.4}
                  step={0.02}
                  value={studioParams.oblateness}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, oblateness: Number(e.target.value) }))
                  }
                  className="accent-[#F59E0B]"
                />
              </label>
              <label className="flex items-center gap-2 pt-4 cursor-pointer">
                <input
                  type="checkbox"
                  checked={studioParams.hasRings}
                  onChange={(e) =>
                    setStudioParams((p) => ({ ...p, hasRings: e.target.checked }))
                  }
                  className="accent-[#F59E0B] w-4 h-4"
                />
                <span className="text-[#CBD5E1] font-mono text-[11px]">Prstence / Disk</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#18243A]">
              <button
                type="button"
                onClick={() => setStudioOpen(false)}
                className="h-9 px-3 rounded-lg border border-[#18243A] text-xs font-mono text-[#8995AA] cursor-pointer"
              >
                Zrušiť
              </button>
              <button
                type="button"
                disabled={studioBusy}
                onClick={() => void handleSaveGenerated()}
                className="h-9 px-4 rounded-lg bg-[#F59E0B] hover:bg-[#d98a07] disabled:opacity-50 text-[#060913] font-semibold text-xs cursor-pointer"
              >
                {studioBusy ? 'Generujem GLB…' : 'Vygenerovať a uložiť GLB model'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
