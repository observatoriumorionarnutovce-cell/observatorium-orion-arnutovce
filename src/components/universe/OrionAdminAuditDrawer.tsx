import { useEffect, useMemo, useState } from 'react';
import {
  AstronomicalAuditSummary,
  AuditCategory,
  runAstronomicalUniverseAudit,
} from '../../utils/orionUniverseAudit';
import { UniverseScaleTierId } from '../../utils/orionUniverseData';
import { StoredModel3DRecord, ensureModelLibrarySeeded } from '../../utils/orionModelLibrary';

interface OrionAdminAuditDrawerProps {
  open: boolean;
  simTimeMs: number;
  libraryRecords?: StoredModel3DRecord[];
  onClose: () => void;
  onSelectTier: (tierId: UniverseScaleTierId) => void;
  onFocusObjectId: (objectId: string, tierId?: UniverseScaleTierId) => void;
}

const AUDIT_CATEGORY_LABELS: { id: AuditCategory | 'all'; labelSk: string }[] = [
  { id: 'all', labelSk: 'Všetko' },
  { id: 'coordinates', labelSk: 'Súradnice & transformácie' },
  { id: 'distances_scale', labelSk: 'Vzdialenosti & mierka' },
  { id: 'dimensions_collisions', labelSk: 'Rozmery & kolízie' },
  { id: 'orbits_tilt', labelSk: 'Dráhy & sklon' },
  { id: 'catalog_provenance', labelSk: 'Katalóg & pôvod' },
  { id: 'model_library', labelSk: 'Knižnica 3D modelov' },
];

export function OrionAdminAuditDrawer({
  open,
  simTimeMs,
  libraryRecords,
  onClose,
  onSelectTier,
  onFocusObjectId,
}: OrionAdminAuditDrawerProps) {
  const [categoryFilter, setCategoryFilter] = useState<AuditCategory | 'all'>('all');
  const [auditRunNonce, setAuditRunNonce] = useState(0);
  const [liveAuditTimestamp, setLiveAuditTimestamp] = useState<number>(() => simTimeMs);
  const [fallbackLibRecords, setFallbackLibRecords] = useState<StoredModel3DRecord[]>([]);

  useEffect(() => {
    if (!open || (libraryRecords && libraryRecords.length > 0)) return;
    let cancelled = false;
    void ensureModelLibrarySeeded()
      .then((recs) => {
        if (!cancelled) setFallbackLibRecords(recs);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [open, libraryRecords]);

  const effectiveLibRecords =
    libraryRecords && libraryRecords.length > 0 ? libraryRecords : fallbackLibRecords;

  const summary: AstronomicalAuditSummary | null = useMemo(() => {
    if (!open) return null;
    void auditRunNonce;
    return runAstronomicalUniverseAudit({
      simTimeMs: liveAuditTimestamp,
      libraryRecords: effectiveLibRecords,
    });
  }, [open, auditRunNonce, liveAuditTimestamp, effectiveLibRecords]);

  if (!open || !summary) return null;

  const filteredIssues = summary.issues.filter(
    (issue) => categoryFilter === 'all' || issue.category === categoryFilter
  );

  const handleRerunAudit = () => {
    setLiveAuditTimestamp(simTimeMs);
    setAuditRunNonce((n) => n + 1);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Administrátorský diagnostický panel astronomického auditu"
      className="fixed inset-0 z-[85] bg-[#060913]/88 flex items-center justify-center p-3 sm:p-5"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-5xl rounded-2xl bg-[#0D1323] border border-[#18243A] shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#18243A] flex flex-wrap items-center justify-between gap-3 bg-[#090e1b]">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#49E6DA]">
              Fáza 6 · Administrátorský diagnostický panel
            </div>
            <h2 className="font-headline-sm text-lg text-[#F4F6FC] mt-0.5">
              Automatický astronomický audit polôh, mierok a modelov
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRerunAudit}
              className="h-9 px-3 rounded-lg bg-[#49E6DA] hover:bg-[#38c7bc] text-[#060913] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                refresh
              </span>
              <span>Spustiť opakovanú kontrolu</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Zavrieť diagnostický panel"
              className="h-9 px-3 rounded-lg border border-[#18243A] text-xs font-mono text-[#8995AA] hover:text-[#F4F6FC] cursor-pointer"
            >
              Zavrieť
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-5">
          {/* Status Banner & KPI Telemetry Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
                3D uzly / Katalóg
              </div>
              <div className="font-mono text-base font-semibold text-[#F4F6FC] mt-0.5 tabular-nums">
                {summary.checkedUniverseNodes} / {summary.checkedEncyclopediaObjects}
              </div>
              <div className="text-[10px] font-mono text-[#8995AA]">
                {summary.totalChecksExecuted.toLocaleString('sk-SK')} kontrol ({summary.durationMs} ms)
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
                Kritické chyby
              </div>
              <div
                className={`font-mono text-base font-semibold mt-0.5 tabular-nums ${
                  summary.errorCount === 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
                }`}
              >
                {summary.errorCount}
              </div>
              <div className="text-[10px] font-mono text-[#8995AA]">
                {summary.auditPassed ? 'Všetky testy prešli ✓' : 'Vyžaduje opravu'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
                Kolízie v 3D
              </div>
              <div
                className={`font-mono text-base font-semibold mt-0.5 tabular-nums ${
                  summary.overlapCount === 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'
                }`}
              >
                {summary.overlapCount}
              </div>
              <div className="text-[10px] font-mono text-[#8995AA]">
                Vrátane prstencov Saturnu
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
                (0,0) pády hviezd
              </div>
              <div className="font-mono text-base font-semibold text-[#6EE7B7] mt-0.5 tabular-nums">
                {summary.zeroCoordCelestialCount}
              </div>
              <div className="text-[10px] font-mono text-[#8995AA]">
                Všetky hviezdy/DSO majú ICRS
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#18243A]">
              <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
                Overené opravy
              </div>
              <div className="font-mono text-base font-semibold text-[#49E6DA] mt-0.5 tabular-nums">
                {summary.verifiedFixCount}
              </div>
              <div className="text-[10px] font-mono text-[#8995AA]">
                {summary.checkedReferenceRecords} JPL/Gaia profilov
              </div>
            </div>
          </div>

          {summary.modelLibraryMetrics && (
            <div className="p-3 rounded-xl bg-[#090e1b] border border-[#F59E0B]/35 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-[#F59E0B]">
                  Diagnostika Knižnice 3D modelov (glTF 2.0)
                </div>
                <div className="text-xs font-mono text-[#F4F6FC] mt-0.5 tabular-nums">
                  {summary.modelLibraryMetrics.validGlbCount}/{summary.modelLibraryMetrics.totalModels}{' '}
                  validných GLB ·{' '}
                  {summary.modelLibraryMetrics.totalTriangles.toLocaleString('sk-SK')} trojuholníkov ·{' '}
                  {(summary.modelLibraryMetrics.totalEstimatedVramBytes / 1024).toFixed(0)} KB VRAM
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-mono">
                <span className="text-[#6EE7B7]">
                  Priradené: {summary.modelLibraryMetrics.assignedModelCount}
                </span>
                <span className="text-[#CBD5E1]">
                  Nepriradené: {summary.modelLibraryMetrics.unassignedModelCount}
                </span>
                <span
                  className={
                    summary.modelLibraryMetrics.errorModelCount +
                      summary.modelLibraryMetrics.assignmentConflictCount ===
                    0
                      ? 'text-[#6EE7B7]'
                      : 'text-[#FCA5A5]'
                  }
                >
                  Chyby/Konflikty:{' '}
                  {summary.modelLibraryMetrics.errorModelCount +
                    summary.modelLibraryMetrics.assignmentConflictCount}
                </span>
              </div>
            </div>
          )}

          {/* Per-Tier Verification Strip */}
          <div className="flex flex-col gap-2">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#F59E0B]">
              Pokrytie 10 vesmírnych mierok (kliknutím otvoríte mierku)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {summary.tierCoverage.map((tc) => (
                <button
                  key={tc.tierId}
                  type="button"
                  onClick={() => {
                    onSelectTier(tc.tierId);
                    onClose();
                  }}
                  className="text-left p-2.5 rounded-xl bg-[#090e1b] hover:bg-[#131b31] border border-[#18243A] hover:border-[#F59E0B]/50 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-[#F4F6FC] truncate">{tc.nameSk}</div>
                  <div className="flex items-center justify-between text-[10px] font-mono mt-1 tabular-nums">
                    <span className="text-[#8995AA]">{tc.nodeCount} uzlov</span>
                    <span className={tc.errorCount === 0 ? 'text-[#6EE7B7]' : 'text-[#FCA5A5]'}>
                      {tc.errorCount === 0 ? '0 chýb' : `${tc.errorCount} chýb`}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Category Filters */}
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#49E6DA]">
                Výpis kontrol, nálezov a overených náprav ({filteredIssues.length})
              </div>
              <div className="text-[10px] font-mono text-[#8995AA] tabular-nums">
                Posledná kontrola: {summary.auditedAtIso.replace('T', ' ').slice(0, 19)} UTC
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {AUDIT_CATEGORY_LABELS.map((cat) => {
                const active = categoryFilter === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryFilter(cat.id)}
                    className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F59E0B] border-[#F59E0B] text-[#060913] font-semibold'
                        : 'bg-[#090e1b] border-[#18243A] text-[#CBD5E1] hover:border-[#F59E0B]/50'
                    }`}
                  >
                    {cat.labelSk}
                  </button>
                );
              })}
            </div>

            {/* Structured Audit Report Rows */}
            <div className="flex flex-col gap-2.5">
              {filteredIssues.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#090e1b] border border-[#18243A] text-xs text-[#6EE7B7]">
                  V tejto kategórii neboli zistené žiadne otvorené odchýlky.
                </div>
              ) : (
                filteredIssues.map((issue) => {
                  const isError = issue.severity === 'error';
                  const isWarning = issue.severity === 'warning';
                  const borderClass = isError
                    ? 'border-[#EF4444]/50 bg-[#EF4444]/5'
                    : isWarning
                    ? 'border-[#F59E0B]/50 bg-[#F59E0B]/5'
                    : 'border-[#10B981]/35 bg-[#090e1b]';
                  const statusColor = isError
                    ? 'text-[#FCA5A5]'
                    : isWarning
                    ? 'text-[#FCD34D]'
                    : 'text-[#6EE7B7]';

                  return (
                    <div
                      key={issue.id}
                      className={`p-3.5 rounded-xl border flex flex-col gap-2 ${borderClass}`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className={`text-[10px] font-mono uppercase tracking-wider ${statusColor}`}>
                            {issue.status === 'resolved_verified'
                              ? 'Overená astronomická oprava'
                              : isError
                              ? 'Kritická odchýlka'
                              : 'Upozornenie'}
                            {' · '}
                            {issue.tierId}
                          </div>
                          <div className="text-sm font-semibold text-[#F4F6FC] mt-0.5">
                            {issue.objectNameSk}
                          </div>
                          <div className="text-xs text-[#CBD5E1] mt-0.5">{issue.titleSk}</div>
                        </div>

                        {issue.tierId !== 'katalog' && (
                          <button
                            type="button"
                            onClick={() => {
                              const targetTier = issue.tierId === 'katalog' ? undefined : issue.tierId;
                              onFocusObjectId(issue.objectId, targetTier);
                              onClose();
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-[#131b31] hover:bg-[#18243a] border border-[#49E6DA]/50 text-[11px] font-mono text-[#49E6DA] cursor-pointer shrink-0"
                          >
                            Zamerať v 3D
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono bg-[#060913]/80 p-2.5 rounded-lg border border-[#18243A]">
                        <div>
                          <span className="text-[#8995AA]">Očakávané: </span>
                          <span className="text-[#6EE7B7]">{issue.expectedSk}</span>
                        </div>
                        <div>
                          <span className="text-[#8995AA]">Aktuálne: </span>
                          <span className="text-[#F4F6FC]">{issue.actualSk}</span>
                        </div>
                      </div>

                      <div className="text-xs text-[#94A3B8]">
                        <span className="text-[#F59E0B] font-mono text-[10px] uppercase">Riešenie: </span>
                        {issue.suggestedFixSk}
                      </div>

                      <div className="text-[10px] font-mono text-[#8995AA] pt-1 border-t border-[#18243A]">
                        Zdroj: {issue.source} · Epocha: {issue.epoch} · Neistota: {issue.uncertaintySk}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Authoritative Sources Footer */}
          <div className="p-3.5 rounded-xl bg-[#090e1b] border border-[#18243A] flex flex-col gap-1.5">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#8995AA]">
              Overené referenčné databázy použité pri audite
            </div>
            <div className="text-xs text-[#CBD5E1] leading-relaxed">
              {summary.sourcesUsed.join(' · ')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
