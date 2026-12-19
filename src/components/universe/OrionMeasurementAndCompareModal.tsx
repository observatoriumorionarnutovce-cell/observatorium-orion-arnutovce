import { useMemo, useState } from 'react';
import {
  UniverseNode3D,
  computeTwoBodyDistanceMetrics,
  computeTwoBodySizeComparison,
  extractDiameterKm,
} from '../../utils/orionUniverseData';

interface OrionMeasurementAndCompareModalProps {
  open: boolean;
  initialTab: 'distance' | 'size';
  nodes: UniverseNode3D[];
  selectedNodeId?: string;
  activeMeasurementPair: [string, string] | null;
  onApplyMeasurementLine: (pair: [string, string] | null) => void;
  onClose: () => void;
}

function formatNumberSk(val: number | null, maxDigits = 3): string {
  if (val === null || !Number.isFinite(val)) return 'Údaj nie je dostupný';
  if (val >= 1e12) return `${val.toExponential(3)}`;
  return val.toLocaleString('sk-SK', { maximumFractionDigits: maxDigits });
}

function formatDiameterReadout(km: number | null): string {
  if (km === null || !Number.isFinite(km) || km <= 0) return 'Údaj nie je dostupný';
  if (km >= 1e15) return `${(km / 9.46073e12).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} ly`;
  if (km >= 1_000_000_000) return `${(km / 1e9).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} mld. km`;
  if (km >= 1_000_000) return `${(km / 1e6).toLocaleString('sk-SK', { maximumFractionDigits: 2 })} mil. km`;
  return `${km.toLocaleString('sk-SK', { maximumFractionDigits: 1 })} km`;
}

export function OrionMeasurementAndCompareModal({
  open,
  initialTab,
  nodes,
  selectedNodeId,
  activeMeasurementPair,
  onApplyMeasurementLine,
  onClose,
}: OrionMeasurementAndCompareModalProps) {
  const [tab, setTab] = useState<'distance' | 'size'>(initialTab);
  const defaultA = activeMeasurementPair?.[0] || selectedNodeId || nodes[0]?.id || '';
  const defaultB =
    activeMeasurementPair?.[1] ||
    nodes.find((n) => n.id !== defaultA)?.id ||
    nodes[0]?.id ||
    '';
  const [idA, setIdA] = useState<string>(defaultA);
  const [idB, setIdB] = useState<string>(defaultB);

  const nodeA = useMemo(() => nodes.find((n) => n.id === idA) ?? nodes[0], [nodes, idA]);
  const nodeB = useMemo(
    () => nodes.find((n) => n.id === idB) ?? nodes[1] ?? nodes[0],
    [nodes, idB]
  );

  const distanceMetrics = useMemo(
    () => (nodeA && nodeB ? computeTwoBodyDistanceMetrics(nodeA, nodeB) : null),
    [nodeA, nodeB]
  );

  const sizeMetrics = useMemo(
    () => (nodeA && nodeB ? computeTwoBodySizeComparison(nodeA, nodeB) : null),
    [nodeA, nodeB]
  );

  if (!open) return null;

  const diamA = nodeA ? extractDiameterKm(nodeA) : null;
  const diamB = nodeB ? extractDiameterKm(nodeB) : null;
  const maxDiam = Math.max(diamA || 0, diamB || 0);
  // Logarithmic normalized bar/sphere preview when physical diameters differ by orders of magnitude,
  // plus true proportion readout alongside it
  const relVisualPctA =
    diamA && diamB && maxDiam > 0
      ? Math.max(12, Math.min(100, (Math.log10(diamA + 1) / Math.log10(maxDiam + 1)) * 100))
      : 55;
  const relVisualPctB =
    diamA && diamB && maxDiam > 0
      ? Math.max(12, Math.min(100, (Math.log10(diamB + 1) / Math.log10(maxDiam + 1)) * 100))
      : 55;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#03060f]/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Astronomické nástroje merania vzdialenosti a porovnania veľkostí"
    >
      <div className="w-full max-w-2xl rounded-2xl bg-[#0D1323] border border-[#22314d] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-5 py-3.5 border-b border-[#18243A] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#49E6DA] text-[20px]" aria-hidden="true">
              straighten
            </span>
            <h2 className="font-headline-sm text-base text-[#F4F6FC]">
              Meranie vzdialeností & Porovnanie veľkostí
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zavrieť nástroj merania a porovnania"
            className="w-9 h-9 rounded-lg bg-[#060913] border border-[#18243A] text-[#8995AA] hover:text-[#F4F6FC] inline-flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="px-5 pt-3 flex gap-2 border-b border-[#18243A] pb-3">
          <button
            type="button"
            onClick={() => setTab('distance')}
            className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'distance'
                ? 'bg-[#49E6DA] text-[#060913] font-semibold'
                : 'bg-[#090e1b] text-[#CBD5E1] border border-[#18243A] hover:border-[#49E6DA]/60'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              timeline
            </span>
            <span>Meranie vzdialenosti</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('size')}
            className={`flex-1 min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              tab === 'size'
                ? 'bg-[#F59E0B] text-[#060913] font-semibold'
                : 'bg-[#090e1b] text-[#CBD5E1] border border-[#18243A] hover:border-[#F59E0B]/60'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              compare
            </span>
            <span>Porovnanie veľkostí</span>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 text-xs">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8995AA]">
                Objekt A
              </span>
              <select
                value={nodeA?.id || ''}
                onChange={(e) => setIdA(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC] text-xs outline-none focus:border-[#49E6DA]"
              >
                {nodes.map((n) => (
                  <option key={`a-${n.id}`} value={n.id}>
                    {n.nameSk} ({n.scientificDesignation})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-xs">
              <span className="font-mono text-[10px] uppercase tracking-wider text-[#8995AA]">
                Objekt B
              </span>
              <select
                value={nodeB?.id || ''}
                onChange={(e) => setIdB(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#060913] border border-[#18243A] text-[#F4F6FC] text-xs outline-none focus:border-[#F59E0B]"
              >
                {nodes.map((n) => (
                  <option key={`b-${n.id}`} value={n.id}>
                    {n.nameSk} ({n.scientificDesignation})
                  </option>
                ))}
              </select>
            </label>
          </div>

          {tab === 'distance' && distanceMetrics && nodeA && nodeB && (
            <div className="flex flex-col gap-3">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Astronomické jednotky
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#F4F6FC] mt-1 tabular-nums">
                    {distanceMetrics.distanceAu !== null
                      ? `${formatNumberSk(distanceMetrics.distanceAu, 3)} AU`
                      : 'Údaj nie je dostupný'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Svetelné roky (ly)
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#49E6DA] mt-1 tabular-nums">
                    {distanceMetrics.distanceLy !== null
                      ? `${formatNumberSk(distanceMetrics.distanceLy, 4)} ly`
                      : 'Údaj nie je dostupný'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Parseky (pc)
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#F4F6FC] mt-1 tabular-nums">
                    {distanceMetrics.distancePc !== null
                      ? `${formatNumberSk(distanceMetrics.distancePc, 4)} pc`
                      : 'Údaj nie je dostupný'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Kilometre (km)
                  </div>
                  <div className="text-xs font-mono text-[#CBD5E1] mt-1 tabular-nums">
                    {distanceMetrics.distanceKm !== null
                      ? `${formatNumberSk(distanceMetrics.distanceKm, 1)} km`
                      : 'Údaj nie je dostupný'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Čas letu svetla
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#F59E0B] mt-1 tabular-nums">
                    {distanceMetrics.lightTravelTimeSk}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Vizuálna vzdialenosť scény
                  </div>
                  <div className="text-sm font-mono text-[#E6D49A] mt-1 tabular-nums">
                    {distanceMetrics.sceneDistanceUnits} u
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#060913] border border-[#18243A] text-xs text-[#94A3B8]">
                <span className="font-mono text-[#49E6DA]">Metodika výpočtu: </span>
                {distanceMetrics.methodSk}
              </div>

              <div className="flex flex-wrap gap-2 justify-end pt-1">
                {activeMeasurementPair && (
                  <button
                    type="button"
                    onClick={() => onApplyMeasurementLine(null)}
                    className="px-3 py-2 rounded-lg bg-[#090e1b] border border-[#18243A] text-xs text-[#CBD5E1] hover:text-[#F4F6FC] cursor-pointer"
                  >
                    Skryť čiaru v 3D scéne
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onApplyMeasurementLine([nodeA.id, nodeB.id]);
                    onClose();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#49E6DA] hover:bg-[#38d5c9] text-[#060913] text-xs font-semibold cursor-pointer"
                >
                  Zobraziť spojnicu v 3D scéne
                </button>
              </div>
            </div>
          )}

          {tab === 'size' && sizeMetrics && nodeA && nodeB && (
            <div className="flex flex-col gap-3">
              <div className="p-4 rounded-xl bg-[#060913] border border-[#18243A] grid grid-cols-2 gap-4 items-center">
                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="h-24 flex items-center justify-center">
                    <div
                      className="rounded-full shadow-lg border border-white/20"
                      style={{
                        width: `${Math.round(relVisualPctA * 0.88)}px`,
                        height: `${Math.round(relVisualPctA * 0.88)}px`,
                        background: `radial-gradient(circle at 32% 32%, ${nodeA.accentHex}, ${nodeA.colorHex})`,
                      }}
                    />
                  </div>
                  <div className="text-xs font-semibold text-[#F4F6FC]">{nodeA.nameSk}</div>
                  <div className="text-[11px] font-mono text-[#49E6DA] tabular-nums">
                    Ø {formatDiameterReadout(sizeMetrics.diameterKmA)}
                  </div>
                  <div className="text-[10px] font-mono text-[#8995AA]">
                    Hmotnosť: {sizeMetrics.massLabelA}
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 text-center">
                  <div className="h-24 flex items-center justify-center">
                    <div
                      className="rounded-full shadow-lg border border-white/20"
                      style={{
                        width: `${Math.round(relVisualPctB * 0.88)}px`,
                        height: `${Math.round(relVisualPctB * 0.88)}px`,
                        background: `radial-gradient(circle at 32% 32%, ${nodeB.accentHex}, ${nodeB.colorHex})`,
                      }}
                    />
                  </div>
                  <div className="text-xs font-semibold text-[#F4F6FC]">{nodeB.nameSk}</div>
                  <div className="text-[11px] font-mono text-[#F59E0B] tabular-nums">
                    Ø {formatDiameterReadout(sizeMetrics.diameterKmB)}
                  </div>
                  <div className="text-[10px] font-mono text-[#8995AA]">
                    Hmotnosť: {sizeMetrics.massLabelB}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Skutočný pomer priemerov (A : B)
                  </div>
                  <div className="text-sm font-mono font-semibold text-[#F4F6FC] mt-1 tabular-nums">
                    {sizeMetrics.ratioAToB !== null
                      ? `${sizeMetrics.ratioAToB >= 1 ? sizeMetrics.ratioAToB.toFixed(2) : sizeMetrics.ratioAToB.toPrecision(3)} : 1`
                      : 'Údaj nie je dostupný (chýba priemer)'}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
                  <div className="text-[10px] font-mono uppercase text-[#8995AA]">
                    Vizuálny pomer v 3D scéne
                  </div>
                  <div className="text-sm font-mono text-[#E6D49A] mt-1 tabular-nums">
                    {sizeMetrics.visualScaleRatio.toFixed(2)} : 1
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-[#8995AA]">
                Poznámka: Pri extrémnych rozdieloch (napr. Zem vs. Mliečna cesta) je kruhový náhľad vyššie zobrazený na logaritmickej škále, zatiaľ čo číselný pomer A : B vyjadruje presnú vedeckú proporciu.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
