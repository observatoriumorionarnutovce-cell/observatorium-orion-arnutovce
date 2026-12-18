import { useCallback, useEffect, useState } from 'react';
import { DsoLibrarySettings, DsoLibraryStats } from '../../types/dsoLibrary';
import {
  fetchAdminDsoOverview,
  PublicDsoVerificationResult,
  toggleAdminDsoPublicActivation,
  verifyPublicDsoSetting,
} from '../../utils/dsoApiClient';

interface DsoVisibilityAdminSectionProps {
  onAuditRefresh?: () => void;
  onOpenLibrary?: () => void;
}

export function DsoVisibilityAdminSection({
  onAuditRefresh,
  onOpenLibrary,
}: DsoVisibilityAdminSectionProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);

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
  const [pendingEnabled, setPendingEnabled] = useState<boolean>(false);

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

  const [publicCheck, setPublicCheck] = useState<PublicDsoVerificationResult | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const runPublicCheck = useCallback(async () => {
    setVerifying(true);
    try {
      const res = await verifyPublicDsoSetting();
      setPublicCheck(res);
      return res;
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Overenie verejnej stránky zlyhalo.',
      });
      return null;
    } finally {
      setVerifying(false);
    }
  }, []);

  const loadCurrentStatus = useCallback(async () => {
    setLoading(true);
    try {
      const [overview, pubRes] = await Promise.all([
        fetchAdminDsoOverview(false),
        verifyPublicDsoSetting().catch(() => null),
      ]);
      setReadiness(overview.readiness);
      setSettings(overview.settings);
      setPendingEnabled(overview.settings.publicLibraryEnabled);
      setStats(overview.stats);
      if (pubRes) setPublicCheck(pubRes);
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Nepodarilo sa načítať aktuálny stav DSO fotografií.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCurrentStatus();
  }, [loadCurrentStatus]);

  const handleSaveSetting = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await toggleAdminDsoPublicActivation(pendingEnabled);
      setSettings(res.settings);
      setPendingEnabled(res.settings.publicLibraryEnabled);

      const verified = await runPublicCheck();
      const syncedOk =
        verified !== null && verified.publicLibraryEnabled === res.settings.publicLibraryEnabled;

      setFeedback({
        kind: 'success',
        text: res.settings.publicLibraryEnabled
          ? `Nastavenie bolo uložené: zobrazovanie DSO fotografií je ZAPNUTÉ.${
              syncedOk ? ` Verejná stránka potvrdila aktiváciu (${verified.photosCount} fotografií).` : ''
            }`
          : `Nastavenie bolo uložené: zobrazovanie DSO fotografií je VYPNUTÉ.${
              syncedOk ? ' Verejná stránka potvrdila skrytie fotografií (0 aktívnych).' : ''
            }`,
      });

      await loadCurrentStatus();
      onAuditRefresh?.();
    } catch (err) {
      setFeedback({
        kind: 'error',
        text: err instanceof Error ? err.message : 'Uloženie nastavenia DSO fotografií zlyhalo.',
      });
    } finally {
      setSaving(false);
    }
  };

  const hasUnsavedChange = pendingEnabled !== settings.publicLibraryEnabled;
  const publicMatchesServer =
    publicCheck !== null && publicCheck.publicLibraryEnabled === settings.publicLibraryEnabled;
  const canEnable = Boolean(readiness?.available && stats.approved > 0 && stats.storedInSupabase > 0);

  return (
    <div className="flex flex-col gap-5" data-testid="admin-dso-visibility-section">
      <div className="rounded-2xl bg-surface-container-low border border-outline-variant/45 p-6 flex flex-col gap-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">
              15. Centrálne riadenie zobrazovania DSO fotografií
            </span>
            <h2 className="font-headline-md text-2xl text-on-surface mt-1">
              Správa DSO fotografií
            </h2>
            <p className="text-xs sm:text-sm text-on-surface-variant mt-1 max-w-2xl">
              Rozhodujete o tom, či sa v planetáriu na verejnej stránke zobrazujú vedecké DSO fotografie na hviezdnej oblohe. Predvolený stav pre všetkých návštevníkov je <strong>VYPNUTÉ</strong>. Bežný návštevník toto nastavenie nemôže meniť.
            </p>
          </div>

          <button
            type="button"
            disabled={loading || saving}
            onClick={() => void loadCurrentStatus()}
            className="shrink-0 px-3.5 py-2 rounded-xl bg-surface-container border border-outline-variant/45 text-xs text-on-surface hover:border-primary/60 cursor-pointer disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              refresh
            </span>
            <span>Skontrolovať aktuálny stav</span>
          </button>
        </div>

        {feedback && (
          <div
            role="status"
            className={`rounded-xl border px-4 py-3 text-xs flex items-center justify-between gap-3 ${
              feedback.kind === 'success'
                ? 'bg-emerald-950/45 border-emerald-500/50 text-emerald-200'
                : feedback.kind === 'error'
                  ? 'bg-error/15 border-error/45 text-error'
                  : 'bg-surface-container border-primary/45 text-on-surface'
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

        {readiness && !readiness.available && (
          <div className="rounded-xl bg-amber-950/40 border border-amber-500/45 px-4 py-3 text-xs text-amber-200">
            <strong>Stav databázy Supabase:</strong> {readiness.message}
          </div>
        )}

        {/* Current Server State & Switch Control */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-surface-container border border-outline-variant/40 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">
                  Aktuálny stav na serveri
                </span>
                <span
                  data-testid="dso-server-status-badge"
                  className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border ${
                    settings.publicLibraryEnabled
                      ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-300'
                      : 'bg-surface-container-highest border-outline-variant/60 text-on-surface-variant'
                  }`}
                >
                  {loading ? 'Načítavam…' : settings.publicLibraryEnabled ? 'ZAPNUTÉ' : 'VYPNUTÉ'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-3">
                  <div className="text-[11px] font-mono text-on-surface-variant">
                    Overené foto v Storage
                  </div>
                  <div className="text-lg font-mono tabular-nums text-on-surface mt-0.5">
                    {stats.storedInSupabase} / {stats.top150Count || 150}
                  </div>
                </div>
                <div className="rounded-xl bg-surface-container-low border border-outline-variant/30 p-3">
                  <div className="text-[11px] font-mono text-on-surface-variant">
                    Publikované záznamy
                  </div>
                  <div className="text-lg font-mono tabular-nums text-celestial-gold mt-0.5">
                    {settings.publicLibraryEnabled ? stats.published : 0}
                  </div>
                </div>
              </div>

              {settings.updatedAt && (
                <p className="text-[11px] font-mono text-on-surface-variant">
                  Posledná zmena na serveri:{' '}
                  {new Date(settings.updatedAt).toLocaleString('sk-SK')}
                </p>
              )}
            </div>

            {onOpenLibrary && (
              <button
                type="button"
                onClick={onOpenLibrary}
                className="self-start text-xs text-primary hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <span>Prejsť do knižnice fotografií DSO (TOP 150)</span>
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  arrow_forward
                </span>
              </button>
            )}
          </div>

          {/* Toggle & Save Box */}
          <div className="rounded-2xl bg-surface-container border border-celestial-gold/35 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono uppercase tracking-wider text-celestial-gold">
                  Prepínač zobrazovania DSO fotografií
                </span>
                {hasUnsavedChange && (
                  <span className="text-[11px] font-mono text-amber-300">
                    Neuložená zmena
                  </span>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Prepínač zobrazovania DSO fotografií"
                className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/45"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={!pendingEnabled}
                  disabled={loading || saving}
                  onClick={() => setPendingEnabled(false)}
                  className={`py-2.5 px-4 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                    !pendingEnabled
                      ? 'bg-surface-container-high text-on-surface border border-outline-variant shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  VYPNUTÉ
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={pendingEnabled}
                  disabled={loading || saving || (!canEnable && !settings.publicLibraryEnabled)}
                  onClick={() => setPendingEnabled(true)}
                  className={`py-2.5 px-4 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer disabled:opacity-50 ${
                    pendingEnabled
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  ZAPNUTÉ
                </button>
              </div>

              <p className="text-xs text-on-surface-variant">
                {pendingEnabled
                  ? 'Po uložení sa schválené DSO fotografie zo Supabase Storage zobrazia všetkým návštevníkom v planetáriu.'
                  : 'Po uložení budú DSO fotografie na oblohe pre všetkých návštevníkov vypnuté. Súbory v Supabase Storage a databáze zostanú zachované.'}
              </p>

              {!canEnable && (
                <p className="text-[11px] text-amber-300">
                  Na zapnutie je potrebná dostupná databáza Supabase a aspoň 1 overená DSO fotografia uložená v bucket-e <code>dso-photos</code>.
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
              <button
                type="button"
                disabled={loading || saving || !readiness?.available || !hasUnsavedChange}
                onClick={() => void handleSaveSetting()}
                className="px-5 py-2.5 rounded-xl bg-primary text-on-primary text-xs sm:text-sm font-semibold hover:bg-primary-container hover:text-on-primary-container transition-colors cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Ukladám nastavenie…' : 'Uložiť nastavenie'}
              </button>
            </div>
          </div>
        </div>

        {/* Public Page Verification Card */}
        <div className="rounded-2xl bg-surface-container border border-outline-variant/40 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">
                Overenie na verejnej stránke
              </span>
              {publicCheck && (
                <span
                  data-testid="dso-public-verification-badge"
                  className={`px-2.5 py-0.5 rounded-lg text-[11px] font-mono border ${
                    publicMatchesServer
                      ? 'bg-emerald-950/50 border-emerald-500/45 text-emerald-300'
                      : 'bg-amber-950/50 border-amber-500/45 text-amber-200'
                  }`}
                >
                  {publicMatchesServer
                    ? 'Zhoduje sa s uloženým nastavením'
                    : 'Čaká na synchronizáciu'}
                </span>
              )}
            </div>

            {publicCheck ? (
              <p className="text-xs text-on-surface">
                Verejný endpoint <code>/api/dso-photos</code> vracia stav:{' '}
                <strong>{publicCheck.publicLibraryEnabled ? 'ZAPNUTÉ' : 'VYPNUTÉ'}</strong> (
                {publicCheck.photosCount}{' '}
                {publicCheck.photosCount === 1
                  ? 'fotografia pre verejnosť'
                  : publicCheck.photosCount >= 2 && publicCheck.photosCount <= 4
                    ? 'fotografie pre verejnosť'
                    : 'fotografií pre verejnosť'}
                ) · overené {new Date(publicCheck.checkedAt).toLocaleTimeString('sk-SK')}.
              </p>
            ) : (
              <p className="text-xs text-on-surface-variant">
                Kliknutím overíte, aký stav práve dostávajú neprihlásení návštevníci na verejnej stránke.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={verifying}
              onClick={() => void runPublicCheck()}
              className="px-4 py-2 rounded-xl bg-surface-container-high border border-outline-variant/50 text-xs font-semibold text-on-surface hover:border-primary/60 transition-colors cursor-pointer disabled:opacity-50"
            >
              {verifying ? 'Overujem…' : 'Overiť na verejnej stránke'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
