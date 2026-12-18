import { useMemo, useState } from 'react';
import {
  AstronomicalModelSpec,
  MODEL_QUALITY_META,
  getAllPhase7ModelSpecs,
  getPhase7ModelStats,
} from '../../utils/orionUniverseRealModels';

interface OrionModelCatalogDrawerProps {
  open: boolean;
  activeObjectId?: string;
  onClose: () => void;
  onSelectModel: (spec: AstronomicalModelSpec) => void;
}

type CatalogFilter = 'all' | 'real_3d_model' | 'scientific_reconstruction' | 'galaxy' | 'dso';

export function OrionModelCatalogDrawer({
  open,
  activeObjectId,
  onClose,
  onSelectModel,
}: OrionModelCatalogDrawerProps) {
  const [filter, setFilter] = useState<CatalogFilter>('all');

  const specs = useMemo(() => getAllPhase7ModelSpecs(false), []);
  const stats = useMemo(() => getPhase7ModelStats(), []);

  const filtered = useMemo(() => {
    switch (filter) {
      case 'real_3d_model':
        return specs.filter((s) => s.qualityTier === 'real_3d_model');
      case 'scientific_reconstruction':
        return specs.filter((s) => s.qualityTier === 'scientific_reconstruction');
      case 'galaxy':
        return specs.filter((s) => s.group === 'galaxy');
      case 'dso':
        return specs.filter((s) => s.group === 'dso');
      default:
        return specs;
    }
  }, [specs, filter]);

  if (!open) return null;

  const tabs: { id: CatalogFilter; label: string }[] = [
    { id: 'all', label: `Všetky (${stats.totalShowcaseObjects})` },
    { id: 'real_3d_model', label: `A · Skutočný 3D (${stats.real3dCount})` },
    { id: 'scientific_reconstruction', label: `B · Rekonštrukcia (${stats.reconstructionCount})` },
    { id: 'galaxy', label: `Galaxie (${stats.galaxyCount})` },
    { id: 'dso', label: `DSO (${stats.dsoCount})` },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Katalóg astronomických 3D modelov a vedeckých rekonštrukcií"
      className="fixed inset-0 z-[80] bg-[#060913]/85 flex items-center justify-center p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-2xl bg-[#0D1323] border border-[#18243A] shadow-2xl p-5 sm:p-6 flex flex-col gap-4 max-h-[88vh]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#18243A] pb-3.5">
          <div className="min-w-0">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#49E6DA]">
              Fáza 7 · Vedecký 3D atlas objektov
            </div>
            <h2 className="font-headline-sm text-lg sm:text-xl text-[#F4F6FC] mt-0.5">
              Skutočné 3D modely, vedecké rekonštrukcie &amp; 2D snímky
            </h2>
            <p className="text-xs text-[#8995AA] mt-1 leading-relaxed">
              Každý objekt je transparentne zaradený do jednej z troch kategórií kvality. 2D fotografie sa nikdy neprezentujú ako skutočná 3D geometria.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zavrieť katalóg 3D modelov"
            className="px-3 py-1.5 rounded-lg border border-[#18243A] text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] hover:border-[#F59E0B]/60 cursor-pointer shrink-0"
          >
            Zavrieť
          </button>
        </div>

        {/* Summary Strip (3 Honest Quality Categories) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-[#090e1b] border border-[#10B981]/35 flex flex-col gap-0.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#6EE7B7]">
              A · Skutočný 3D model
            </div>
            <div className="font-mono text-lg font-semibold text-[#F4F6FC] tabular-nums">
              {stats.real3dCount} <span className="text-xs font-normal text-[#8995AA]">(+{stats.aliasesCount} zdieľaný)</span>
            </div>
            <div className="text-[11px] text-[#8995AA]">Originálne NASA/Chandra/STScI GLB &amp; STL</div>
          </div>

          <div className="p-3 rounded-xl bg-[#090e1b] border border-[#F59E0B]/35 flex flex-col gap-0.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#FCD34D]">
              B · Vedecká 3D rekonštrukcia
            </div>
            <div className="font-mono text-lg font-semibold text-[#F4F6FC] tabular-nums">
              {stats.reconstructionCount}
            </div>
            <div className="text-[11px] text-[#8995AA]">Z katalógových parametrov, s vyznačenými odhadmi</div>
          </div>

          <div className="p-3 rounded-xl bg-[#090e1b] border border-[#38BDF8]/35 flex flex-col gap-0.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#7DD3FC]">
              C · Archívna 2D fotografia
            </div>
            <div className="font-mono text-lg font-semibold text-[#F4F6FC] tabular-nums">
              {stats.photo2dAvailableCount} / {stats.totalShowcaseObjects}
            </div>
            <div className="text-[11px] text-[#8995AA]">Autentické snímky Hubble, ESO, JWST &amp; DSS2</div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter katalógu 3D modelov">
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer whitespace-nowrap border ${
                  active
                    ? 'bg-[#F59E0B] border-[#F59E0B] text-[#060913] font-semibold'
                    : 'bg-[#090e1b] border-[#18243A] text-[#CBD5E1] hover:border-[#F59E0B]/50 hover:text-[#F4F6FC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Models Grid */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pr-1">
          {filtered.map((spec) => {
            const qMeta = MODEL_QUALITY_META[spec.qualityTier];
            const isSelected = activeObjectId === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                onClick={() => onSelectModel(spec)}
                className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? 'bg-[#131b31] border-[#F59E0B]'
                    : 'bg-[#090e1b] border-[#18243A] hover:border-[#49E6DA]/60 hover:bg-[#131b31]/70'
                }`}
              >
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[9px] font-mono uppercase tracking-wider shrink-0 ${qMeta.badgeColorClass}`}
                    >
                      {qMeta.code} · {qMeta.shortLabelSk}
                    </span>
                    <span className="text-[10px] font-mono text-[#8995AA] uppercase">
                      {spec.group === 'galaxy' ? 'Galaxia' : 'DSO'}
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-[#F4F6FC] leading-snug">
                    {spec.nameSk}
                  </div>
                  <div className="text-[11px] font-mono text-[#8995AA] truncate">
                    {spec.designation}
                  </div>
                </div>

                <div className="pt-2 border-t border-[#18243A] flex items-center justify-between gap-2 text-[10px] font-mono">
                  <span className="text-[#49E6DA] truncate">
                    {spec.modelFormat === 'glb'
                      ? `GLB · ${spec.fileSizeMb?.toFixed(2)} MB`
                      : spec.modelFormat === 'stl'
                      ? `STL · ${spec.fileSizeMb?.toFixed(1)} MB`
                      : 'Vedecký 3D model'}
                  </span>
                  <span className="text-[#8995AA] shrink-0">
                    {spec.photo2dUrl ? '+ 2D foto' : spec.distanceLabelSk}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
