import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  DsoCandidatePreview,
  DsoLibraryRecord,
  DsoLibraryReport,
  DsoLibrarySettings,
  DsoLibraryStats,
  DsoSyncProgress,
} from '../../types/dsoLibrary';
import {
  applyAdminDsoCandidate,
  fetchAdminDsoOverview,
  fetchAdminDsoReport,
  prepareAdminTop150Batch,
  reverifyAdminDsoRecord,
  searchAdminDsoCandidates,
  syncAdminDsoCatalog,
  updateAdminDsoMetadata,
  verifyUploadedAdminDsoPhotos,
} from '../../utils/dsoApiClient';

interface DsoLibraryAdminSectionProps {
  onAuditRefresh?: () => void;
  onOpenVisibilitySettings?: () => void;
}

type StatusFilter = 'all' | 'approved' | 'pending' | 'missing' | 'invalid';
type CategoryFilter = 'all' | 'galaxie' | 'hmloviny' | 'hviezdokopy';

function formatBytes(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes)) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function statusLabelSk(status: DsoLibraryRecord['verificationStatus']): {
  label: string;
  colorClass: string;
} {
  switch (status) {
    case 'approved':
      return { label: 'Overené', colorClass: 'text-emerald-300 border-emerald-500/40 bg-emerald-950/35' };
    case 'missing':
      return { label: 'Chýba foto', colorClass: 'text-amber-300 border-amber-500/40 bg-amber-950/35' };
    case 'invalid':
    case 'rejected':
      return { label: 'Chybné / odmietnuté', colorClass: 'text-rose-300 border-rose-500/40 bg-rose-950/35' };
    default:
      return { label: 'Čaká na overenie', colorClass: 'text-slate-300 border-outline-variant/45 bg-surface-container' };
  }
}

export function DsoLibraryAdminSection({
  onAuditRefresh,
  onOpenVisibilitySettings,
}: DsoLibraryAdminSectionProps) {
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [includeExtended, setIncludeExtended] = useState(false);

  const [readiness, setReadiness] = useState<{
    configured: boolean;
    available: boolean;
    tableReady: boolean;
    storageReady: boolean;
    message: string;
  } | null>(null);
  const [settings, setSettings] = useState<DsoLibrarySettings>({
    id: 'global',
    publicLibraryEnabled: false,
    stageLabel: 'Pripravuje sa etapa 1 (TOP 150 DSO)',
  });
  const [stats, setStats] = useState<DsoLibraryStats>({
    total: 0,
    top150Count: 0,
    approved: 0,
    available: 0,
    storedInSupabase: 0,
    missing: 0,
    invalid: 0,
    pending: 0,
    published: 0,
  });
  const [progress, setProgress] = useState<DsoSyncProgress>({
    running: false,
    total: 0,
    processed: 0,
    succeeded: 0,
    missing: 0,
    invalid: 0,
  });
  const [records, setRecords] = useState<DsoLibraryRecord[]>([]);
  const [report, setReport] = useState<DsoLibraryReport | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error' | 'info'; text: string } | null>(null);

  const [searchModalRecord, setSearchModalRecord] = useState<DsoLibraryRecord | null>(null);
  const [candidates, setCandidates] = useState<DsoCandidatePreview[]>([]);
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [editRecord, setEditRecord] = useState<DsoLibraryRecord | null>(null);
  const [isImportRunning, setIsImportRunning] = useState(false);
  const [importStatusMessage, setImportStatusMessage] = useState<string>('');

  const runFullProductionImport = async (resume = false) => {
    if (isImportRunning) return;
    setIsImportRunning(true);
    setFeedback({
      kind: 'info',
      text: resume
        ? 'Pokračujem v importe neúspešných a čakajúcich fotografií DSO TOP 150…'
        : 'Spúšťam produkčný import všetkých 150 fotografií DSO do súkromného Supabase Storage…',
    });
    try {
      setImportStatusMessage('Fáza 1/3: Synchronizujem katalóg DSO do databázy…');
      await syncAdminDsoCatalog(includeExtended);

      setImportStatusMessage('Fáza 2/3: Overujem a nahrávam fotografie v dávkach po 25…');
      let rounds = 0;
      while (rounds < 12) {
        rounds += 1;
        setImportStatusMessage(`Spracovávam dávku č. ${rounds} (limit 25 objektov)…`);
        const res = await prepareAdminTop150Batch({ onlyUnresolved: true, limit: 25 });
        setSettings(res.settings);
        setStats(res.stats);
        setProgress(res.progress);
        await loadOverview(includeExtended);

        if (res.progress.total === 0 || res.progress.processed >= res.progress.total || res.stats.storedInSupabase >= 150) {
          break;
        }
      }

      setImportStatusMessage('Fáza 3/3: Spúšťam finálne overenie v Supabase Storage a kontrolu SHA-256…');
      const verifyRes = await verifyUploadedAdminDsoPhotos({ checkCdnHttp: true, scope: 'top150' });
      setReport(verifyRes.report);
      setFeedback({
        kind: verifyRes.invalidCount === 0 ? 'success' : 'info',
        text: `Produkčný import a overenie dokončené. Úspešne overených v Storage/CDN: ${verifyRes.verifiedCount}/150, chýbajúcich: ${verifyRes.missingCount}, chybných: ${verifyRes.invalidCount}.`,
      });
      setImportStatusMessage('Všetky kroky importu boli úspešne dokončené.');
      await loadOverview(includeExtended);
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Produkčný import DSO zlyhal.',
      });
      setImportStatusMessage('Import bol prerušený kvôli chybe.');
    } finally {
      setIsImportRunning(false);
    }
  };

  const loadOverview = useCallback(async (ext = includeExtended) => {
    setLoading(true);
    try {
      const data = await fetchAdminDsoOverview(ext);
      setReadiness(data.readiness);
      setSettings(data.settings);
      setStats(data.stats);
      setProgress(data.progress);
      setRecords(data.records);
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Nepodarilo sa načítať knižnicu DSO.',
      });
    } finally {
      setLoading(false);
    }
  }, [includeExtended]);

  useEffect(() => {
    void loadOverview(includeExtended);
  }, [includeExtended, loadOverview]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (statusFilter === 'approved' && rec.verificationStatus !== 'approved') return false;
      if (statusFilter === 'pending' && rec.verificationStatus !== 'pending') return false;
      if (statusFilter === 'missing' && rec.verificationStatus !== 'missing' && rec.availabilityStatus !== 'missing') {
        return false;
      }
      if (
        statusFilter === 'invalid' &&
        rec.verificationStatus !== 'invalid' &&
        rec.verificationStatus !== 'rejected' &&
        rec.availabilityStatus !== 'error'
      ) {
        return false;
      }
      if (categoryFilter !== 'all' && rec.category !== categoryFilter) return false;
      if (q) {
        const hay = `${rec.id} ${rec.name} ${rec.nameEn} ${rec.catalogDesignations.join(' ')} ${rec.source}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [records, statusFilter, categoryFilter, searchQuery]);

  const handleSyncCatalog = async () => {
    setBusyAction('sync');
    setFeedback(null);
    try {
      const res = await syncAdminDsoCatalog(includeExtended);
      setFeedback({
        kind: 'success',
        text: `Katalóg DSO bol synchronizovaný do Supabase (nových záznamov: ${res.inserted}, zachovaných: ${res.skipped}).`,
      });
      await loadOverview(includeExtended);
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Synchronizácia katalógu zlyhala.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handlePrepareBatch = async (onlyUnresolved = true) => {
    setBusyAction('prepare');
    setFeedback({
      kind: 'info',
      text: 'Prebieha overovanie, kontrola formátu a nahrávanie dávky TOP 150 fotografií do Supabase Storage…',
    });
    try {
      const res = await prepareAdminTop150Batch({ onlyUnresolved, limit: 25 });
      setSettings(res.settings);
      setStats(res.stats);
      setProgress(res.progress);
      setFeedback({
        kind: 'success',
        text: res.progress.message || 'Dávka TOP 150 bola spracovaná.',
      });
      await loadOverview(includeExtended);
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Príprava TOP 150 dávky zlyhala.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleVerifyUploaded = async () => {
    setBusyAction('verify-uploaded');
    setFeedback({
      kind: 'info',
      text: 'Overujem všetky nahraté súbory v Supabase Storage, ich SHA-256 odtlačky a záznamy v databáze…',
    });
    try {
      const res = await verifyUploadedAdminDsoPhotos({ checkCdnHttp: true, scope: 'top150' });
      setReport(res.report);
      setFeedback({
        kind: res.invalidCount === 0 ? 'success' : 'info',
        text: `Kontrola po nahratí dokončená: ${res.verifiedCount} overených v Storage/CDN, ${res.missingCount} chýbajúcich, ${res.invalidCount} chybných (duplicity SHA-256: ${res.duplicateHashesFound}).`,
      });
      await loadOverview(includeExtended);
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Kontrola nahratých súborov zlyhala.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleLoadReport = async () => {
    setBusyAction('load-report');
    setFeedback(null);
    try {
      const res = await fetchAdminDsoReport(includeExtended);
      setReport(res.report);
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Zostavenie prehľadu stavu zlyhalo.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleOpenSearchModal = async (rec: DsoLibraryRecord) => {
    setSearchModalRecord(rec);
    setCandidates([]);
    setCustomImageUrl(rec.originalUrl || '');
    setBusyAction(`search-${rec.id}`);
    try {
      const res = await searchAdminDsoCandidates(rec.id);
      setCandidates(res.candidates);
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Vyhľadávanie kandidátov zlyhalo.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleApplyCandidate = async (
    recId: string,
    payload: { url: string; source?: string; author?: string; license?: string; licenseUrl?: string; sourcePageUrl?: string }
  ) => {
    setBusyAction(`apply-${recId}`);
    setFeedback(null);
    try {
      const res = await applyAdminDsoCandidate(recId, {
        ...payload,
        publishImmediately: settings.publicLibraryEnabled,
      });
      setRecords((prev) => prev.map((r) => (r.id === recId ? res.record : r)));
      setSearchModalRecord(null);
      setFeedback({
        kind: 'success',
        text: `Fotografia pre ${res.record.name} (${res.record.width}×${res.record.height} px) bola overená a uložená do Supabase Storage.`,
      });
      await loadOverview(includeExtended);
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Uloženie fotografie zlyhalo.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleReverify = async (rec: DsoLibraryRecord) => {
    setBusyAction(`reverify-${rec.id}`);
    setFeedback(null);
    try {
      const res = await reverifyAdminDsoRecord(rec.id);
      setRecords((prev) => prev.map((r) => (r.id === rec.id ? res.record : r)));
      setFeedback({
        kind: res.record.verificationStatus === 'approved' ? 'success' : 'error',
        text:
          res.record.verificationStatus === 'approved'
            ? `${rec.name}: fotografia aj pixelová kalibrácia (${res.record.width}×${res.record.height} px) sú v poriadku.`
            : `${rec.name}: ${res.record.failureReason || 'overenie zlyhalo.'}`,
      });
      await loadOverview(includeExtended);
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Opätovné overenie zlyhalo.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editRecord) return;
    setBusyAction(`edit-${editRecord.id}`);
    try {
      const res = await updateAdminDsoMetadata(editRecord.id, {
        raDeg: editRecord.raDeg,
        decDeg: editRecord.decDeg,
        angularSizeArcmin: editRecord.angularSizeArcmin,
        minorSizeArcmin: editRecord.minorSizeArcmin,
        orientationDeg: editRecord.orientationDeg,
        source: editRecord.source,
        author: editRecord.author,
        license: editRecord.license,
        sourcePageUrl: editRecord.sourcePageUrl,
        verificationStatus: editRecord.verificationStatus,
        isPublished: editRecord.isPublished,
      });
      setRecords((prev) => prev.map((r) => (r.id === res.record.id ? res.record : r)));
      setEditRecord(null);
      setFeedback({
        kind: 'success',
        text: `Astronomické parametre a kalibrácia pre ${res.record.name} boli uložené.`,
      });
      await loadOverview(includeExtended);
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Uloženie úprav zlyhalo.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const completionPct =
    stats.top150Count > 0 ? Math.min(100, Math.round((stats.storedInSupabase / stats.top150Count) * 100)) : 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Header & Stage Status */}
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-5 flex flex-col gap-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">
              16. Fotografická knižnica DSO (TOP 150 · Supabase Storage CDN)
            </span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-1">
              Overovanie, astronomická kalibrácia a publikovanie DSO snímok
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-3xl">
              Presne 1 najlepšia vedecká fotografia na každý objekt DSO (108 Messier + 42 ikonických NGC/IC/Melotte), s kontrolou identity, binárnych hlavičiek a pixelového rozlíšenia pre Stellarium Web Engine.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`px-3 py-2 rounded-xl border text-xs font-mono font-semibold ${
                settings.publicLibraryEnabled
                  ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-200'
                  : 'bg-surface-container border-outline-variant/45 text-on-surface-variant'
              }`}
            >
              Zobrazovanie na oblohe: {settings.publicLibraryEnabled ? 'ZAPNUTÉ' : 'VYPNUTÉ'}
            </span>
            {onOpenVisibilitySettings && (
              <button
                type="button"
                onClick={onOpenVisibilitySettings}
                className="px-3.5 py-2 rounded-xl bg-surface-container-high border border-celestial-gold/50 text-xs font-semibold text-celestial-gold hover:bg-surface-container-highest transition-colors cursor-pointer"
              >
                Spravovať v sekcii Správa DSO fotografií
              </button>
            )}
          </div>
        </div>

        {readiness && !readiness.available && (
          <div className="rounded-xl bg-amber-950/40 border border-amber-500/45 px-4 py-3 text-xs text-amber-200">
            <strong>Stav databázy Supabase:</strong> {readiness.message} Nižšie vidíte kurátorský náhľad všetkých 150 objektov; zápis do Supabase Storage a DB vyžaduje aktívne premenné servera a migráciu <code>012_dso_photo_library.sql</code>.
          </div>
        )}

        {/* KPI Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-xl bg-surface-container border border-outline-variant/35 p-3">
            <div className="text-[11px] font-mono text-on-surface-variant">TOP 150 rozsah</div>
            <div className="text-xl font-mono tabular-nums text-on-surface mt-0.5">{stats.top150Count} / 150</div>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant/35 p-3">
            <div className="text-[11px] font-mono text-on-surface-variant">Overené a platné</div>
            <div className="text-xl font-mono tabular-nums text-emerald-300 mt-0.5">{stats.approved}</div>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant/35 p-3">
            <div className="text-[11px] font-mono text-on-surface-variant">V Supabase CDN</div>
            <div className="text-xl font-mono tabular-nums text-primary mt-0.5">{stats.storedInSupabase}</div>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant/35 p-3">
            <div className="text-[11px] font-mono text-on-surface-variant">Čaká na kontrolu</div>
            <div className="text-xl font-mono tabular-nums text-slate-200 mt-0.5">{stats.pending}</div>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant/35 p-3">
            <div className="text-[11px] font-mono text-on-surface-variant">Chýbajúce / chybné</div>
            <div className="text-xl font-mono tabular-nums text-amber-300 mt-0.5">{stats.missing + stats.invalid}</div>
          </div>
          <div className="rounded-xl bg-surface-container border border-outline-variant/35 p-3">
            <div className="text-[11px] font-mono text-on-surface-variant">Publikované na mape</div>
            <div className="text-xl font-mono tabular-nums text-celestial-gold mt-0.5">{stats.published}</div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-on-surface-variant">
            <span>
              Stav prípravy TOP 150 etapy: {settings.stageLabel}
            </span>
            <span className="tabular-nums">{completionPct} % v Supabase Storage</span>
          </div>
          <div className="w-full h-2 rounded-full bg-surface-container-lowest overflow-hidden border border-outline-variant/30">
            <div
              className="h-full bg-gradient-to-r from-primary to-celestial-gold transition-all duration-300"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          {progress.message && (
            <div className="text-xs font-mono text-on-surface-variant">
              {progress.message} ({progress.processed}/{progress.total})
            </div>
          )}
        </div>

        {/* Production Import Control Panel (DSO TOP 150) */}
        <div className="rounded-2xl bg-surface-container border border-celestial-gold/40 p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">
                Produkčný importný manažér · Súkromný bucket dso-photos
              </span>
              <h3 className="font-headline-sm text-lg text-on-surface mt-0.5">
                Import fotografií DSO TOP 150
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Automatizované overenie, dávkové nahrávanie (po 25 ks), SHA-256 kontrola a WCS kalibrácia pre celkovo 150 objektov.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isImportRunning || Boolean(busyAction) || !readiness?.available}
                onClick={() => runFullProductionImport(false)}
                className="px-4 py-2.5 rounded-xl bg-celestial-gold text-surface font-semibold text-xs hover:bg-amber-400 cursor-pointer disabled:opacity-50 transition-colors shadow-md"
              >
                {isImportRunning ? 'Import prebieha…' : 'Spustiť import DSO TOP 150'}
              </button>
              <button
                type="button"
                disabled={isImportRunning || Boolean(busyAction) || !readiness?.available}
                onClick={() => runFullProductionImport(true)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-high border border-celestial-gold/50 text-celestial-gold text-xs font-semibold hover:bg-surface-container-highest cursor-pointer disabled:opacity-50 transition-colors"
              >
                {isImportRunning ? 'Spracovávam…' : 'Pokračovať v importe'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 pt-1">
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-2.5">
              <div className="text-[10px] font-mono text-on-surface-variant">Celkovo objektov</div>
              <div className="text-base font-mono tabular-nums text-on-surface mt-0.5">150</div>
            </div>
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-2.5">
              <div className="text-[10px] font-mono text-on-surface-variant">Pripravené foto</div>
              <div className="text-base font-mono tabular-nums text-emerald-300 mt-0.5">{stats.approved}</div>
            </div>
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-2.5">
              <div className="text-[10px] font-mono text-on-surface-variant">Úspešne nahraté</div>
              <div className="text-base font-mono tabular-nums text-primary mt-0.5">{stats.storedInSupabase}</div>
            </div>
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-2.5">
              <div className="text-[10px] font-mono text-on-surface-variant">Čakajúce</div>
              <div className="text-base font-mono tabular-nums text-slate-200 mt-0.5">{stats.pending}</div>
            </div>
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-2.5">
              <div className="text-[10px] font-mono text-on-surface-variant">Chybné / chýbajúce</div>
              <div className="text-base font-mono tabular-nums text-amber-300 mt-0.5">{stats.missing + stats.invalid}</div>
            </div>
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-2.5">
              <div className="text-[10px] font-mono text-on-surface-variant">Overené v Storage</div>
              <div className="text-base font-mono tabular-nums text-emerald-400 mt-0.5">{stats.approved}</div>
            </div>
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-2.5">
              <div className="text-[10px] font-mono text-on-surface-variant">Postup</div>
              <div className="text-base font-mono tabular-nums text-celestial-gold mt-0.5">{completionPct} %</div>
            </div>
          </div>

          {(importStatusMessage || isImportRunning) && (
            <div className="rounded-xl bg-surface-container-lowest border border-primary/40 px-3.5 py-2.5 text-xs font-mono text-primary flex items-center justify-between gap-2">
              <span>{importStatusMessage || (isImportRunning ? 'Prebieha spracovanie dávok...' : 'Pripravené')}</span>
              {isImportRunning && (
                <span className="w-3 h-3 rounded-full border-2 border-primary border-t-transparent animate-spin shrink-0" />
              )}
            </div>
          )}
        </div>

        {/* Batch Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={Boolean(busyAction) || !readiness?.available}
              onClick={handleSyncCatalog}
              className="px-3.5 py-2 rounded-xl bg-surface-container-high border border-outline-variant/45 text-xs text-on-surface hover:border-primary/60 cursor-pointer disabled:opacity-50"
            >
              {busyAction === 'sync' ? 'Synchronizujem…' : '1. Synchronizovať katalóg do DB'}
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction) || !readiness?.available}
              onClick={() => handlePrepareBatch(true)}
              className="px-3.5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container cursor-pointer disabled:opacity-50"
            >
              {busyAction === 'prepare' ? 'Overujem a nahrávam…' : '2. Overiť a nahrať dávku TOP 150 (25 ks)'}
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction) || !readiness?.available}
              onClick={handleVerifyUploaded}
              className="px-3.5 py-2 rounded-xl bg-surface-container-high border border-emerald-500/45 text-xs text-emerald-200 hover:border-emerald-400 cursor-pointer disabled:opacity-50"
            >
              {busyAction === 'verify-uploaded' ? 'Kontrolujem Storage…' : '3. Overiť nahraté súbory v Storage'}
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleLoadReport}
              className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/45 text-xs text-on-surface hover:border-primary/50 cursor-pointer disabled:opacity-50"
            >
              {busyAction === 'load-report' ? 'Pripravujem prehľad…' : 'Prehľad (nahraté / chýbajúce / chybné)'}
            </button>
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={() => loadOverview(includeExtended)}
              className="px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/45 text-xs text-on-surface-variant hover:text-on-surface cursor-pointer disabled:opacity-50"
            >
              Obnoviť
            </button>
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-on-surface-variant cursor-pointer">
            <input
              type="checkbox"
              checked={includeExtended}
              onChange={(e) => setIncludeExtended(e.target.checked)}
              className="rounded border-outline-variant"
            />
            <span>Zobraziť aj rozšírené objekty Encyklopédie (278)</span>
          </label>
        </div>

        {report && (
          <div className="rounded-xl bg-surface-container border border-outline-variant/45 p-4 flex flex-col gap-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono text-celestial-gold uppercase tracking-wider text-[11px]">
                Prehľad stavu DSO knižnice ({new Date(report.generatedAt).toLocaleString('sk-SK')})
              </div>
              <button
                type="button"
                onClick={() => setReport(null)}
                className="text-on-surface-variant hover:text-on-surface underline cursor-pointer"
              >
                Skryť prehľad
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="rounded-lg bg-emerald-950/35 border border-emerald-500/35 p-2.5">
                <div className="text-[11px] text-emerald-200/80">Úspešne nahraté</div>
                <div className="text-lg font-mono tabular-nums text-emerald-300">{report.uploaded.length}</div>
              </div>
              <div className="rounded-lg bg-amber-950/35 border border-amber-500/35 p-2.5">
                <div className="text-[11px] text-amber-200/80">Chýbajúce</div>
                <div className="text-lg font-mono tabular-nums text-amber-300">{report.missing.length}</div>
              </div>
              <div className="rounded-lg bg-rose-950/35 border border-rose-500/35 p-2.5">
                <div className="text-[11px] text-rose-200/80">Chybné / odmietnuté</div>
                <div className="text-lg font-mono tabular-nums text-rose-300">{report.invalid.length}</div>
              </div>
              <div className="rounded-lg bg-surface-container-low border border-outline-variant/35 p-2.5">
                <div className="text-[11px] text-on-surface-variant">Čakajúce na spracovanie</div>
                <div className="text-lg font-mono tabular-nums text-on-surface">{report.pending.length}</div>
              </div>
            </div>
            {(report.missing.length > 0 || report.invalid.length > 0) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {report.missing.length > 0 && (
                  <div>
                    <div className="font-semibold text-amber-200 mb-1">Chýbajúce objekty ({report.missing.length})</div>
                    <ul className="space-y-1 max-h-36 overflow-y-auto pr-1 text-[11px] text-on-surface-variant">
                      {report.missing.slice(0, 20).map((m) => (
                        <li key={m.id} className="truncate">
                          #{m.rankOrder} {m.name} ({m.id}) — {m.failureReason || 'bez súboru'}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {report.invalid.length > 0 && (
                  <div>
                    <div className="font-semibold text-rose-200 mb-1">Chybné záznamy ({report.invalid.length})</div>
                    <ul className="space-y-1 max-h-36 overflow-y-auto pr-1 text-[11px] text-rose-200/90">
                      {report.invalid.slice(0, 20).map((inv) => (
                        <li key={inv.id} className="truncate">
                          #{inv.rankOrder} {inv.name} ({inv.id}) — {inv.failureReason || 'chyba overenia'}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {feedback && (
          <div
            className={`rounded-xl border px-4 py-2.5 text-xs flex items-center justify-between gap-2 ${
              feedback.kind === 'success'
                ? 'bg-emerald-950/40 border-emerald-500/45 text-emerald-200'
                : feedback.kind === 'error'
                  ? 'bg-error/15 border-error/45 text-error'
                  : 'bg-surface-container border-primary/40 text-on-surface'
            }`}
          >
            <span>{feedback.text}</span>
            <button
              type="button"
              onClick={() => setFeedback(null)}
              className="underline cursor-pointer shrink-0"
            >
              Zavrieť
            </button>
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {(
            [
              { id: 'all', label: `Všetky (${records.length})` },
              { id: 'approved', label: `Overené (${stats.approved})` },
              { id: 'pending', label: `Čakajúce (${stats.pending})` },
              { id: 'missing', label: `Chýbajúce (${stats.missing})` },
              { id: 'invalid', label: `Chybné (${stats.invalid})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                statusFilter === f.id
                  ? 'bg-primary text-on-primary border-primary font-semibold'
                  : 'bg-surface-container border-outline-variant/35 text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
            aria-label="Filter podľa kategórie DSO"
            className="px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-xs text-on-surface"
          >
            <option value="all">Všetky kategórie</option>
            <option value="galaxie">Galaxie</option>
            <option value="hmloviny">Hmloviny</option>
            <option value="hviezdokopy">Hviezdokopy</option>
          </select>

          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Hľadať M31, NGC 1499, Kalifornia…"
            aria-label="Vyhľadať DSO objekt"
            className="w-60 px-3 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-xs text-on-surface"
          />
        </div>
      </div>

      {/* Dense Astronomical Catalog Table */}
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-on-surface-variant">
            Načítavam katalóg a telemetriu fotografií DSO…
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-10 text-center text-xs text-on-surface-variant">
            Zadanému filtru nezodpovedajú žiadne objekty DSO.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-outline-variant/40 bg-surface-container text-[11px] font-mono uppercase tracking-wider text-on-surface-variant">
                  <th className="py-2.5 px-3">Náhľad</th>
                  <th className="py-2.5 px-3">Objekt · Katalóg</th>
                  <th className="py-2.5 px-3">Súradnice &amp; kalibrácia (J2000)</th>
                  <th className="py-2.5 px-3">Súbor &amp; rozlíšenie</th>
                  <th className="py-2.5 px-3">Zdroj · Autor · Licencia</th>
                  <th className="py-2.5 px-3">Stav</th>
                  <th className="py-2.5 px-3 text-right">Akcie</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/25">
                {filteredRecords.map((rec) => {
                  const previewUrl = rec.publicUrl || rec.originalUrl;
                  const badge = statusLabelSk(rec.verificationStatus);
                  return (
                    <tr key={rec.id} className="hover:bg-surface-container/50 transition-colors align-top">
                      <td className="py-2.5 px-3 w-20">
                        <div className="w-16 h-16 rounded-lg overflow-hidden bg-black border border-outline-variant/40 flex items-center justify-center">
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt={rec.name}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="material-symbols-outlined text-slate-600 text-[20px]">
                              hide_image
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 min-w-[200px]">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-celestial-gold tabular-nums">
                          <span>#{rec.rankOrder}</span>
                          <span>·</span>
                          <span>{rec.id}</span>
                        </div>
                        <div className="font-semibold text-on-surface mt-0.5">{rec.name}</div>
                        <div className="text-[11px] text-on-surface-variant mt-0.5">
                          {rec.objectType} · {rec.catalogDesignations.slice(0, 3).join(' · ')}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-mono tabular-nums text-[11px] text-on-surface-variant whitespace-nowrap">
                        <div>RA {rec.raDeg.toFixed(4)}° · Dec {rec.decDeg.toFixed(4)}°</div>
                        <div className="mt-0.5">
                          Rozmer {rec.angularSizeArcmin}&apos;
                          {rec.minorSizeArcmin ? ` × ${rec.minorSizeArcmin}'` : ''} · PA {rec.orientationDeg}°
                        </div>
                        <div className="text-primary mt-0.5">
                          {rec.wcsCalibration.pixscale.toFixed(3)} &quot;/px
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-mono tabular-nums text-[11px] text-on-surface-variant whitespace-nowrap">
                        <div>
                          {rec.width && rec.height ? `${rec.width}×${rec.height} px` : 'Neoverené px'}
                        </div>
                        <div className="mt-0.5">
                          {(rec.format || '—').toUpperCase()} · {formatBytes(rec.fileSizeBytes)}
                        </div>
                        <div className="mt-0.5 text-[10px] text-slate-400">
                          {rec.publicUrl ? 'Supabase CDN' : rec.originalUrl ? 'Externý archív' : 'Bez súboru'}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 text-[11px] max-w-[220px]">
                        <div className="font-medium text-on-surface truncate">{rec.source || '—'}</div>
                        <div className="text-on-surface-variant truncate mt-0.5">{rec.author || '—'}</div>
                        <div className="font-mono text-slate-400 mt-0.5 flex items-center gap-1.5">
                          <span>{rec.license || '—'}</span>
                          {rec.sourcePageUrl && (
                            <>
                              <span>·</span>
                              <a
                                href={rec.sourcePageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline"
                              >
                                Zdroj
                              </a>
                            </>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className={`inline-block px-2 py-0.5 rounded border text-[11px] font-mono ${badge.colorClass}`}>
                          {badge.label}
                        </div>
                        <div className="text-[11px] text-on-surface-variant mt-1">
                          Dostupnosť: {rec.availabilityStatus}
                          {rec.isPublished ? ' · Publikované' : ''}
                        </div>
                        {rec.failureReason && (
                          <div className="text-[10px] text-rose-300 mt-0.5 max-w-[190px] whitespace-normal">
                            {rec.failureReason}
                          </div>
                        )}
                      </td>

                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex flex-col gap-1 items-end">
                          <button
                            type="button"
                            disabled={Boolean(busyAction)}
                            onClick={() => handleOpenSearchModal(rec)}
                            className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant/45 text-[11px] text-on-surface hover:border-primary/60 cursor-pointer disabled:opacity-50"
                          >
                            Vyhľadať foto
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(busyAction) || !readiness?.available}
                            onClick={() => handleReverify(rec)}
                            className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant/45 text-[11px] text-on-surface-variant hover:text-on-surface cursor-pointer disabled:opacity-50"
                          >
                            {busyAction === `reverify-${rec.id}` ? 'Overujem…' : 'Znovu overiť'}
                          </button>
                          <button
                            type="button"
                            disabled={Boolean(busyAction)}
                            onClick={() => setEditRecord({ ...rec })}
                            className="px-2.5 py-1 rounded bg-surface-container border border-outline-variant/45 text-[11px] text-celestial-gold hover:border-celestial-gold/60 cursor-pointer disabled:opacity-50"
                          >
                            Upraviť / WCS
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* SEARCH & REPLACE PHOTO MODAL */}
      {searchModalRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Výber overenej fotografie pre ${searchModalRecord.name}`}
          onClick={() => setSearchModalRecord(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full max-h-[88vh] overflow-y-auto rounded-2xl bg-surface-container-low border border-outline-variant/60 p-6 flex flex-col gap-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-mono text-celestial-gold">
                  Manuálne vyhľadanie a nahradenie fotografie DSO
                </span>
                <h3 className="font-headline-sm text-xl text-on-surface mt-0.5">
                  {searchModalRecord.name} ({searchModalRecord.catalogDesignations[0] || searchModalRecord.id})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSearchModalRecord(null)}
                className="px-3 py-1 rounded-lg bg-surface-container text-xs text-on-surface cursor-pointer"
              >
                Zavrieť
              </button>
            </div>

            {/* Direct HTTPS allowlisted URL form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customImageUrl.trim()) return;
                void handleApplyCandidate(searchModalRecord.id, {
                  url: customImageUrl.trim(),
                  source: searchModalRecord.source,
                  author: searchModalRecord.author,
                  license: searchModalRecord.license,
                });
              }}
              className="flex flex-col sm:flex-row gap-2"
            >
              <input
                type="url"
                value={customImageUrl}
                onChange={(e) => setCustomImageUrl(e.target.value)}
                placeholder="https://esahubble.org/... alebo https://upload.wikimedia.org/..."
                className="flex-1 px-3 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/50 text-xs text-on-surface font-mono"
                required
              />
              <button
                type="submit"
                disabled={Boolean(busyAction) || !readiness?.available}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Overiť URL a uložiť do Storage
              </button>
            </form>

            {busyAction === `search-${searchModalRecord.id}` ? (
              <div className="py-8 text-center text-xs text-on-surface-variant">
                Prehľadávam dôveryhodné archívy NASA, ESA/Hubble, ESO a Wikimedia Commons…
              </div>
            ) : candidates.length === 0 ? (
              <div className="py-6 text-center text-xs text-on-surface-variant">
                Nenašli sa žiadni kandidáti s jednoznačnou zhodou katalógového označenia.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {candidates.map((cand, idx) => (
                  <div
                    key={`${cand.url}-${idx}`}
                    className="rounded-xl bg-surface-container border border-outline-variant/40 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-black overflow-hidden">
                      <img
                        src={cand.url}
                        alt={cand.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3.5 flex flex-col gap-1.5 flex-1 justify-between text-xs">
                      <div>
                        <div className="font-semibold text-on-surface line-clamp-1">{cand.title}</div>
                        <div className="text-[11px] text-on-surface-variant mt-0.5">
                          {cand.source} · {cand.author} · {cand.license}
                        </div>
                        <div className="text-[11px] font-mono text-emerald-300 mt-1">
                          {cand.matchReason}
                          {cand.width && cand.height ? ` · ${cand.width}×${cand.height} px` : ''}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={Boolean(busyAction) || !readiness?.available}
                        onClick={() => handleApplyCandidate(searchModalRecord.id, cand)}
                        className="mt-2 w-full py-2 rounded-lg bg-primary text-on-primary font-semibold text-xs cursor-pointer disabled:opacity-50"
                      >
                        {busyAction === `apply-${searchModalRecord.id}`
                          ? 'Nahrávam do Storage…'
                          : 'Použiť túto fotografiu (Supabase CDN)'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* EDIT METADATA & WCS CALIBRATION MODAL */}
      {editRecord && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Úprava kalibrácie ${editRecord.name}`}
          onClick={() => setEditRecord(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full rounded-2xl bg-surface-container-low border border-outline-variant/60 p-6 flex flex-col gap-4 shadow-2xl text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-lg text-on-surface">
                Kalibrácia a metadáta: {editRecord.name}
              </h3>
              <button
                type="button"
                onClick={() => setEditRecord(null)}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                Zavrieť
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-mono text-on-surface-variant">RA J2000 (°)</span>
                <input
                  type="number"
                  step="0.0001"
                  value={editRecord.raDeg}
                  onChange={(e) => setEditRecord({ ...editRecord, raDeg: Number(e.target.value) })}
                  className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-on-surface font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-on-surface-variant">Dec J2000 (°)</span>
                <input
                  type="number"
                  step="0.0001"
                  value={editRecord.decDeg}
                  onChange={(e) => setEditRecord({ ...editRecord, decDeg: Number(e.target.value) })}
                  className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-on-surface font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-on-surface-variant">Hlavná os (arcmin)</span>
                <input
                  type="number"
                  step="0.1"
                  value={editRecord.angularSizeArcmin}
                  onChange={(e) =>
                    setEditRecord({ ...editRecord, angularSizeArcmin: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-on-surface font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-on-surface-variant">Orientácia PA (°)</span>
                <input
                  type="number"
                  step="1"
                  value={editRecord.orientationDeg}
                  onChange={(e) =>
                    setEditRecord({ ...editRecord, orientationDeg: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-on-surface font-mono"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-mono text-on-surface-variant">Zdroj</span>
                <input
                  type="text"
                  value={editRecord.source}
                  onChange={(e) => setEditRecord({ ...editRecord, source: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-on-surface-variant">Autor / organizácia</span>
                <input
                  type="text"
                  value={editRecord.author}
                  onChange={(e) => setEditRecord({ ...editRecord, author: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-mono text-on-surface-variant">Licencia</span>
                <input
                  type="text"
                  value={editRecord.license}
                  onChange={(e) => setEditRecord({ ...editRecord, license: e.target.value })}
                  className="px-3 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/45 text-on-surface"
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditRecord(null)}
                className="px-4 py-2 rounded-xl bg-surface-container text-on-surface cursor-pointer"
              >
                Zrušiť
              </button>
              <button
                type="submit"
                disabled={Boolean(busyAction) || !readiness?.available}
                className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold cursor-pointer disabled:opacity-50"
              >
                Uložiť parametre
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
